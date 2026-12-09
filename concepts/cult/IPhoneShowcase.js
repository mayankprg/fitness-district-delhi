(function (global) {
  "use strict";

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  class IPhoneShowcase {
    constructor(layerEl, mountEl, options = {}) {
      this.layerEl = layerEl;
      this.mountEl = mountEl;
      this.reducedMotion = Boolean(options.reducedMotion);
      this.inertiaY = 0;
      this.deviceEl = null;
      this.sheenEl = null;
      this.screens = [];
      this.flowSteps = [];
      this.floatCards = [];
      this.render();
    }

    render() {
      if (!this.mountEl) return;
      this.mountEl.innerHTML = `
        <div class="iphone-showcase-grid">
          <!-- Editorial Copy & Live Flow Tracker -->
          <div class="iphone-editorial">
            <p class="iphone-stage-kicker">STAGE 03 · FITNESS DISTRICT DIGITAL KEY</p>
            <h2>Your 24/7 club pass, class tracker &amp; coffee bar in one tap</h2>
            <p class="iphone-editorial-sub">
              Unlock biometric 24/7 entry to our 5,000 sq. ft. Raj Nagar Extension floor, reserve coached Hyrox &amp; Barbell batches, and track every PR.
            </p>

            <div class="iphone-flow-steps">
              <div class="flow-step-item is-active" data-flow-step="0">
                <span class="flow-step-num">01</span>
                <div class="flow-step-text">
                  <strong>Coached Class Booking</strong>
                  <span>Reserve Barbell Foundations, Hyrox Engine &amp; Combat batches</span>
                </div>
              </div>
              <div class="flow-step-item" data-flow-step="1">
                <span class="flow-step-num">02</span>
                <div class="flow-step-text">
                  <strong>Live Floor &amp; Workout Telemetry</strong>
                  <span>Monitor PRs, live floor crowd meter, steam &amp; espresso status</span>
                </div>
              </div>
              <div class="flow-step-item" data-flow-step="2">
                <span class="flow-step-num">03</span>
                <div class="flow-step-text">
                  <strong>24/7 Biometric QR Entry</strong>
                  <span>Instant turnstile access, M/F steam &amp; complimentary coffee bar</span>
                </div>
              </div>
            </div>

            <div class="iphone-cta-row">
              <button class="btn-cult-white" type="button" data-open-trial="24/7 Digital Key Trial">
                <span>GET 3-DAY PASS</span>
              </button>
              <a class="btn-glass-ghost" href="#passes">COMPARE PASSES</a>
            </div>
          </div>

          <!-- 3D iPhone Stage + Floating Spatial UI Cards -->
          <div class="iphone-3d-stage">
            <div class="spatial-float-card pos-tl" data-float-card="0" data-depth="1.1">
              <span class="float-eyebrow">MEMBER RATING</span>
              <strong>4.9 &#9733; Top Rated Club</strong>
              <span class="float-sub">Raj Nagar Ext. &middot; 380+ Reviews</span>
            </div>

            <div class="spatial-float-card pos-tr" data-float-card="1" data-depth="-1.25">
              <span class="float-eyebrow">BIOMETRIC PASS</span>
              <strong>Open 24/7 / 365 Entry</strong>
              <span class="float-sub">Zero-wait 5,000 sq. ft. floor</span>
            </div>

            <div class="spatial-float-card pos-bl" data-float-card="2" data-depth="1.3">
              <span class="float-eyebrow">RECOVERY SUITES</span>
              <strong>Separate M/F Steam</strong>
              <span class="float-sub">Hot &amp; cold contrast showers</span>
            </div>

            <div class="spatial-float-card pos-br" data-float-card="3" data-depth="-1.05">
              <span class="float-eyebrow">COMPLIMENTARY FUEL</span>
              <strong>Free Member Coffee Bar</strong>
              <span class="float-sub">Espresso &amp; cold brew 24/7</span>
            </div>

            <div class="iphone-device-3d" data-iphone-device>
              <span class="iphone-btn-side iphone-btn-vol-up" aria-hidden="true"></span>
              <span class="iphone-btn-side iphone-btn-vol-dn" aria-hidden="true"></span>
              <span class="iphone-btn-side iphone-btn-power" aria-hidden="true"></span>

              <div class="iphone-chassis">
                <div class="iphone-sheen" data-iphone-sheen aria-hidden="true"></div>
                <div class="iphone-screen">
                  <div class="dynamic-island" aria-hidden="true">
                    <span class="island-lens"></span>
                  </div>
                  <div class="iphone-statusbar">
                    <span>9:41</span>
                    <span>5G &bull; 24/7</span>
                  </div>

                  <div class="iphone-screens-viewport">
                    <!-- Screen 1: Class Booking -->
                    <div class="app-screen" data-app-screen="0">
                      <div class="app-screen-brand">
                        <strong>Fitness District</strong>
                        <span class="app-badge-live">BATCHES</span>
                      </div>
                      <div class="app-card">
                        <p class="app-card-title">Raj Nagar Ext. Schedule</p>
                        <p class="app-card-meta">5,000 Sq. Ft. &middot; Coached Batches</p>
                      </div>
                      <div class="app-slot-row">
                        <div>
                          <strong>06:00 Barbell Foundations</strong>
                          <span>Coach Vikram Rathore</span>
                        </div>
                        <span class="app-spot-pill">3 LEFT</span>
                      </div>
                      <div class="app-slot-row">
                        <div>
                          <strong>07:30 Hyrox Engine 60</strong>
                          <span>Coach Ananya Nair</span>
                        </div>
                        <span class="app-spot-pill">2 LEFT</span>
                      </div>
                      <div class="app-slot-row">
                        <div>
                          <strong>19:00 Metabolic Sled &amp; Erg</strong>
                          <span>Coach Devansh Kapoor</span>
                        </div>
                        <span class="app-spot-pill">2 LEFT</span>
                      </div>
                      <div class="app-cta-mini">Book Session &rarr;</div>
                    </div>

                    <!-- Screen 2: Workout Tracking & Recovery -->
                    <div class="app-screen" data-app-screen="1">
                      <div class="app-screen-brand">
                        <strong>Fitness District</strong>
                        <span class="app-badge-live">LIVE FLOOR</span>
                      </div>
                      <div class="app-kpi-grid">
                        <div class="app-kpi-box">
                          <strong>165 kg</strong>
                          <span>Squat PR Logged</span>
                        </div>
                        <div class="app-kpi-box">
                          <strong>3:48</strong>
                          <span>Hyrox 1K Split</span>
                        </div>
                      </div>
                      <div class="app-card">
                        <p class="app-card-title">Floor Crowd Meter: 14 / 60</p>
                        <p class="app-card-meta">Zero rack wait &middot; 12 Olympic Platforms Open</p>
                      </div>
                      <div class="app-slot-row">
                        <div>
                          <strong>M/F Cedar Steam Suite</strong>
                          <span>Hot &amp; Cold Contrast Active</span>
                        </div>
                        <span class="app-spot-pill">READY</span>
                      </div>
                      <div class="app-slot-row">
                        <div>
                          <strong>Free Espresso Bar</strong>
                          <span>Double-Shot &amp; Cold Brew</span>
                        </div>
                        <span class="app-spot-pill">&#8377;0</span>
                      </div>
                      <div class="app-cta-mini">Sync Workout Log</div>
                    </div>

                    <!-- Screen 3: Membership Access / 24/7 Digital Key -->
                    <div class="app-screen" data-app-screen="2">
                      <div class="app-screen-brand">
                        <strong>Fitness District</strong>
                        <span class="app-badge-live">ELITE PASS</span>
                      </div>
                      <div class="app-qr-card">
                        <div class="app-qr-frame" aria-hidden="true">
                          <div class="qr-scan-line"></div>
                          <svg width="76" height="76" viewBox="0 0 24 24" fill="#090C26">
                            <rect x="2" y="2" width="7" height="7" rx="1" />
                            <rect x="4" y="4" width="3" height="3" fill="#FFF" />
                            <rect x="15" y="2" width="7" height="7" rx="1" />
                            <rect x="17" y="4" width="3" height="3" fill="#FFF" />
                            <rect x="2" y="15" width="7" height="7" rx="1" />
                            <rect x="4" y="17" width="3" height="3" fill="#FFF" />
                            <rect x="11" y="4" width="2" height="5" />
                            <rect x="11" y="11" width="5" height="2" />
                            <rect x="15" y="15" width="3" height="3" />
                            <rect x="19" y="17" width="3" height="5" />
                            <rect x="11" y="18" width="2" height="4" />
                          </svg>
                        </div>
                        <p class="app-card-title">24/7 Biometric QR Key</p>
                        <p class="app-card-meta">Raj Nagar Ext. &middot; Steam + Free Coffee</p>
                      </div>
                      <div class="app-cta-mini">Active &middot; Scan at Gate</div>
                    </div>
                  </div>

                  <div class="iphone-home-bar" aria-hidden="true"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      this.deviceEl = this.mountEl.querySelector("[data-iphone-device]");
      this.sheenEl = this.mountEl.querySelector("[data-iphone-sheen]");
      this.screens = Array.from(this.mountEl.querySelectorAll("[data-app-screen]"));
      this.flowSteps = Array.from(this.mountEl.querySelectorAll("[data-flow-step]"));
      this.floatCards = Array.from(this.mountEl.querySelectorAll("[data-float-card]"));
    }

    /**
     * @param {number} stageProgress 0..1 across Stage 3 (65%-95% master timeline)
     * @param {number} velocity scroll velocity for rotational inertia
     * @param {boolean} isMobile responsive motion scale
     */
    update(stageProgress, velocity = 0, isMobile = false) {
      if (!this.layerEl || !this.deviceEl) return;

      const p = clamp(stageProgress, 0, 1);

      if (p <= 0.004) {
        this.layerEl.style.opacity = "0";
        this.layerEl.style.visibility = "hidden";
        this.layerEl.classList.remove("is-interactive");
        return;
      }

      this.layerEl.style.visibility = "visible";
      this.layerEl.classList.toggle("is-interactive", p > 0.08);

      // Entrance curve (0 .. 0.22)
      const enterT = clamp(p / 0.22, 0, 1);
      const easeOut = 1 - Math.pow(1 - enterT, 3);
      this.layerEl.style.opacity = clamp(easeOut * 1.1, 0, 1).toFixed(3);

      // Smooth rotational inertia synced with velocity
      const targetInertia = this.reducedMotion ? 0 : clamp(velocity / 260, -9, 9);
      this.inertiaY += (targetInertia - this.inertiaY) * 0.16;

      // Multi-phase 3D tilt across showcase (0..1)
      const angleAmp = this.reducedMotion ? 0 : isMobile ? 13 : 22;
      const tiltY = Math.sin((p - 0.15) * Math.PI * 1.35) * -angleAmp + this.inertiaY;
      const tiltX = this.reducedMotion ? 0 : (1 - easeOut) * 18 + Math.cos(p * Math.PI * 1.2) * 5;
      const translateY = (1 - easeOut) * 65;
      const scale = 0.86 + easeOut * 0.14;

      this.deviceEl.style.opacity = clamp(easeOut * 1.25, 0, 1).toFixed(3);
      this.deviceEl.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;

      // Specular sheen sweep across titanium bezel & glass
      if (this.sheenEl) {
        const sheenX = -65 + p * 145;
        this.sheenEl.style.transform = `translateX(${sheenX.toFixed(1)}%) rotate(10deg)`;
      }

      // Cycle 3 screen flows across 0.12 .. 0.96
      const flowCursor = clamp((p - 0.12) / 0.84, 0, 1) * 2; // 0..2 across 3 screens
      const activeScreenIdx = Math.round(flowCursor);

      this.screens.forEach((screenEl, idx) => {
        const dist = Math.abs(idx - flowCursor);
        const vis = clamp(1 - dist * 1.95, 0, 1);
        const shiftY = (idx - flowCursor) * 18;
        const sc = 0.95 + vis * 0.05;
        screenEl.style.opacity = vis.toFixed(3);
        screenEl.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      });

      this.flowSteps.forEach((stepEl, idx) => {
        stepEl.classList.toggle("is-active", idx === activeScreenIdx);
      });

      // Floating Spatial UI Cards pop out with staggered entrance + 3D parallax
      this.floatCards.forEach((cardEl, idx) => {
        const startAt = 0.16 + idx * 0.1;
        const localT = clamp((p - startAt) / 0.24, 0, 1);
        const popEase = 1 - Math.pow(1 - localT, 3);
        const depthFactor = Number(cardEl.dataset.depth || 1);
        const parX = this.reducedMotion ? 0 : (tiltY * -0.9) * depthFactor;
        const parY = this.reducedMotion ? 0 : (1 - popEase) * 22 + Math.sin(p * Math.PI * 2 + idx) * 5;
        const zPop = (60 + idx * 14) * popEase;

        cardEl.style.opacity = popEase.toFixed(3);
        cardEl.style.transform = `translate3d(${parX.toFixed(1)}px, ${parY.toFixed(1)}px, ${zPop.toFixed(1)}px) scale(${(0.84 + popEase * 0.16).toFixed(3)})`;
      });
    }
  }

  global.FitnessDistrict = global.FitnessDistrict || {};
  global.FitnessDistrict.IPhoneShowcase = IPhoneShowcase;
})(window);
