(function () {
  "use strict";

  const CLUB_SCHEDULES = {
    morning: {
      address: "RAJ NAGAR EXTENSION, GHAZIABAD, UP 201017",
      transit: "OPEN 24/7 · 5,000 SQ. FT. · FREE COFFEE BAR",
      sessions: [
        { time: "06:00 IST", title: "Barbell Foundations", coach: "Coach Vikram Rathore", spots: "3 SPOTS LEFT" },
        { time: "07:30 IST", title: "Hyrox Engine 60", coach: "Coach Ananya Nair", spots: "2 SPOTS LEFT" },
        { time: "09:00 IST", title: "FRC Joint Mobility", coach: "Coach Rhea Sethi", spots: "5 SPOTS LEFT" },
        { time: "11:30 IST", title: "Open Floor + Coffee Bar", coach: "Self-Guided / 24/7", spots: "OPEN ACCESS" },
      ],
    },
    evening: {
      address: "RAJ NAGAR EXTENSION, GHAZIABAD, UP 201017",
      transit: "OPEN 24/7 · GENDER-SPECIFIC STEAM & HOT/COLD SHOWERS",
      sessions: [
        { time: "17:30 IST", title: "Lower Body Strength", coach: "Coach Rhea Sethi", spots: "4 SPOTS LEFT" },
        { time: "19:00 IST", title: "Metabolic Sled & Erg", coach: "Coach Devansh Kapoor", spots: "2 SPOTS LEFT" },
        { time: "20:30 IST", title: "Combat Conditioning", coach: "Coach Arjun Bisht", spots: "3 SPOTS LEFT" },
        { time: "22:00 - 05:00", title: "24/7 Night Iron Access", coach: "Biometric Entry", spots: "OPEN 24/7" },
      ],
    },
  };

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function initPinnedScrollExperience() {
    const pinTarget = document.getElementById("pinned-experience");
    const progressFill = document.querySelector("[data-pinned-progress]");
    const telemetryText = document.querySelector("[data-stage-telemetry]");
    const hudPills = Array.from(document.querySelectorAll("[data-hud-stage]"));

    const featuresLayer = document.querySelector("[data-stage-features]");
    const featuresMount = document.querySelector("[data-spatial-carousel]");
    const mapLayer = document.querySelector("[data-stage-map]");
    const mapMount = document.querySelector("[data-stylized-map]");
    const iphoneLayer = document.querySelector("[data-stage-iphone]");
    const iphoneMount = document.querySelector("[data-iphone-showcase]");

    if (!pinTarget || !globalThis.FitnessDistrict) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { SpatialFeatureCarousel, StylizedDesignMap, IPhoneShowcase } = globalThis.FitnessDistrict;

    const carousel = new SpatialFeatureCarousel(featuresLayer, featuresMount, { reducedMotion });
    const designMap = new StylizedDesignMap(mapLayer, mapMount, { reducedMotion });
    const iphoneShowcase = new IPhoneShowcase(iphoneLayer, iphoneMount, { reducedMotion });

    let currentVelocity = 0;
    let smoothedProgress = 0;
    let scrollTriggerInstance = null;

    const STAGE_LABELS = [
      "STAGE 01 · 3D SPATIAL CLUB TOUR",
      "STAGE 02 · RAJ NAGAR EXT. DISTRICT MAP",
      "STAGE 03 · 24/7 DIGITAL KEY & APP",
      "STAGE 04 · MEMBERSHIPS & CLUB DETAILS",
    ];

    function renderAtProgress(p, velocity) {
      const isMobile = window.innerWidth <= 860;
      const clampedP = clamp(p, 0, 1);

      if (progressFill) {
        progressFill.style.width = `${(clampedP * 100).toFixed(2)}%`;
      }

      // Stage 1: 0.00 -> 0.40, Retreat into Map: 0.40 -> 0.48
      const s1Progress = clamp(clampedP / 0.40, 0, 1);
      const s1Retreat = clamp((clampedP - 0.40) / 0.08, 0, 1);
      carousel.update(s1Progress, s1Retreat, velocity, isMobile);

      // Stage 2: 0.40 -> 0.65, Depth-Blur Exit: 0.65 -> 0.73
      const s2Enter = clamp((clampedP - 0.40) / 0.25, 0, 1);
      const s2Exit = clamp((clampedP - 0.65) / 0.08, 0, 1);
      designMap.update(s2Enter, s2Exit, isMobile);

      // Stage 3: 0.65 -> 0.95 (holds poised from 0.95 -> 1.00 before clean unpin)
      const s3Progress = clamp((clampedP - 0.65) / 0.30, 0, 1);
      iphoneShowcase.update(s3Progress, velocity, isMobile);

      // Telemetry & HUD pills sync
      let activeStageIdx = 0;
      if (clampedP >= 0.95) {
        activeStageIdx = 3;
      } else if (clampedP >= 0.65) {
        activeStageIdx = 2;
      } else if (clampedP >= 0.40) {
        activeStageIdx = 1;
      }

      if (telemetryText) {
        telemetryText.textContent = STAGE_LABELS[activeStageIdx];
      }

      hudPills.forEach((pill) => {
        const targetStage = Number(pill.dataset.hudStage);
        pill.classList.toggle("is-active", targetStage === Math.min(2, activeStageIdx));
      });
    }

    // Initial resting frame at 0%
    renderAtProgress(0, 0);

    if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.ScrollTrigger.config({ ignoreMobileResize: true });

      const masterTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: pinTarget,
          start: "top top",
          end: () => (window.innerWidth <= 860 ? "+=3400" : "+=4400"),
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            currentVelocity = self.getVelocity();
            smoothedProgress = self.progress;
            renderAtProgress(self.progress, currentVelocity);
          },
          onRefresh: (self) => {
            smoothedProgress = self.progress;
            renderAtProgress(self.progress, 0);
          },
        },
      });

      // Dummy tween across 0->1 so timeline duration drives scrub smoothly
      masterTl.to({ t: 0 }, { t: 1, duration: 1, ease: "none" });
      scrollTriggerInstance = masterTl.scrollTrigger;

      // Refresh after fonts/images settle so pin spacers stay exact
      window.addEventListener("load", () => window.ScrollTrigger.refresh());
      let resizeTimer = null;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          window.ScrollTrigger.refresh();
          renderAtProgress(smoothedProgress, 0);
        }, 160);
      });
    } else {
      // Lightweight fallback if GSAP CDN is blocked/offline
      const fallbackTrack = document.createElement("div");
      fallbackTrack.style.height = "380vh";
      fallbackTrack.style.position = "relative";
      pinTarget.parentNode.insertBefore(fallbackTrack, pinTarget);
      fallbackTrack.appendChild(pinTarget);
      pinTarget.style.position = "sticky";
      pinTarget.style.top = "0";

      const onFallbackScroll = () => {
        const rect = fallbackTrack.getBoundingClientRect();
        const scrollable = Math.max(1, fallbackTrack.offsetHeight - window.innerHeight);
        const progress = clamp(-rect.top / scrollable, 0, 1);
        renderAtProgress(progress, 0);
      };
      window.addEventListener("scroll", onFallbackScroll, { passive: true });
      window.addEventListener("resize", onFallbackScroll, { passive: true });
    }

    // HUD pill click navigation to exact timeline stage
    hudPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const targetStage = Number(pill.dataset.hudStage);
        const targetProgressMap = { 0: 0.0, 1: 0.54, 2: 0.86 };
        const desiredProgress = targetProgressMap[targetStage] ?? 0;

        if (scrollTriggerInstance) {
          const y = scrollTriggerInstance.start + desiredProgress * (scrollTriggerInstance.end - scrollTriggerInstance.start);
          window.scrollTo({ top: y, behavior: "smooth" });
        } else {
          const y = desiredProgress * (window.innerHeight * 2.8);
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      });
    });

    // Smooth anchor navigation across fixed navbar + pinned stage
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const targetEl = document.querySelector(href);
        if (!targetEl) return;
        e.preventDefault();
        const top = href === "#top" ? 0 : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 76);
        window.scrollTo({ top, behavior: "smooth" });
      });
    });
  }

  function initDropdownAndDrawer() {
    const dropBtn = document.querySelector("[data-dropdown-btn]");
    const dropMenu = document.querySelector("[data-dropdown-menu]");
    if (dropBtn && dropMenu) {
      dropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = dropMenu.hidden;
        dropMenu.hidden = !open;
        dropBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", () => {
        dropMenu.hidden = true;
        dropBtn.setAttribute("aria-expanded", "false");
      });
    }

    const mobileBtn = document.querySelector("[data-mobile-btn]");
    const mobileDrawer = document.querySelector("[data-mobile-drawer]");
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener("click", () => {
        const willOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !willOpen;
        mobileBtn.setAttribute("aria-expanded", String(willOpen));
      });
      mobileDrawer.querySelectorAll("[data-mobile-close]").forEach((a) => {
        a.addEventListener("click", () => {
          mobileDrawer.hidden = true;
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function initBillingToggle() {
    const buttons = document.querySelectorAll("[data-billing]");
    const amounts = document.querySelectorAll("[data-monthly]");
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

  function initScheduleTabs(openTrial) {
    const tabButtons = document.querySelectorAll("[data-shift-tab]");
    const metaEl = document.querySelector("[data-club-meta]");
    const listEl = document.querySelector("[data-schedule-list]");
    if (!tabButtons.length || !metaEl || !listEl) return;

    const renderShift = (shiftKey) => {
      const shift = CLUB_SCHEDULES[shiftKey];
      if (!shift) return;

      tabButtons.forEach((btn) => {
        const active = btn.dataset.shiftTab === shiftKey;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      metaEl.innerHTML = `
        <span>${shift.address}</span>
        <span>${shift.transit}</span>
      `;

      listEl.innerHTML = shift.sessions
        .map(
          (session) => `
          <div class="schedule-row">
            <span class="sched-time">${session.time}</span>
            <span class="sched-title">${session.title}</span>
            <span class="sched-coach">${session.coach}</span>
            <span class="sched-spots">${session.spots}</span>
            <button class="btn-reserve-mini" type="button" data-dynamic-trial="${session.title} (${session.time})">
              Reserve
            </button>
          </div>
        `
        )
        .join("");

      listEl.querySelectorAll("[data-dynamic-trial]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openTrial(btn.dataset.dynamicTrial);
        });
      });
    };

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => renderShift(btn.dataset.shiftTab));
    });

    renderShift("morning");
  }

  function initFaqAccordion() {
    document.querySelectorAll("[data-faq-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const panel = item.querySelector("[data-faq-panel]");
        const icon = btn.querySelector("[data-faq-icon]");
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!isOpen));
        panel.hidden = isOpen;
        icon.textContent = isOpen ? "+" : "\u2212";
      });
    });
  }

  function initTrialModal() {
    const backdrop = document.querySelector("[data-trial-backdrop]");
    const form = document.querySelector("[data-trial-form]");
    const successBox = document.querySelector("[data-trial-success]");
    const planInput = document.querySelector("[data-trial-plan]");

    if (!backdrop || !form || !successBox) {
      return () => {};
    }

    function openTrial(planName) {
      form.hidden = false;
      successBox.hidden = true;
      form.reset();
      if (planInput && planName) planInput.value = planName;
      backdrop.hidden = false;
    }

    document.querySelectorAll("[data-open-trial]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openTrial(el.dataset.openTrial || "3-Day Free Pass");
      });
    });

    document.querySelector("[data-trial-close]")?.addEventListener("click", () => {
      backdrop.hidden = true;
    });

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !backdrop.hidden) {
        backdrop.hidden = true;
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "Member").trim();
      const plan = String(data.get("plan") || "3-Day Free Pass");
      const slot = String(data.get("slot") || "");
      successBox.textContent = `${name}, your ${plan} for Fitness District Raj Nagar Extension (${slot}) is confirmed. Your 24/7 QR entry pass & free coffee bar voucher have been queued for WhatsApp.`;
      form.hidden = true;
      successBox.hidden = false;
    });

    return openTrial;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const openTrial = initTrialModal();
    initPinnedScrollExperience();
    initDropdownAndDrawer();
    initBillingToggle();
    initScheduleTabs(openTrial);
    initFaqAccordion();
  });
})();
