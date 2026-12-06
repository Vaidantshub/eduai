"use client";
// Koi Pond by Louis Studios.
// 341 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react"

/**
 * Koi Pond. A living pond seen from above: computed caustic light over deep water, stones,
 * lily pads and procedural koi that scatter from a tap and gather under a resting pointer.
 * One file, React only, WebGL with a 2D canvas fallback.
 */

export interface KoiPondProps {
  /** Number of koi in the pond, 0 to 12. */
  count?: number
  /** Koi palette as CSS colours: white, orange, red, gold, ink. Patterns are mixed from these per fish. */
  colors?: string[]
  /** Water tint as a CSS colour. The pond floor and the depth shading derive from it. */
  tint?: string
  /** Colour of the caustic light network and ripple glints. */
  light?: string
  /** Lily pad colour. Veins and rims derive from it. */
  pad?: string
  /** Flower petal colours, used in turn around the edges. */
  petals?: string[]
  /** Speed multiplier for the water and the fish. 1 is the calm default. */
  speed?: number
  /** Whether pointer, touch and keyboard make ripples and move the fish. Defaults to true. */
  interactive?: boolean
  /** Drops a ripple by itself every few seconds so the pond shows its reactions untouched. Defaults to false. */
  demo?: boolean
  /** Seed for the fish patterns, their routes and the layout of stones and plants. */
  seed?: number
  /** Seconds after which the idle motion repeats exactly, for seamless recordings. */
  loop?: number
  /** Width in px of the soft feathered edge. 0 gives a hard edge for full bleed backgrounds. */
  feather?: number
  /** Corner radius of the pond window in px. */
  radius?: number
  /** Whether lily pads and flowers are drawn around the edges. Defaults to true. */
  plants?: boolean
  /** Upper limit for the device pixel ratio used when rendering. */
  maxDpr?: number
  /** Freezes the pond on its current frame. Defaults to false. */
  paused?: boolean
  /** Text read by screen readers for the pond. */
  label?: string
  /** Called with the ripple position (0 to 1 on both axes) whenever a ripple is dropped by pointer, touch or keyboard. */
  onRipple?: (point: { x: number; y: number }) => void
  /** Content rendered above the water, for use as a hero background. */
  children?: React.ReactNode
  /** Class name for the root element. */
  className?: string
  /** Inline style for the root element. The pond fills whatever box it is given. */
  style?: React.CSSProperties
}

type RGB = [number, number, number]

const TAU = Math.PI * 2
const N_SPINE = 10
const MAX_RIP = 12
const MAX_BEND = 8
const WIDTHS = [0.46, 0.84, 1.0, 1.0, 0.92, 0.78, 0.6, 0.42, 0.27, 0.16]
const RATES = [0.55, -0.4, 0.24, -0.2, 0.3]

function mulberry(seed: number) {
  let a = (seed | 0) + 0x6d2b79f5
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let probe: CanvasRenderingContext2D | null = null
function toRgb(css: string, fallback: RGB): RGB {
  try {
    if (!probe) {
      const c = document.createElement("canvas")
      c.width = c.height = 1
      probe = c.getContext("2d", { willReadFrequently: true })
    }
    if (!probe) return fallback
    probe.clearRect(0, 0, 1, 1)
    probe.fillStyle = "rgba(1,2,3,0.5)" // ls:keep
    probe.fillStyle = css
    if (probe.fillStyle === "rgba(1, 2, 3, 0.5)") return fallback // ls:keep
    probe.fillRect(0, 0, 1, 1)
    const d = probe.getImageData(0, 0, 1, 1).data
    if (d[3] === 0) return fallback
    return [d[0] / 255, d[1] / 255, d[2] / 255]
  } catch {
    return fallback
  }
}
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const mixRgb = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const css = (c: RGB, a = 1) => `rgba(${Math.round(clamp(c[0], 0, 1) * 255)},${Math.round(clamp(c[1], 0, 1) * 255)},${Math.round(clamp(c[2], 0, 1) * 255)},${a})`
const BLACK: RGB = [0, 0, 0] // ls:keep
const WHITE: RGB = [1, 1, 1] // ls:keep

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uDpr;
uniform float uU;
uniform float uFeather;
uniform float uRadius;
uniform float uCell;
uniform float uPh[5];
uniform float uDrift;
uniform vec4 uRip[${MAX_RIP}];
uniform vec3 uBend[${MAX_BEND}];
uniform vec3 uTint;
uniform vec3 uLight;
uniform sampler2D uUnder;
uniform sampler2D uTop;
const float TAU = 6.28318530718;

vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float cells(vec2 q, float ph) {
  vec2 n = floor(q); vec2 f = fract(q);
  float f1 = 8.0; float f2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.5 + 0.4 * sin(ph + TAU * hash2(n + g));
      float d = length(g + o - f);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }
    }
  }
  return f2 - f1;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 disp = vec2(0.0);
  float glint = 0.0;
  for (int k = 0; k < ${MAX_RIP}; k++) {
    vec4 r = uRip[k];
    if (r.z >= 0.0) {
      vec2 dv = p - r.xy;
      float d = length(dv) + 0.001;
      float x = d - r.z * uU * 135.0;
      float w = uU * (20.0 + r.z * 16.0);
      float env = exp(-x * x / (w * w));
      float amp = r.w * exp(-r.z * 1.15) * smoothstep(0.0, 0.12, r.z);
      float ph = x * 0.36 / uU;
      disp += dv / d * sin(ph) * env * amp;
      glint += cos(ph) * env * amp;
    }
  }
  vec2 bend = vec2(0.0);
  for (int k = 0; k < ${MAX_BEND}; k++) {
    vec3 f = uBend[k];
    vec2 dv = p - f.xy;
    float rr = uU * 46.0;
    bend += dv * exp(-dot(dv, dv) / (rr * rr)) * f.z;
  }
  vec2 sway = vec2(sin(p.y * 0.021 / uU + uDrift), cos(p.x * 0.019 / uU - uDrift)) * 1.6 * uU;
  vec2 uvU = (p + disp * 8.0 * uU + sway) / uRes;
  vec3 under = texture2D(uUnder, uvU).rgb;

  vec2 cp = (p + disp * 14.0 * uU + bend) / uCell;
  vec2 orbit = vec2(cos(uDrift), sin(uDrift)) * 0.7;
  cp += 0.2 * vec2(sin(cp.y * 1.3 + uDrift), sin(cp.x * 1.1 - uDrift));
  cp += 0.46 * (vec2(vnoise(cp * 1.9 + orbit), vnoise(cp * 1.9 + 7.3 - orbit)) - 0.5);
  cp += 0.05 * (vec2(vnoise(cp * 5.1 - orbit), vnoise(cp * 5.1 + 3.1 + orbit)) - 0.5);
  float e1 = cells(cp, uPh[0]);
  float e2 = cells(cp * 0.61 + vec2(3.7, 1.9), uPh[1]);
  float v1 = smoothstep(0.22, 0.75, vnoise(cp * 1.1 + orbit * 0.6 + 4.0));
  float v2 = smoothstep(0.25, 0.8, vnoise(cp * 0.8 - orbit * 0.6 + 9.0));
  float lines = exp(-e1 * e1 * 150.0) * (0.3 + 0.62 * v1) + exp(-e2 * e2 * 300.0) * (0.18 + 0.5 * v2);
  float glow = exp(-e1 * e1 * 11.0) * (0.4 + 0.45 * v1) + exp(-e2 * e2 * 18.0) * (0.22 + 0.35 * v2);
  vec3 col = mix(under, uTint, 0.1);
  col *= 0.8 + 0.7 * glow;
  col += uLight * (lines * 0.47 + glow * glow * 0.08);
  col += uLight * glint * 0.2;
  col *= 1.0 + glint * 0.25;
  col = min(col, max(under * 1.05, vec3(0.9)));

  vec4 top = texture2D(uTop, (p + disp * 3.0 * uU + sway * 0.6) / uRes);
  col = col * (1.0 - top.a) + top.rgb * (1.0 + lines * 0.12);

  float f = max(uFeather, 0.001);
  float e = -sdBox(p - uRes * 0.5, uRes * 0.5, min(uRadius, min(uRes.x, uRes.y) * 0.5));
  float n = vnoise(p * 0.05 / uU) * 0.65 + vnoise(p * 0.13 / uU) * 0.35;
  float a = uFeather > 0.0 ? smoothstep(0.15 * f, 1.45 * f, e + (n - 0.5) * 0.3 * f) : step(0.0, e);
  col = mix(col, mix(uTint, uLight, 0.62), (1.0 - smoothstep(0.0, 3.2 * f, e)) * 0.45 * step(0.001, uFeather));
  col = clamp(col, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}`

interface Patch { i: number; off: number; r: number; c: number; sx: number }
interface Fish {
  x: number; y: number; a: number; v: number
  sp: Float32Array
  size: number; kind: number; ph: number
  cx: number; cy: number; ax: number; ay: number; bx: number; by: number
  m1: number; m2: number; p1: number; p2: number; p3: number; p4: number
  fear: number; away: number; ox: number; oy: number
  patches: Patch[]
  base: number; fin: number
}
interface Ripple { x: number; y: number; t: number; s: number }

export function KoiPond({
  count = 5,
  colors = ["#f6f1e7", "#f07a1e", "#d9391f", "#f4b63c", "#26262b"],
  tint = "#33592f",
  light = "#f1ffd9",
  pad = "#6fae5c",
  petals = ["#ffffff", "#f7bfd6", "#cdbdf2"],
  speed = 1,
  interactive = true,
  demo = false,
  seed = 7,
  loop = 40,
  feather = 18,
  radius = 36,
  plants = true,
  maxDpr = 1.5,
  paused = false,
  label = "Koi pond",
  onRipple,
  children,
  className,
  style,
}: KoiPondProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const markRef = React.useRef(null as HTMLDivElement | null)
  const apiRef = React.useRef(null as { drop: (x: number, y: number, s: number, user: boolean) => void; kick: () => void } | null)
  const live = React.useRef({ speed, interactive, demo, paused, onRipple })
  live.current = { speed, interactive, demo, paused, onRipple }
  const [focusRing, setFocusRing] = React.useState(false)
  const keyPt = React.useRef({ x: 0.5, y: 0.5 })

  const colorsKey = colors.join("|")
  const petalsKey = petals.join("|")

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    let disposed = false

    const mq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null
    let reduced = !!mq && mq.matches
    const onMq = () => { reduced = !!mq && mq.matches }
    mq?.addEventListener?.("change", onMq)

    // Colours, all derived from the props.
    const tintC = toRgb(tint, [0.114, 0.353, 0.169])
    const lightC = toRgb(light, [0.945, 1, 0.851])
    const padC = toRgb(pad, [0.435, 0.682, 0.361])
    const koiC = (colors.length ? colors : ["#f6f1e7"]).map((c) => toRgb(c, [0.96, 0.94, 0.9]))
    const petalC = (petals.length ? petals : ["#ffffff"]).map((c) => toRgb(c, [1, 1, 1]))
    const pollenColor = "#f4d640"
    const stoneColors = ["#3f4a44", "#1c2620", "#5a5a2a"]
    const weedColor = "#b9d94c"
    const koi = (i: number) => koiC[i % koiC.length]

    const P = Math.max(4, loop)
    const count_ = Math.round(clamp(count, 0, 12))
    let W = 0, H = 0, U = 1, dpr = 1

    // Layers.
    const under = document.createElement("canvas")
    const bed = document.createElement("canvas")
    const top = document.createElement("canvas")
    const uctx = under.getContext("2d")!
    let gl: WebGLRenderingContext | null = null
    let ctx2: CanvasRenderingContext2D | null = null
    let prog: WebGLProgram | null = null
    let texU: WebGLTexture | null = null
    let texT: WebGLTexture | null = null
    let loc: Record<string, WebGLUniformLocation | null> = {}
    let maskC: HTMLCanvasElement | null = null
    let cauC: HTMLCanvasElement | null = null
    let cauData: ImageData | null = null

    function initGL(): boolean {
      try {
        gl = (canvas!.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "low-power" }) as WebGLRenderingContext | null)
        if (!gl) return false
        const mk = (type: number, src: string) => {
          const s = gl!.createShader(type)!
          gl!.shaderSource(s, src)
          gl!.compileShader(s)
          if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(s) || "shader")
          return s
        }
        prog = gl.createProgram()!
        gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT))
        gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FRAG))
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link")
        gl.useProgram(prog)
        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        const ap = gl.getAttribLocation(prog, "aPos")
        gl.enableVertexAttribArray(ap)
        gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0)
        loc = {}
        for (const n of ["uRes", "uDpr", "uU", "uFeather", "uRadius", "uCell", "uPh", "uDrift", "uRip", "uBend", "uTint", "uLight", "uUnder", "uTop"]) loc[n] = gl.getUniformLocation(prog, n)
        const tex = (unit: number) => {
          const t = gl!.createTexture()
          gl!.activeTexture(gl!.TEXTURE0 + unit)
          gl!.bindTexture(gl!.TEXTURE_2D, t)
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR)
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR)
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
          gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
          return t
        }
        texU = tex(0)
        texT = tex(1)
        gl.uniform1i(loc.uUnder, 0)
        gl.uniform1i(loc.uTop, 1)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1)
        gl.disable(gl.BLEND)
        return true
      } catch {
        gl = null
        return false
      }
    }
    const forced2d = typeof window !== "undefined" && (window as unknown as { __koiPond2d?: boolean }).__koiPond2d === true
    let useGL = !forced2d && initGL()
    if (!useGL) ctx2 = canvas.getContext("2d")
    let topDirty = true

    const onLost = (e: Event) => { e.preventDefault(); useGL = false }
    const onRestored = () => { useGL = initGL(); topDirty = true; kick() }
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)

    // Fish.
    const rnd = mulberry(seed * 9973 + 11)
    const kinds = [0, 1, 3, 2, 4, 0, 1, 3, 4, 2, 0, 1]
    const fish: Fish[] = []
    for (let i = 0; i < count_; i++) {
      const kind = kinds[(i + (seed % 5 + 5)) % kinds.length]
      const m1 = Math.max(1, Math.round(P / (13 + rnd() * 9))) * (rnd() < 0.5 ? -1 : 1)
      const m2 = Math.max(1, Math.abs(m1)) * (rnd() < 0.5 ? 2 : 3) * (rnd() < 0.5 ? -1 : 1)
      const patches: Patch[] = []
      let base = 0, fin = 0
      const blob = (c: number, n: number, from: number, to: number, big: number) => {
        for (let k = 0; k < n; k++) patches.push({ i: Math.round(from + (to - from) * ((k + rnd() * 0.8) / n)), off: (rnd() - 0.5) * 1.5, r: big * (0.7 + rnd() * 0.6), c, sx: 1 + rnd() * 0.8 })
      }
      if (kind === 0) { base = 0; fin = 0; blob(2, 4, 0, 8, 0.085) }
      else if (kind === 1) { base = 1; fin = 1; blob(0, 3, 1, 8, 0.07) }
      else if (kind === 2) { base = 3; fin = 3; blob(1, 1, 3, 6, 0.04) }
      else if (kind === 3) { base = 0; fin = 0; blob(1, 3, 0, 7, 0.08); blob(4, 3, 2, 8, 0.035) }
      else { base = 2; fin = 0; blob(0, 2, 0, 2, 0.06); blob(0, 2, 5, 8, 0.05) }
      fish.push({
        x: 0, y: 0, a: rnd() * TAU, v: 0, sp: new Float32Array(N_SPINE * 2),
        size: 0.86 + rnd() * 0.3, kind, ph: rnd() * TAU,
        cx: 0.5 + (rnd() - 0.5) * 0.12, cy: 0.5 + (rnd() - 0.5) * 0.12,
        ax: 0.2 + rnd() * 0.14, ay: 0.17 + rnd() * 0.13, bx: 0.03 + rnd() * 0.06, by: 0.03 + rnd() * 0.06,
        m1, m2, p1: rnd() * TAU, p2: rnd() * TAU, p3: rnd() * TAU, p4: rnd() * TAU,
        fear: 0, away: 0, ox: Math.cos(i * 2.4) * (18 + i * 7), oy: Math.sin(i * 2.4) * (18 + i * 7),
        patches, base, fin,
      })
    }
    const homeOf = (f: Fish, t: number): [number, number] => {
      const th = (TAU * t) / P
      return [
        (f.cx + f.ax * Math.sin(f.m1 * th + f.p1) + f.bx * Math.sin(f.m2 * th + f.p2)) * W,
        (f.cy + f.ay * Math.cos(f.m1 * th + f.p3) + f.by * Math.cos(f.m2 * th + f.p4)) * H,
      ]
    }
    let seated = false
    // Loop closure: after a few untouched loops the pose at the loop start is kept, and the koi are eased
    // back onto it over the last second of each loop, so the idle pond repeats exactly.
    let startPose: Float32Array[] | null = null
    let poseLoop = -1
    let touched = true
    const POSE = 5 + N_SPINE * 2
    const savePose = () => fish.map((f) => { const p = new Float32Array(POSE); p[0] = f.x; p[1] = f.y; p[2] = f.a; p[3] = f.v; p.set(f.sp, 5); return p })
    const easePose = (w: number) => {
      if (!startPose) return
      fish.forEach((f, i) => {
        const p = startPose![i]
        f.x += (p[0] - f.x) * w; f.y += (p[1] - f.y) * w
        f.a += Math.atan2(Math.sin(p[2] - f.a), Math.cos(p[2] - f.a)) * w
        f.v += (p[3] - f.v) * w
        for (let k = 0; k < N_SPINE * 2; k++) f.sp[k] += (p[5 + k] - f.sp[k]) * w
        if (w >= 1) f.fear = 0
      })
    }
    const seat = (t: number) => {
      for (const f of fish) {
        const [hx, hy] = homeOf(f, t)
        const [nx, ny] = homeOf(f, t + 0.3)
        f.x = hx; f.y = hy; f.a = Math.atan2(ny - hy, nx - hx); f.v = 30 * U
        const seg = (LEN(f) * 0.78) / (N_SPINE - 1)
        for (let i = 0; i < N_SPINE; i++) { f.sp[i * 2] = f.x - Math.cos(f.a) * seg * i; f.sp[i * 2 + 1] = f.y - Math.sin(f.a) * seg * i }
      }
      seated = true
    }
    const LEN = (f: Fish) => 136 * U * f.size

    // Ripples.
    const ripples: Ripple[] = []
    let T = 0 // pond time in seconds
    const drop = (x: number, y: number, s: number, user: boolean) => {
      if (ripples.length >= MAX_RIP) {
        let o = 0
        for (let i = 1; i < ripples.length; i++) if (ripples[i].s * Math.exp(-(T - ripples[i].t)) < ripples[o].s * Math.exp(-(T - ripples[o].t))) o = i
        ripples.splice(o, 1)
      }
      ripples.push({ x, y, t: T, s })
      if (s >= 0.8) {
        fish.forEach((f, i) => {
          const dx = f.x - x, dy = f.y - y
          const d = Math.hypot(dx, dy)
          if (d < 190 * U) { f.fear = 0.9 + 0.5 * (1 - d / (190 * U)); f.away = Math.atan2(dy, dx) + Math.sin(i * 7.3) * 0.5 }
        })
      }
      if (user) touched = true
      if (user && W > 0) live.current.onRipple?.({ x: clamp(x / W, 0, 1), y: clamp(y / H, 0, 1) })
      kick()
    }
    apiRef.current = { drop, kick: () => kick() }

    // Static scenery.
    function blobPath(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot: number, r: () => number, wob: number) {
      const n = 9
      const pts: number[] = []
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU
        const k = 1 + (r() - 0.5) * wob
        const px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k
        pts.push(x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot))
      }
      c.beginPath()
      for (let i = 0; i <= n; i++) {
        const a = i % n, b = (i + 1) % n
        const mx = (pts[a * 2] + pts[b * 2]) / 2, my = (pts[a * 2 + 1] + pts[b * 2 + 1]) / 2
        if (i === 0) c.moveTo(mx, my)
        else c.quadraticCurveTo(pts[a * 2], pts[a * 2 + 1], mx, my)
      }
      c.closePath()
    }
    function drawBed() {
      bed.width = under.width
      bed.height = under.height
      const c = bed.getContext("2d")!
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      const r = mulberry(seed * 131 + 5)
      const deep = mixRgb(tintC, BLACK, 0.42)
      const mid = mixRgb(tintC, WHITE, 0.08)
      c.fillStyle = css(mixRgb(tintC, BLACK, 0.18))
      c.fillRect(0, 0, W, H)
      for (let i = 0; i < 46; i++) {
        const x = r() * W, y = r() * H, rad = (40 + r() * 110) * U
        const g = c.createRadialGradient(x, y, 0, x, y, rad)
        const col = r() < 0.55 ? deep : mid
        g.addColorStop(0, css(col, 0.5))
        g.addColorStop(1, css(col, 0))
        c.fillStyle = g
        c.fillRect(x - rad, y - rad, rad * 2, rad * 2)
      }
      // Stones.
      const stones: [number, number, number, number, number][] = [
        [0.105, 0.27, 34, 37, 0], [0.3, 0.74, 39, 35, 2], [0.77, 0.36, 48, 42, 1], [0.36, 0.93, 26, 20, 1], [0.62, 0.86, 22, 18, 0], [0.9, 0.56, 24, 28, 1],
      ]
      for (const [fx, fy, rx0, ry0, ci] of stones) {
        const x = (fx + (r() - 0.5) * 0.04) * W, y = (fy + (r() - 0.5) * 0.04) * H
        const rx = rx0 * U * (0.9 + r() * 0.25), ry = ry0 * U * (0.9 + r() * 0.25)
        const stone = toRgb(stoneColors[ci], [0.4, 0.45, 0.42])
        const body = mixRgb(stone, tintC, 0.1)
        c.save()
        c.shadowColor = "rgba(0,0,0,0.75)"
        c.shadowBlur = 20 * U * dpr
        c.shadowOffsetX = 6 * U * dpr
        c.shadowOffsetY = 10 * U * dpr
        blobPath(c, x, y, rx, ry, r() * 3, r, 0.22)
        const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.35, rx * 0.05, x, y, Math.max(rx, ry) * 1.1)
        g.addColorStop(0, css(mixRgb(body, WHITE, 0.5)))
        g.addColorStop(0.3, css(mixRgb(body, WHITE, 0.14)))
        g.addColorStop(0.6, css(body))
        g.addColorStop(1, css(mixRgb(body, BLACK, 0.7)))
        c.fillStyle = g
        c.fill()
        c.restore()
        c.save()
        c.globalAlpha = 0.3
        c.fillStyle = css(mixRgb(body, WHITE, 0.75))
        c.beginPath()
        c.ellipse(x - rx * 0.28, y - ry * 0.36, rx * 0.34, ry * 0.16, -0.5, 0, TAU)
        c.fill()
        c.restore()
      }
      // Reeds lying under the surface: clumps of thin dark blades, mostly along the left and bottom banks.
      if (plants) {
        const rr = mulberry(seed * 211 + 9)
        const tufts: [number, number, number, number][] = [
          [0.0, 0.2, 0.25, 8], [0.02, 0.44, 0, 12], [0.0, 0.7, -0.3, 9],
          [0.33, 1.0, -1.35, 9], [0.55, 0.99, -1.55, 12], [0.8, 1.0, -1.9, 9],
          [0.99, 0.63, Math.PI, 8], [0.13, 0.02, 1.2, 6],
        ]
        c.lineCap = "round"
        for (const [fx, fy, dir, n] of tufts) {
          for (let k = 0; k < n; k++) {
            const a = dir + (rr() - 0.5) * 1.0
            const len = (70 + rr() * 120) * U
            const x0 = fx * W + (rr() - 0.5) * 16 * U, y0 = fy * H + (rr() - 0.5) * 30 * U
            const bendA = a + (rr() - 0.5) * 0.8
            const x1 = x0 + Math.cos(bendA) * len, y1 = y0 + Math.sin(bendA) * len
            const g = c.createLinearGradient(x0, y0, x1, y1)
            const blade = mixRgb(tintC, BLACK, 0.62 + rr() * 0.26)
            g.addColorStop(0, css(blade, 0.92))
            g.addColorStop(1, css(blade, 0.35))
            c.strokeStyle = g
            c.lineWidth = (1.1 + rr() * 1.9) * U
            c.beginPath()
            c.moveTo(x0, y0)
            c.quadraticCurveTo(x0 + Math.cos(a) * len * 0.5, y0 + Math.sin(a) * len * 0.5, x1, y1)
            c.stroke()
          }
        }
      }
      // Duckweed specks.
      const weed = toRgb(weedColor, [0.72, 0.85, 0.3])
      const clusters: [number, number][] = [[0.3, 0.06], [0.07, 0.42], [0.2, 0.6], [0.55, 0.08], [0.9, 0.88], [0.47, 0.9], [0.86, 0.3], [0.68, 0.7], [0.14, 0.72]]
      for (const [fx, fy] of clusters) {
        const cxp = (fx + (r() - 0.5) * 0.05) * W, cyp = (fy + (r() - 0.5) * 0.05) * H
        const n = 26 + Math.floor(r() * 30)
        for (let k = 0; k < n; k++) {
          const a = r() * TAU, d = Math.pow(r(), 0.7) * 46 * U
          c.fillStyle = css(mixRgb(weed, tintC, r() * 0.35), 0.75 + r() * 0.25)
          c.beginPath()
          c.arc(cxp + Math.cos(a) * d * 1.3, cyp + Math.sin(a) * d * 0.8, (0.9 + r() * 1.1) * U, 0, TAU)
          c.fill()
        }
      }
    }
    function drawTop() {
      top.width = under.width
      top.height = under.height
      const c = top.getContext("2d")!
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, W, H)
      if (!plants) return
      const r = mulberry(seed * 577 + 3)
      const pads: [number, number, number][] = [
        [0.055, 0.07, 40], [0.0, 0.3, 30], [0.015, 0.63, 36], [0.045, 0.86, 44], [0.2, 0.97, 30], [0.27, 0.9, 26], [0.12, 0.99, 28],
        [0.44, 0.02, 30], [0.5, 0.06, 20], [0.74, 0.1, 30], [0.84, 0.03, 34], [0.94, 0.12, 46], [1.0, 0.36, 34], [0.985, 0.8, 30], [0.93, 0.86, 22], [0.955, 0.97, 30], [0.7, 0.99, 24],
      ]
      for (const [fx, fy, r0] of pads) {
        const x = (fx + (r() - 0.5) * 0.02) * W, y = (fy + (r() - 0.5) * 0.02) * H
        const rad = r0 * U * (0.9 + r() * 0.25)
        const rot = r() * TAU
        const notch = 0.22 + r() * 0.2
        const shade = (r() - 0.5) * 0.16
        const body = shade > 0 ? mixRgb(padC, WHITE, shade) : mixRgb(padC, BLACK, -shade)
        c.save()
        c.translate(x, y)
        c.rotate(rot)
        c.shadowColor = "rgba(0,0,0,0.42)"
        c.shadowBlur = 12 * U * dpr
        c.shadowOffsetX = 3 * U * dpr
        c.shadowOffsetY = 6 * U * dpr
        c.beginPath()
        c.moveTo(0, 0)
        c.arc(0, 0, rad, notch / 2, TAU - notch / 2)
        c.closePath()
        const g = c.createRadialGradient(-rad * 0.2, -rad * 0.2, rad * 0.1, 0, 0, rad)
        g.addColorStop(0, css(mixRgb(body, WHITE, 0.2)))
        g.addColorStop(0.8, css(body))
        g.addColorStop(1, css(mixRgb(body, BLACK, 0.16)))
        c.fillStyle = g
        c.fill()
        c.shadowColor = "transparent"
        c.strokeStyle = css(mixRgb(body, WHITE, 0.35), 0.5)
        c.lineWidth = 0.8 * U
        for (let k = 1; k < 10; k++) {
          const a = notch / 2 + ((TAU - notch) * k) / 10
          c.beginPath()
          c.moveTo(0, 0)
          c.lineTo(Math.cos(a) * rad * 0.92, Math.sin(a) * rad * 0.92)
          c.stroke()
        }
        c.restore()
      }
      const flowers: [number, number, number, number][] = [
        [0.035, 0.09, 17, 0], [0.1, 0.83, 24, 0], [0.9, 0.16, 22, 1], [0.19, 0.95, 16, 1], [0.445, 0.03, 18, 2], [0.965, 0.8, 16, 2],
      ]
      for (const [fx, fy, r0, ci] of flowers) {
        const x = fx * W, y = fy * H, rad = r0 * U
        const petal = petalC[ci % petalC.length]
        c.save()
        c.translate(x, y)
        c.rotate(r() * TAU)
        c.shadowColor = "rgba(0,0,0,0.35)"
        c.shadowBlur = 8 * U * dpr
        c.shadowOffsetY = 3 * U * dpr
        for (let ring = 0; ring < 3; ring++) {
          const n = ring === 0 ? 9 : ring === 1 ? 7 : 5
          const len = rad * (1 - ring * 0.27)
          for (let k = 0; k < n; k++) {
            const a = (k / n) * TAU + ring * 0.35
            c.save()
            c.rotate(a)
            c.beginPath()
            c.moveTo(0, 0)
            c.quadraticCurveTo(len * 0.5, -len * 0.3, len, 0)
            c.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0)
            const g = c.createLinearGradient(0, 0, len, 0)
            g.addColorStop(0, css(mixRgb(petal, BLACK, 0.1 - ring * 0.03)))
            g.addColorStop(1, css(mixRgb(petal, WHITE, 0.25 + ring * 0.2)))
            c.fillStyle = g
            c.fill()
            c.restore()
            if (ring === 0 && k === 0) c.shadowColor = "transparent"
          }
          c.shadowColor = "transparent"
        }
        c.fillStyle = pollenColor
        c.beginPath()
        c.arc(0, 0, rad * 0.2, 0, TAU)
        c.fill()
        c.restore()
      }
    }
    function drawMask() {
      maskC = document.createElement("canvas")
      maskC.width = canvas!.width
      maskC.height = canvas!.height
      const c = maskC.getContext("2d")!
      const f = feather * 0.9
      const rr = Math.min(radius, Math.min(W, H) / 2)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.fillStyle = "#000000" // ls:keep
      if (feather > 0) {
        c.shadowColor = "#000000" // ls:keep
        c.shadowBlur = f * dpr
        c.shadowOffsetX = W * 3 * dpr
        c.translate(-W * 3, 0)
      }
      const x = f, y = f, w = W - f * 2, h = H - f * 2
      c.beginPath()
      c.moveTo(x + rr, y)
      c.arcTo(x + w, y, x + w, y + h, rr)
      c.arcTo(x + w, y + h, x, y + h, rr)
      c.arcTo(x, y + h, x, y, rr)
      c.arcTo(x, y, x + w, y, rr)
      c.closePath()
      c.fill()
    }

    function resize() {
      const rect = root!.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height))
      const want = clamp(Math.min(window.devicePixelRatio || 1, maxDpr), 0.5, 3)
      const d = Math.min(want, Math.sqrt(1600000 / (w * h)))
      if (w === W && h === H && d === dpr) return
      const sx = W ? w / W : 1, sy = H ? h / H : 1
      W = w; H = h; dpr = d
      U = clamp(Math.sqrt(W * H) / 590, 0.42, 1.7)
      canvas!.width = Math.round(W * dpr)
      canvas!.height = Math.round(H * dpr)
      under.width = canvas!.width
      under.height = canvas!.height
      drawBed()
      drawTop()
      topDirty = true
      if (!useGL) drawMask()
      if (!seated) seat(T)
      else for (const f of fish) { f.x *= sx; f.y *= sy; for (let i = 0; i < N_SPINE; i++) { f.sp[i * 2] *= sx; f.sp[i * 2 + 1] *= sy } }
      for (const r of ripples) { r.x *= sx; r.y *= sy }
      startPose = null; poseLoop = -1; touched = true
      kick()
    }

    // Pointer state.
    const ptr = { x: 0, y: 0, inside: false, lastMove: -10, lx: 0, ly: 0, down: false }
    let nibble = 0
    const local = (e: PointerEvent) => {
      const r = root!.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }
    const onMove = (e: PointerEvent) => {
      if (!live.current.interactive) return
      const [x, y] = local(e)
      const moved = Math.hypot(x - ptr.x, y - ptr.y)
      ptr.x = x; ptr.y = y; ptr.inside = true
      if (moved > 2) ptr.lastMove = now()
      if (!reduced && Math.hypot(x - ptr.lx, y - ptr.ly) > 34 * U) { ptr.lx = x; ptr.ly = y; drop(x, y, 0.3, false) }
    }
    const onDown = (e: PointerEvent) => {
      if (!live.current.interactive) return
      const t = e.target as HTMLElement | null
      if (t && t !== root && t.closest && t.closest("a,button,input,select,textarea,[role=button]")) return
      const [x, y] = local(e)
      ptr.x = ptr.lx = x; ptr.y = ptr.ly = y; ptr.inside = true; ptr.lastMove = now()
      keyPt.current = { x: clamp(x / W, 0, 1), y: clamp(y / H, 0, 1) }
      drop(x, y, reduced ? 0.8 : 1, true)
    }
    const onLeave = () => { ptr.inside = false }
    const onUp = (e: PointerEvent) => { if (e.pointerType !== "mouse") ptr.inside = false }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointercancel", onLeave)

    const now = () => performance.now() / 1000

    // Simulation.
    function step(dt: number) {
      const t0 = T
      T += dt
      for (let i = ripples.length - 1; i >= 0; i--) if (T - ripples[i].t > 4.2) ripples.splice(i, 1)
      if (live.current.demo) {
        const n = Math.max(1, Math.round(P / 3.4))
        const k0 = Math.floor((t0 / P) * n - 0.15), k1 = Math.floor((T / P) * n - 0.15)
        if (k1 !== k0) {
          const kk = ((k1 % n) + n) % n
          const r = mulberry(seed * 31 + kk * 101)
          drop((0.24 + r() * 0.52) * W, (0.26 + r() * 0.48) * H, 1, false)
        }
      }
      const fed = live.current.interactive && ptr.inside && now() - ptr.lastMove > 0.55
      const cruise = 46 * U
      let near = false
      for (let i = 0; i < fish.length; i++) {
        const f = fish[i]
        const L = LEN(f)
        let tx: number, ty: number
        if (fed) { tx = ptr.x + f.ox * U; ty = ptr.y + f.oy * U } else { [tx, ty] = homeOf(f, T) }
        let dx = tx - f.x, dy = ty - f.y
        const dist = Math.hypot(dx, dy)
        let want: number, vt: number, turn = 2.4
        if (f.fear > 0) {
          f.fear -= dt
          // startled fish turn back at the bank instead of leaving the window
          let wx = Math.cos(f.away), wy = Math.sin(f.away)
          const mx = W * 0.08, my = H * 0.1
          if ((f.x < mx && wx < 0) || (f.x > W - mx && wx > 0)) wx = -wx * 0.7
          if ((f.y < my && wy < 0) || (f.y > H - my && wy > 0)) wy = -wy * 0.7
          f.away = Math.atan2(wy, wx)
          want = f.away
          vt = cruise * (2.2 + 3.2 * clamp(f.fear, 0, 1))
          turn = 9
        } else {
          // keep a little apart from the others
          for (let j = 0; j < fish.length; j++) if (j !== i) {
            const ex = f.x - fish[j].x, ey = f.y - fish[j].y
            const d = Math.hypot(ex, ey)
            if (d < 60 * U && d > 0.01) { const k = ((60 * U - d) / d) * 0.9; dx += ex * k; dy += ey * k }
          }
          want = Math.atan2(dy, dx)
          vt = clamp(dist * 0.85, cruise * 0.35, cruise * 2.1)
          if (fed && dist < 30 * U) { vt = cruise * 0.22; want += Math.sin(T * 1.3 + i * 2.1) * 1.2; near = true }
        }
        let da = want - f.a
        da = Math.atan2(Math.sin(da), Math.cos(da))
        f.a += clamp(da, -turn * dt, turn * dt)
        f.v += (vt - f.v) * Math.min(1, dt * (f.fear > 0 ? 7 : 2.2))
        f.x += Math.cos(f.a) * f.v * dt
        f.y += Math.sin(f.a) * f.v * dt
        const seg = (L * 0.78) / (N_SPINE - 1)
        f.sp[0] = f.x; f.sp[1] = f.y
        for (let k = 1; k < N_SPINE; k++) {
          const ex = f.sp[k * 2] - f.sp[k * 2 - 2], ey = f.sp[k * 2 + 1] - f.sp[k * 2 - 1]
          const d = Math.hypot(ex, ey) || 1
          f.sp[k * 2] = f.sp[k * 2 - 2] + (ex / d) * seg
          f.sp[k * 2 + 1] = f.sp[k * 2 - 1] + (ey / d) * seg
        }
      }
      if (fed || ptr.inside) touched = true
      // close the loop
      const li = Math.floor(T / P)
      if (li !== Math.floor(t0 / P)) {
        if (!touched && startPose && poseLoop >= 3) easePose(1)
        else if (!touched && li <= 3) { startPose = savePose(); poseLoop = li }
        else if (touched) { startPose = null; poseLoop = -1 }
        if (!startPose && !touched && li > 3) { startPose = savePose(); poseLoop = 3 }
        touched = false
      } else if (!touched && startPose && poseLoop >= 3) {
        const left = (li + 1) * P - T
        if (left < 1) { const k = dt / Math.max(left, dt); easePose(Math.min(1, k * k * 0.5 + k * 0.5)) }
      }
      if (fed && near && !reduced) {
        nibble -= dt
        if (nibble <= 0) { nibble = 1.1; drop(ptr.x, ptr.y, 0.28, false) }
      }
    }

    // Koi drawing.
    const px = new Float32Array(N_SPINE * 2)
    const nx = new Float32Array(N_SPINE * 2)
    function smooth(c: CanvasRenderingContext2D, pts: number[], start: boolean) {
      const n = pts.length / 2
      if (start) c.moveTo(pts[0], pts[1])
      else c.lineTo(pts[0], pts[1])
      for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], (pts[i * 2] + pts[i * 2 + 2]) / 2, (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2)
      c.lineTo(pts[n * 2 - 2], pts[n * 2 - 1])
    }
    function drawFish(c: CanvasRenderingContext2D, f: Fish) {
      const L = LEN(f)
      const hw = L * 0.108
      const waveF = Math.round(P * 1.5) / P
      const phase = TAU * waveF * T + f.ph
      const swim = clamp(f.v / (46 * U), 0.25, 2.6)
      const amp = L * 0.034 * (0.55 + 0.45 * swim)
      for (let i = 0; i < N_SPINE; i++) {
        const a = Math.max(0, i - 1), b = Math.min(N_SPINE - 1, i + 1)
        let tx = f.sp[a * 2] - f.sp[b * 2], ty = f.sp[a * 2 + 1] - f.sp[b * 2 + 1]
        const d = Math.hypot(tx, ty) || 1
        tx /= d; ty /= d
        nx[i * 2] = -ty; nx[i * 2 + 1] = tx
        const u = i / (N_SPINE - 1)
        const off = Math.sin(phase - i * 0.62) * amp * (0.12 + Math.pow(u, 1.6) * 1.6)
        px[i * 2] = f.sp[i * 2] - ty * off
        px[i * 2 + 1] = f.sp[i * 2 + 1] + tx * off
      }
      const hx = px[0] - px[2], hy = px[1] - px[3]
      const hd = Math.hypot(hx, hy) || 1
      const dirx = hx / hd, diry = hy / hd
      const base = koi(f.base)
      const finC = mixRgb(koi(f.fin), WHITE, 0.25)
      const left: number[] = [], right: number[] = []
      for (let i = 0; i < N_SPINE; i++) {
        const w = hw * WIDTHS[i]
        left.push(px[i * 2] + nx[i * 2] * w, px[i * 2 + 1] + nx[i * 2 + 1] * w)
        right.unshift(px[i * 2] - nx[i * 2] * w, px[i * 2 + 1] - nx[i * 2 + 1] * w)
      }
      const noseX = px[0] + dirx * L * 0.075, noseY = px[1] + diry * L * 0.075
      const bodyPath = () => {
        c.beginPath()
        smooth(c, left, true)
        smooth(c, right, false)
        c.quadraticCurveTo(noseX - nx[0] * hw * 0.42, noseY - nx[1] * hw * 0.42, noseX, noseY)
        c.quadraticCurveTo(noseX + nx[0] * hw * 0.42, noseY + nx[1] * hw * 0.42, left[0], left[1])
        c.closePath()
      }
      const li = N_SPINE - 1
      const tdx = px[li * 2] - px[li * 2 - 2], tdy = px[li * 2 + 1] - px[li * 2 - 1]
      const ta = Math.atan2(tdy, tdx) + Math.sin(phase - N_SPINE * 0.62 - 0.5) * 0.42 * (0.5 + 0.5 * swim)
      const tailPath = () => {
        const bx = px[li * 2], by = px[li * 2 + 1]
        const tl = L * 0.27
        c.beginPath()
        c.moveTo(bx + nx[li * 2] * hw * 0.16, by + nx[li * 2 + 1] * hw * 0.16)
        const a1 = ta + 0.46, a2 = ta - 0.46
        c.quadraticCurveTo(bx + Math.cos(ta + 0.7) * tl * 0.5, by + Math.sin(ta + 0.7) * tl * 0.5, bx + Math.cos(a1) * tl, by + Math.sin(a1) * tl)
        c.quadraticCurveTo(bx + Math.cos(ta) * tl * 0.72, by + Math.sin(ta) * tl * 0.72, bx + Math.cos(ta) * tl * 0.5, by + Math.sin(ta) * tl * 0.5)
        c.quadraticCurveTo(bx + Math.cos(ta) * tl * 0.72, by + Math.sin(ta) * tl * 0.72, bx + Math.cos(a2) * tl, by + Math.sin(a2) * tl)
        c.quadraticCurveTo(bx + Math.cos(ta - 0.7) * tl * 0.5, by + Math.sin(ta - 0.7) * tl * 0.5, bx - nx[li * 2] * hw * 0.16, by - nx[li * 2 + 1] * hw * 0.16)
        c.closePath()
      }
      const fin = (i: number, side: number, len: number, spread: number) => {
        const bx = px[i * 2] + nx[i * 2] * hw * WIDTHS[i] * 0.85 * side, by = px[i * 2 + 1] + nx[i * 2 + 1] * hw * WIDTHS[i] * 0.85 * side
        const back = Math.atan2(px[i * 2 + 3] - px[i * 2 + 1], px[i * 2 + 2] - px[i * 2])
        const a = back - side * (spread + Math.sin(phase * 0.5 + side) * 0.18)
        const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len
        const ox = -Math.sin(a) * len * 0.34, oy = Math.cos(a) * len * 0.34
        c.beginPath()
        c.moveTo(bx, by)
        c.quadraticCurveTo((bx + ex) / 2 + ox, (by + ey) / 2 + oy, ex, ey)
        c.quadraticCurveTo((bx + ex) / 2 - ox * 0.5, (by + ey) / 2 - oy * 0.5, bx, by)
        c.closePath()
        c.fill()
      }
      // Shadow on the pond floor.
      c.save()
      c.translate(7 * U, 11 * U)
      c.fillStyle = "rgba(0,0,0,0.3)"
      bodyPath()
      c.fill()
      tailPath()
      c.fill()
      c.restore()
      // Fins.
      c.fillStyle = css(finC, 0.72)
      tailPath()
      c.fill()
      fin(2, 1, L * 0.2, 0.75)
      fin(2, -1, L * 0.2, 0.75)
      fin(5, 1, L * 0.1, 0.6)
      fin(5, -1, L * 0.1, 0.6)
      c.strokeStyle = css(mixRgb(finC, BLACK, 0.25), 0.35)
      c.lineWidth = 0.7 * U
      for (let k = -2; k <= 2; k++) {
        const a = ta + k * 0.17
        c.beginPath()
        c.moveTo(px[li * 2], px[li * 2 + 1])
        c.lineTo(px[li * 2] + Math.cos(a) * L * 0.2, px[li * 2 + 1] + Math.sin(a) * L * 0.2)
        c.stroke()
      }
      // Body.
      c.fillStyle = css(base)
      bodyPath()
      c.fill()
      c.save()
      bodyPath()
      c.clip()
      for (const p of f.patches) {
        const i = clamp(p.i, 0, N_SPINE - 1)
        const w = hw * WIDTHS[i]
        const cxp = px[i * 2] + nx[i * 2] * w * p.off * 0.6, cyp = px[i * 2 + 1] + nx[i * 2 + 1] * w * p.off * 0.6
        c.fillStyle = css(koi(p.c))
        c.beginPath()
        c.ellipse(cxp, cyp, L * p.r * p.sx, L * p.r, Math.atan2(nx[i * 2], -nx[i * 2 + 1]), 0, TAU)
        c.fill()
      }
      // Rounded shading: dark flanks, a soft light ridge.
      c.lineCap = "round"
      c.lineJoin = "round"
      c.strokeStyle = css(mixRgb(base, BLACK, 0.7), 0.3)
      c.lineWidth = hw * 0.5
      bodyPath()
      c.stroke()
      c.strokeStyle = "rgba(255,255,255,0.3)"
      c.lineWidth = hw * 0.5
      c.beginPath()
      c.moveTo(px[0], px[1])
      for (let i = 1; i < 6; i++) c.lineTo(px[i * 2], px[i * 2 + 1])
      c.stroke()
      c.restore()
      // Dorsal fin and eyes.
      c.strokeStyle = css(mixRgb(base, BLACK, 0.45), 0.5)
      c.lineWidth = L * 0.016
      c.lineCap = "round"
      c.beginPath()
      c.moveTo(px[6], px[7])
      for (let i = 4; i <= 6; i++) c.lineTo(px[i * 2], px[i * 2 + 1])
      c.stroke()
      c.fillStyle = "#1b1b1f"
      for (const s of [1, -1]) {
        c.beginPath()
        c.arc(px[0] + dirx * L * 0.015 + nx[0] * hw * 0.5 * s, px[1] + diry * L * 0.015 + nx[1] * hw * 0.5 * s, L * 0.016, 0, TAU)
        c.fill()
      }
    }

    // Caustic for the 2D fallback: the same function at low resolution.
    const ph = new Float32Array(5)
    const fr = (v: number) => v - Math.floor(v)
    function cellsJs(qx: number, qy: number, phase: number) {
      const nxx = Math.floor(qx), nyy = Math.floor(qy), fx = qx - nxx, fy = qy - nyy
      let f1 = 8, f2 = 8
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const gx = nxx + i, gy = nyy + j
        const ox = 0.5 + 0.4 * Math.sin(phase + TAU * fr(Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453))
        const oy = 0.5 + 0.4 * Math.sin(phase + TAU * fr(Math.sin(gx * 269.5 + gy * 183.3) * 43758.5453))
        const d = Math.hypot(i + ox - fx, j + oy - fy)
        if (d < f1) { f2 = f1; f1 = d } else if (d < f2) f2 = d
      }
      return f2 - f1
    }
    function cau(ux: number, uy: number) {
      const e1 = cellsJs(ux, uy, ph[0]), e2 = cellsJs(ux * 0.61 + 3.7, uy * 0.61 + 1.9, ph[1])
      return Math.exp(-e1 * e1 * 130) * 0.5 + Math.exp(-e2 * e2 * 260) * 0.34 + Math.exp(-e1 * e1 * 11) * 0.07
    }

    const ripU = new Float32Array(MAX_RIP * 4)
    const bendU = new Float32Array(MAX_BEND * 3)
    function render() {
      if (!W || !H) return
      const th = (TAU * T) / P
      for (let n = 0; n < 5; n++) ph[n] = (Math.max(1, Math.round((Math.abs(RATES[n]) * P) / TAU)) * Math.sign(RATES[n]) * th) % TAU + n * 1.7
      const drift = Math.max(1, Math.round(P / 9)) * th
      const cell = 80 * U

      uctx.setTransform(1, 0, 0, 1, 0, 0)
      uctx.drawImage(bed, 0, 0)
      uctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const f of fish) drawFish(uctx, f)

      if (useGL && gl) {
        gl.viewport(0, 0, canvas!.width, canvas!.height)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, texU)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, under)
        if (topDirty) {
          gl.activeTexture(gl.TEXTURE1)
          gl.bindTexture(gl.TEXTURE_2D, texT)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, top)
          topDirty = false
        }
        for (let i = 0; i < MAX_RIP; i++) {
          const r = ripples[i]
          ripU[i * 4] = r ? r.x : 0
          ripU[i * 4 + 1] = r ? r.y : 0
          ripU[i * 4 + 2] = r ? T - r.t : -1
          ripU[i * 4 + 3] = r ? r.s : 0
        }
        for (let i = 0; i < MAX_BEND; i++) {
          const f = fish[i]
          bendU[i * 3] = f ? f.sp[4] : -9999
          bendU[i * 3 + 1] = f ? f.sp[5] : -9999
          bendU[i * 3 + 2] = f ? 0.35 + clamp(f.v / (46 * U), 0, 3) * 0.3 : 0
        }
        gl.uniform2f(loc.uRes, W, H)
        gl.uniform1f(loc.uDpr, dpr)
        gl.uniform1f(loc.uU, U)
        gl.uniform1f(loc.uFeather, Math.max(0, feather))
        gl.uniform1f(loc.uRadius, Math.max(0, radius))
        gl.uniform1f(loc.uCell, cell)
        gl.uniform1fv(loc.uPh, ph)
        gl.uniform1f(loc.uDrift, drift)
        gl.uniform4fv(loc.uRip, ripU)
        gl.uniform3fv(loc.uBend, bendU)
        gl.uniform3f(loc.uTint, tintC[0], tintC[1], tintC[2])
        gl.uniform3f(loc.uLight, lightC[0], lightC[1], lightC[2])
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      } else if (ctx2) {
        const c = ctx2
        const cw = 132, ch = Math.max(8, Math.round((132 * H) / W))
        if (!cauC || cauC.height !== ch) {
          cauC = document.createElement("canvas")
          cauC.width = cw
          cauC.height = ch
          cauData = cauC.getContext("2d")!.createImageData(cw, ch)
        }
        const d = cauData!.data
        const lr = lightC[0] * 255, lg = lightC[1] * 255, lb = lightC[2] * 255
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
          let qx = ((x + 0.5) / cw) * W, qy = ((y + 0.5) / ch) * H
          for (const r of ripples) {
            const age = T - r.t
            const ex = qx - r.x, ey = qy - r.y
            const dd = Math.hypot(ex, ey) + 0.001
            const xx = dd - age * U * 135, w = U * (20 + age * 16)
            const k = Math.sin((xx * 0.36) / U) * Math.exp(-(xx * xx) / (w * w)) * r.s * Math.exp(-age * 1.15) * Math.min(1, age / 0.12) * 14 * U
            qx += (ex / dd) * k; qy += (ey / dd) * k
          }
          let ux = qx / cell, uy = qy / cell
          const wx = 0.16 * Math.sin(uy * 1.3 + drift), wy = 0.16 * Math.sin(ux * 1.1 - drift)
          ux += wx; uy += wy
          const v = clamp(cau(ux, uy), 0, 1.2)
          const o = (y * cw + x) * 4
          d[o] = lr; d[o + 1] = lg; d[o + 2] = lb; d[o + 3] = Math.min(255, v * 255)
        }
        cauC.getContext("2d")!.putImageData(cauData!, 0, 0)
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.globalCompositeOperation = "source-over"
        c.globalAlpha = 1
        c.clearRect(0, 0, canvas!.width, canvas!.height)
        c.drawImage(under, 0, 0)
        c.fillStyle = css(mixRgb(tintC, BLACK, 0.5), 0.22)
        c.fillRect(0, 0, canvas!.width, canvas!.height)
        c.globalCompositeOperation = "lighter"
        c.imageSmoothingEnabled = true
        c.drawImage(cauC, 0, 0, canvas!.width, canvas!.height)
        c.globalCompositeOperation = "source-over"
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
        c.lineWidth = 1.2 * U
        for (const r of ripples) {
          const age = T - r.t
          const a = r.s * Math.exp(-age * 1.15) * 0.5
          if (a < 0.02) continue
          c.strokeStyle = css(lightC, a)
          for (let k = 0; k < 3; k++) {
            const rad = age * U * 135 - k * 17 * U
            if (rad > 0) { c.beginPath(); c.arc(r.x, r.y, rad, 0, TAU); c.stroke() }
          }
        }
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.drawImage(top, 0, 0)
        if (maskC) {
          c.globalCompositeOperation = "destination-in"
          c.drawImage(maskC, 0, 0)
          c.globalCompositeOperation = "source-over"
        }
      }
    }

    // Loop control: runs only while visible, on screen and not paused.
    let raf = 0
    let last = 0
    let onScreen = true
    let acc = 0
    const running = () => !disposed && onScreen && !document.hidden
    function frame(ms: number) {
      raf = 0
      if (!running()) return
      const dtReal = last ? Math.min(0.05, (ms - last) / 1000) : 1 / 60
      last = ms
      const lv = live.current
      if (lv.paused) { render(); return }
      const calm = reduced ? 0.1 : 1
      const dt = dtReal * calm * Math.max(0, lv.speed)
      acc += dtReal
      const minGap = !useGL ? 1 / 31 : reduced && ripples.length === 0 ? 1 / 16 : 0
      step(dt)
      if (acc >= minGap) { acc = 0; render() }
      raf = requestAnimationFrame(frame)
    }
    function kick() {
      if (!raf && running()) { last = 0; raf = requestAnimationFrame(frame) }
    }
    const onVis = () => kick()
    document.addEventListener("visibilitychange", onVis)
    let io: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; kick() })
      io.observe(root)
    }
    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => resize())
      ro.observe(root)
    } else {
      window.addEventListener("resize", resize)
    }
    resize()
    kick()

    return () => {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      apiRef.current = null
      mq?.removeEventListener?.("change", onMq)
      document.removeEventListener("visibilitychange", onVis)
      io?.disconnect()
      ro?.disconnect()
      window.removeEventListener("resize", resize)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointercancel", onLeave)
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      if (gl) {
        gl.deleteTexture(texU)
        gl.deleteTexture(texT)
        gl.deleteProgram(prog)
      }
    }
  }, [count, colorsKey, tint, light, pad, petalsKey, seed, loop, feather, radius, plants, maxDpr]) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    // wake the loop when pause is released
    if (!paused) apiRef.current?.kick()
  }, [paused])

  const placeMark = () => {
    const m = markRef.current
    if (m) { m.style.left = `${keyPt.current.x * 100}%`; m.style.top = `${keyPt.current.y * 100}%` }
  }
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || e.target !== e.currentTarget) return
    const root = rootRef.current
    if (!root) return
    const k = e.key
    const stepBy = e.shiftKey ? 0.12 : 0.05
    if (k === "Enter" || k === " " || k === "Spacebar") {
      e.preventDefault()
      const r = root.getBoundingClientRect()
      apiRef.current?.drop(keyPt.current.x * r.width, keyPt.current.y * r.height, 1, true)
    } else if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
      e.preventDefault()
      const p = keyPt.current
      if (k === "ArrowLeft") p.x = clamp(p.x - stepBy, 0.08, 0.92)
      if (k === "ArrowRight") p.x = clamp(p.x + stepBy, 0.08, 0.92)
      if (k === "ArrowUp") p.y = clamp(p.y - stepBy, 0.1, 0.9)
      if (k === "ArrowDown") p.y = clamp(p.y + stepBy, 0.1, 0.9)
      placeMark()
    }
  }

  const inset = Math.max(4, feather * 0.9)
  return (
    <div
      ref={rootRef}
      className={className}
      role="img"
      aria-label={label}
      aria-roledescription={interactive ? "interactive pond" : undefined}
      aria-keyshortcuts={interactive ? "Enter Space" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={onKeyDown}
      onFocus={(e) => {
        if (e.target !== e.currentTarget) return
        let vis = true
        try { vis = e.currentTarget.matches(":focus-visible") } catch { /* older engines: show the ring */ }
        setFocusRing(vis)
        placeMark()
      }}
      onBlur={(e) => { if (e.target === e.currentTarget) setFocusRing(false) }}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        overflow: "hidden",
        outline: "none",
        touchAction: "pan-y",
        WebkitTapHighlightColor: "transparent",
        cursor: interactive ? "pointer" : undefined,
        ...style,
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset,
          borderRadius: Math.max(0, radius - inset * 0.5),
          boxShadow: "0 0 0 2px rgba(255,255,255,0.92), 0 0 0 4px rgba(12,40,20,0.55)",
          opacity: focusRing ? 1 : 0,
          transition: "opacity 160ms ease",
          pointerEvents: "none",
        }}
      />
      <div
        ref={markRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 22,
          height: 22,
          margin: "-11px 0 0 -11px",
          borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 0 0 1.5px rgba(12,40,20,0.5), inset 0 0 0 1.5px rgba(12,40,20,0.35)",
          boxSizing: "border-box",
          opacity: focusRing ? 1 : 0,
          transform: focusRing ? "scale(1)" : "scale(0.6)",
          transition: "opacity 160ms ease, transform 260ms cubic-bezier(0.3, 1.5, 0.5, 1), left 220ms cubic-bezier(0.3, 1.3, 0.5, 1), top 220ms cubic-bezier(0.3, 1.3, 0.5, 1)",
          pointerEvents: "none",
        }}
      />
      {children != null && <div style={{ position: "relative", zIndex: 1, width: "100%", height: "100%" }}>{children}</div>}
    </div>
  )
}

export default KoiPond
