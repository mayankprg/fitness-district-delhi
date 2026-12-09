(function (global) {
  "use strict";

  const FEATURES = [
    {
      id: "sanctuary",
      indexChip: "01 / 04 · RAJ NAGAR EXT.",
      metricChip: "5,000 SQ. FT. · OPEN 24/7",
      kicker: "FITNESS DISTRICT PASS · RAJ NAGAR EXTENSION",
      kickerCaps: true,
      title: "Ghaziabad&rsquo;s 24/7 fitness sanctuary",
      sub: "Calibrated Olympic racks, Hyrox turf sled lane, and zero-wait evening capacity in Raj Nagar Extension.",
      image: "../assets/hero-gym.jpg",
      alt: "Fitness District 5,000 sq. ft. strength floor in Raj Nagar Extension",
      ctaLabel: "TRY FOR FREE",
      trialPlan: "3-Day Free Pass",
    },
    {
      id: "arena",
      indexChip: "02 / 04 · CONDITIONING",
      metricChip: "25M HYROX TURF · BIOMETRIC",
      kicker: "Train any hour · Open 24/7",
      kickerCaps: false,
      title: "5,000+ Sq. Ft.",
      sub: "Competition Olympic squat racks, 25m prowler sled turf, Concept2 SkiErgs, and round-the-clock biometric access.",
      image: "../assets/conditioning-turf.jpg",
      alt: "Fitness District 25m Hyrox conditioning turf and sled lane",
      ctaLabel: "TRY FOR FREE",
      trialPlan: "5,000 Sq. Ft. Floor Tour",
    },
    {
      id: "steam",
      indexChip: "03 / 04 · WET RECOVERY",
      metricChip: "SEPARATE M/F SUITES",
      kicker: "Gender-specific suites",
      kickerCaps: false,
      title: "Steam &amp; Showers",
      sub: "Dedicated men&rsquo;s and women&rsquo;s cedar steam rooms with instant hot &amp; cold shower suites included in every plan.",
      image: "../assets/recovery-suite.jpg",
      alt: "Fitness District separate gender-specific steam room and hot cold showers",
      ctaLabel: "TRY FOR FREE",
      trialPlan: "Recovery Suite Access",
    },
    {
      id: "coffee",
      indexChip: "04 / 04 · MEMBER BAR",
      metricChip: "ALWAYS ON THE HOUSE",
      kicker: "Always on the house",
      kickerCaps: false,
      title: "Free Coffee Bar",
      sub: "Freshly pulled double-shot espresso, Americano, and slow-steeped cold brew before or after every 24/7 training session.",
      image: "../assets/coffee-bar.jpg",
      alt: "Fitness District complimentary member espresso and cold brew bar",
      ctaLabel: "TRY FOR FREE",
      trialPlan: "Free Coffee + Day Pass",
    },
  ];

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  class SpatialFeatureCarousel {
    constructor(layerEl, mountEl, options = {}) {
      this.layerEl = layerEl;
      this.mountEl = mountEl;
      this.blurNode = document.getElementById("motion-blur-filter");
      this.reducedMotion = Boolean(options.reducedMotion);
      this.cards = [];
      this.activeIndex = 0;
      this.render();
    }

    render() {
      if (!this.mountEl) return;
      this.mountEl.innerHTML = FEATURES.map(
        (item, idx) => `
        <article class="spatial-feature-card" data-feature-card="${idx}">
          <div class="spatial-card-media" data-feature-media>
            <img src="${item.image}" alt="${item.alt}" />
            <div class="spatial-card-scrim"></div>
            <div class="spatial-motion-streak" data-motion-streak></div>
          </div>
          <div class="spatial-card-fg" data-feature-fg>
            <div class="spatial-card-top-row">
              <span class="spatial-index-chip">${item.indexChip}</span>
              <span class="spatial-metric-chip">${item.metricChip}</span>
            </div>
            <div class="spatial-card-copy">
              <p class="hero-kicker ${item.kickerCaps ? "is-caps" : ""}">${item.kicker}</p>
              ${
                idx === 0
                  ? `<h1 class="hero-headline">${item.title}</h1>`
                  : `<h2 class="hero-headline">${item.title}</h2>`
              }
              <p class="hero-sub">${item.sub}</p>
            </div>
            <div class="spatial-card-bottom">
              <button class="btn-cult-white" type="button" data-open-trial="${item.trialPlan}">
                <span>${item.ctaLabel}</span>
              </button>
              <a class="btn-glass-ghost" href="#passes">VIEW PASSES</a>
            </div>
          </div>
        </article>
      `
      ).join("");

      this.cards = Array.from(this.mountEl.querySelectorAll("[data-feature-card]")).map((el) => ({
        el,
        media: el.querySelector("[data-feature-media]"),
        img: el.querySelector("img"),
        fg: el.querySelector("[data-feature-fg]"),
        streak: el.querySelector("[data-motion-streak]"),
      }));
    }

    /**
     * @param {number} stageProgress 0..1 across Stage 1 (0%-40% master timeline)
     * @param {number} zoomOutProgress 0..1 pulling backward into Stage 2 map (40%-48%)
     * @param {number} velocity px/s scroll velocity from ScrollTrigger
     * @param {boolean} isMobile responsive constraint flag
     */
    update(stageProgress, zoomOutProgress, velocity = 0, isMobile = false) {
      if (!this.layerEl || !this.cards.length) return;

      const total = this.cards.length;
      const cursor = clamp(stageProgress, 0, 1) * (total - 1);
      this.activeIndex = Math.round(cursor);

      // Compute directional motion blur from turn midpoint + scroll velocity
      const fractional = Math.abs(cursor - Math.round(cursor));
      const turnPulse = Math.sin(clamp(fractional * 2, 0, 1) * Math.PI);
      const velocityNorm = clamp(Math.abs(velocity) / 2600, 0, 1);
      const blurAmount = this.reducedMotion ? 0 : clamp(turnPulse * 6.5 + velocityNorm * 5.5, 0, 11);

      if (this.blurNode) {
        this.blurNode.setAttribute("stdDeviation", `${blurAmount.toFixed(2)} ${(blurAmount * 0.08).toFixed(2)}`);
      }

      // Layer zoom-out retreat into Stage 2 map center
      const retreat = clamp(zoomOutProgress, 0, 1);
      if (retreat > 0.99) {
        this.layerEl.style.opacity = "0";
        this.layerEl.style.visibility = "hidden";
      } else {
        this.layerEl.style.visibility = "visible";
        const layerScale = 1 - retreat * 0.72;
        const layerZ = -retreat * 760;
        const layerRotX = retreat * 16;
        const layerOpacity = clamp(1 - Math.pow(retreat, 1.35) * 1.05, 0, 1);
        this.layerEl.style.opacity = layerOpacity.toFixed(3);
        this.layerEl.style.transform = `translate3d(0, 0, ${layerZ.toFixed(1)}px) scale(${layerScale.toFixed(4)}) rotateX(${layerRotX.toFixed(2)}deg)`;
      }

      const maxAngle = this.reducedMotion ? 16 : isMobile ? 42 : 66;
      const slideXSpread = isMobile ? 28 : 40;
      const depthBack = isMobile ? 190 : 300;

      this.cards.forEach((card, i) => {
        const delta = i - cursor;
        const absDelta = Math.abs(delta);
        const visible = absDelta < 1.15 && retreat < 0.98;
        const isCurrent = absDelta < 0.36 && retreat < 0.35;

        card.el.classList.toggle("is-interactive", isCurrent);

        if (!visible) {
          card.el.style.opacity = "0";
          card.el.style.transform = "translate3d(0, 0, -400px) scale(0.85)";
          return;
        }

        const rotY = -delta * maxAngle;
        const rotX = delta * (this.reducedMotion ? 0 : 7);
        const tx = delta * slideXSpread;
        const tz = -absDelta * depthBack;
        const scale = 1 - absDelta * 0.14;
        const cardOpacity = clamp(1 - Math.pow(absDelta, 1.4) * 1.12, 0, 1);

        card.el.style.opacity = cardOpacity.toFixed(3);
        card.el.style.transform = `translate3d(${tx.toFixed(2)}%, 0, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.el.style.zIndex = String(10 - Math.round(absDelta * 5));

        // Foreground & background depth parallax
        if (card.img) {
          const bgShift = -delta * (isMobile ? 12 : 24);
          const bgScale = 1.08 + (1 - Math.min(1, absDelta)) * 0.04;
          card.img.style.transform = `translate3d(${bgShift.toFixed(1)}px, 0, 0) scale(${bgScale.toFixed(3)})`;
        }

        if (card.fg) {
          const fgShift = delta * (isMobile ? 14 : 30);
          card.fg.style.transform = `translate3d(${fgShift.toFixed(1)}px, 0, 56px)`;
        }

        if (card.media) {
          card.media.style.filter = blurAmount > 0.45 && absDelta < 0.9 ? "url(#spatial-motion-blur)" : "none";
        }

        if (card.streak) {
          const streakOpacity = blurAmount > 0.6 ? clamp(blurAmount / 15, 0, 0.55) : 0;
          card.streak.style.opacity = streakOpacity.toFixed(3);
          card.streak.style.transform = `translateX(${(delta * -35).toFixed(1)}%)`;
        }
      });
    }
  }

  global.FitnessDistrict = global.FitnessDistrict || {};
  global.FitnessDistrict.SpatialFeatureCarousel = SpatialFeatureCarousel;
  global.FitnessDistrict.FEATURES = FEATURES;
})(window);
