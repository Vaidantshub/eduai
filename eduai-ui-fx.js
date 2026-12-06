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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    resize();

    function traceBolt(jitter, phaseOffset, amp) {
      const s = (Math.min(w, h) * scale) / 64;
      const ox = w / 2 - 32 * s;
      const oy = h / 2 - 32 * s;
      ctx.beginPath();
      for (let i = 0; i < BOLT_PTS.length; i++) {
        const [x0, y0] = BOLT_PTS[i];
        const [x1, y1] = BOLT_PTS[(i + 1) % BOLT_PTS.length];
        const steps = 4;
        for (let k = 0; k < steps; k++) {
          const u = k / steps;
          let px = ox + (x0 + (x1 - x0) * u) * s;
          let py = oy + (y0 + (y1 - y0) * u) * s;
          if (jitter > 0) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.hypot(dx, dy);
            const boost = pointer.over ? Math.max(0, 1 - dist / (w * 0.6)) : 0;
            const n = Math.sin(t * 7.5 + phaseOffset + i * 2.1 + k * 1.4) *
                      Math.cos(t * 4.3 + i * 1.7 + k);
            const j = jitter * (1 + boost * 1.8 + pointer.pulse * 2.2) * amp;
            px += n * j;
            py += Math.cos(t * 6.2 + k * 2.3 + phaseOffset) * j * 0.7;
          }
          if (i === 0 && k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
    }

    let prev = performance.now();
    function frame(now) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;
      const motion = REDUCED_MOTION() ? 0.15 : 1;
      t += dt * 2.4 * motion;
      pointer.pulse = Math.max(0, pointer.pulse - dt * 2.2);

      ctx.clearRect(0, 0, w, h);
      const count = Math.max(1, Math.min(6, strands));
      for (let s = count - 1; s >= 0; s--) {
        const isCore = s === 0;
        const amp = (Math.min(w, h) / 64) * (isCore ? 0.45 : 1.1 + s * 0.45);
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = isCore ? 14 + pointer.pulse * 12 : 8;
        ctx.strokeStyle = isCore ? color : glowColor;
        ctx.globalAlpha = isCore ? 0.98 : Math.max(0.2, 0.55 - s * 0.1);
        ctx.lineWidth = isCore ? Math.max(1.5, w * 0.03) : Math.max(0.9, w * 0.015);
        traceBolt(isCore ? 0.65 : 1.15, s * 1.9, amp);
        ctx.stroke();
        if (isCore) {
          ctx.fillStyle = "rgba(173, 109, 255, 0.18)";
          ctx.fill();
        }
        ctx.restore();
      }
    }
    raf = requestAnimationFrame(frame);

    return {
      destroy() {
        dead = true;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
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

    function resize() {
      const w = Math.max(80, container.clientWidth || 160);
      const h = Math.max(80, container.clientHeight || 160);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    function tick(now) {
      if (dead) return;
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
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
        stopVoice();
        if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }

  // ── 4. PromptBar (Interactive Composer + @ / + Models + Effort Sparks)
  function mountPromptBar(container, opts = {}) {
    if (!container) return null;
    const {
      placeholder = "Ask anything — type @ for sources or / for commands",
      sources = [
        { key: "files", name: "Photos & files", description: "Upload question image for Vision AI", attach: true },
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
        { key: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B", tag: "Vision + Text" },
        { key: "openai/gpt-oss-120b", name: "GPT-OSS 120B", tag: "Deep" },
        { key: "openai/gpt-oss-20b", name: "GPT-OSS 20B", tag: "Fast" }
      ],
      efforts = ["Low", "Medium", "High", "Extra", "Max"],
      defaultEffort = "High",
      inputId = "",
      onSend,
      onStop,
      onAttach,
      onDictate
    } = opts;

    const LINE = 22;
    const EDGE = 11;
    let effortIdx = Math.max(0, efforts.indexOf(defaultEffort));
    let modelIdx = 0;
    let busy = false;
    let menuKind = null; // 'at' | 'slash' | 'model' | 'effort' | null
    let menuCursor = 0;
    let dismissed = false;
    let listening = false;
    const attachments = [];

    const root = document.createElement("div");
    root.className = "prompt-bar eduai-prompt-bar";
    root.style.setProperty("--pb-bg", "rgba(15, 23, 42, 0.88)");
    root.style.setProperty("--pb-ink", "#f5f5f5");
    root.style.setProperty("--pb-menu", "#1b2438");
    root.style.setProperty("--pb-spark", "#b39dff");
    root.style.setProperty("--pb-radius", "16px");
    root.innerHTML = `
      <div class="prompt-bar__menu hidden" role="listbox"></div>
      <div class="prompt-bar__box">
        <canvas class="prompt-bar__sparks hidden" aria-hidden="true"></canvas>
        <div class="prompt-bar__chips hidden"></div>
        <textarea ${inputId ? `id="${inputId}"` : ""} class="prompt-bar__input" rows="2" placeholder="${placeholder}"></textarea>
        <div class="prompt-bar__foot">
          <div class="prompt-bar__tools">
            <button type="button" class="prompt-bar__btn" data-act="plus" title="Attach image or insert @source" aria-label="Add source or file">+</button>
            <button type="button" class="prompt-bar__pill" data-act="model" title="Switch Groq AI Model">
              <span data-bind="modelName"></span> ▾
            </button>
            <button type="button" class="prompt-bar__pill" data-act="effort" title="Adjust Reasoning Effort">
              <span data-bind="effortName"></span>
            </button>
          </div>
          <div class="prompt-bar__tools">
            ${onDictate ? `<button type="button" class="prompt-bar__btn" data-act="dictate" title="Voice Input" aria-label="Dictate"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg></button>` : ""}
            <button type="button" class="prompt-bar__send" data-act="send" disabled aria-label="Send message">
              <svg class="prompt-bar__glyph" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
                <path d="M12 4.5 L18.5 11 L14.25 11 L14.25 19.5 L9.75 19.5 L9.75 11 L5.5 11 Z"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
    container.replaceChildren(root);

    const menuEl = root.querySelector(".prompt-bar__menu");
    const boxEl = root.querySelector(".prompt-bar__box");
    const sparkCanvas = root.querySelector(".prompt-bar__sparks");
    const chipsEl = root.querySelector(".prompt-bar__chips");
    const textarea = root.querySelector(".prompt-bar__input");
    const plusBtn = root.querySelector('[data-act="plus"]');
    const modelBtn = root.querySelector('[data-act="model"]');
    const effortBtn = root.querySelector('[data-act="effort"]');
    const dictBtn = root.querySelector('[data-act="dictate"]');
    const sendBtn = root.querySelector('[data-act="send"]');
    const glyphPath = sendBtn.querySelector("path");
    const modelSpan = root.querySelector('[data-bind="modelName"]');
    const effortSpan = root.querySelector('[data-bind="effortName"]');

    const ARROW_PATH = "M12 4.5 L18.5 11 L14.25 11 L14.25 19.5 L9.75 19.5 L9.75 11 L5.5 11 Z";
    const STOP_PATH = "M6 6 L18 6 L18 18 L6 18 Z";

    // Sparks canvas animation for Max Effort
    let sparkRaf = 0;
    const typing = { energy: 0, strokes: 0 };
    const parts = [];
    function updateSparks() {
      const isMax = effortIdx === efforts.length - 1;
      if (isMax) root.setAttribute("data-max", "");
      else root.removeAttribute("data-max");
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
      function frame(now) {
        if (effortIdx !== efforts.length - 1) {
          sparkRaf = 0;
          return;
        }
        sparkRaf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const w = boxEl.clientWidth || 360;
        const h = boxEl.clientHeight || 96;
        if (sparkCanvas.width !== w || sparkCanvas.height !== h) {
          sparkCanvas.width = w;
          sparkCanvas.height = h;
        }
        typing.energy *= Math.exp(-dt / 0.8);
        if (parts.length < 24 && Math.random() < 0.3) {
          parts.push({
            x: Math.random() * w,
            y: h + 2,
            r: 0.9 + Math.random() * 1.1,
            vy: -(10 + Math.random() * 12),
            phase: Math.random() * 6.28,
            life: 0,
            span: 2.2 + Math.random() * 1.8
          });
        }
        const spd = 1 + typing.energy * 5;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#b39dff";
        ctx.shadowColor = "#b39dff";
        ctx.shadowBlur = 7 + typing.energy * 10;
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p.life += dt;
          if (p.life > p.span || p.y < -4) {
            parts.splice(i, 1);
            continue;
          }
          p.y += p.vy * dt * spd;
          ctx.globalAlpha = Math.sin((p.life / p.span) * Math.PI) * 0.85;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(now / 700 + p.phase) * 6, p.y, p.r, 0, Math.PI * 2);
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
      glyphPath.setAttribute("d", busy ? STOP_PATH : ARROW_PATH);
      if (busy) root.setAttribute("data-busy", "");
      else root.removeAttribute("data-busy");

      // Chips
      chipsEl.classList.toggle("hidden", attachments.length === 0);
      chipsEl.innerHTML = "";
      attachments.forEach((att, idx) => {
        const chip = document.createElement("span");
        chip.className = "prompt-bar__chip";
        const label = document.createElement("span");
        label.textContent = att.name || String(att);
        const rm = document.createElement("button");
        rm.type = "button";
        rm.textContent = "✕";
        rm.onclick = () => {
          attachments.splice(idx, 1);
          syncUI();
        };
        chip.appendChild(label);
        chip.appendChild(rm);
        chipsEl.appendChild(chip);
      });

      // Auto-resize textarea
      textarea.style.height = "auto";
      textarea.style.height = Math.min(Math.max(textarea.scrollHeight, 44), LINE * 5) + "px";
      updateSparks();
    }

    function renderMenu() {
      const tok = dismissed ? null : parseToken();
      const activeKind = menuKind || (tok ? tok.kind : null);
      if (!activeKind) {
        menuEl.classList.add("hidden");
        return;
      }
      menuEl.classList.remove("hidden");
      menuEl.setAttribute("data-kind", activeKind);

      if (activeKind === "effort") {
        menuEl.innerHTML = `
          <div class="prompt-bar__effort-head">
            <span class="prompt-bar__effort-title">Reasoning Effort</span>
            <span class="prompt-bar__effort-level">${efforts[effortIdx]}</span>
          </div>
          <div class="prompt-bar__effort-ends"><span>Faster</span><span>Smarter</span></div>
          <div class="prompt-bar__effort-track" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${efforts.length - 1}" aria-valuenow="${effortIdx}">
            <div class="prompt-bar__effort-fill" style="width:${effortIdx === efforts.length - 1 ? "100%" : `calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${effortIdx / (efforts.length - 1)})`}"></div>
            ${efforts.map((_, i) => `<span class="prompt-bar__effort-pip ${i <= effortIdx ? "active" : ""}" style="left:calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${i / (efforts.length - 1)})"></span>`).join("")}
            <span class="prompt-bar__effort-thumb" style="left:calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${effortIdx / (efforts.length - 1)})"></span>
          </div>
        `;
        const track = menuEl.querySelector(".prompt-bar__effort-track");
        track.addEventListener("pointerdown", (e) => {
          const r = track.getBoundingClientRect();
          const k = (e.clientX - r.left - EDGE) / Math.max(1, r.width - 2 * EDGE);
          effortIdx = Math.max(0, Math.min(efforts.length - 1, Math.round(k * (efforts.length - 1))));
          syncUI();
          renderMenu();
        });
        return;
      }

      const q = tok ? tok.query : "";
      let rows = [];
      if (activeKind === "at") rows = sources.filter((s) => s.name.toLowerCase().includes(q));
      else if (activeKind === "slash") rows = commands.filter((c) => c.name.replace(/^\//, "").toLowerCase().startsWith(q));
      else if (activeKind === "model") rows = models;

      menuCursor = Math.min(menuCursor, Math.max(0, rows.length - 1));
      if (!rows.length) {
        menuEl.innerHTML = `<div class="prompt-bar__empty">No matches</div>`;
        return;
      }
      menuEl.innerHTML = "";
      rows.forEach((row, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "prompt-bar__row";
        if (i === menuCursor) btn.setAttribute("data-active", "");
        btn.innerHTML = `
          <span class="prompt-bar__row-main">
            <span class="prompt-bar__row-name">${row.name}</span>
            ${row.description ? `<span class="prompt-bar__row-desc">${row.description}</span>` : ""}
          </span>
          ${row.tag ? `<span class="prompt-bar__row-tag">${row.tag}</span>` : ""}
          ${activeKind === "model" && i === modelIdx ? `<span>✓</span>` : ""}
        `;
        btn.onclick = () => pickRow(activeKind, row, i, tok);
        menuEl.appendChild(btn);
      });
    }

    function pickRow(kind, row, idx, tok) {
      if (kind === "model") {
        modelIdx = idx;
        menuKind = null;
        syncUI();
        renderMenu();
        textarea.focus();
        return;
      }
      const head = tok ? textarea.value.slice(0, tok.start) : textarea.value;
      if (row.attach && onAttach) {
        textarea.value = head;
        Promise.resolve(onAttach()).then((files) => {
          if (files) {
            const arr = Array.isArray(files) ? files : [files];
            arr.forEach((f) => attachments.push(f));
            syncUI();
          }
        });
      } else if (kind === "at") {
        textarea.value = `${head}@${row.name} `;
      } else {
        textarea.value = `${head}${row.name} `;
      }
      menuKind = null;
      dismissed = false;
      syncUI();
      renderMenu();
      textarea.focus();
    }

    function triggerSend() {
      if (busy) {
        if (onStop) onStop();
        return;
      }
      const val = textarea.value.trim();
      if (!val && attachments.length === 0) return;
      if (onSend) {
        onSend(val, {
          attachments: attachments.slice(),
          model: models[modelIdx],
          effort: efforts[effortIdx]
        });
      }
      menuKind = null;
      dismissed = false;
      syncUI();
      renderMenu();
    }

    textarea.addEventListener("input", () => {
      dismissed = false;
      menuCursor = 0;
      if (effortIdx === efforts.length - 1) {
        typing.energy = Math.min(1, typing.energy + 0.35);
      }
      syncUI();
      renderMenu();
    });

    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menuEl.classList.contains("hidden")) {
        e.preventDefault();
        menuKind = null;
        dismissed = true;
        renderMenu();
        return;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        triggerSend();
      }
    });

    plusBtn.onclick = () => {
      menuKind = menuKind === "at" ? null : "at";
      renderMenu();
    };
    modelBtn.onclick = () => {
      menuKind = menuKind === "model" ? null : "model";
      renderMenu();
    };
    effortBtn.onclick = () => {
      menuKind = menuKind === "effort" ? null : "effort";
      renderMenu();
    };
    sendBtn.onclick = triggerSend;

    if (dictBtn && onDictate) {
      dictBtn.onclick = () => {
        listening = !listening;
        if (listening) dictBtn.setAttribute("data-listening", "");
        else dictBtn.removeAttribute("data-listening");
        Promise.resolve(onDictate(listening, (transcript) => {
          if (transcript) {
            textarea.value = transcript;
            syncUI();
          }
        })).finally(() => {
          listening = false;
          dictBtn.removeAttribute("data-listening");
        });
      };
    }

    document.addEventListener("pointerdown", (e) => {
      if (!root.contains(e.target) && menuKind) {
        menuKind = null;
        renderMenu();
      }
    });

    syncUI();

    return {
      textarea,
      setDraft(val) {
        textarea.value = val;
        syncUI();
      },
      setBusy(nextBusy) {
        busy = Boolean(nextBusy);
        syncUI();
      },
      setListening(isLit) {
        listening = Boolean(isLit);
        if (dictBtn) {
          if (listening) dictBtn.setAttribute("data-listening", "");
          else dictBtn.removeAttribute("data-listening");
        }
      },
      submitWithText(val) {
        textarea.value = val;
        syncUI();
        triggerSend();
      },
      destroy() {
        cancelAnimationFrame(sparkRaf);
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
    const dustTotal = Math.min(260, Math.max(80, Math.round((opts.particleCount || 15000) / 70)));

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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    const reduced = REDUCED_MOTION();
    let prev = performance.now();
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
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
      }
    };
  }

  window.EDUAI_FX = {
    mountElectricLogo,
    mountLatticeLoader,
    mountVoiceOrb,
    mountPromptBar,
    mountTechText,
    mountCrystalizedBall
  };
})(window);
