/* ======================================================================
 *  StudyPath AI — Sunlit Cutting Mat Background (cutting-mat.js)
 *  A green self-healing mat on a desk by a window with slatted sunlight
 *  and swaying leaf shadows. Pure WebGL2 + 2D Canvas texture.
 * ====================================================================== */

(function () {
  "use strict";

  // Grid and ruler math
  function fitGrid(span, unit) {
    const count = Math.max(1, Math.round(span / Math.max(4, unit)));
    return { count, step: span / count };
  }

  function labelEvery(step) {
    return step >= 22 ? 1 : step >= 11 ? 2 : 5;
  }

  function borderFor(unit) {
    return Math.min(30, Math.max(16, Math.round(unit * 0.72)));
  }

  function hexToLinear(hex) {
    let h = hex.trim().replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return [0, 0, 0];
    return [0, 2, 4].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  }

  function drawMat(ctx, w, h, dpr, unit) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    const b = borderFor(unit);
    const iw = w - 2 * b;
    const ih = h - 2 * b;
    if (iw <= 0 || ih <= 0) return;

    ctx.fillStyle = "#0f0";
    ctx.fillRect(0, 0, w, b);
    ctx.fillRect(0, h - b, w, b);
    ctx.fillRect(0, b, b, ih);
    ctx.fillRect(w - b, b, b, ih);

    const gx = fitGrid(iw, unit);
    const gy = fitGrid(ih, unit);
    const X = i => b + i * gx.step;
    const Y = j => h - b - j * gy.step; // origin bottom-left
    const snap = (v, lw) => (Math.round(v * dpr) + ((lw * dpr) % 2) / 2) / dpr;

    ctx.strokeStyle = "#f00";
    ctx.fillStyle = "#f00";
    const line = (x0, y0, x1, y1) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };

    // Fine grid, then bold every-5 grid
    for (const major of [false, true]) {
      ctx.lineWidth = major ? 2 : 1;
      ctx.globalAlpha = major ? 0.92 : 0.22;
      for (let i = 0; i <= gx.count; i++) {
        if ((i % 5 === 0 || i === gx.count) !== major) continue;
        const x = snap(X(i), ctx.lineWidth);
        line(x, b, x, h - b);
      }
      for (let j = 0; j <= gy.count; j++) {
        if ((j % 5 === 0 || j === gy.count) !== major) continue;
        const y = snap(Y(j), ctx.lineWidth);
        line(b, y, w - b, y);
      }
    }

    // 45° cutting guide
    ctx.save();
    ctx.beginPath();
    ctx.rect(b, b, iw, ih);
    ctx.clip();
    ctx.lineWidth = 1.25;
    ctx.globalAlpha = 0.85;
    const n = Math.max(gx.count, gy.count);
    line(X(0), Y(0), X(n), Y(n));
    ctx.restore();

    // Ruler ticks & figures
    const every = labelEvery(Math.min(gx.step, gy.step));
    ctx.lineWidth = 1;
    ctx.font = "600 " + Math.round(b * 0.38) + "px 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const mid = b * 0.42;

    for (let i = 0; i <= gx.count; i++) {
      const x = snap(X(i), 1);
      const len = b * (i % 5 === 0 ? 0.36 : 0.2);
      ctx.globalAlpha = 0.9;
      line(x, b, x, b - len);
      line(x, h - b, x, h - b + len);
      if (i % every === 0) {
        ctx.globalAlpha = 0.82;
        ctx.fillText(String(i), X(i), mid);
        ctx.fillText(String(i), X(i), h - mid);
      }
    }

    for (let j = 0; j <= gy.count; j++) {
      const y = snap(Y(j), 1);
      const len = b * (j % 5 === 0 ? 0.36 : 0.2);
      ctx.globalAlpha = 0.9;
      line(b, y, b - len, y);
      line(w - b, y, w - b + len, y);
      if (j % every === 0) {
        ctx.globalAlpha = 0.82;
        ctx.fillText(String(j), mid, Y(j));
        ctx.fillText(String(j), w - mid, Y(j));
      }
    }
    ctx.globalAlpha = 1;
  }

  const VERTEX_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const FRAGMENT_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uInk;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uMat;
uniform vec3 uSun;
uniform float uIntensity;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s / 0.9375;
}

float sunlight(vec2 p, float t) {
  float a = -0.72 + 0.03 * sin(t * 0.19) + 0.015 * sin(t * 0.47 + 1.3);
  vec2 dir = vec2(cos(a), sin(a));
  vec2 nrm = vec2(-dir.y, dir.x);
  float along = dot(p, dir);
  float across = dot(p, nrm);

  float pen = 0.55 + 0.45 * noise(vec2(along * 0.9 + 4.0, t * 0.03));
  float s = across * 3.1 + 0.25 * sin(t * 0.11) + t * 0.012;
  float band = sin(6.2831853 * s) + 0.45 * sin(6.2831853 * s * 0.43 + 1.7);
  float slats = smoothstep(-pen, pen, band + 0.15);

  vec2 wind = vec2(t * 0.03 + 0.05 * sin(t * 0.37), 0.04 * sin(t * 0.23) + 0.02 * sin(t * 0.83));
  float f = fbm(p * 1.6 + wind) * 0.7 + fbm(p * 2.8 - wind * 1.4 + 9.0) * 0.3;
  float leaves = mix(0.3, 1.0, smoothstep(0.36, 0.6, f));

  float pool = 0.45 + 0.55 * smoothstep(-1.1, 0.7, dot(p, vec2(-0.55, 0.83)) + 0.12 * sin(t * 0.05));

  return slats * leaves * pool;
}

void main() {
  vec2 frag = vUv * uResolution;
  float m = min(uResolution.x, uResolution.y);
  vec2 p = (frag - 0.5 * uResolution) / m;
  float t = uTime;

  vec2 texel = 1.0 / uResolution;
  vec4 ink = texture(uInk, vUv);

  float glow = 0.25 * (texture(uInk, vUv + vec2(2.0, 0.0) * texel).r
                     + texture(uInk, vUv - vec2(2.0, 0.0) * texel).r
                     + texture(uInk, vUv + vec2(0.0, 2.0) * texel).r
                     + texture(uInk, vUv - vec2(0.0, 2.0) * texel).r);

  float grain = hash(floor(frag)) - 0.5;
  float mottle = fbm(p * 5.0 + 3.1) - 0.5;
  vec3 mat = uMat * (1.0 + grain * 0.06 + mottle * 0.14);
  mat *= mix(1.0, 0.6, ink.g);
  vec3 albedo = mat;

  float L = sunlight(p, t) * uIntensity;

  vec3 sky = vec3(0.5, 0.66, 0.74);
  vec3 col = albedo * (sky * 0.95 + uSun * L * 1.3);
  col += uMat * uSun * vec3(0.9, 1.15, 0.6) * L * 0.55;
  col = mix(col, vec3(0.78, 0.85, 0.82) + uSun * L * 0.5, ink.r * 0.92);
  col += vec3(0.8) * glow * (0.05 + 0.12 * L);

  col = 1.0 - exp(-col * 1.2);
  vec2 v = vUv - 0.5;
  col *= 1.0 - 0.35 * dot(v, v);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash(frag + fract(t) * 91.7) - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}`;

  function initCuttingMat() {
    const canvas = document.getElementById("cutting-mat-canvas");
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    const ink2d = document.createElement("canvas");
    const ctx = ink2d.getContext("2d");

    if (!gl || !ctx) {
      console.warn("WebGL2 not supported, cutting mat fallback active");
      canvas.style.display = "none";
      return;
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const u = name => gl.getUniformLocation(program, name);
    const uInk = u("uInk");
    const uResolution = u("uResolution");
    const uTime = u("uTime");
    const uMat = u("uMat");
    const uSun = u("uSun");
    const uIntensity = u("uIntensity");
    gl.uniform1i(uInk, 0);

    const cfg = {
      color: "#0c7f55",
      sunColor: "#fff0cf",
      intensity: 1.15,
      speed: 0.9,
      unit: 36
    };

    let dirty = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      canvas.width = ink2d.width = Math.round(w * dpr);
      canvas.height = ink2d.height = Math.round(h * dpr);
      drawMat(ctx, w, h, dpr, cfg.unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink2d);
      gl.viewport(0, 0, canvas.width, canvas.height);
      dirty = false;
    };

    window.addEventListener("resize", () => { dirty = true; });
    window.addEventListener("orientationchange", () => { dirty = true; });

    const T0 = 40;
    let sim = T0;
    let last = performance.now();

    const render = (time) => {
      if (dirty) resize();
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform3fv(uMat, hexToLinear(cfg.color));
      gl.uniform3fv(uSun, hexToLinear(cfg.sunColor));
      gl.uniform1f(uIntensity, cfg.intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now) => {
      sim += Math.min(0.1, (now - last) / 1000) * cfg.speed;
      last = now;
      render(sim);
      requestAnimationFrame(frame);
    };

    resize();
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCuttingMat);
  } else {
    initCuttingMat();
  }
})();
