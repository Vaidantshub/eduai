/* ======================================================================
 *  LightSpeed Full-Viewport Shader Background (light-speed-bg.js)
 *  Exact Matthias Hurrle (@atzedent) / React Bits LightSpeed WebGL2 shader
 *  with graceful Canvas2D fallback when WebGL2 is unavailable.
 * ====================================================================== */
(function initLightSpeedBackground() {
  "use strict";

  const root = document.getElementById("light-speed-bg");
  if (!root) return;

  const canvas = document.createElement("canvas");
  canvas.className = "light-speed-canvas";
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  root.replaceChildren(canvas);

  const FRAG = `#version 300 es
precision highp float;
out vec4 O;
uniform float time;
uniform vec2 resolution;

#define FC gl_FragCoord.xy
#define R  resolution
#define T  time
#define hue(a) (.6+.6*cos(6.3*(a)+vec3(0,83,21)))

float rnd(float a) {
  vec2 p = fract(a * vec2(12.9898, 78.233));
  p += dot(p, p*345.);
  return fract(p.x * p.y);
}
vec3 pattern(vec2 uv) {
  vec3 col = vec3(0.);
  for (float i=.0; i++<20.;) {
    float a = rnd(i);
    vec2 n = vec2(a, fract(a*34.56));
    vec2 p = sin(n*(T+7.) + T*.5);
    float d = dot(uv-p, uv-p);
    col += .00125/d * hue(dot(uv,uv) + i*.125 + T);
  }
  return col;
}
void main(void) {
  vec2 uv = (FC - .5 * R) / min(R.x, R.y);
  vec3 col = vec3(0.);
  float s = 2.4;
  float a = atan(uv.x, uv.y);
  float b = length(uv);
  uv = vec2(a * 5. / 6.28318, .05 / tan(b) + T);
  uv = fract(uv) - .5;
  col += pattern(uv * s);
  O = vec4(col, 1.);
}`;

  const VERT = `#version 300 es
precision highp float;
in vec2 position;
void main(){
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  let gl = null;
  try {
    const c = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (c && typeof c.createShader === "function") gl = c;
  } catch (e) {}

  const reduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speed = 0.72;

  if (gl) {
    try {
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          throw new Error("Shader compile failed");
        }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error("Program link failed");
      }

      gl.useProgram(prog);
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, -1, -1, 1, 1, 1, -1]), gl.STATIC_DRAW);
      const locPos = gl.getAttribLocation(prog, "position");
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(prog, "time");
      const uRes = gl.getUniformLocation(prog, "resolution");

      function resize() {
        const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
        const w = root.clientWidth || window.innerWidth || 1280;
        const h = root.clientHeight || window.innerHeight || 800;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
      }

      if (typeof ResizeObserver === "function") {
        new ResizeObserver(resize).observe(root);
      }
      window.addEventListener("resize", resize, { passive: true });
      resize();

      const start = performance.now();
      function renderOnce(sec) {
        gl.useProgram(prog);
        gl.uniform1f(uTime, sec);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (reduced) {
        renderOnce(1.2);
      } else {
        const tick = (t) => {
          requestAnimationFrame(tick);
          if (document.hidden) return;
          renderOnce((t - start) * 0.001 * speed);
        };
        requestAnimationFrame(tick);
      }
      root.setAttribute("data-ready", "true");
      return;
    } catch (e) {
      gl = null;
    }
  }

  // Graceful Canvas2D tunnel fallback
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (ctx) {
    const rays = Array.from({ length: 48 }, (_, i) => ({
      a: (i / 48) * Math.PI * 2,
      z: (i * 0.19) % 1,
      hue: (i * 22) % 360
    }));
    const resize2d = () => {
      canvas.width = root.clientWidth || window.innerWidth || 1280;
      canvas.height = root.clientHeight || window.innerHeight || 800;
    };
    resize2d();
    window.addEventListener("resize", resize2d, { passive: true });
    let prev = performance.now();
    const frame2d = (now) => {
      if (!reduced) requestAnimationFrame(frame2d);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "rgba(3, 5, 12, 0.35)";
      ctx.fillRect(0, 0, w, h);
      rays.forEach((r) => {
        r.z = (r.z + dt * 0.35) % 1;
        const dist = (0.08 + r.z * 0.72) * Math.min(w, h);
        const x = w / 2 + Math.cos(r.a) * dist;
        const y = h / 2 + Math.sin(r.a) * dist;
        ctx.strokeStyle = `hsla(${r.hue}, 85%, 65%, ${1 - r.z})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(w / 2 + Math.cos(r.a) * dist * 1.18, h / 2 + Math.sin(r.a) * dist * 1.18);
        ctx.stroke();
      });
    };
    requestAnimationFrame(frame2d);
  }
  root.setAttribute("data-ready", "true");
})();
