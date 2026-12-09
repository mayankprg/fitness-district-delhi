const CLUB_SCHEDULES = {
  cp: {
    label: "Connaught Place (Block B)",
    address: "B-14 INNER CIRCLE, CONNAUGHT PLACE, NEW DELHI 110001",
    transit: "VALET & RAJIV CHOWK METRO GATE 4 (2 MIN WALK)",
    sessions: [
      { time: "06:00 IST", title: "Barbell Foundations", coach: "Coach Vikram Rathore", spots: "3 SPOTS LEFT" },
      { time: "07:30 IST", title: "Hyrox Engine 60", coach: "Coach Ananya Nair", spots: "2 SPOTS LEFT" },
      { time: "12:30 IST", title: "Executive Lunch Lift", coach: "Coach Kabir Gill", spots: "5 SPOTS LEFT" },
      { time: "18:00 IST", title: "Olympic Snatch & Clean", coach: "Coach Vikram Rathore", spots: "4 SPOTS LEFT" },
      { time: "19:30 IST", title: "Combat Conditioning", coach: "Coach Arjun Bisht", spots: "1 SPOT LEFT" },
    ],
  },
  gk1: {
    label: "Greater Kailash I (M-Block)",
    address: "M-42, M-BLOCK MARKET, GREATER KAILASH I, NEW DELHI 110048",
    transit: "DEDICATED VALET & GK METRO (4 MIN WALK)",
    sessions: [
      { time: "06:30 IST", title: "Lower Body Strength", coach: "Coach Rhea Sethi", spots: "4 SPOTS LEFT" },
      { time: "08:00 IST", title: "Metabolic Sled & Erg", coach: "Coach Devansh Kapoor", spots: "2 SPOTS LEFT" },
      { time: "17:30 IST", title: "FRC Joint Mobility", coach: "Coach Rhea Sethi", spots: "6 SPOTS LEFT" },
      { time: "19:00 IST", title: "Hyrox Doubles Prep", coach: "Coach Devansh Kapoor", spots: "3 SPOTS LEFT" },
      { time: "20:15 IST", title: "Contrast Sauna & Plunge", coach: "Guided Recovery", spots: "5 SPOTS LEFT" },
    ],
  },
};

function initMobileMenu() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  if (!toggle || !drawer) return;

  const setOpen = (isOpen) => {
    toggle.setAttribute("aria-expanded", String(isOpen));
    drawer.hidden = !isOpen;
  };

  toggle.addEventListener("click", () => {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isExpanded);
  });

  drawer.querySelectorAll("[data-mobile-link]").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

function initScheduleTabs(openModal) {
  const tabButtons = document.querySelectorAll("[data-club]");
  const metaEl = document.querySelector("[data-club-meta]");
  const listEl = document.querySelector("[data-schedule-list]");
  if (!tabButtons.length || !metaEl || !listEl) return;

  const renderClub = (clubKey) => {
    const club = CLUB_SCHEDULES[clubKey];
    if (!club) return;

    tabButtons.forEach((btn) => {
      const active = btn.dataset.club === clubKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    metaEl.innerHTML = `
      <span>${club.address}</span>
      <span>${club.transit}</span>
    `;

    listEl.innerHTML = club.sessions
      .map(
        (session) => `
        <div class="schedule-item">
          <span class="schedule-time mono">${session.time}</span>
          <span class="schedule-class">${session.title}</span>
          <span class="schedule-coach">${session.coach}</span>
          <span class="schedule-spots mono">${session.spots}</span>
          <button
            class="btn btn-outline"
            type="button"
            data-book-session="${club.label}"
          >
            Reserve
          </button>
        </div>
      `
      )
      .join("");

    listEl.querySelectorAll("[data-book-session]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openModal({ club: btn.dataset.bookSession, tier: "Session Trial" });
      });
    });
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => renderClub(btn.dataset.club));
  });

  renderClub("cp");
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
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      amounts.forEach((el) => {
        el.textContent = cycle === "annual" ? el.dataset.annual : el.dataset.monthly;
      });
    });
  });
}

function initTrialModal() {
  const backdrop = document.querySelector("[data-modal-backdrop]");
  const modal = backdrop?.querySelector(".modal");
  const form = document.querySelector("[data-trial-form]");
  const successBox = document.querySelector("[data-modal-success]");
  const summaryEl = document.querySelector("[data-success-summary]");
  const tierInput = document.querySelector("[data-tier-input]");
  const clubSelect = document.getElementById("trial-club");

  if (!backdrop || !modal || !form || !successBox || !summaryEl) {
    return () => {};
  }

  let lastFocused = null;

  const openModal = ({ club, tier } = {}) => {
    lastFocused = document.activeElement;
    form.hidden = false;
    successBox.hidden = true;
    form.reset();

    if (tierInput && tier) {
      tierInput.value = tier;
    }
    if (clubSelect && club) {
      clubSelect.value = club;
    }

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.focus();
  };

  const closeModal = () => {
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus();
    }
  };

  document.querySelectorAll("[data-open-modal='trial']").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal({ tier: trigger.dataset.tier || "3-Day Trial" });
    });
  });

  backdrop.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.hidden) {
      closeModal();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const club = String(data.get("club") || "");
    const slot = String(data.get("slot") || "");

    summaryEl.textContent = `${name}, your 3-day pass for ${club} (${slot}) is reserved. Check WhatsApp for your QR entry key.`;
    form.hidden = true;
    successBox.hidden = false;
  });

  return openModal;
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  const openModal = initTrialModal();
  initScheduleTabs(openModal);
  initBillingToggle();
});
