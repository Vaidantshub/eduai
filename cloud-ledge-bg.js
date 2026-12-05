/* ======================================================================
 *  Cloud Ledge Full-Viewport Night Scene Background (cloud-ledge-bg.js)
 *  Lightweight vanilla adaptation of CloudLedgeHero for EDUAI Layer 0:
 *  sky.webp drifting cloud sea, screen-blended mist, cliff.webp foreground
 *  with swaying utility pole wires, breathing warm laptop pool of light,
 *  subtle grain/vignette, and pointer parallax.
 * ====================================================================== */
(function initCloudLedgeBackground() {
  "use strict";

  const root = document.getElementById("cloud-ledge-bg");
  if (!root) return;

  const ART_W = 1536;
  const ART_H = 1024;
  const BLEED = 28;
  const LAPTOP = { x: 634, y: 686 };
  const WIRES = [
    [417, 357, -40, 402, 34],
    [471, 344, -40, 380, 30],
  ];
  const IMG_BASE = "https://kedhar-components.pages.dev/cloud-ledge-hero/";

  /**
   * Computes cover-fit art placement inside viewport w x h with BLEED overhang.
   * On narrow screens (< 600px) frames around the designer and laptop glow.
   */
  function computeBox(w, h) {
    const s = Math.max((w + 2 * BLEED) / ART_W, (h + 2 * BLEED) / ART_H);
    const aw = ART_W * s;
    const ah = ART_H * s;
    const y = h + BLEED - ah;
    let x = w < 600 ? w * 0.6 - LAPTOP.x * s : (w - aw) / 2;
    x = Math.min(-BLEED, Math.max(w + BLEED - aw, x));
    return { s, x, y, w: aw, h: ah };
  }

  function makeLayer() {
    const el = document.createElement("div");
    el.className = "cle-bg-layer";
    return el;
  }

  function makeImg(src, cls) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    if (cls) img.className = cls;
    img.addEventListener("error", () => {
      img.style.opacity = "0";
    });
    return img;
  }

  // Build scene DOM
  const skyLayer = makeLayer();
  const drift = document.createElement("div");
  drift.className = "cle-bg-drift";
  const skyImg = makeImg(IMG_BASE + "sky.webp");
  drift.appendChild(skyImg);
  skyLayer.appendChild(drift);

  const mist = document.createElement("div");
  mist.className = "cle-bg-mist";
  mist.appendChild(document.createElement("i"));
  mist.appendChild(document.createElement("i"));

  const landLayer = makeLayer();
  const cliffImg = makeImg(IMG_BASE + "cliff.webp");
  landLayer.appendChild(cliffImg);

  const svgNS = "http://www.w3.org/2000/svg";
  const wiresSvg = document.createElementNS(svgNS, "svg");
  wiresSvg.setAttribute("class", "cle-bg-wires");
  wiresSvg.setAttribute("viewBox", "0 0 " + ART_W + " " + ART_H);
  wiresSvg.setAttribute("preserveAspectRatio", "none");
  const swayGroup = document.createElementNS(svgNS, "g");
  swayGroup.setAttribute("class", "cle-bg-sway");
  WIRES.forEach(([x1, y1, x2, y2, sag]) => {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("pathLength", "1");
    path.setAttribute(
      "d",
      "M" + x1 + " " + y1 + " Q" + (x1 + x2) / 2 + " " + ((y1 + y2) / 2 + sag * 2) + " " + x2 + " " + y2
    );
    swayGroup.appendChild(path);
  });
  wiresSvg.appendChild(swayGroup);
  landLayer.appendChild(wiresSvg);

  const glow = document.createElement("div");
  glow.className = "cle-bg-glow";
  glow.appendChild(document.createElement("i"));
  glow.appendChild(document.createElement("b"));
  landLayer.appendChild(glow);

  const grain = document.createElement("div");
  grain.className = "cle-bg-grain";

  const vig = document.createElement("div");
  vig.className = "cle-bg-vig";

  root.replaceChildren(skyLayer, mist, landLayer, grain, vig);

  function layout() {
    const w = root.clientWidth || window.innerWidth || 1280;
    const h = root.clientHeight || window.innerHeight || 800;
    const box = computeBox(w, h);
    const imgW = Math.round(box.w);
    const imgH = Math.round(box.h);
    const glowD = 520 * box.s;

    [skyLayer, landLayer].forEach((layer) => {
      layer.style.left = box.x.toFixed(2) + "px";
      layer.style.top = box.y.toFixed(2) + "px";
      layer.style.width = box.w.toFixed(2) + "px";
      layer.style.height = box.h.toFixed(2) + "px";
    });
    [skyImg, cliffImg].forEach((img) => {
      img.style.width = imgW + "px";
      img.style.height = imgH + "px";
    });
    glow.style.left = (LAPTOP.x * box.s - glowD / 2).toFixed(2) + "px";
    glow.style.top = (LAPTOP.y * box.s - glowD / 2).toFixed(2) + "px";
    glow.style.width = glowD.toFixed(2) + "px";
    glow.style.height = glowD.toFixed(2) + "px";
  }

  layout();
  root.setAttribute("data-ready", "true");

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(layout).observe(root);
  }
  window.addEventListener("resize", layout, { passive: true });
  window.addEventListener("orientationchange", layout, { passive: true });

  // Pointer parallax (skipped automatically under reduced motion)
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      if (!pointer.active) {
        pointer.x = (root.clientWidth || window.innerWidth) / 2;
        pointer.y = (root.clientHeight || window.innerHeight) / 2;
      }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    },
    { passive: true }
  );
  document.addEventListener("mouseleave", () => {
    pointer.active = false;
    pointer.tx = (root.clientWidth || window.innerWidth) / 2;
    pointer.ty = (root.clientHeight || window.innerHeight) / 2;
  });

  let prev = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = now - prev;
    prev = now;
    if (document.hidden) return;

    const ease = 1 - Math.pow(1 - 0.07, Math.min(dt, 64) / 16.67);
    const w = root.clientWidth || window.innerWidth || 1;
    const h = root.clientHeight || window.innerHeight || 1;
    if (!pointer.active) {
      pointer.tx = w / 2;
      pointer.ty = h / 2;
    }
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;

    const ax = pointer.active ? (pointer.x / w) * 2 - 1 : 0;
    const ay = pointer.active ? (pointer.y / h) * 2 - 1 : 0;
    skyLayer.style.transform =
      "translate3d(" + (-ax * 6).toFixed(2) + "px," + (-ay * 4).toFixed(2) + "px,0)";
    landLayer.style.transform =
      "translate3d(" + (-ax * 20).toFixed(2) + "px," + (-ay * 11).toFixed(2) + "px,0)";
  }
  requestAnimationFrame(tick);
})();
