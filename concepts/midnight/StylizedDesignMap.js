(function (global) {
  "use strict";

  const MAP_PINS = [
    {
      id: "hq",
      isHQ: true,
      title: "Fitness District HQ",
      sub: "5,000 Sq. Ft. · Open 24/7",
      x: "50%",
      y: "62%",
      mx: "50%",
      my: "60%",
      delay: 0.0,
    },
    {
      id: "strength",
      isHQ: false,
      title: "Strength Arena",
      sub: "Olympic Racks & Calibrated Plates",
      x: "23%",
      y: "47%",
      mx: "23%",
      my: "43%",
      delay: 0.14,
    },
    {
      id: "hyrox",
      isHQ: false,
      title: "Hyrox Engine",
      sub: "25m Sprint Turf & Sleds",
      x: "77%",
      y: "47%",
      mx: "77%",
      my: "43%",
      delay: 0.26,
    },
    {
      id: "steam",
      isHQ: false,
      title: "M/F Steam & Showers",
      sub: "Separate Hot & Cold Suites",
      x: "24%",
      y: "79%",
      mx: "25%",
      my: "72%",
      delay: 0.38,
    },
    {
      id: "coffee",
      isHQ: false,
      title: "Free Coffee Bar",
      sub: "Espresso & Cold Brew 24/7",
      x: "76%",
      y: "79%",
      mx: "75%",
      my: "72%",
      delay: 0.5,
    },
  ];

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  class StylizedDesignMap {
    constructor(layerEl, mountEl, options = {}) {
      this.layerEl = layerEl;
      this.mountEl = mountEl;
      this.reducedMotion = Boolean(options.reducedMotion);
      this.pinNodes = [];
      this.shellEl = null;
      this.render();
    }

    render() {
      if (!this.mountEl) return;
      this.mountEl.innerHTML = `
        <div class="stylized-map-shell" data-map-shell>
          <!-- Bespoke Dark-Mode Stylized Vector District Map -->
          <svg class="map-vector-svg" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="fdMapRadar" cx="50%" cy="54%" r="54%">
                <stop offset="0%" stop-color="rgba(92, 241, 255, 0.22)" />
                <stop offset="42%" stop-color="rgba(85, 110, 220, 0.16)" />
                <stop offset="80%" stop-color="rgba(16, 22, 46, 0.25)" />
                <stop offset="100%" stop-color="rgba(6, 8, 16, 0.98)" />
              </radialGradient>
              <linearGradient id="fdCorridorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="rgba(92, 241, 255, 0.08)" />
                <stop offset="50%" stop-color="rgba(255, 213, 121, 0.45)" />
                <stop offset="100%" stop-color="rgba(255, 94, 126, 0.18)" />
              </linearGradient>
              <linearGradient id="fdPinIridescent" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFDB17" />
                <stop offset="52%" stop-color="#FF5E7E" />
                <stop offset="100%" stop-color="#5CF1FF" />
              </linearGradient>
            </defs>

            <rect width="1200" height="640" fill="#070A15" />

            <!-- Architectural Isometric Urban Parcels -->
            <g fill="rgba(26, 35, 68, 0.34)" stroke="rgba(130, 152, 214, 0.12)" stroke-width="1">
              <polygon points="150,150 320,120 350,235 180,265" />
              <polygon points="390,115 560,92 585,200 415,225" />
              <polygon points="645,96 840,120 820,235 628,208" />
              <polygon points="880,130 1065,165 1035,280 855,246" />
              <polygon points="145,320 355,285 385,435 170,470" />
              <polygon points="435,275 765,275 745,445 455,445" fill="rgba(42, 56, 114, 0.35)" stroke="rgba(92, 241, 255, 0.28)" />
              <polygon points="825,295 1055,330 1020,485 795,450" />
              <polygon points="220,515 510,485 535,585 245,610" />
              <polygon points="615,485 955,505 930,605 595,585" />
            </g>

            <!-- Stylized Arterial Roads & Sector Grid -->
            <g stroke="rgba(132, 154, 218, 0.2)" stroke-width="2" fill="none">
              <path d="M-40 165 L1240 420" />
              <path d="M-40 315 L1240 570" />
              <path d="M-40 475 L1240 245" />
              <path d="M120 -30 L420 670" />
              <path d="M360 -30 L640 670" />
              <path d="M620 -30 L880 670" />
              <path d="M890 -30 L1130 670" />
            </g>

            <!-- Primary NH-58 / Raj Nagar Extension Elevated Corridor -->
            <path d="M-40 520 Q420 340 600 348 T1240 170" stroke="url(#fdCorridorGrad)" stroke-width="4.5" fill="none" />
            <path d="M180 660 Q480 410 600 348 T980 -20" stroke="rgba(92, 241, 255, 0.24)" stroke-width="2.5" stroke-dasharray="6 8" fill="none" />

            <!-- Radar Range Rings centered on Fitness District HQ -->
            <g transform="translate(600, 348)" fill="none">
              <circle r="92" stroke="rgba(92, 241, 255, 0.28)" stroke-width="1.2" stroke-dasharray="4 6" />
              <circle r="188" stroke="rgba(255, 213, 121, 0.18)" stroke-width="1.2" />
              <circle r="295" stroke="rgba(138, 162, 232, 0.14)" stroke-width="1" stroke-dasharray="8 8" />
              <line x1="-340" y1="0" x2="340" y2="0" stroke="rgba(92, 241, 255, 0.1)" stroke-width="1" />
              <line x1="0" y1="-260" x2="0" y2="260" stroke="rgba(92, 241, 255, 0.1)" stroke-width="1" />
            </g>

            <!-- Stylized Vector Corridor Labels -->
            <g font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing="2" fill="rgba(255, 255, 255, 0.42)">
              <text x="86" y="458" transform="rotate(-18 86 458)">NH-58 ELEVATED CORRIDOR</text>
              <text x="748" y="236" transform="rotate(-14 748 236)">HINDON GREENBELT</text>
              <text x="488" y="558">RAJ NAGAR EXTENSION · SECTOR GRID</text>
            </g>

            <rect width="1200" height="640" fill="url(#fdMapRadar)" />
          </svg>

          <!-- Map Top HUD -->
          <div class="map-hud-header">
            <div class="map-title-block">
              <p class="map-eyebrow">STAGE 02 · STYLIZED DISTRICT GRID</p>
              <h2>Fitness District &mdash; Raj Nagar Extension</h2>
            </div>
            <div class="map-coord-pill">28.7041&deg; N &middot; 77.4326&deg; E &middot; GHAZIABAD UP 201017</div>
          </div>

          <!-- Staggered Glowing Location & Zone Pins -->
          <div class="map-pins-layer">
            ${MAP_PINS.map((pin) => {
              const styleVars = `--pin-x:${pin.x};--pin-y:${pin.y};--pin-mx:${pin.mx};--pin-my:${pin.my};`;
              if (pin.isHQ) {
                return `
                  <div class="map-pin-node is-hq" data-map-pin data-delay="${pin.delay}" style="${styleVars}">
                    <div class="pin-tag">
                      <strong>${pin.title}</strong>
                      <span>${pin.sub}</span>
                    </div>
                    <svg width="46" height="58" viewBox="0 0 46 58" fill="none" aria-hidden="true">
                      <path d="M23 2C11.4 2 2 11.4 2 23C2 37.8 23 56 23 56C23 56 44 37.8 44 23C44 11.4 34.6 2 23 2Z" fill="url(#fdPinIridescent)" />
                      <circle cx="23" cy="22" r="14" fill="#0B0F1E" />
                      <!-- Bespoke Fitness District FD emblem inside map pin -->
                      <path d="M16 16H23.5V19H19.5V21H22.8V24H19.5V28H16V16Z" fill="#FFD579" />
                      <path d="M24.5 16H27.4C30.4 16 32 18 32 22C32 26 30.4 28 27.4 28H24.5V16ZM27.4 18.8V25.2C28.8 25.2 29.3 24.1 29.3 22C29.3 19.9 28.8 18.8 27.4 18.8Z" fill="#FFFFFF" />
                    </svg>
                    <span class="pin-ripple"></span>
                    <span class="pin-ripple r2"></span>
                  </div>
                `;
              }
              return `
                <div class="map-pin-node" data-map-pin data-delay="${pin.delay}" style="${styleVars}">
                  <div class="pin-tag">
                    <strong>${pin.title}</strong>
                    <span>${pin.sub}</span>
                  </div>
                  <svg width="26" height="34" viewBox="0 0 26 34" fill="none" aria-hidden="true">
                    <path d="M13 1C6.4 1 1 6.4 1 13C1 21.5 13 33 13 33C13 33 25 21.5 25 13C25 6.4 19.6 1 13 1Z" fill="#131A33" stroke="#5CF1FF" stroke-width="1.8" />
                    <circle cx="13" cy="13" r="4.5" fill="#FF5E7E" />
                  </svg>
                  <span class="pin-ripple"></span>
                </div>
              `;
            }).join("")}
          </div>

          <!-- Map Bottom Legend -->
          <div class="map-footer-bar">
            <div class="map-legend-pill">
              <span class="legend-dot"></span>
              <span><strong>Fitness District</strong> &middot; Raj Nagar Ext., Ghaziabad &middot; Open 24/7</span>
            </div>
            <div class="map-legend-pill">
              <span>Free Parking &middot; Biometric Entry &middot; 5,000 Sq. Ft.</span>
            </div>
          </div>
        </div>
      `;

      this.shellEl = this.mountEl.querySelector("[data-map-shell]");
      this.pinNodes = Array.from(this.mountEl.querySelectorAll("[data-map-pin]"));
    }

    /**
     * @param {number} enterProgress 0..1 across Stage 2 (40%-65% master timeline)
     * @param {number} exitBlurProgress 0..1 blurring & receding behind Stage 3 iPhone (65%-74%)
     * @param {boolean} isMobile responsive motion bounds
     */
    update(enterProgress, exitBlurProgress, isMobile = false) {
      if (!this.layerEl || !this.shellEl) return;

      const enter = clamp(enterProgress, 0, 1);
      const exit = clamp(exitBlurProgress, 0, 1);

      if (enter <= 0.005 || exit >= 0.995) {
        this.layerEl.style.opacity = "0";
        this.layerEl.style.visibility = "hidden";
        this.layerEl.classList.remove("is-interactive");
        return;
      }

      this.layerEl.style.visibility = "visible";
      this.layerEl.classList.toggle("is-interactive", enter > 0.35 && exit < 0.35);

      // Camera zoom-out from magnified detail into stylized full district view
      const zoomIn = clamp(enter / 0.36, 0, 1);
      const easeZoom = 1 - Math.pow(1 - zoomIn, 3);
      const baseScale = (1.42 - easeZoom * 0.42) * (1 - exit * 0.14);
      const rotX = this.reducedMotion ? 0 : (1 - easeZoom) * (isMobile ? 10 : 18) + exit * 6;
      const layerOpacity = clamp(zoomIn * 1.15, 0, 1) * clamp(1 - exit * 0.84, 0.16, 1);
      const blurPx = this.reducedMotion ? 0 : exit * 14;

      this.layerEl.style.opacity = layerOpacity.toFixed(3);
      this.layerEl.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "none";
      this.shellEl.style.transform = `translate3d(0, 0, ${(-exit * 140).toFixed(1)}px) scale(${baseScale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg)`;

      // Staggered pin drop animations (0.20 .. 0.85 of enterProgress)
      const dropPhase = clamp((enter - 0.16) / 0.68, 0, 1);
      this.pinNodes.forEach((node) => {
        const delay = Number(node.dataset.delay || 0);
        const localT = clamp((dropPhase - delay) / 0.42, 0, 1);
        const pop = this.reducedMotion ? localT : easeOutBack(localT);
        const dropY = (1 - localT) * -32;
        const scale = 0.35 + pop * 0.65;
        node.style.opacity = clamp(localT * 1.4, 0, 1).toFixed(3);
        node.style.transform = `translate(-50%, calc(-100% + ${dropY.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      });
    }
  }

  global.FitnessDistrict = global.FitnessDistrict || {};
  global.FitnessDistrict.StylizedDesignMap = StylizedDesignMap;
})(window);
