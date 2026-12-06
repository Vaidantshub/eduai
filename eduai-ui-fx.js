/* ======================================================================
 *  EDUAI Interactive FX & Component Runtime (eduai-ui-fx.js)
 *  Zero-dependency browser implementations of:
 *   1. mountElectricLogo — Plasma filament lightning emblem for Hero & Navbar
 *   2. mountLatticeLoader — 3x3 / 4x4 thinking wave + live stopwatch + marks
 *   3. mountVoiceOrb — WebGL simplex-noise audio-reactive Voice Powered Orb
 *   4. mountPromptBar — Composer with @ sources, / commands, model & effort sparks
 * ====================================================================== */
(function (window) {
  "use strict";

  const REDUCED_MOTION = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const NAV = typeof navigator !== "undefined" ? navigator : {};
  const IS_LOW_SPEC = Boolean((NAV.hardwareConcurrency && NAV.hardwareConcurrency <= 4) || (NAV.deviceMemory && NAV.deviceMemory <= 4));
  const CAP_DPR = (cap = 1.5) => (IS_LOW_SPEC ? 1 : Math.min(window.devicePixelRatio || 1, cap));

  // ── 1. ElectricLogo ──────────────────────────────────────────────────
  function mountElectricLogo(container, opts = {}) {
    if (!container) return null;
    const {
      color = "#ecc7ff",
      glowColor = "#ad6dff",
      scale = 0.72,
      strands = 4,
      interactive = true
    } = opts;

    const canvas = document.createElement("canvas");
    canvas.className = "electric-logo-canvas";
    canvas.style.cssText = "display:block;width:100%;height:100%;pointer-events:auto;";
    container.replaceChildren(canvas);

    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return { destroy() {} };

    // Normalized lightning bolt polygon (from ElectricLogo BOLT viewBox 0..64)
    const BOLT_PTS = [
      [39, 3], [12, 37], [29, 37], [25, 61], [52, 27], [35, 27]
    ];

    let w = 64;
    let h = 64;
    let dpr = 1;
    let raf = 0;
    let dead = false;
    let t = 0;
    const pointer = { x: 0, y: 0, over: false, pulse: 0 };

    function resize() {
      w = Math.max(24, container.clientWidth || 64);
      h = Math.max(24, container.clientHeight || 64);
      dpr = CAP_DPR(1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onMove(e) {
      if (!interactive) return;
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.over = true;
    }
    function onDown(e) {
      if (!interactive) return;
      onMove(e);
      pointer.pulse = 1;
    }
    function onLeave() {
      pointer.over = false;
    }

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerleave", onLeave);

    let ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    }
    let io = null;
    let onScreen = true;
    resize();

    let prev = performance.now();
    let lastDraw = 0;
    function frame(now) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden || !onScreen) return;
      // Throttle idle navbar bolt to ~24fps; full speed on hover/pulse
      if (!pointer.over && pointer.pulse <= 0 && (now - lastDraw) < (IS_LOW_SPEC ? 45 : 32)) return;
      lastDraw = now;
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;
      const motion = REDUCED_MOTION() ? 0.15 : 1;
      t += dt * 2.4 * motion;
      pointer.pulse = Math.max(0, pointer.pulse - dt * 2.2);

      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      const count = Math.max(1, Math.min(6, strands));
      for (let s = count - 1; s >= 0; s--) {
        const isCore = s === 0;
        const amp = (Math.min(w, h) / 64) * (isCore ? 0.45 : 1.1 + s * 0.45);
        traceBolt(isCore ? 0.65 : 1.15, s * 1.9, amp);
        if (!isCore) {
          // Fast soft halo stroke without Canvas2D shadowBlur CPU cost
          ctx.strokeStyle = glowColor;
          ctx.globalAlpha = Math.max(0.15, 0.42 - s * 0.08);
          ctx.lineWidth = Math.max(2.2, w * 0.045);
          ctx.stroke();
        } else {
          ctx.strokeStyle = glowColor;
          ctx.globalAlpha = 0.28 + pointer.pulse * 0.2;
          ctx.lineWidth = Math.max(3.6, w * 0.09);
          ctx.stroke();
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.98;
          ctx.lineWidth = Math.max(1.5, w * 0.03);
          ctx.stroke();
          ctx.fillStyle = "rgba(173, 109, 255, 0.18)";
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver((es) => { onScreen = es.some((x) => x.isIntersecting); });
      io.observe(container);
    }
    raf = requestAnimationFrame(frame);

    return {
      destroy() {
        dead = true;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointerleave", onLeave);
      }
    };
  }

  // ── 2. LatticeLoader ─────────────────────────────────────────────────
  const LATTICE_PATTERNS = {
    arrow: { 3: { cells: [1, 2, 3, 0, 1, 2, 1, 2, 3], loop: 7.2, scale: 1 } },
    dots: { 3: { cells: [0, 1, 2, 0, 1, 2, 0, 1, 2], loop: 3, scale: 2.4 } },
    ripple: { 3: { cells: [2, 1, 2, 1, 0, 1, 2, 1, 2], loop: 4.8, scale: 1.5 } },
    spiral: { 3: { cells: [0, 1, 2, 7, 8, 3, 6, 5, 4], loop: 9, scale: 1.2, lit: 0.35 } },
    orbit: {
      3: { cells: [0, 1, 2, 7, null, 3, 6, 5, 4], loop: 8, scale: 1.2 },
      4: { cells: [0, 1, 2, 3, 11, null, null, 4, 10, null, null, 5, 9, 8, 7, 6], loop: 6, scale: 1.2, lit: 0.45 }
    },
    sweep: { 4: { cells: [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 5, 6], loop: 5, scale: 1, lit: 0.45 } },
    pulse: { 4: { cells: [2, 1, 1, 2, 1, 0, 0, 1, 1, 0, 0, 1, 2, 1, 1, 2], loop: 2.4, scale: 2.5, lit: 0.45 } }
  };
  const LATTICE_MARKS = {
    3: { done: [2, 3, 5, 7], error: [0, 2, 4, 6, 8] },
    4: { done: [7, 8, 10, 13], error: [0, 3, 5, 6, 9, 10, 12, 15] }
  };

  function fmtDs(ds) {
    return ds < 600
      ? (ds / 10).toFixed(1) + "s"
      : Math.floor(ds / 600) + "m " + ((ds % 600) / 10).toFixed(1) + "s";
  }

  function mountLatticeLoader(container, opts = {}) {
    if (!container) return null;
    const {
      label = "Thinking",
      doneLabel = "Done in",
      errorLabel = "Failed after",
      status: initStatus = "working",
      pattern = "orbit",
      grid = 3,
      shape = "round",
      color = "#f4f4f5",
      doneColor = "#22c55e",
      errorColor = "#ef4444",
      cellSize = 7,
      gap = 3,
      fontSize = 15,
      step = 90,
      idleOpacity = 0.16,
      glow = true,
      glowColor = "",
      showTimer = true,
      elapsed = null
    } = opts;

    const n = grid === 4 ? 4 : 3;
    const pat = (LATTICE_PATTERNS[pattern] && LATTICE_PATTERNS[pattern][n]) || LATTICE_PATTERNS.orbit[n];
    const marks = LATTICE_MARKS[n];
    const d = step * pat.scale;
    const cycle = Math.round(pat.loop * d);

    const root = document.createElement("span");
    root.setAttribute("role", "status");
    root.className = "lattice-loader";
    root.setAttribute("data-status", initStatus);
    root.setAttribute("data-shape", shape);
    if (glow) root.setAttribute("data-glow", "");
    root.style.setProperty("--ll-n", String(n));
    root.style.setProperty("--ll-cell", cellSize + "px");
    root.style.setProperty("--ll-gap", gap + "px");
    root.style.setProperty("--ll-font", fontSize + "px");
    root.style.setProperty("--ll-color", color);
    root.style.setProperty("--ll-mark", initStatus === "error" ? errorColor : doneColor);
    root.style.setProperty("--ll-idle", String(idleOpacity));
    root.style.setProperty("--ll-glow", glowColor || color);
    root.style.setProperty("--ll-mark-glow", glowColor || (initStatus === "error" ? errorColor : doneColor));
    root.style.setProperty("--ll-cycle", cycle + "ms");

    const gridEl = document.createElement("span");
    gridEl.className = "lattice-loader__grid";
    gridEl.setAttribute("aria-hidden", "true");

    const runLayer = document.createElement("span");
    runLayer.className = "lattice-loader__layer lattice-loader__run";
    const markLayer = document.createElement("span");
    markLayer.className = "lattice-loader__layer lattice-loader__mark";

    const markCells = [];
    pat.cells.forEach((unit, i) => {
      const c = document.createElement("span");
      c.className = "lattice-loader__cell";
      if (unit == null) c.setAttribute("data-hole", "");
      else {
        if (pat.lit && pat.lit !== 0.62) c.setAttribute("data-lit", String(Math.round(pat.lit * 100)));
        c.style.animationDelay = Math.round(unit * d) + "ms";
      }
      runLayer.appendChild(c);

      const mc = document.createElement("span");
      mc.className = "lattice-loader__cell";
      if (marks[initStatus === "error" ? "error" : "done"].includes(i)) mc.setAttribute("data-on", "");
      markCells.push(mc);
      markLayer.appendChild(mc);
    });

    gridEl.appendChild(runLayer);
    gridEl.appendChild(markLayer);

    const labelWrap = document.createElement("span");
    labelWrap.className = "lattice-loader__label";
    labelWrap.setAttribute("aria-hidden", "true");
    const states = [
      ["working", label],
      ["done", doneLabel],
      ["error", errorLabel]
    ];
    const textEls = {};
    states.forEach(([key, txt]) => {
      const sp = document.createElement("span");
      sp.className = "lattice-loader__text";
      if (initStatus === key) sp.setAttribute("data-active", "");
      sp.textContent = txt;
      textEls[key] = sp;
      labelWrap.appendChild(sp);
    });

    let timerEl = null;
    if (showTimer) {
      timerEl = document.createElement("span");
      timerEl.className = "lattice-loader__timer";
      timerEl.setAttribute("aria-hidden", "true");
      timerEl.textContent = elapsed != null ? fmtDs(Math.round(elapsed * 10)) : "0.0s";
    }

    const srEl = document.createElement("span");
    srEl.className = "lattice-loader__sr";
    srEl.textContent = label + ", in progress";

    root.appendChild(gridEl);
    root.appendChild(labelWrap);
    if (timerEl) root.appendChild(timerEl);
    root.appendChild(srEl);
    container.replaceChildren(root);

    let ds = elapsed != null ? Math.round(elapsed * 10) : 0;
    let intervalId = 0;
    const startedAt = performance.now();

    function stopClock() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = 0;
      }
    }

    if (initStatus === "working" && elapsed == null) {
      intervalId = setInterval(() => {
        ds = Math.floor((performance.now() - startedAt) / 100);
        if (timerEl) timerEl.textContent = fmtDs(ds);
      }, 100);
    }

    return {
      el: root,
      getElapsedSec() {
        return Math.max(0.1, Number(((performance.now() - startedAt) / 1000).toFixed(1)));
      },
      setStatus(nextStatus, nextElapsedSec) {
        if (nextStatus !== "working") stopClock();
        if (nextElapsedSec != null && timerEl) {
          timerEl.textContent = fmtDs(Math.round(nextElapsedSec * 10));
        }
        root.setAttribute("data-status", nextStatus);
        const isErr = nextStatus === "error";
        const markColor = isErr ? errorColor : doneColor;
        root.style.setProperty("--ll-mark", markColor);
        root.style.setProperty("--ll-mark-glow", glowColor || markColor);
        const onSet = marks[isErr ? "error" : "done"];
        markCells.forEach((mc, i) => {
          if (onSet.includes(i)) mc.setAttribute("data-on", "");
          else mc.removeAttribute("data-on");
        });
        Object.keys(textEls).forEach((k) => {
          if (k === nextStatus) textEls[k].setAttribute("data-active", "");
          else textEls[k].removeAttribute("data-active");
        });
        srEl.textContent = (nextStatus === "done" ? doneLabel : errorLabel) + " " + (timerEl ? timerEl.textContent : "");
      },
      destroy() {
        stopClock();
      }
    };
  }

  // ── 3. VoicePoweredOrb (Raw WebGL Shader + Web Audio Analyser) ──────
  function mountVoiceOrb(container, opts = {}) {
    if (!container) return null;
    const {
      hue = 0,
      voiceSensitivity = 1.5,
      maxRotationSpeed = 1.2,
      maxHoverIntensity = 0.8,
      onVoiceDetected
    } = opts;

    const canvas = document.createElement("canvas");
    canvas.className = "voice-orb-canvas";
    canvas.style.cssText = "display:block;width:100%;height:100%;border-radius:inherit;";
    container.replaceChildren(canvas);

    let gl = null;
    try {
      const candidate = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
      if (candidate && typeof candidate.createShader === "function") gl = candidate;
    } catch (e) {}

    const vertSrc = `
      precision highp float;
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;
    const fragSrc = `
      precision highp float;
      uniform float iTime;
      uniform vec3 iResolution;
      uniform float hue;
      uniform float hover;
      uniform float rot;
      uniform float hoverIntensity;
      varying vec2 vUv;

      vec3 rgb2yiq(vec3 c) {
        return vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(0.596, -0.274, -0.322)), dot(c, vec3(0.211, -0.523, 0.312)));
      }
      vec3 yiq2rgb(vec3 c) {
        return vec3(c.x + 0.956 * c.y + 0.621 * c.z, c.x - 0.272 * c.y - 0.647 * c.z, c.x - 1.106 * c.y + 1.703 * c.z);
      }
      vec3 adjustHue(vec3 color, float hueDeg) {
        float hueRad = hueDeg * 3.14159265 / 180.0;
        vec3 yiq = rgb2yiq(color);
        float cosA = cos(hueRad);
        float sinA = sin(hueRad);
        return yiq2rgb(vec3(yiq.x, yiq.y * cosA - yiq.z * sinA, yiq.y * sinA + yiq.z * cosA));
      }
      vec3 hash33(vec3 p3) {
        p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
        p3 += dot(p3, p3.yxz + 19.19);
        return -1.0 + 2.0 * fract(vec3(p3.x + p3.y, p3.x + p3.z, p3.y + p3.z) * p3.zyx);
      }
      float snoise3(vec3 p) {
        const float K1 = 0.333333333;
        const float K2 = 0.166666667;
        vec3 i = floor(p + (p.x + p.y + p.z) * K1);
        vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);
        vec3 e = step(vec3(0.0), d0 - d0.yzx);
        vec3 i1 = e * (1.0 - e.zxy);
        vec3 i2 = 1.0 - e.zxy * (1.0 - e);
        vec3 d1 = d0 - (i1 - K2);
        vec3 d2 = d0 - (i2 - K1);
        vec3 d3 = d0 - 0.5;
        vec4 h = max(0.6 - vec4(dot(d0, d0), dot(d1, d1), dot(d2, d2), dot(d3, d3)), 0.0);
        vec4 n = h * h * h * h * vec4(dot(d0, hash33(i)), dot(d1, hash33(i + i1)), dot(d2, hash33(i + i2)), dot(d3, hash33(i + 1.0)));
        return dot(vec4(31.316), n);
      }
      vec4 extractAlpha(vec3 c) {
        float a = max(max(c.r, c.g), c.b);
        return vec4(c / (a + 1e-5), a);
      }
      float light1(float i, float a, float d) { return i / (1.0 + d * a); }
      float light2(float i, float a, float d) { return i / (1.0 + d * d * a); }

      void main() {
        vec2 center = iResolution.xy * 0.5;
        float size = min(iResolution.x, iResolution.y);
        vec2 uv = ((vUv * iResolution.xy) - center) / size * 2.0;
        float s = sin(rot); float c = cos(rot);
        uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
        uv.x += hover * hoverIntensity * 0.1 * sin(uv.y * 10.0 + iTime);
        uv.y += hover * hoverIntensity * 0.1 * sin(uv.x * 10.0 + iTime);

        vec3 color1 = adjustHue(vec3(0.611765, 0.262745, 0.996078), hue);
        vec3 color2 = adjustHue(vec3(0.298039, 0.760784, 0.913725), hue);
        vec3 color3 = adjustHue(vec3(0.062745, 0.078431, 0.600000), hue);

        float ang = atan(uv.y, uv.x);
        float len = length(uv);
        float invLen = len > 0.0 ? 1.0 / len : 0.0;
        float n0 = snoise3(vec3(uv * 0.65, iTime * 0.5)) * 0.5 + 0.5;
        float r0 = mix(mix(0.6, 1.0, 0.4), mix(0.6, 1.0, 0.6), n0);
        float d0 = distance(uv, (r0 * invLen) * uv);
        float v0 = light1(1.0, 10.0, d0) * smoothstep(r0 * 1.05, r0, len);
        float cl = cos(ang + iTime * 2.0) * 0.5 + 0.5;
        float a = -iTime;
        float d = distance(uv, vec2(cos(a), sin(a)) * r0);
        float v1 = light2(1.5, 5.0, d) * light1(1.0, 50.0, d0);
        float v2 = smoothstep(1.0, mix(0.6, 1.0, n0 * 0.5), len);
        float v3 = smoothstep(0.6, mix(0.6, 1.0, 0.5), len);
        vec3 col = clamp((mix(color3, mix(color1, color2, cl), v0) + v1) * v2 * v3, 0.0, 1.0);
        vec4 outC = extractAlpha(col);
        gl_FragColor = vec4(outC.rgb * outC.a, outC.a);
      }
    `;

    let program = null;
    let uniforms = null;
    if (gl) {
      function compile(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      }
      const vs = compile(gl.VERTEX_SHADER, vertSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.useProgram(program);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        uniforms = {
          iTime: gl.getUniformLocation(program, "iTime"),
          iResolution: gl.getUniformLocation(program, "iResolution"),
          hue: gl.getUniformLocation(program, "hue"),
          hover: gl.getUniformLocation(program, "hover"),
          rot: gl.getUniformLocation(program, "rot"),
          hoverIntensity: gl.getUniformLocation(program, "hoverIntensity")
        };
      } else {
        gl = null;
      }
    }

    const ctx2d = !gl ? canvas.getContext && canvas.getContext("2d") : null;
    let audioCtx = null;
    let analyser = null;
    let micSrc = null;
    let stream = null;
    let freqData = null;
    let voiceActive = false;
    let currentRot = 0;
    let raf = 0;
    let dead = false;
    let manualPulse = 0;

    let onScreenOrb = true;
    let ioOrb = null;
    if (typeof IntersectionObserver === "function") {
      ioOrb = new IntersectionObserver((es) => { onScreenOrb = es.some((x) => x.isIntersecting); });
      ioOrb.observe(container);
    }

    function resize() {
      const w = Math.max(80, container.clientWidth || 160);
      const h = Math.max(80, container.clientHeight || 160);
      const dpr = CAP_DPR(1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    }

    async function startVoice() {
      stopVoice();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        voiceActive = true;
        return false;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
        });
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        if (audioCtx.state === "suspended") await audioCtx.resume();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.3;
        micSrc = audioCtx.createMediaStreamSource(stream);
        micSrc.connect(analyser);
        freqData = new Uint8Array(analyser.frequencyBinCount);
        voiceActive = true;
        return true;
      } catch (e) {
        voiceActive = false;
        return false;
      }
    }

    function stopVoice() {
      voiceActive = false;
      try {
        if (stream) stream.getTracks().forEach((tr) => tr.stop());
        if (micSrc) micSrc.disconnect();
        if (analyser) analyser.disconnect();
        if (audioCtx && audioCtx.state !== "closed") audioCtx.close();
      } catch (e) {}
      stream = micSrc = analyser = audioCtx = freqData = null;
      if (onVoiceDetected) onVoiceDetected(false, 0);
    }

    function getLevel() {
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) {
          const v = freqData[i] / 255;
          sum += v * v;
        }
        return Math.min(Math.sqrt(sum / freqData.length) * voiceSensitivity * 3.0, 1);
      }
      return voiceActive ? Math.min(1, 0.28 + manualPulse * 0.5) : manualPulse;
    }

    let ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    }
    resize();

    let prev = performance.now();
    let lastOrbDraw = 0;
    function tick(now) {
      if (dead) return;
      raf = requestAnimationFrame(tick);
      if (document.hidden || !onScreenOrb) return;
      if (!voiceActive && manualPulse <= 0.01 && (now - lastOrbDraw) < (IS_LOW_SPEC ? 42 : 30)) return;
      lastOrbDraw = now;
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;
      manualPulse = Math.max(0, manualPulse - dt * 1.4);

      const level = voiceActive || manualPulse > 0 ? getLevel() : 0;
      if (onVoiceDetected) onVoiceDetected(level > 0.1, level);

      const rotSpeed = 0.3 + level * maxRotationSpeed * 2.0;
      if (!REDUCED_MOTION() && (level > 0.04 || voiceActive)) {
        currentRot += dt * rotSpeed;
      } else if (!REDUCED_MOTION()) {
        currentRot += dt * 0.18;
      }

      if (gl && uniforms) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uniforms.iTime, now * 0.001);
        gl.uniform3f(uniforms.iResolution, canvas.width, canvas.height, canvas.width / Math.max(1, canvas.height));
        gl.uniform1f(uniforms.hue, hue);
        gl.uniform1f(uniforms.hover, Math.min(level * 2.0, 1.0));
        gl.uniform1f(uniforms.rot, currentRot);
        gl.uniform1f(uniforms.hoverIntensity, Math.min(level * maxHoverIntensity * 0.8, maxHoverIntensity));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (ctx2d) {
        const w = canvas.width;
        const h = canvas.height;
        const r = Math.min(w, h) * 0.38 * (1 + level * 0.14);
        ctx2d.clearRect(0, 0, w, h);
        const grad = ctx2d.createRadialGradient(w / 2, h / 2, r * 0.35, w / 2, h / 2, r * 1.2);
        grad.addColorStop(0, "rgba(76, 194, 233, 0.25)");
        grad.addColorStop(0.55, "rgba(156, 67, 254, 0.85)");
        grad.addColorStop(1, "rgba(16, 20, 153, 0)");
        ctx2d.fillStyle = grad;
        ctx2d.beginPath();
        ctx2d.arc(w / 2, h / 2, r * 1.15, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }
    raf = requestAnimationFrame(tick);

    return {
      startVoice,
      stopVoice,
      pulse(amt = 0.6) {
        manualPulse = Math.max(manualPulse, amt);
      },
      destroy() {
        dead = true;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (ioOrb) ioOrb.disconnect();
        stopVoice();
        if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }

  // ── 3b. ElectricBorder (WebGL2 Crackling Electric Border Shader)
  function mountElectricBorder(el, opts = {}) {
    if (!el) return null;
    const {
      color = "#7df9ff",
      glowColor = "#5667ff",
      speed = 1,
      chaos = 0.45,
      spread = 0.55,
      thickness = 1.5,
      strands = 3,
      glow = 0.65,
      intensity = 0.85,
      arcs = 1,
      flicker = 0.45,
      borderRadius = 16,
      offset = 0,
      interactive = true,
      cursorRadius = 90
    } = opts;

    el.classList.add("electric-border");
    el.style.borderRadius = `${borderRadius}px`;

    const canvas = document.createElement("canvas");
    canvas.className = "electric-border__canvas";
    const MARGIN = 64;
    canvas.style.top = `${-MARGIN}px`;
    canvas.style.left = `${-MARGIN}px`;
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    const ARCS = 4;
    const PULSES = 3;
    const PIXEL_BUDGET = IS_LOW_SPEC ? 900000 : 1800000;
    const SURGE_SPEED = 560;
    const HALF_PI = Math.PI / 2;

    const parseRgb = (hex) => {
      const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || "").trim());
      if (!m) return [0.49, 0.98, 1];
      const f = m[1].length === 3 ? m[1].replace(/./g, (d) => d + d) : m[1];
      return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
    };
    const baseRgb = parseRgb(color);
    const coreRgb = baseRgb.map((c) => c + (1 - c) * 0.55);
    const glowRgb = glowColor ? parseRgb(glowColor) : baseRgb;

    let gl = null;
    let progInfo = null;
    try {
      gl = canvas.getContext && canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "default"
      });
    } catch (_) {
      gl = null;
    }

    if (gl) {
      const VERT = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0); }`;
      const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform float uRatio;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRadius;
uniform vec3 uParam;
uniform float uPerimeter;
uniform vec4 uCells;
uniform vec2 uSoft;
uniform float uTime;
uniform float uPower;
uniform float uReveal;
uniform vec3 uHover;
uniform float uHoverRadius;
uniform vec4 uPulses[${PULSES}];
uniform vec3 uCore;
uniform vec3 uGlowColor;
uniform float uIntensity;
uniform float uGlow;
uniform float uThickness;
uniform float uStrands;
uniform float uChaos;
uniform float uSpread;
uniform float uFlicker;
uniform vec4 uArcEnds[${ARCS}];
uniform vec4 uArcShape[${ARCS}];
out vec4 fragColor;
uint scramble(uint x){x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;return x;}
vec2 slant(uint x,uint y,uint s){uint h=scramble(x*0x8da6b343u+y*0xd8163841u+s*0xcb1ab31fu);return vec2(uvec2(h,h>>8u)&255u)/127.5-1.0;}
vec2 ring(vec2 p,float period,uint seed){
  vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.0-15.0)+10.0);
  float du=30.0*f.x*f.x*(f.x*(f.x-2.0)+1.0);
  uint x0=uint(mod(i.x,period)),x1=uint(mod(i.x+1.0,period)),y0=uint(i.y+65536.0);
  vec2 ga=slant(x0,y0,seed),gb=slant(x1,y0,seed),gc=slant(x0,y0+1u,seed),gd=slant(x1,y0+1u,seed);
  float va=dot(ga,f),vb=dot(gb,f-vec2(1.0,0.0)),vc=dot(gc,f-vec2(0.0,1.0)),vd=dot(gd,f-vec2(1.0,1.0)),k=va-vb-vc+vd;
  return vec2(va+u.x*(vb-va)+u.y*(vc-va)+u.x*u.y*k,ga.x+u.x*(gb.x-ga.x)+u.y*(gc.x-ga.x)+u.x*u.y*(ga.x-gb.x-gc.x+gd.x)+du*(vb-va+u.y*k));
}
float wobble(float x,uint seed){return ring(vec2(x,0.5),1048576.0,seed).x;}
vec2 frameAt(vec2 p){
  vec2 q=abs(p)-max(uHalf-uRadius,0.0);
  float d=length(max(q,0.0))+min(max(q.x,q.y),0.0)-uRadius,quarter=uPerimeter*0.25;
  vec2 v=abs(p)-uParam.xy;
  float t=v.x>0.0&&v.y>0.0?uParam.x+uParam.z*atan(v.x,v.y):(v.x>v.y?uParam.x+1.5707963*uParam.z+uParam.y-abs(p.y):abs(p.x));
  t=clamp(t,0.0,quarter);
  float s=p.x>=0.0?(p.y<0.0?t:2.0*quarter-t):(p.y<0.0?4.0*quarter-t:2.0*quarter+t);
  return vec2(s,d);
}
vec2 glowShape(float l,float sp,float w){float x=abs(l),y=abs(sp);return vec2(exp(-x*x/(w*w*0.5))+exp(-y/(w*2.2))*0.6,exp(-y/(w*4.5))*0.5);}
void addArc(vec2 p,vec4 ends,vec4 info,float t,inout vec3 light,inout float energy){
  if(info.y<0.002)return;
  vec2 ab=ends.zw-ends.xy;float len=max(length(ab),1.0);vec2 dir=ab/len,rel=p-ends.xy;
  float along=dot(rel,dir),side=dot(rel,vec2(-dir.y,dir.x)),margin=abs(info.x)+(0.6+uChaos)*(2.0+len*0.08)+uThickness*12.0+10.0;
  if(along<-margin||along>len+margin||abs(side)>margin)return;
  float u=clamp(along/len,0.0,1.0),taper=sin(3.14159265*u),settle=smoothstep(0.0,0.15,u)*smoothstep(1.0,0.85,u);
  float bendSlope=3.14159265/len*cos(3.14159265*u)*settle,beyond=max(-along,0.0)+max(along-len,0.0);
  for(int c=0;c<2;c++){
    uint seed=uint(info.z*131.0)+uint(c)*29u+7u;
    float jag=0.0,jagSlope=0.0,wave=max(len*0.3,14.0),weight=(0.6+uChaos)*(1.5+len*0.05)*(c==0?1.0:1.5);
    for(int o=0;o<3;o++){vec2 n=ring(vec2(along/wave+info.z*3.0,t*(1.4+float(o)*1.1)),1048576.0,seed+uint(o));jag+=n.x*weight;jagSlope+=n.y*weight/wave;wave*=0.42;weight*=0.4;}
    float offset=(info.x+jag)*taper,offsetSlope=(info.x+jag)*bendSlope+jagSlope*taper*settle,across=(side-offset)/sqrt(1.0+offsetSlope*offsetSlope);
    float w=uThickness*(c==0?0.9:0.6);vec2 g=glowShape(length(vec2(beyond,across)),length(vec2(beyond,across)),w);float k=info.y*(c==0?1.0:0.45);
    light+=(uCore*g.x+uGlowColor*g.y*uGlow)*k;energy+=(g.x+g.y*uGlow)*k;
  }
}
void main(){
  vec2 p=vec2(gl_FragCoord.x/uRatio,uSize.y-gl_FragCoord.y/uRatio),frame=frameAt(p-uCenter);
  float s=frame.x,d=frame.y,t=uTime,energy=0.0;vec3 light=vec3(0.0);
  float along=min(s,uPerimeter-s),front=uReveal*(uPerimeter*0.5+80.0);
  float shown=smoothstep(front,front-70.0,along)*uPower,flare=uReveal<1.0?exp(-pow((along-front+30.0)/26.0,2.0))*uPower:0.0;
  vec2 toHover=p-uHover.xy;float heat=uHover.z*exp(-dot(toHover,toHover)/(uHoverRadius*uHoverRadius)),surge=0.0;
  for(int i=0;i<${PULSES};i++){vec4 pulse=uPulses[i];if(pulse.z<=0.0)continue;float gap=min(abs(s-pulse.x),uPerimeter-abs(s-pulse.x)),wave=(gap-pulse.y*${SURGE_SPEED}.0)/46.0;surge+=exp(-wave*wave)*pulse.z*exp(-pulse.y*1.2);}
  heat=min(heat*0.7+surge*0.8+flare*0.6,1.2);
  float frameFade=smoothstep(0.0,14.0,min(min(p,uSize-p).x,min(p,uSize-p).y)),edge=abs(d),inward=d<0.0?exp(d/14.0):1.0;
  float bloom=(exp(-edge/3.0)*0.1+exp(-edge/16.0)*0.05*inward)*uGlow*(1.0+heat*0.6)*shown;
  light+=uGlowColor*bloom;energy+=bloom;
  float bendAmp=uSpread*16.0*(1.0+heat*0.35),rippleAmp=uSpread*6.0*(1.0+heat*0.3),crinkleAmp=uChaos*4.5*(1.0+heat*0.3);
  float squeeze=min(1.0,34.0/max((bendAmp+rippleAmp)*1.6+crinkleAmp,1e-3));
  bendAmp*=squeeze;rippleAmp*=squeeze;crinkleAmp*=squeeze;
  float reach=(bendAmp*1.9+rippleAmp+crinkleAmp*1.6)*1.3+uThickness*14.0+8.0;
  if(edge<reach&&shown>0.0){
    float fade=smoothstep(reach,reach*0.55,edge),count=min(uStrands+heat*1.2,6.0),slopeScale=1.0/uPerimeter;
    for(int i=0;i<6;i++){
      float fi=float(i);if(fi>=ceil(count))break;
      float present=clamp(count-fi,0.0,1.0),lead=i==0?1.0:0.0,range=mix(1.35+fi*0.18,0.7,lead),x=s*slopeScale;
      uint seed=uint(i)*7u+3u;
      vec2 a=ring(vec2(x*uCells.x,t*0.7+fi*3.1),uCells.x,seed),b=ring(vec2(x*uCells.y,t*1.9+fi*1.7),uCells.y,seed+1u);
      vec2 c=ring(vec2(x*uCells.z,t*4.6+fi*0.9),uCells.z,seed+2u),e=ring(vec2(x*uCells.w,t*6.8),uCells.w,seed+3u);
      float drift=lead>0.5?0.0:wobble(fi*7.3,seed+9u)*2.5*uSpread;
      float offset=(a.x*bendAmp+b.x*rippleAmp)*range+(c.x+e.x*0.35)*crinkleAmp+drift;
      float slope=((a.y*uCells.x*bendAmp+b.y*uCells.y*rippleAmp)*range+(c.y*uCells.z+e.y*0.35*uCells.w)*crinkleAmp)*slopeScale;
      float across=(d-offset)/sqrt(1.0+slope*slope),spread=d-a.x*bendAmp*range-drift;
      float swell=0.5+0.5*ring(vec2(x*uSoft.y,t*2.0+fi*5.1),uSoft.y,seed+8u).x,w=uThickness*mix(0.55,1.0,lead)*(0.5+swell);
      float vis=mix(0.3+0.45*smoothstep(-0.25,0.2,ring(vec2(x*uSoft.x,t*0.5+fi*3.7),uSoft.x,seed+5u).x),1.0,lead);
      float spark=1.0-uFlicker*0.3*(0.5+0.5*wobble(t*13.0+fi*2.3,seed+6u)),weight=max(vis,heat*0.6)*spark*fade*present*(0.7+0.6*swell);
      vec2 g=glowShape(across,spread,w)*weight;g.y*=inward;
      float haze=uGlow*(1.0+heat*0.5);light+=uCore*g.x+uGlowColor*g.y*haze;energy+=g.x+g.y*haze;
    }
    light*=shown;energy*=shown;
  }
  for(int i=0;i<${ARCS};i++)addArc(p,uArcEnds[i],uArcShape[i],t,light,energy);
  float gain=uIntensity*(1.0+uFlicker*0.5*wobble(t*4.6+7.0,3u))*(1.0+heat*0.25)*1.4;
  light*=frameFade;energy*=frameFade;
  float alpha=1.0-exp(-energy*gain);vec3 col=1.0-exp(-light*gain);
  fragColor=vec4(clamp(col,0.0,alpha),alpha);
}`;
      const comp = (type, src) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
        return sh;
      };
      const vs = comp(gl.VERTEX_SHADER, VERT);
      const fs = comp(gl.FRAGMENT_SHADER, FRAG);
      const prog = vs && fs ? gl.createProgram() : null;
      if (prog) {
        gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        gl.deleteShader(vs); gl.deleteShader(fs);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          const uniforms = {};
          const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
          for (let i = 0; i < n; i++) {
            const info = gl.getActiveUniform(prog, i);
            if (info) uniforms[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(prog, info.name);
          }
          progInfo = { program: prog, uniforms };
        } else { gl.deleteProgram(prog); }
      }
    }

    if (!gl || !progInfo) {
      el.classList.add("electric-border--fallback");
      el.style.setProperty("--eb-color", color);
      return { wake() {}, destroy() { el.classList.remove("electric-border", "electric-border--fallback"); } };
    }

    const vao = gl.createVertexArray();
    const arcEnds = new Float32Array(ARCS * 4);
    const arcShape = new Float32Array(ARCS * 4);
    const pulseData = new Float32Array(PULSES * 4);
    const size = { width: 1, height: 1, ratio: 1 };
    const pointer = { x: 0, y: 0, over: false, near: false };
    const hover = { x: 0, y: 0, vx: 0, vy: 0, power: 0 };
    const sparks = [];
    const pulses = [];
    let path = { hx: 1, hy: 1, r: 0, vr: 0, ax: 1, ay: 1, quarter: 4, perimeter: 16 };
    let reveal = 0;
    let time = Math.random() * 100;
    let raf = 0;
    let last = 0;
    let dead = false;
    let visible = true;

    const roundBox = (x, y, hx, hy, r) => {
      const qx = Math.abs(x) - (hx - r), qy = Math.abs(y) - (hy - r);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    };
    const pathOf = (w, h, rad, off) => {
      const hx = Math.max(1, w / 2 + off), hy = Math.max(1, h / 2 + off);
      const r = Math.min(Math.min(hx, hy), Math.max(0, rad + off));
      const vr = Math.min(r + 48, Math.min(hx, hy)), ax = hx - vr, ay = hy - vr;
      const quarter = ax + ay + HALF_PI * vr;
      return { hx, hy, r, vr, ax, ay, quarter, perimeter: quarter * 4 };
    };
    const pointOn = (p, s) => {
      const u = ((s % p.perimeter) + p.perimeter) % p.perimeter;
      const part = Math.min(3, Math.floor(u / p.quarter));
      const rest = u - part * p.quarter;
      const local = part % 2 ? p.quarter - rest : rest;
      let x, y;
      if (local <= p.ax) { x = local; y = -p.hy; }
      else if (local <= p.ax + HALF_PI * p.vr) {
        const ang = p.vr > 0 ? (local - p.ax) / p.vr : 0;
        const dx = Math.sin(ang), dy = -Math.cos(ang);
        let lo = 0, hi = p.vr + p.r + 2;
        for (let k = 0; k < 16; k++) {
          const mid = (lo + hi) / 2;
          if (roundBox(p.ax + dx * mid, -p.ay + dy * mid, p.hx, p.hy, p.r) < 0) lo = mid; else hi = mid;
        }
        x = p.ax + dx * lo; y = -p.ay + dy * lo;
      } else { x = p.hx; y = -p.ay + (local - p.ax - HALF_PI * p.vr); }
      const px = x * (part >= 2 ? -1 : 1), py = y * (part === 1 || part === 2 ? -1 : 1);
      const nx = roundBox(px + 0.5, py, p.hx, p.hy, p.r) - roundBox(px - 0.5, py, p.hx, p.hy, p.r);
      const ny = roundBox(px, py + 0.5, p.hx, p.hy, p.r) - roundBox(px, py - 0.5, p.hx, p.hy, p.r);
      const len = Math.hypot(nx, ny) || 1;
      return { x: px, y: py, nx: nx / len, ny: ny / len };
    };
    const nearestOn = (p, x, y) => {
      const qx = Math.abs(x) - p.ax, qy = Math.abs(y) - p.ay;
      let t = qx > 0 && qy > 0 ? p.ax + p.vr * Math.atan2(qx, qy) : (qx > qy ? p.ax + HALF_PI * p.vr + p.ay - Math.abs(y) : Math.abs(x));
      t = Math.min(p.quarter, Math.max(0, t));
      return x >= 0 ? (y < 0 ? t : 2 * p.quarter - t) : (y < 0 ? 4 * p.quarter - t : 2 * p.quarter + t);
    };
    const resize = () => {
      const w = Math.max(1, el.offsetWidth || el.clientWidth || 320);
      const h = Math.max(1, el.offsetHeight || el.clientHeight || 88);
      const cw = w + MARGIN * 2, ch = h + MARGIN * 2;
      const ratio = Math.min(CAP_DPR(1.5), Math.sqrt(PIXEL_BUDGET / (cw * ch)));
      const pw = Math.max(1, Math.round(cw * ratio)), ph = Math.max(1, Math.round(ch * ratio));
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      canvas.style.width = `${cw}px`; canvas.style.height = `${ch}px`;
      size.width = w; size.height = h; size.ratio = pw / cw;
      path = pathOf(w, h, borderRadius, offset);
    };
    const spawnArc = (now, near) => {
      const span = Math.min(path.perimeter * 0.3, 60 + Math.random() * 90);
      const from = (near != null ? near : Math.random() * path.perimeter) - span * (0.2 + Math.random() * 0.6);
      const to = from + span;
      const a = pointOn(path, from), b = pointOn(path, to), mid = pointOn(path, (from + to) / 2);
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const bow = Math.min(MARGIN - 30, len * (0.14 + Math.random() * 0.16) + 5);
      return { ax: a.x, ay: a.y, bx: b.x, by: b.y, bow: ((-dy / len) * mid.nx + (dx / len) * mid.ny) >= 0 ? bow : -bow, seed: 1 + Math.random() * 60, born: now, life: 0.35 + Math.random() * 0.45 };
    };
    let lastDrawEb = 0;
    const frame = (now) => {
      raf = 0;
      if (dead || !visible || document.hidden) return;
      // Pace GPU shader cleanly: 30fps on low-spec or idle cursor, full FPS on hover/jolt
      const minGap = (IS_LOW_SPEC || (!pointer.near && pulses.length === 0)) ? 32 : 0;
      if (minGap > 0 && (now - lastDrawEb) < minGap) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastDrawEb = now;
      const reduced = REDUCED_MOTION();
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000 || 0));
      last = Math.max(last, now);
      time += dt * speed * (reduced ? 0.2 : 1);
      reveal = reduced ? 1 : Math.min(1, reveal + dt / 0.9);
      const engaged = interactive && pointer.near;
      if (engaged && hover.power < 0.01) { hover.x = pointer.x; hover.y = pointer.y; hover.vx = 0; hover.vy = 0; }
      hover.vx += ((pointer.x - hover.x) * 120 - hover.vx * 19) * dt;
      hover.vy += ((pointer.y - hover.y) * 120 - hover.vy * 19) * dt;
      hover.x += hover.vx * dt; hover.y += hover.vy * dt;
      hover.power += ((engaged ? 1 : 0) - hover.power) * (1 - Math.exp(-dt / (engaged ? 0.3 : 0.55)));
      for (let i = sparks.length - 1; i >= 0; i--) if (time - sparks[i].born > sparks[i].life) sparks.splice(i, 1);
      if (!reduced && reveal >= 1 && arcs > 0 && sparks.length < ARCS) {
        const ch = dt * speed * arcs;
        if (Math.random() < ch * 5 * hover.power) sparks.push(spawnArc(time, nearestOn(path, hover.x - size.width / 2, hover.y - size.height / 2)));
        else if (Math.random() < ch * (0.6 + path.perimeter / 2400)) sparks.push(spawnArc(time, null));
      }
      for (let i = 0; i < ARCS; i++) {
        const o = i * 4, sp = sparks[i];
        if (!sp) { arcShape[o + 1] = 0; continue; }
        const k = Math.min(1, Math.max(0, (time - sp.born) / sp.life));
        arcEnds[o] = sp.ax + size.width / 2 + MARGIN; arcEnds[o + 1] = sp.ay + size.height / 2 + MARGIN;
        arcEnds[o + 2] = sp.bx + size.width / 2 + MARGIN; arcEnds[o + 3] = sp.by + size.height / 2 + MARGIN;
        arcShape[o] = sp.bow; arcShape[o + 1] = Math.sin(Math.PI * k); arcShape[o + 2] = sp.seed;
      }
      for (let i = pulses.length - 1; i >= 0; i--) if (now - pulses[i].born > 2200) pulses.splice(i, 1);
      for (let i = 0; i < PULSES; i++) {
        const o = i * 4, pu = pulses[i];
        if (!pu) { pulseData[o + 2] = 0; continue; }
        pulseData[o] = pu.s; pulseData[o + 1] = (now - pu.born) / 1000; pulseData[o + 2] = 1;
      }
      const cw = size.width + MARGIN * 2, ch2 = size.height + MARGIN * 2, u = progInfo.uniforms;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(progInfo.program);
      gl.uniform2f(u.uSize, cw, ch2); gl.uniform1f(u.uRatio, size.ratio); gl.uniform2f(u.uCenter, cw / 2, ch2 / 2);
      gl.uniform2f(u.uHalf, path.hx, path.hy); gl.uniform1f(u.uRadius, path.r); gl.uniform3f(u.uParam, path.ax, path.ay, path.vr);
      gl.uniform1f(u.uPerimeter, path.perimeter);
      gl.uniform4f(u.uCells, Math.max(1, Math.round(path.perimeter / 75)), Math.max(2, Math.round(path.perimeter / 25)), Math.max(3, Math.round(path.perimeter / 9)), Math.max(4, Math.round(path.perimeter / 4)));
      gl.uniform2f(u.uSoft, Math.max(1, Math.round(path.perimeter / 150)), Math.max(1, Math.round(path.perimeter / 50)));
      gl.uniform1f(u.uTime, time); gl.uniform1f(u.uPower, 1); gl.uniform1f(u.uReveal, reveal);
      gl.uniform3f(u.uHover, hover.x + MARGIN, hover.y + MARGIN, interactive ? hover.power : 0);
      gl.uniform1f(u.uHoverRadius, cursorRadius); gl.uniform4fv(u.uPulses, pulseData);
      gl.uniform3fv(u.uCore, coreRgb); gl.uniform3fv(u.uGlowColor, glowRgb);
      gl.uniform1f(u.uIntensity, intensity); gl.uniform1f(u.uGlow, glow); gl.uniform1f(u.uThickness, thickness);
      gl.uniform1f(u.uStrands, strands); gl.uniform1f(u.uChaos, chaos); gl.uniform1f(u.uSpread, spread);
      gl.uniform1f(u.uFlicker, reduced ? 0 : flicker); gl.uniform4fv(u.uArcEnds, arcEnds); gl.uniform4fv(u.uArcShape, arcShape);
      gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && !dead && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      pointer.over = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
      pointer.near = pointer.x >= -MARGIN / 2 && pointer.y >= -MARGIN / 2 && pointer.x <= r.width + MARGIN / 2 && pointer.y <= r.height + MARGIN / 2;
      if (pointer.near) wake();
    };
    const onDown = (e) => {
      onMove(e);
      if (!pointer.over || !interactive || REDUCED_MOTION()) return;
      const along = nearestOn(path, pointer.x - size.width / 2, pointer.y - size.height / 2);
      pulses.push({ s: along, born: performance.now() });
      if (pulses.length > PULSES) pulses.shift();
      if (sparks.length < ARCS) sparks.push(spawnArc(time, along));
      wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { resize(); wake(); }) : null;
    if (ro) ro.observe(el);
    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((es) => { visible = es.some((x) => x.isIntersecting); wake(); });
      io.observe(el);
    }
    document.addEventListener("visibilitychange", wake);
    resize(); wake();

    return {
      wake() { resize(); wake(); },
      destroy() {
        dead = true; cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        document.removeEventListener("visibilitychange", wake);
        if (gl && !gl.isContextLost()) { gl.deleteVertexArray(vao); gl.deleteProgram(progInfo.program); }
      }
    };
  }

  // ── 4. PromptBar + ElectricBorder (React Bits PromptBar + @ / + Effort Sparks + Morph Glyph)
  function mountPromptBar(container, opts = {}) {
    if (!container) return null;
    const {
      placeholder = "Ask anything — type @ for sources or / for commands",
      sources = [
        { key: "files", name: "Photos & files", description: "Upload from this device", attach: true },
        { key: "ncert", name: "NCERT Formulas", description: "Attach CBSE formula sheet context" },
        { key: "pyq", name: "Board PYQs", description: "Cross-check against 10-year pattern" },
        { key: "marking", name: "CBSE Marking", description: "Strict board step-marking format" }
      ],
      commands = [
        { key: "step-by-step", name: "/step-by-step", description: "Full board numerical breakdown" },
        { key: "explain", name: "/explain", description: "Simple conceptual intuition" },
        { key: "pitfalls", name: "/pitfalls", description: "Common examiner deductions" },
        { key: "mnemonic", name: "/mnemonic", description: "Fast memory trick" }
      ],
      models = [
        { key: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B", tag: "Flagship" },
        { key: "openai/gpt-oss-120b", name: "GPT-OSS 120B", tag: "Deep" },
        { key: "openai/gpt-oss-20b", name: "GPT-OSS 20B", tag: "Fast" }
      ],
      efforts = ["Low", "Medium", "High", "Extra", "Max"],
      defaultEffort = "High",
      inputId = "",
      width = 640,
      radius = 16,
      background = "#181a24",
      color = "#f5f5f5",
      menuBackground = "#222536",
      sparkColor = "#b39dff",
      sparkBoost = 1,
      morphDuration = 240,
      squash = 0.12,
      tilt = 8,
      pressScale = 0.96,
      electricBorder = true,
      borderColor = "#7df9ff",
      glowColor = "#5667ff",
      onSend,
      onStop,
      onAttach,
      onDictate,
      onEffortChange
    } = opts;

    const LINE = 22;
    const EDGE = 11;
    const ARROW_UP = [12, 4.5, 18.5, 11, 14.25, 11, 14.25, 19.5, 9.75, 19.5, 9.75, 11, 5.5, 11];
    const SQUARE = [12, 6, 18, 6, 18, 12, 18, 18, 6, 18, 6, 12, 6, 6];
    const mixNum = (a, b, t) => a + (b - a) * t;
    const pathAt = (t) => {
      let d = "";
      for (let i = 0; i < ARROW_UP.length; i += 2) {
        d += `${i ? "L" : "M"}${mixNum(ARROW_UP[i], SQUARE[i], t).toFixed(2)} ${mixNum(ARROW_UP[i + 1], SQUARE[i + 1], t).toFixed(2)}`;
      }
      return `${d}Z`;
    };

    let effortIdx = Math.max(0, efforts.indexOf(defaultEffort));
    let modelIdx = 0;
    let busy = false;
    let menuKind = null;
    let menuCursor = 0;
    let dismissed = false;
    let listening = false;
    let morphVal = 0;
    let morphRaf = 0;
    const attachments = [];

    const root = document.createElement("div");
    root.className = "prompt-bar eduai-prompt-bar";
    root.style.setProperty("--pb-bg", background);
    root.style.setProperty("--pb-ink", color);
    root.style.setProperty("--pb-menu", menuBackground);
    root.style.setProperty("--pb-spark", sparkColor);
    root.style.setProperty("--pb-w", `${width}px`);
    root.style.setProperty("--pb-radius", `${radius}px`);
    root.style.setProperty("--pb-press", String(pressScale));
    root.innerHTML = `
      <div class="prompt-bar__menu hidden" role="listbox"></div>
      <div class="prompt-bar__border-host">
        <div class="prompt-bar__field prompt-bar__box" role="presentation">
          <canvas class="prompt-bar__sparks hidden" aria-hidden="true"></canvas>
          <div class="prompt-bar__chips hidden"></div>
          <textarea ${inputId ? `id="${inputId}"` : ""} class="prompt-bar__input" rows="1" placeholder="${placeholder}"></textarea>
          <div class="prompt-bar__bar">
            <button type="button" class="prompt-bar__tool" data-act="plus" title="Attach image or insert @source" aria-label="Add files and sources">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            </button>
            <button type="button" class="prompt-bar__pick" data-act="model" title="Choose model" aria-label="Choose model">
              <span data-bind="modelName"></span>
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button type="button" class="prompt-bar__pick" data-act="effort" title="Choose effort" aria-label="Choose effort">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.7L18.5 9.6l-4.6 1.9L12 16.2l-1.9-4.7L5.5 9.6l4.6-1.9z"/></svg>
              <span data-bind="effortName"></span>
            </button>
            <span class="prompt-bar__spacer"></span>
            ${onDictate ? `<button type="button" class="prompt-bar__tool" data-act="dictate" title="Voice Input" aria-label="Dictate"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg></button>` : ""}
            <button type="button" class="prompt-bar__send" data-act="send" disabled aria-label="Send message">
              <svg class="prompt-bar__glyph" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
                <path d="${pathAt(0)}"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
    container.replaceChildren(root);

    const borderHost = root.querySelector(".prompt-bar__border-host");
    const ebCtrl = electricBorder && borderHost
      ? mountElectricBorder(borderHost, { color: borderColor, glowColor, borderRadius: radius })
      : null;

    const menuEl = root.querySelector(".prompt-bar__menu");
    const boxEl = root.querySelector(".prompt-bar__field") || root.querySelector(".prompt-bar__box");
    const sparkCanvas = root.querySelector(".prompt-bar__sparks");
    const chipsEl = root.querySelector(".prompt-bar__chips");
    const textarea = root.querySelector(".prompt-bar__input");
    const plusBtn = root.querySelector('[data-act="plus"]');
    const modelBtn = root.querySelector('[data-act="model"]');
    const effortBtn = root.querySelector('[data-act="effort"]');
    const dictBtn = root.querySelector('[data-act="dictate"]');
    const sendBtn = root.querySelector('[data-act="send"]');
    const glyphSvg = sendBtn.querySelector("svg");
    const glyphPath = sendBtn.querySelector("path");
    const modelSpan = root.querySelector('[data-bind="modelName"]');
    const effortSpan = root.querySelector('[data-bind="effortName"]');

    function animateMorph(targetBusy) {
      const target = targetBusy ? 1 : 0;
      if (REDUCED_MOTION() || morphDuration <= 0) {
        morphVal = target;
        glyphPath.setAttribute("d", pathAt(morphVal));
        if (glyphSvg && glyphSvg.style) glyphSvg.style.transform = "";
        return;
      }
      cancelAnimationFrame(morphRaf);
      const startVal = morphVal;
      const dir = targetBusy ? 1 : -1;
      const t0 = performance.now();
      const stepMorph = (now) => {
        const u = Math.min(1, (now - t0) / morphDuration);
        const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        morphVal = startVal + (target - startVal) * eased;
        glyphPath.setAttribute("d", pathAt(morphVal));
        const goo = Math.sin(morphVal * Math.PI);
        const sx = 1 - squash * goo;
        if (glyphSvg && glyphSvg.style) {
          glyphSvg.style.transform = goo > 0.002 ? `rotate(${dir * tilt * goo}deg) scale(${sx}, ${1 / sx})` : "";
        }
        if (u < 1) morphRaf = requestAnimationFrame(stepMorph);
      };
      morphRaf = requestAnimationFrame(stepMorph);
    }

    // Sparks canvas animation for Max Effort
    let sparkRaf = 0;
    const typing = { energy: 0, strokes: 0 };
    const parts = [];
    function updateSparks() {
      const isMax = effortIdx === efforts.length - 1;
      if (isMax) { root.setAttribute("data-max", ""); boxEl.setAttribute("data-max", ""); effortBtn.setAttribute("data-max", ""); }
      else { root.removeAttribute("data-max"); boxEl.removeAttribute("data-max"); effortBtn.removeAttribute("data-max"); }
      sparkCanvas.classList.toggle("hidden", !isMax);
      if (!isMax || REDUCED_MOTION()) {
        cancelAnimationFrame(sparkRaf);
        sparkRaf = 0;
        return;
      }
      if (sparkRaf) return;
      const ctx = sparkCanvas.getContext && sparkCanvas.getContext("2d");
      if (!ctx) return;
      let last = performance.now();
      let pulse = 0;
      let speed = 1;
      function frame(now) {
        if (effortIdx !== efforts.length - 1) { sparkRaf = 0; return; }
        sparkRaf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const w = boxEl.clientWidth || 360;
        const h = boxEl.clientHeight || 88;
        if (sparkCanvas.width !== w || sparkCanvas.height !== h) { sparkCanvas.width = w; sparkCanvas.height = h; }
        typing.energy *= Math.exp(-dt / 0.8);
        pulse *= Math.exp(-dt / 0.16);
        if (typing.strokes > 0) { typing.strokes = 0; if (sparkBoost > 0) pulse = 1; }
        const energy = typing.energy * sparkBoost;
        speed += (1 + energy * 6 - speed) * (1 - Math.exp(-dt / 0.15));
        if (parts.length < 30 && Math.random() < 0.35) {
          parts.push({ x: Math.random() * w, y: h + 3, r: 0.9 + Math.random() * 1.1, vy: -(7 + Math.random() * 9), sway: (Math.random() - 0.5) * 10, phase: Math.random() * 6.28, life: 0, span: 2.4 + Math.random() * 2.4 });
        }
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = sparkColor;
        ctx.shadowColor = sparkColor;
        ctx.shadowBlur = 6 + energy * 10 + pulse * 6;
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p.life += dt;
          if (p.life > p.span || p.y < -4) { parts.splice(i, 1); continue; }
          const k = p.life / p.span;
          const tw = 0.7 + 0.3 * Math.sin((now / 160) * (1 + energy) + p.phase);
          p.y += p.vy * dt * speed;
          const edge = Math.min(1, Math.max(0, p.y / 14), Math.max(0, (h - p.y) / 14));
          ctx.globalAlpha = Math.min(1, Math.sin(k * Math.PI) * (0.9 + energy * 0.25) * tw) * edge;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin((now / 900) * (1 + energy * 0.8) + p.phase) * p.sway, p.y, p.r * tw * (1 + energy * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      sparkRaf = requestAnimationFrame(frame);
    }

    function parseToken() {
      const m = /(^|\s)([@/])([\w-]*)$/.exec(textarea.value);
      return m ? { kind: m[2] === "@" ? "at" : "slash", query: m[3].toLowerCase(), start: m.index + m[1].length } : null;
    }

    function syncUI() {
      modelSpan.textContent = models[modelIdx].name;
      effortSpan.textContent = efforts[effortIdx];
      const armed = busy || textarea.value.trim().length > 0 || attachments.length > 0;
      sendBtn.disabled = !armed;
      if (armed) sendBtn.setAttribute("data-armed", "");
      else sendBtn.removeAttribute("data-armed");
      if (busy) root.setAttribute("data-busy", "");
      else root.removeAttribute("data-busy");
      if (menuKind === "at") plusBtn.setAttribute("data-on", ""); else plusBtn.removeAttribute("data-on");
      if (menuKind === "model") modelBtn.setAttribute("data-on", ""); else modelBtn.removeAttribute("data-on");
      if (menuKind === "effort") effortBtn.setAttribute("data-on", ""); else effortBtn.removeAttribute("data-on");

      chipsEl.classList.toggle("hidden", attachments.length === 0);
      chipsEl.innerHTML = "";
      attachments.forEach((att, idx) => {
        const chip = document.createElement("span");
        chip.className = "prompt-bar__chip";
        const label = document.createElement("span");
        label.className = "prompt-bar__chip-name";
        label.textContent = att.name || String(att);
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "prompt-bar__chip-x";
        rm.textContent = "✕";
        rm.onclick = () => { attachments.splice(idx, 1); syncUI(); };
        chip.appendChild(label);
        chip.appendChild(rm);
        chipsEl.appendChild(chip);
      });

      textarea.style.height = "0px";
      textarea.style.height = Math.min(Math.max(textarea.scrollHeight, 24), LINE * 5) + "px";
      updateSparks();
      if (ebCtrl) ebCtrl.wake();
    }

    function renderMenu() {
      const tok = dismissed ? null : parseToken();
      const activeKind = menuKind || (tok ? tok.kind : null);
      if (!activeKind) { menuEl.classList.add("hidden"); return; }
      menuEl.classList.remove("hidden");
      menuEl.setAttribute("data-kind", activeKind);

      if (activeKind === "effort") {
        const pct = `calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${effortIdx / Math.max(1, efforts.length - 1)})`;
        const fillW = effortIdx === efforts.length - 1 ? "100%" : `calc(${pct} + 7px)`;
        menuEl.innerHTML = `
          <div class="prompt-bar__effort-head">
            <span class="prompt-bar__effort-title">Effort</span>
            <span class="prompt-bar__effort-level">${efforts[effortIdx]}</span>
          </div>
          <div class="prompt-bar__effort-ends"><span>Faster</span><span>Smarter</span></div>
          <div class="prompt-bar__effort-track" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${efforts.length - 1}" aria-valuenow="${effortIdx}" style="--pb-effort-x:${pct};--pb-effort-fill:${fillW}">
            <span class="prompt-bar__effort-fill"></span>
            ${efforts.map((_, i) => `<i class="prompt-bar__effort-dot" style="left:calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${i / Math.max(1, efforts.length - 1)})"></i>`).join("")}
            <span class="prompt-bar__effort-thumb"></span>
          </div>
        `;
        const track = menuEl.querySelector(".prompt-bar__effort-track");
        const setFromE = (e) => {
          const r = track.getBoundingClientRect();
          const k = (e.clientX - r.left - EDGE) / Math.max(1, r.width - 2 * EDGE);
          const next = Math.max(0, Math.min(efforts.length - 1, Math.round(k * (efforts.length - 1))));
          if (next !== effortIdx) { effortIdx = next; if (onEffortChange) onEffortChange(efforts[next]); syncUI(); renderMenu(); }
        };
        track.addEventListener("pointerdown", setFromE);
        track.addEventListener("pointermove", (e) => { if (e.buttons & 1) setFromE(e); });
        return;
      }

      const q = tok ? tok.query : "";
      let rows = [];
      if (activeKind === "at") rows = sources.filter((s) => s.name.toLowerCase().includes(q));
      else if (activeKind === "slash") rows = commands.filter((c) => c.name.replace(/^\//, "").toLowerCase().startsWith(q));
      else if (activeKind === "model") rows = models;

      menuCursor = Math.min(menuCursor, Math.max(0, rows.length - 1));
      if (!rows.length) { menuEl.innerHTML = `<div class="prompt-bar__empty">No matches</div>`; return; }
      menuEl.innerHTML = "";
      rows.forEach((row, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "prompt-bar__row";
        if (i === menuCursor) btn.setAttribute("data-active", "");
        btn.innerHTML = `
          <span class="prompt-bar__row-name">${row.name}</span>
          ${row.description ? `<span class="prompt-bar__row-desc">${row.description}</span>` : ""}
          ${row.tag ? `<span class="prompt-bar__row-tag">${row.tag}</span>` : ""}
          ${activeKind === "model" ? `<span class="prompt-bar__row-check"${i === modelIdx ? " data-on" : ""}>✓</span>` : ""}
        `;
        btn.onclick = () => pickRow(activeKind, row, i, tok);
        menuEl.appendChild(btn);
      });
    }

    function pickRow(kind, row, idx, tok) {
      if (kind === "model") {
        modelIdx = idx; menuKind = null; syncUI(); renderMenu(); textarea.focus(); return;
      }
      const head = tok ? textarea.value.slice(0, tok.start) : textarea.value;
      if (row.attach && onAttach) {
        textarea.value = head;
        Promise.resolve(onAttach()).then((files) => {
          if (files) { (Array.isArray(files) ? files : [files]).forEach((f) => attachments.push(f)); syncUI(); }
        });
      } else if (kind === "at") {
        textarea.value = `${head}@${row.name} `;
      } else {
        textarea.value = `${head}${row.name} `;
      }
      menuKind = null; dismissed = false; syncUI(); renderMenu(); textarea.focus();
    }

    function triggerSend() {
      if (busy) { if (onStop) onStop(); return; }
      const val = textarea.value.trim();
      if (!val && attachments.length === 0) return;
      if (onSend) {
        onSend(val, { attachments: attachments.slice(), model: models[modelIdx], effort: efforts[effortIdx] });
      }
      menuKind = null; dismissed = false; syncUI(); renderMenu();
    }

    textarea.addEventListener("input", () => {
      dismissed = false; menuCursor = 0;
      if (effortIdx === efforts.length - 1) {
        typing.energy = Math.min(1.6, typing.energy + 0.22);
        typing.strokes = Math.min(4, typing.strokes + 1);
      }
      syncUI(); renderMenu();
    });

    textarea.addEventListener("keydown", (e) => {
      const hasMenu = !menuEl.classList.contains("hidden") && (menuKind || parseToken());
      if (e.key === "Escape" && hasMenu) {
        e.preventDefault(); menuKind = null; dismissed = true; renderMenu(); return;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault(); triggerSend();
      }
    });

    plusBtn.onclick = () => { menuKind = menuKind === "at" ? null : "at"; renderMenu(); syncUI(); };
    modelBtn.onclick = () => { menuKind = menuKind === "model" ? null : "model"; renderMenu(); syncUI(); };
    effortBtn.onclick = () => { menuKind = menuKind === "effort" ? null : "effort"; renderMenu(); syncUI(); };
    sendBtn.onclick = triggerSend;
    sendBtn.addEventListener("pointerdown", () => { if (sendBtn.hasAttribute("data-armed")) sendBtn.setAttribute("data-pressed", ""); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => sendBtn.addEventListener(ev, () => sendBtn.removeAttribute("data-pressed")));

    if (dictBtn && onDictate) {
      dictBtn.onclick = () => {
        listening = !listening;
        if (listening) dictBtn.setAttribute("data-listening", "");
        else dictBtn.removeAttribute("data-listening");
        Promise.resolve(onDictate(listening, (tr) => { if (tr) { textarea.value = tr; syncUI(); } })).finally(() => {
          listening = false; dictBtn.removeAttribute("data-listening");
        });
      };
    }

    const onDocDown = (e) => {
      if (!root.contains(e.target) && menuKind) { menuKind = null; renderMenu(); syncUI(); }
    };
    document.addEventListener("pointerdown", onDocDown);

    syncUI();

    return {
      textarea,
      setDraft(val) { textarea.value = val; syncUI(); },
      setBusy(nextBusy) {
        const next = Boolean(nextBusy);
        if (next !== busy) { busy = next; animateMorph(busy); }
        syncUI();
      },
      setListening(isLit) {
        listening = Boolean(isLit);
        if (dictBtn) { if (listening) dictBtn.setAttribute("data-listening", ""); else dictBtn.removeAttribute("data-listening"); }
      },
      getModel() { return models[modelIdx]; },
      getEffort() { return efforts[effortIdx]; },
      submitWithText(val) { textarea.value = val; syncUI(); triggerSend(); },
      destroy() {
        cancelAnimationFrame(sparkRaf);
        cancelAnimationFrame(morphRaf);
        document.removeEventListener("pointerdown", onDocDown);
        if (ebCtrl) ebCtrl.destroy();
      }
    };
  }

  // ── 5. TechText (Interactive Canvas Wordmark: Hover Outlines + Spring Kick + Drag)
  function mountTechText(container, opts = {}) {
    if (!container) return null;
    const {
      text = "EDUAI",
      fontFamily = "'Poppins', 'Outfit', ui-sans-serif, system-ui, sans-serif",
      fontWeight = 800,
      fontSize = 150,
      letterSpacing = -0.04,
      color = "#e0f2fe",
      splitAt = 3,
      splitColor = "#10b981",
      accentColor = "#38bdf8",
      dashLength = 4,
      dashGap = 2,
      strokeWidth = 1.6,
      specks = 15,
      clickKick = true,
      draggable = true,
      bounce = 0.4,
      sweep = true,
      speed = 1
    } = opts;

    container.classList.add("tech-text");
    container.setAttribute("role", "img");
    container.setAttribute("aria-label", text);

    const canvas = document.createElement("canvas");
    canvas.className = "tech-text-canvas";
    container.replaceChildren(canvas);

    const ctx = canvas.getContext && canvas.getContext("2d");
    const scratch = document.createElement("canvas");
    const sctx = scratch.getContext && scratch.getContext("2d");
    if (!ctx || !sctx) {
      container.textContent = text;
      return { destroy() {} };
    }

    const SPRING = 320;
    const KICK_DECAY = 0.62;
    const LABEL_FONT = "10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    const reduced = REDUCED_MOTION();
    const approach = (c, target, dt, sec) => c + (target - c) * (1 - Math.exp(-dt / sec));
    const clamp01 = v => Math.min(1, Math.max(0, Number(v) || 0));
    function noise() {
      let h = 2166136261;
      for (let i = 0; i < arguments.length; i++) {
        h = Math.imul(h ^ (arguments[i] | 0), 16777619);
        h ^= h >>> 13;
        h = Math.imul(h, 0x5bd1e995);
        h ^= h >>> 15;
      }
      return (h >>> 0) / 4294967296;
    }

    let width = 1;
    let height = 1;
    let dpr = 1;
    let raf = 0;
    let alive = true;
    let layoutKey = "";
    let sizeDirty = true;
    let word = null;
    let glyphs = [];
    let clock = 0;
    let pulse = 0;
    let dragging = -1;
    const kicks = [];
    const press = { x: 0, y: 0, time: 0, index: -1 };
    const pointer = { x: 0, y: 0, inside: false };
    const grab = { x: 0, y: 0 };
    const lens = { x: 0, y: 0 };
    const frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 };

    function setFont(target, size) {
      target.font = `${fontWeight} ${size}px ${fontFamily}`;
      if ("letterSpacing" in target) target.letterSpacing = `${letterSpacing * size}px`;
      target.textAlign = "left";
      target.textBaseline = "alphabetic";
    }

    function sprite(view, glyph, stroke, ink) {
      const pad = Math.ceil(strokeWidth * 2 + 4);
      const left = glyph.box.x1 - pad;
      const top = glyph.box.y1 - pad;
      const w = glyph.box.x2 - glyph.box.x1 + pad * 2;
      const h = glyph.box.y2 - glyph.box.y1 + pad * 2;
      const img = document.createElement("canvas");
      img.width = Math.max(1, Math.ceil(w * dpr));
      img.height = Math.max(1, Math.ceil(h * dpr));
      const c = img.getContext("2d");
      if (!c) return { image: img, left, top };
      c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
      setFont(c, view.size);
      if (stroke) {
        c.lineJoin = "round";
        c.lineWidth = strokeWidth * 2;
        c.lineCap = "butt";
        c.strokeStyle = ink;
        c.setLineDash([Math.max(1, dashLength), Math.max(1, dashGap)]);
        c.strokeText(glyph.char, glyph.x, view.baseline);
        c.setLineDash([]);
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        c.fillText(glyph.char, glyph.x, view.baseline);
        c.globalCompositeOperation = "source-over";
      } else {
        c.fillStyle = ink;
        c.fillText(glyph.char, glyph.x, view.baseline);
      }
      return { image: img, left, top };
    }

    function ensureLayout() {
      const key = `${text}|${width}|${height}|${dpr}`;
      if (key === layoutKey && word) return word;
      layoutKey = key;
      setFont(sctx, fontSize);
      let m = sctx.measureText(text);
      const fit = Math.min(
        1,
        (width * 0.9) / Math.max((m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || m.width || 1), 1),
        (height * 0.72) / Math.max((m.actualBoundingBoxAscent || fontSize * 0.75) + (m.actualBoundingBoxDescent || fontSize * 0.2), 1)
      );
      const size = Math.max(36, fontSize * fit);
      setFont(sctx, size);
      m = sctx.measureText(text);
      const inkW = (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || m.width || size * 2);
      const inkH = (m.actualBoundingBoxAscent || size * 0.72) + (m.actualBoundingBoxDescent || size * 0.16);
      const x = (width - inkW) / 2 + (m.actualBoundingBoxLeft || 0);
      const baseline = (height - inkH) / 2 + (m.actualBoundingBoxAscent || size * 0.72);
      word = {
        size,
        baseline,
        left: x - (m.actualBoundingBoxLeft || 0),
        right: x + (m.actualBoundingBoxRight || inkW),
        top: baseline - (m.actualBoundingBoxAscent || size * 0.72),
        bottom: baseline + (m.actualBoundingBoxDescent || size * 0.16)
      };

      const prev = glyphs;
      glyphs = [];
      let prefix = "";
      Array.from(text).forEach((char, i) => {
        prefix += char;
        const own = sctx.measureText(char);
        const gx = x + sctx.measureText(prefix).width - own.width;
        if (!char.trim()) return;
        const ink = i >= splitAt ? splitColor : color;
        const base = {
          char,
          x: gx,
          box: {
            x1: gx - (own.actualBoundingBoxLeft || 0),
            y1: baseline - (own.actualBoundingBoxAscent || size * 0.72),
            x2: gx + (own.actualBoundingBoxRight || own.width),
            y2: baseline + (own.actualBoundingBoxDescent || size * 0.12)
          }
        };
        const kept = prev[glyphs.length];
        glyphs.push({
          ...base,
          offset: kept && kept.char === char ? kept.offset : { x: 0, y: 0 },
          velocity: kept && kept.char === char ? kept.velocity : { x: 0, y: 0 },
          outline: kept && kept.char === char ? kept.outline : 0,
          index: i,
          fill: sprite(word, base, false, ink),
          dashes: sprite(word, base, true, accentColor)
        });
      });
      return word;
    }

    function glyphAt(x, y) {
      if (!word || y < word.top - 24 || y > word.bottom + 24) return -1;
      let best = -1;
      let bestDist = Infinity;
      glyphs.forEach((g, i) => {
        const x1 = g.box.x1 + g.offset.x;
        const x2 = g.box.x2 + g.offset.x;
        const d = x < x1 ? x1 - x : x > x2 ? x - x2 : 0;
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return bestDist < 28 ? best : -1;
    }

    function crisp(v) { return (Math.round(v * dpr) + 0.5) / dpr; }

    function perimeterPoint(dist, w, h) {
      let d = ((dist % (2 * (w + h))) + 2 * (w + h)) % (2 * (w + h));
      if (d < w) return [frame.x1 + d, frame.y1, 0, -1];
      d -= w;
      if (d < h) return [frame.x2, frame.y1 + d, 1, 0];
      d -= h;
      if (d < w) return [frame.x2 - d, frame.y2, 0, 1];
      d -= w;
      return [frame.x1, frame.y2 - d, -1, 0];
    }

    function drawFrame() {
      const g = glyphs[frame.index];
      if (!g || frame.alpha < 0.01) return;
      const a = frame.alpha;
      const x1 = crisp(frame.x1);
      const y1 = crisp(frame.y1);
      const x2 = crisp(frame.x2);
      const y2 = crisp(frame.y2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = accentColor;
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(x1, y1, x2 - x1, y2 - y1);
      ctx.globalAlpha = 0.5 * a;
      ctx.stroke();

      ctx.beginPath();
      [[x1, y1], [x2, y1], [x2, y2], [x1, y2]].forEach(([cx, cy]) => {
        ctx.rect(Math.round(cx) - 2, Math.round(cy) - 2, 5, 5);
      });
      ctx.globalAlpha = 0.95 * a;
      ctx.fill();

      if (specks > 0) {
        const w = frame.x2 - frame.x1;
        const h = frame.y2 - frame.y1;
        if (w >= 2 && h >= 2) {
          const perim = 2 * (w + h);
          const seed = frame.index + 1;
          for (let k = 0; k < specks; k++) {
            const period = 0.5 + noise(seed, k, 11) * 1.2;
            const t = pulse / period + noise(seed, k, 17);
            const cycle = Math.floor(t);
            const life = t - cycle;
            if (life > 0.7) continue;
            const [px, py, nx, ny] = perimeterPoint(noise(seed, k, cycle) * perim, w, h);
            const sz = noise(seed, k, cycle, 2) < 0.65 ? 3 : 5;
            const out = 4 + Math.floor(noise(seed, k, cycle, 1) * 5) * 3;
            ctx.globalAlpha = a * (0.35 + 0.55 * noise(seed, k, cycle, 3));
            ctx.fillRect(Math.round(px + nx * out - sz / 2), Math.round(py + ny * out - sz / 2), sz, sz);
          }
        }
      }

      ctx.font = LABEL_FONT;
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.globalAlpha = 0.72 * a;
      ctx.fillText(`${g.char}  ${Math.round(g.box.x2 - g.box.x1)}×${Math.round(g.box.y2 - g.box.y1)}`, Math.round(frame.x1), Math.round(frame.y1) - 6);
      ctx.globalAlpha = 1;
    }

    function kick(idx) {
      const strength = (word ? word.size : 120) * 11;
      kicks.push({ index: idx, at: pulse, velocity: strength });
      for (let d = 1; d < glyphs.length; d++) {
        const vel = strength * Math.pow(KICK_DECAY, d);
        if (vel < 30) break;
        [idx - d, idx + d].forEach(j => {
          if (j >= 0 && j < glyphs.length) kicks.push({ index: j, at: pulse + d * 0.055, velocity: vel });
        });
      }
      wake();
    }

    let last = performance.now();
    function tick(now) {
      raf = 0;
      if (!alive) return;
      if (sizeDirty) {
        sizeDirty = false;
        width = Math.max(240, container.clientWidth || 560);
        height = Math.max(100, container.clientHeight || 180);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const view = ensureLayout();
      const damping = 2 * Math.sqrt(SPRING) * (1 - clamp01(bounce) * 0.96);

      const sweeping = sweep && !reduced && !pointer.inside && dragging < 0;
      if (sweeping) clock += dt * speed;
      pulse += dt;
      const targetX = sweeping ? view.left + (view.right - view.left) * (0.5 - 0.5 * Math.cos(clock * 0.45)) : pointer.x;
      const targetY = sweeping ? view.top + (view.bottom - view.top) * 0.5 : pointer.y;
      const active = pointer.inside || sweeping || dragging >= 0;
      if (active) {
        const lag = pointer.inside ? 0.05 : 0.22;
        lens.x = approach(lens.x || targetX, targetX, dt, lag);
        lens.y = approach(lens.y || targetY, targetY, dt, lag);
      }

      for (let k = kicks.length - 1; k >= 0; k--) {
        if (kicks[k].at > pulse) continue;
        const g = glyphs[kicks[k].index];
        if (g) g.velocity.y -= kicks[k].velocity;
        kicks.splice(k, 1);
      }

      let moving = false;
      glyphs.forEach((g, i) => {
        if (i === dragging) {
          g.offset.x = approach(g.offset.x, pointer.x - grab.x, dt, 0.03);
          g.offset.y = approach(g.offset.y, pointer.y - grab.y, dt, 0.03);
          g.velocity.x = 0; g.velocity.y = 0;
          moving = true;
          return;
        }
        if (Math.abs(g.offset.x) < 0.05 && Math.abs(g.offset.y) < 0.05 && Math.hypot(g.velocity.x, g.velocity.y) < 0.5) {
          g.offset.x = 0; g.offset.y = 0; g.velocity.x = 0; g.velocity.y = 0;
          return;
        }
        g.velocity.x += (-SPRING * g.offset.x - damping * g.velocity.x) * dt;
        g.velocity.y += (-SPRING * g.offset.y - damping * g.velocity.y) * dt;
        g.offset.x += g.velocity.x * dt;
        g.offset.y += g.velocity.y * dt;
        moving = true;
      });

      const focus = dragging >= 0 ? dragging : active ? glyphAt(lens.x, lens.y) : -1;
      if (focus >= 0) {
        const g = glyphs[focus];
        const bx1 = g.box.x1 + g.offset.x - 6;
        const by1 = g.box.y1 + g.offset.y - 6;
        const bx2 = g.box.x2 + g.offset.x + 6;
        const by2 = g.box.y2 + g.offset.y + 6;
        if (frame.index < 0 || frame.alpha < 0.02) {
          frame.x1 = bx1; frame.y1 = by1; frame.x2 = bx2; frame.y2 = by2;
        }
        const glide = focus === dragging ? 0.02 : 0.08;
        frame.x1 = approach(frame.x1, bx1, dt, glide);
        frame.y1 = approach(frame.y1, by1, dt, glide);
        frame.x2 = approach(frame.x2, bx2, dt, glide);
        frame.y2 = approach(frame.y2, by2, dt, glide);
        frame.index = focus;
      }
      frame.alpha = approach(frame.alpha, focus >= 0 ? 1 : 0, dt, 0.1);

      glyphs.forEach((g, i) => {
        const target = i === focus && i !== dragging ? 1 : 0;
        g.outline = approach(g.outline, target, dt, 0.09);
        if (Math.abs(g.outline - target) > 0.002) moving = true;
      });

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      glyphs.forEach(g => {
        if (g.outline < 0.999) {
          ctx.globalAlpha = 1 - g.outline;
          ctx.drawImage(g.fill.image, Math.round((g.fill.left + g.offset.x) * dpr), Math.round((g.fill.top + g.offset.y) * dpr));
        }
        if (g.outline > 0.001) {
          ctx.globalAlpha = g.outline;
          ctx.drawImage(g.dashes.image, Math.round((g.dashes.left + g.offset.x) * dpr), Math.round((g.dashes.top + g.offset.y) * dpr));
        }
        ctx.globalAlpha = 1;
      });
      drawFrame();

      if (active || moving || kicks.length > 0) raf = requestAnimationFrame(tick);
    }

    function wake() {
      if (!raf && alive) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    function locate(e) {
      const r = container.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    }
    container.addEventListener("pointermove", e => { locate(e); pointer.inside = true; wake(); }, { passive: true });
    container.addEventListener("pointerleave", () => { if (dragging < 0) { pointer.inside = false; wake(); } }, { passive: true });
    container.addEventListener("pointerdown", e => {
      locate(e);
      pointer.inside = true;
      const idx = glyphAt(pointer.x, pointer.y);
      press.x = pointer.x; press.y = pointer.y; press.time = performance.now(); press.index = idx;
      if (draggable && idx >= 0) {
        dragging = idx;
        grab.x = pointer.x - glyphs[idx].offset.x;
        grab.y = pointer.y - glyphs[idx].offset.y;
      }
      wake();
    }, { passive: true });
    window.addEventListener("pointerup", e => {
      if (dragging >= 0) dragging = -1;
      if (press.index >= 0 && clickKick && !reduced && performance.now() - press.time < 450) {
        const r = container.getBoundingClientRect();
        if (Math.hypot(e.clientX - r.left - press.x, e.clientY - r.top - press.y) < 6) kick(press.index);
      }
      press.index = -1;
      wake();
    }, { passive: true });

    let ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(() => { sizeDirty = true; wake(); });
      ro.observe(container);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { layoutKey = ""; wake(); });
    }
    wake();

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
      }
    };
  }

  // ── 6. CrystalizedBall (Interactive Plasma Rim + Sparkling Dust Sphere)
  function mountCrystalizedBall(container, opts = {}) {
    if (!container) return null;
    const PRESETS = {
      plasma:  { color: "#F25BD0", rgb: [242, 91, 208],  strands: 6, crackle: 0.85 },
      aurora:  { color: "#5CFFC8", rgb: [92, 255, 200],  strands: 5, crackle: 0.65 },
      nebula:  { color: "#9478FF", rgb: [148, 120, 255], strands: 6, crackle: 0.95 },
      ember:   { color: "#FF8A2A", rgb: [255, 138, 42],  strands: 5, crackle: 0.9 },
      frost:   { color: "#BFE6FF", rgb: [191, 230, 255], strands: 4, crackle: 0.35 },
      solar:   { color: "#FFD36E", rgb: [255, 211, 110], strands: 6, crackle: 0.7 },
      abyss:   { color: "#3F7BFF", rgb: [63, 123, 255],  strands: 5, crackle: 0.6 }
    };
    let preset = PRESETS[opts.preset] || PRESETS.aurora;
    const sizeFrac = opts.size || 0.74;
    const interactive = opts.interactive !== false;
    const dustTotal = IS_LOW_SPEC ? 110 : Math.min(220, Math.max(80, Math.round((opts.particleCount || 15000) / 70)));

    container.classList.add("crystalized-ball");
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%;border-radius:inherit;";
    canvas.setAttribute("aria-hidden", "true");
    container.replaceChildren(canvas);

    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return { setSurge() {}, setPreset() {}, kick() {}, destroy() {} };

    let w = 200;
    let h = 200;
    let dpr = 1;
    let raf = 0;
    let alive = true;
    let rimTime = 0;
    let surge = 0;
    let externalSurge = 0;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
    const sparks = [];

    const dust = Array.from({ length: dustTotal }, (_, i) => {
      const a = (i * 2.399963) % (Math.PI * 2);
      const r = Math.sqrt((i + 0.5) / dustTotal) * 0.92;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 0.85 + 0.08;
      return {
        hx: x,
        hy: y,
        x,
        y,
        vx: 0,
        vy: 0,
        z: Math.sin(i * 1.7),
        sz: (i % 5 === 0 ? 2.4 : 1.5),
        phase: i * 0.618,
        speed: 0.35 + (i % 7) * 0.09
      };
    });

    function resize() {
      w = Math.max(96, container.clientWidth || 210);
      h = Math.max(96, container.clientHeight || 210);
      dpr = CAP_DPR(1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnArc(angle, str) {
      if (sparks.length >= 6) return;
      sparks.push({
        a: angle,
        span: (0.08 + Math.random() * 0.14) * (Math.random() < 0.5 ? -1 : 1),
        life: 0,
        dur: 0.22 + Math.random() * 0.2,
        str: str || 1
      });
    }

    function kickBall(strength = 0.9) {
      surge = Math.max(surge, strength);
      spawnArc(Math.random() * Math.PI * 2, 1.3);
      spawnArc(Math.random() * Math.PI * 2, 1.1);
      dust.forEach((d, idx) => {
        d.vx += (Math.cos(idx) * 0.4 + (Math.random() - 0.5) * 0.6) * strength;
        d.vy -= (0.3 + Math.random() * 0.7) * strength;
      });
    }

    if (interactive) {
      canvas.addEventListener("pointermove", (e) => {
        const rect = canvas.getBoundingClientRect();
        const nx = e.clientX - rect.left;
        const ny = e.clientY - rect.top;
        pointer.vx = nx - pointer.x;
        pointer.vy = ny - pointer.y;
        pointer.x = nx;
        pointer.y = ny;
        pointer.inside = true;
      }, { passive: true });
      canvas.addEventListener("pointerleave", () => { pointer.inside = false; }, { passive: true });
      canvas.addEventListener("pointerdown", () => { kickBall(1.0); }, { passive: true });
    }

    let ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    }
    resize();

    let ioBall = null;
    let onScreenBall = true;
    if (typeof IntersectionObserver === "function") {
      ioBall = new IntersectionObserver((es) => { onScreenBall = es.some((x) => x.isIntersecting); });
      ioBall.observe(container);
    }
    const reduced = REDUCED_MOTION();
    let prev = performance.now();
    let lastDrawBall = 0;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden || !onScreenBall) return;
      if (IS_LOW_SPEC && !pointer.inside && surge <= 0.04 && externalSurge <= 0.04 && (now - lastDrawBall) < 32) return;
      lastDrawBall = now;
      const dt = Math.min(0.05, Math.max(0.004, (now - prev) / 1000));
      prev = now;

      surge *= Math.exp(-dt / 0.8);
      const energy = Math.max(surge, externalSurge);
      const pace = reduced ? 0.12 : 1 + energy * 1.4;
      rimTime += dt * 1.8 * pace;

      const cx = w / 2;
      const cy = h / 2;
      const R = (Math.min(w, h) * sizeFrac) / 2;
      const [r, g, b] = preset.rgb;

      ctx.clearRect(0, 0, w, h);

      // Interior plasma haze pooling inside glass
      const poolGrad = ctx.createRadialGradient(cx, cy + R * 0.3, R * 0.1, cx, cy, R * 1.15);
      poolGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(0.22 + energy * 0.16).toFixed(3)})`);
      poolGrad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${(0.08 + energy * 0.08).toFixed(3)})`);
      poolGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Stirring / rising dust inside sphere
      const mx = (pointer.x - cx) / R;
      const my = (pointer.y - cy) / R;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2);
      ctx.clip();
      dust.forEach((d) => {
        const rise = Math.sin(rimTime * 0.55 * d.speed + d.phase) * 0.08;
        const tx = d.hx + Math.cos(rimTime * 0.4 + d.phase) * 0.04;
        const ty = d.hy - rise;
        if (pointer.inside) {
          const dx = d.x - mx;
          const dy = d.y - my;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 0.22) {
            const force = Math.exp(-dist2 * 8) * 0.06;
            d.vx += (pointer.vx / R) * force * 18;
            d.vy += (pointer.vy / R) * force * 18;
          }
        }
        d.vx += (tx - d.x) * 3.2 * dt - d.vx * 2.2 * dt;
        d.vy += (ty - d.y) * 3.2 * dt - d.vy * 2.2 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const len = Math.hypot(d.x, d.y);
        if (len > 0.94) { d.x *= 0.94 / len; d.y *= 0.94 / len; }

        const twinkle = 0.45 + 0.55 * Math.sin(rimTime * 3.1 + d.phase * 5);
        const depthA = (0.45 + 0.55 * (d.z * 0.5 + 0.5)) * twinkle;
        ctx.fillStyle = d.z > 0.4 ? `rgba(255, 255, 255, ${(depthA * 0.9).toFixed(3)})` : `rgba(${r}, ${g}, ${b}, ${depthA.toFixed(3)})`;
        ctx.fillRect(cx + d.x * R - d.sz / 2, cy + d.y * R - d.sz / 2, d.sz, d.sz);
      });
      ctx.restore();

      // Occasional interior lightning arcs
      if (!reduced && (Math.random() < dt * (1.2 + energy * 5.0))) {
        spawnArc(Math.random() * Math.PI * 2, 0.8 + energy * 0.5);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.dur) { sparks.splice(i, 1); continue; }
        const a = Math.sin(Math.PI * (s.life / s.dur)) * s.str;
        const a0 = s.a;
        const a2 = s.a + s.span;
        const amid = s.a + s.span * 0.5;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, a).toFixed(3)})`;
        ctx.shadowColor = preset.color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * R * 0.95, cy + Math.sin(a0) * R * 0.95);
        ctx.quadraticCurveTo(cx + Math.cos(amid) * R * 0.72, cy + Math.sin(amid) * R * 0.72, cx + Math.cos(a2) * R * 0.95, cy + Math.sin(a2) * R * 0.95);
        ctx.stroke();
        ctx.restore();
      }

      // Multi-strand crackling electric rim + outward flares
      const heatAng = Math.atan2(pointer.y - cy, pointer.x - cx);
      const strands = preset.strands;
      const crackle = preset.crackle + energy * 0.7;
      for (let s = 0; s < strands; s++) {
        const isLead = s === 0;
        ctx.save();
        ctx.strokeStyle = isLead ? `rgba(255, 255, 255, ${(0.82 + energy * 0.18).toFixed(3)})` : `rgba(${r}, ${g}, ${b}, ${(0.42 - s * 0.04).toFixed(3)})`;
        ctx.shadowColor = preset.color;
        ctx.shadowBlur = isLead ? 16 + energy * 14 : 9;
        ctx.lineWidth = isLead ? 2.1 : 1.15;
        ctx.beginPath();
        const segs = 72;
        for (let i = 0; i <= segs; i++) {
          const th = (i / segs) * Math.PI * 2;
          let localHeat = 0;
          if (pointer.inside) {
            const dAng = Math.atan2(Math.sin(th - heatAng), Math.cos(th - heatAng));
            localHeat = Math.exp(-dAng * dAng * 4.5);
          }
          const wave = Math.sin(th * (6 + s * 2) + rimTime * (1.8 + s * 0.4) + s) * 0.55 +
                       Math.cos(th * (13 + s * 3) - rimTime * (3.1 - s * 0.3)) * 0.45;
          const amp = R * 0.025 * crackle * (1 + localHeat * 1.35 + energy * 0.6);
          const rr = R + wave * amp;
          const px = cx + Math.cos(th) * rr;
          const py = cy + Math.sin(th) * rr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }
    raf = requestAnimationFrame(frame);

    return {
      setSurge(v) { externalSurge = Math.max(0, Math.min(1, Number(v) || 0)); },
      setPreset(name) { if (PRESETS[name]) preset = PRESETS[name]; },
      kick: kickBall,
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (ioBall) ioBall.disconnect();
      }
    };
  }

  window.EDUAI_FX = {
    mountElectricLogo,
    mountElectricBorder,
    mountLatticeLoader,
    mountVoiceOrb,
    mountPromptBar,
    mountTechText,
    mountCrystalizedBall
  };
})(window);
