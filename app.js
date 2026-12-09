const CONCEPTS_CONFIG = {
  // Feature detection helpers per Modern Web Guidance
  prefersReducedMotion: () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayerDialog(dialog) {
  if (!dialog.open) return;

  if (!supportsTopLayerExit() && !CONCEPTS_CONFIG.prefersReducedMotion()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 1000)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }

  dialog.close();
}

function initMobileDrawer() {
  const drawer = document.getElementById("mobile-menu");
  const openBtn = document.getElementById("drawer-open");
  if (!drawer || !openBtn) return { closeImmediate: () => {} };

  const scroller = drawer.querySelector(".Drawer-scroller");
  const sheet = drawer.querySelector(".Drawer-sheet");
  const closeBtn = drawer.querySelector("#drawer-close");
  if (!scroller || !sheet || !closeBtn) return { closeImmediate: () => {} };

  const visibleThreshold = 1 / Math.max(window.innerWidth, 320);

  async function openDrawer() {
    if (drawer.open) return;
    drawer.showModal();

    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    scroller.scrollTo({ left: 0, behavior: "auto" });
  }

  function closeDrawer() {
    if (!drawer.open) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }

  function closeImmediate() {
    if (drawer.open) {
      drawer.close();
      openBtn.setAttribute("aria-expanded", "false");
    }
  }

  if (!CSS.supports("animation-timeline: scroll()")) {
    scroller.addEventListener("scroll", () => {
      const width = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty("--drawer-backdrop", String(ratio));
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        openBtn.setAttribute("aria-expanded", "false");
      }
      if (entry.intersectionRatio === 1 && drawer.open) {
        openBtn.setAttribute("aria-expanded", "true");
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] }
  );
  observer.observe(sheet);

  openBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);

  drawer.addEventListener("click", (event) => {
    if (!sheet.contains(event.target)) {
      closeDrawer();
    }
  });

  drawer.addEventListener("cancel", (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  drawer.addEventListener("close", () => {
    openBtn.setAttribute("aria-expanded", "false");
  });

  drawer.querySelectorAll("[data-mobile-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      const target = href?.startsWith("#") ? document.querySelector(href) : null;
      if (target) {
        event.preventDefault();
        closeImmediate();
        target.scrollIntoView({
          behavior: CONCEPTS_CONFIG.prefersReducedMotion() ? "auto" : "smooth",
        });
        history.replaceState(null, "", href);
      } else {
        closeImmediate();
      }
    });
  });

  return { closeImmediate };
}

function initScheduleTabs(openModal) {
  const tabButtons = Array.from(document.querySelectorAll("[data-club]"));
  const panels = Array.from(document.querySelectorAll("[data-panel]"));
  if (!tabButtons.length || !panels.length) return;

  const setActiveClub = (clubKey) => {
    const update = () => {
      tabButtons.forEach((btn) => {
        const active = btn.dataset.club === clubKey;
        btn.setAttribute("aria-selected", String(active));
        btn.setAttribute("tabindex", active ? "0" : "-1");
        btn.toggleAttribute("focusgroupstart", active);
      });

      panels.forEach((panel) => {
        const active = panel.dataset.panel === clubKey;
        if (active) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "until-found");
        }
      });
    };

    if (!document.startViewTransition || CONCEPTS_CONFIG.prefersReducedMotion()) {
      update();
    } else {
      document.startViewTransition(update);
    }
  };

  tabButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => setActiveClub(btn.dataset.club));

    btn.addEventListener("focus", () => {
      if (btn.getAttribute("aria-selected") !== "true") {
        setActiveClub(btn.dataset.club);
      }
    });

    btn.addEventListener("keydown", (event) => {
      if (Object.hasOwn(HTMLElement.prototype, "focusGroup")) return;
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabButtons.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabButtons.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        tabButtons[nextIndex].focus();
      }
    });
  });

  // Sync tab selection when find-in-page reveals a hidden="until-found" panel
  panels.forEach((panel) => {
    panel.addEventListener("beforematch", () => {
      setActiveClub(panel.dataset.panel);
    });
  });

  document.querySelectorAll("[data-book-session]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal({ club: btn.dataset.bookSession, tier: "Session Trial" });
    });
  });
}

function initBillingToggle() {
  const buttons = document.querySelectorAll("[data-billing]");
  const amounts = document.querySelectorAll(".amount[data-monthly]");
  if (!buttons.length || !amounts.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cycle = btn.dataset.billing;
      buttons.forEach((item) => {
        const active = item.dataset.billing === cycle;
        item.setAttribute("aria-pressed", String(active));
      });

      amounts.forEach((el) => {
        el.textContent = cycle === "annual" ? el.dataset.annual : el.dataset.monthly;
      });
    });
  });
}

function initAccessibleValidation(root = document) {
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);

  let announceTimer;
  let announcedField;

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute("aria-label")}: `);
    });
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const isFieldInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(":user-invalid");
    const state = dirtyState.get(el);
    return Boolean(state?.hasInteracted && state?.hasBlurred && !el.validity.valid);
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.("input, select, textarea")) return;
    const invalid = isFieldInvalid(el);

    if (!supportsUserInvalid) {
      const state = dirtyState.get(el);
      const show = Boolean(state?.hasInteracted && state?.hasBlurred);
      el.classList.toggle("user-invalid-fallback", show && !el.validity.valid);
      el.classList.toggle("user-valid-fallback", show && el.validity.valid);
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  root.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));

  root.addEventListener(
    "blur",
    (e) => {
      const el = e.target;
      if (!supportsUserInvalid && el.matches?.("input, select, textarea")) {
        const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(el, state);
      }
      syncAria(el, true);
    },
    true
  );

  root.addEventListener("input", (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.("input, select, textarea")) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
    }
    if (el.hasAttribute?.("aria-invalid")) syncAria(el);
  });

  root.addEventListener(
    "change",
    (e) => {
      const el = e.target;
      if (!supportsUserInvalid && el.matches?.("input, select, textarea")) {
        const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        state.hasBlurred = true;
        dirtyState.set(el, state);
      }
      syncAria(el, true);
    },
    true
  );

  root.addEventListener(
    "invalid",
    (e) => {
      const el = e.target;
      if (!supportsUserInvalid) {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      }
      announced.add(el);
      syncAria(el);
    },
    true
  );

  root.addEventListener(
    "reset",
    (e) => {
      setTimeout(() => {
        [...(e.target.elements || [])].forEach((el) => {
          dirtyState.delete(el);
          el.classList?.remove("user-invalid-fallback", "user-valid-fallback");
          syncAria(el);
        });
      });
    },
    true
  );
}

function initTrialModal(drawerApi) {
  const dialog = document.querySelector("[data-trial-dialog]");
  const form = document.querySelector("[data-trial-form]");
  const successBox = document.querySelector("[data-modal-success]");
  const successHeading = document.querySelector("[data-success-heading]");
  const summaryEl = document.querySelector("[data-success-summary]");
  const tierInput = document.querySelector("[data-tier-input]");
  const clubSelect = document.getElementById("trial-club");

  if (!dialog || !form || !successBox || !summaryEl) {
    return () => {};
  }

  const openModal = ({ club, tier } = {}) => {
    drawerApi?.closeImmediate();
    dialog.removeAttribute("data-closing");
    form.hidden = false;
    successBox.hidden = true;
    form.reset();

    if (tierInput && tier) {
      tierInput.value = tier;
    }
    if (clubSelect && club) {
      clubSelect.value = club;
    }

    if (!dialog.open) {
      dialog.showModal();
    }
  };

  document.querySelectorAll("[data-open-modal='trial']").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal({ tier: trigger.dataset.tier || "3-Day Trial" });
    });
  });

  // Fallback for close buttons without Invoker Commands + top-layer exit animation
  dialog.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      if (!supportsTopLayerExit() || !("commandForElement" in HTMLButtonElement.prototype)) {
        event.preventDefault();
        closeTopLayerDialog(dialog);
      }
    });
  });

  // Route native cancel (Esc) through exit animation fallback when needed
  dialog.addEventListener("cancel", (event) => {
    if (!supportsTopLayerExit() && !CONCEPTS_CONFIG.prefersReducedMotion()) {
      event.preventDefault();
      closeTopLayerDialog(dialog);
    }
  });

  // Light-dismiss fallback for browsers without <dialog closedby="any">
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && isOutside(e)) {
        closeTopLayerDialog(dialog);
      }
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const club = String(data.get("club") || "");
    const slot = String(data.get("slot") || "");

    summaryEl.textContent = `${name}, your 3-day pass for ${club} (${slot}) is reserved. Check WhatsApp for your QR entry key.`;
    form.hidden = true;
    successBox.hidden = false;
    successHeading?.focus();
  });

  return openModal;
}

document.addEventListener("DOMContentLoaded", () => {
  const drawerApi = initMobileDrawer();
  initAccessibleValidation(document);
  const openModal = initTrialModal(drawerApi);
  initScheduleTabs(openModal);
  initBillingToggle();
});
