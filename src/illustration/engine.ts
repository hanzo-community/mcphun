// One WebGL2 context for every illustration on the page (browsers cap live contexts at ~16). Each view is a canvas
// with a pair of tone textures: the scene renders its field into the back one a strip at a time, and once the field
// is whole the print pass turns it into ink at device pixels and hands the frame over as an ImageBitmap (no readback,
// so the main thread never waits on the GPU; a 2D copy where OffscreenCanvas is missing). GPU work per frame is
// capped by a budget tuned from the page's own frame rate, so on a slow machine a heavy scene lowers its own frame
// rate, never the page's. Only views on screen render, each at its own rate, and only while moving.
import { BLUE_NOISE_64 } from './blue-noise'
import { COMMON, PRINT, SCENE_MAIN, VERT } from './glsl'
import { SCENES, type SceneDef, type SceneId } from './scenes'
import type { Art } from './types'

const SCREEN = { bayer: 0, stipple: 1, halftone: 2, hatch: 3, line: 4, tone: 5 } as const
const SHAPE = { square: 0, pixel: 1, round: 2 } as const
const FADE = { none: 0, left: 1, right: 2, top: 3, bottom: 4, center: 5, edges: 6 } as const
const REVEAL_MS = 1400

// Cost units are roughly nanoseconds on a software rasteriser, which stands in for the slowest GPUs.
/** Cost of one tone cell, per scene. Measured; a scene not listed counts as 60. */
const SCENE_COST: Partial<Record<SceneId, number>> = {
  current: 25, lattice: 22, foam: 24, drape: 26, bloom: 60, dunes: 200, volume: 100, orbit: 6, ridge: 64,
  range: 40, facet: 54, rain: 4, helix: 4, strata: 6, seed: 6, ribbon: 4, pendulum: 15, ripple: 6, lens: 4, aura: 9,
}
/** Cost of one printed device pixel, per screen. */
const PRINT_COST = [14, 14, 30, 14, 14, 14]
/** GPU work allowed per frame: starts modest and grows while frames land on time. A late frame sets a ceiling at
 *  what it spent; the budget then stays well under it, and the ceiling only creeps back up over tens of seconds. */
const BUDGET = { start: 3e7, min: 2e5, max: 2e9, grow: 1.15, under: 0.6, creep: 1.0005 }

type RGBA = [number, number, number, number]
type Prog = { program: WebGLProgram; fs: WebGLShader; ready: boolean; failed: boolean; used: boolean; loc: Map<string, WebGLUniformLocation | null> }
type Buf = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }
/** A tone field: what was rendered, at what size, into which buffer. */
type Field = { key: string; def: SceneDef; a: Art; time: number; buf: number; gw: number; gh: number; cell: number; dot: number; whole: number; dpr: number; W: number; H: number }
/** Per-view GPU state: two tone buffers, the whole field in front and the one being drawn behind it. */
type Slot = { bufs: (Buf | null)[]; front: Field | null; job: (Field & { row: number }) | null; printed: string; printedAt: number; r: number; low: boolean }

export type View = {
  canvas: HTMLCanvasElement
  /** From getEngine().output(canvas). */
  ctx: ImageBitmapRenderingContext | CanvasRenderingContext2D
  art: Art
  moving: boolean
  /** Fixed scene time in seconds, or null to run the clock. */
  still: number | null
  reveal: boolean
  t: number
  /** When the last frame of the scene was started. */
  last: number
  revealAt: number
  drawn: boolean
  visible: boolean
  w: number
  h: number
  dpr: number
  ink: RGBA
  paper: RGBA
  /** Re-reads ink and paper from the page; called before the first draw, when the stylesheet may only now apply. */
  refresh?: () => void
  /** Params written outside React (scroll, pointer), laid over `art` on every frame. */
  driver?: { current: Partial<Art> | null }
  gpu?: Slot
}

function blueNoise() {
  const s = atob(BLUE_NOISE_64)
  return Uint8Array.from(s, c => c.charCodeAt(0))
}

// ---- Colours: any CSS colour to straight RGBA 0..1, through a 1 × 1 canvas. ----
const colorCache = new Map<string, RGBA>()
let probe: CanvasRenderingContext2D | null = null
export function rgba(css: string): RGBA {
  const hit = colorCache.get(css)
  if (hit) return hit
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  if (!probe) return [0, 0, 0, 1]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = '#000'
  probe.fillStyle = css
  probe.fillRect(0, 0, 1, 1)
  const d = probe.getImageData(0, 0, 1, 1).data
  const c: RGBA = [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255]
  if (colorCache.size > 256) colorCache.clear()
  colorCache.set(css, c)
  return c
}
const pre = (c: RGBA, a = 1): RGBA => [c[0] * c[3] * a, c[1] * c[3] * a, c[2] * c[3] * a, c[3] * a]
const mixc = (a: RGBA, b: RGBA, t: number): RGBA => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]

export function sceneSource(def: SceneDef) {
  return COMMON + def.glsl + SCENE_MAIN
}

class Engine {
  canvas: HTMLCanvasElement | OffscreenCanvas
  gl: WebGL2RenderingContext
  /** Frames leave as ImageBitmaps (OffscreenCanvas) rather than through a 2D drawImage, which reads back on slow GPUs. */
  private bitmaps: boolean
  views = new Set<View>()
  private progs = new Map<string, Prog>()
  private print: Prog | null = null
  private vao: WebGLVertexArrayObject | null = null
  private blue: WebGLTexture | null = null
  private parallel: { COMPLETION_STATUS_KHR: number } | null = null
  private raf = 0
  private lost = false
  private static noise: Uint8Array | null = null
  // Frame governor.
  budget = BUDGET.start
  private ceiling = Infinity
  private period = 1000 / 60
  private prev = 0
  /** Budget used this frame, counting work carried over; `work` is only what was drawn. */
  private spent = 0
  private work = 0
  /** What an over-budget print still owes: the frames after it draw nothing until it's paid. */
  private debt = 0
  private short = false
  /** The last frame compiled, first-used a shader or allocated: its timing says nothing about steady work. */
  private noisy = false

  constructor() {
    const attrs: WebGLContextAttributes = {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance',
    }
    let canvas: HTMLCanvasElement | OffscreenCanvas | null = null, gl: WebGL2RenderingContext | null = null
    if (typeof OffscreenCanvas !== 'undefined' && typeof ImageBitmapRenderingContext !== 'undefined') {
      canvas = new OffscreenCanvas(1, 1)
      try { gl = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null } catch { gl = null }
    }
    this.bitmaps = !!gl
    if (!gl) { canvas = document.createElement('canvas'); gl = canvas.getContext('webgl2', attrs) }
    if (!gl || !canvas) throw new Error('WebGL2 unavailable')
    this.canvas = canvas
    this.gl = gl
    const c = canvas as EventTarget
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true })
    c.addEventListener('webglcontextrestored', () => {
      this.lost = false
      this.init()
      this.views.forEach(v => { v.gpu = undefined })
      this.kick()
    })
    this.init()
  }

  private init() {
    const gl = this.gl
    this.progs.clear()
    this.parallel = gl.getExtension('KHR_parallel_shader_compile')
    this.vao = gl.createVertexArray()
    this.print = this.make(PRINT)
    Engine.noise ??= blueNoise()
    this.blue = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, this.blue)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, Engine.noise)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
  }

  private make(src: string): Prog {
    const gl = this.gl
    const vs = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vs, VERT)
    gl.compileShader(vs)
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fs, src)
    gl.compileShader(fs)
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    return { program, fs, ready: false, failed: false, used: false, loc: new Map() }
  }

  /** Non-blocking where the browser compiles in parallel. */
  private ready(p: Prog | null) {
    if (!p || p.failed) return false
    if (p.ready) return true
    const gl = this.gl
    if (this.parallel && !gl.getProgramParameter(p.program, this.parallel.COMPLETION_STATUS_KHR)) return false
    if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) {
      console.error('Illustration shader:', gl.getShaderInfoLog(p.fs) || gl.getProgramInfoLog(p.program))
      p.failed = true
      return false
    }
    p.ready = true
    return true
  }

  private u(p: Prog, name: string) {
    if (!p.loc.has(name)) p.loc.set(name, this.gl.getUniformLocation(p.program, name))
    return p.loc.get(name) ?? null
  }

  /** A tone buffer at least gw × gh, grown in steps of 64 so resizing doesn't reallocate every frame. */
  private buffer(s: Slot, i: number, gw: number, gh: number) {
    const gl = this.gl
    let b = s.bufs[i]
    if (b && b.w >= gw && b.h >= gh) return b
    this.noisy = true
    if (!b) b = s.bufs[i] = { tex: gl.createTexture()!, fbo: gl.createFramebuffer()!, w: 0, h: 0 }
    b.w = Math.max(b.w, Math.ceil(gw / 64) * 64)
    b.h = Math.max(b.h, Math.ceil(gh / 64) * 64)
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, b.w, b.h, 0, gl.RG, gl.UNSIGNED_BYTE, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.tex, 0)
    return b
  }

  /** The context a view's canvas receives frames through. */
  output(canvas: HTMLCanvasElement) {
    return this.bitmaps ? canvas.getContext('bitmaprenderer') : canvas.getContext('2d')
  }

  add(v: View) {
    this.views.add(v)
    this.kick()
  }
  remove(v: View) {
    this.views.delete(v)
    if (!this.lost) for (const b of v.gpu?.bufs ?? []) if (b) { this.gl.deleteTexture(b.tex); this.gl.deleteFramebuffer(b.fbo) }
    v.gpu = undefined
  }
  kick() {
    if (!this.raf && typeof requestAnimationFrame === 'function') this.raf = requestAnimationFrame(this.frame)
  }

  /** Tunes the budget from how long the frame after some work took (`period` tracks the display's own interval). */
  private govern(now: number) {
    const dt = now - this.prev
    this.prev = now
    if (dt <= 0 || dt > 1000) return
    this.period = Math.min(Math.max(Math.min(dt, this.period + 0.02), 4), 50)
    if (!this.work || this.noisy) return
    if (dt > this.period * 1.5) {
      // Only a frame that drew a fair share of the budget is evidence against it; otherwise something else was late.
      if (this.work < this.budget * 0.3) { this.budget = Math.max(BUDGET.min, this.budget * 0.8); return }
      this.ceiling = Math.max(BUDGET.min, Math.min(this.ceiling, this.work))
      this.budget = Math.max(BUDGET.min, this.ceiling * BUDGET.under * 0.75)
    } else {
      this.ceiling = Math.min(this.ceiling * BUDGET.creep, BUDGET.max)
      if (this.short) this.budget = Math.min(this.budget * BUDGET.grow, this.ceiling * BUDGET.under, BUDGET.max)
    }
  }

  private frame = (now: number) => {
    this.raf = 0
    if (this.lost) return
    this.govern(now)
    this.spent = Math.min(this.debt, this.budget)
    this.debt -= this.spent
    this.work = 0
    this.short = false
    this.noisy = false
    let again = false, compiled = false
    const print = this.print!
    if (!this.ready(print)) { if (!print.failed) this.kick(); return }
    // Least recently started first, so a heavy scene can't starve the rest.
    const order = [...this.views].filter(v => v.visible && v.w >= 2 && v.h >= 2).sort((a, b) => a.last - b.last)
    for (const v of order) {
      const s = (v.gpu ??= { bufs: [null, null], front: null, job: null, printed: '', printedAt: 0, r: 0, low: false })
      const a = v.driver?.current ? { ...v.art, ...v.driver.current } : v.art
      const live = v.moving && v.still == null
      const revealing = v.reveal && v.moving && s.r < 1
      const interval = 1000 / Math.max(1, a.fps) - 2
      if (live || revealing || s.job) again = true

      // On a machine that has run late, a plate whose print alone won't fit the budget prints one pixel per CSS pixel.
      const full = v.w * v.h * PRINT_COST[SCREEN[a.screen] ?? 0], fits = this.ceiling * BUDGET.under
      s.low = v.dpr > 1.25 && full > (s.low ? fits * 0.8 : fits)
      const dpr = s.low ? 1 : v.dpr
      const W = s.low ? Math.max(2, Math.round(v.w / v.dpr)) : v.w, H = s.low ? Math.max(2, Math.round(v.h / v.dpr)) : v.h

      // Tone: start a frame when the field is missing, stale or due, then draw it in strips the budget allows.
      const def = SCENES[a.scene] ?? SCENES.current
      const g = this.geometry(W, H, dpr, a)
      const key = `${def.id}|${g.gw}x${g.gh}x${g.cell}|${W}x${H}|${a.zoom},${a.x},${a.y},${a.detail},${a.density},${a.aux},${a.seed},${a.invert}`
      if (s.job && (s.job.gw !== g.gw || s.job.gh !== g.gh || s.job.cell !== g.cell || s.job.def !== def)) s.job = null
      const stale = !s.front || `${key}|${v.still ?? v.t}` !== s.front.key
      if (!s.job && (live ? now - v.last >= interval : stale)) {
        let prog = this.progs.get(def.id)
        if (!prog && !compiled) { prog = this.make(sceneSource(def)); this.progs.set(def.id, prog); compiled = this.noisy = true }
        if (!prog || !this.ready(prog)) { again ||= !prog?.failed; continue }
        if (!v.drawn) { v.refresh?.(); v.drawn = true }
        if (live && v.last) v.t += (Math.min(now - v.last, 250) / 1000) * a.speed
        v.last = now
        const time = v.still ?? v.t
        s.job = { key: `${key}|${time}`, def, a, time, buf: s.front?.buf === 0 ? 1 : 0, ...g, dpr, W, H, row: 0 }
      }
      if (s.job) {
        if (!this.tone(s)) { again = true; break }
        if (s.job.row >= s.job.gh) { s.front = s.job; s.job = null } else { again = true; continue }
      }

      // Print: when there is a new field, the ink or levels changed, or the print-in is running.
      const f = s.front
      if (!f || f.W !== W || f.H !== H) continue
      const pkey = `${f.key}|${v.ink}|${v.paper}|${a.contrast},${a.level},${a.fade},${a.fadeAmount},${a.shape},${a.plate}`
      // While printing in, re-print at the view's rate; if motion stops part way, print the rest at once.
      if (pkey === s.printed && !(revealing ? now - s.printedAt >= interval : s.r < 1)) continue
      const cost = W * H * PRINT_COST[g.screen]
      if (this.spent && this.spent + cost > this.budget) { this.short = true; again = true; break }
      this.spent += cost
      this.work += cost
      if (!s.printed) v.revealAt = now
      s.r = v.reveal && v.moving ? Math.min(1, (now - v.revealAt) / REVEAL_MS) : 1
      this.printView(v, f, a)
      s.printed = pkey
      s.printedAt = now
    }
    // Plates further down the page get their shader compiled ahead, one a frame, so scrolling to them never waits.
    if (!compiled) for (const v of this.views) {
      const def = SCENES[(v.driver?.current?.scene ?? v.art.scene)] ?? SCENES.current
      if (this.progs.has(def.id)) continue
      this.progs.set(def.id, this.make(sceneSource(def)))
      this.noisy = again = true
      break
    }
    // A print is one draw, so it may overrun; the overrun is owed by the frames after it.
    this.debt += Math.max(0, this.spent - this.budget)
    if (again) this.kick()
    else this.debt = 0
  }

  /** Tone cells and dot cells in printed px. */
  private geometry(W: number, H: number, dpr: number, a: Art) {
    const whole = Math.max(1, Math.round(dpr))
    const screen = SCREEN[a.screen] ?? 0
    const pitch = Math.max(1, Math.round(a.pitch * dpr))
    // Bayer and stipple: one tone cell per dot. Halftone and hatch only read the field at their dot and line spacing,
    // so half a period is plenty. Line and tone: one cell per CSS pixel, the width of a hairline.
    const dot = screen <= 1 ? pitch : whole
    const cell = screen <= 1 ? pitch : screen <= 3 ? Math.max(whole, Math.floor(pitch / 2)) : whole
    return { screen, whole, dot, cell, gw: Math.ceil(W / cell), gh: Math.ceil(H / cell) }
  }

  /** Draws the next strip of the view's tone field, as many rows as the budget allows (at least two). */
  private tone(s: Slot) {
    const gl = this.gl
    const j = s.job!
    const prog = this.progs.get(j.def.id)!
    const perRow = j.gw * (SCENE_COST[j.def.id] ?? 60)
    const room = Math.floor((this.budget - this.spent) / perRow)
    if (this.spent && room < 2) { this.short = true; return false }
    // A shader's first draw is a sliver: drivers that finish compiling on first use do it on two rows, not a frame.
    const rows = Math.min(j.gh - j.row, prog.used ? Math.max(2, room) : 2)
    if (!prog.used) { prog.used = true; this.noisy = true }
    if (rows < j.gh - j.row) this.short = true
    this.spent += rows * perRow
    this.work += rows * perRow
    const b = this.buffer(s, j.buf, j.gw, j.gh)
    const a = j.a
    gl.bindVertexArray(this.vao)
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo)
    gl.viewport(0, 0, j.gw, j.gh)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0, j.row, j.gw, rows)
    gl.useProgram(prog.program)
    gl.uniform2f(this.u(prog, 'uSize'), j.W, j.H)
    gl.uniform2f(this.u(prog, 'uGrid'), j.gw, j.gh)
    gl.uniform1f(this.u(prog, 'uCell'), j.cell)
    gl.uniform3f(this.u(prog, 'uView'), a.zoom, a.x, a.y)
    gl.uniform1f(this.u(prog, 'uTime'), j.time)
    gl.uniform1f(this.u(prog, 'uSeed'), a.seed)
    gl.uniform4f(this.u(prog, 'uP'), a.detail, a.density, a.aux, 0)
    gl.uniform1f(this.u(prog, 'uInvert'), a.invert ? 1 : 0)
    gl.uniform1f(this.u(prog, 'uLineW'), j.whole)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.disable(gl.SCISSOR_TEST)
    j.row += rows
    return true
  }

  /** Prints a whole tone field into ink and hands it to the view's canvas. */
  private printView(v: View, f: Field, a: Art) {
    const gl = this.gl
    const print = this.print!
    const b = v.gpu!.bufs[f.buf]!
    const W = f.W, H = f.H
    const screen = SCREEN[a.screen] ?? 0
    // A bitmap takes the whole canvas, so it is sized to the view; a 2D copy takes a corner, so it only ever grows.
    if (this.bitmaps ? this.canvas.width !== W || this.canvas.height !== H : this.canvas.width < W || this.canvas.height < H) {
      this.canvas.width = this.bitmaps ? W : Math.max(this.canvas.width, W)
      this.canvas.height = this.bitmaps ? H : Math.max(this.canvas.height, H)
    }
    gl.bindVertexArray(this.vao)
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, W, H)
    gl.useProgram(print.program)
    if (!print.used) { print.used = true; this.noisy = true }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.blue)
    gl.uniform1i(this.u(print, 'uTone'), 0)
    gl.uniform1i(this.u(print, 'uBlue'), 1)
    gl.uniform2f(this.u(print, 'uTex'), b.w, b.h)
    gl.uniform2f(this.u(print, 'uGrid'), f.gw, f.gh)
    gl.uniform2f(this.u(print, 'uSize'), W, H)
    gl.uniform1f(this.u(print, 'uCell'), f.cell)
    gl.uniform1f(this.u(print, 'uDot'), f.dot)
    gl.uniform1f(this.u(print, 'uPitch'), Math.max(1, Math.round(a.pitch * f.dpr)))
    gl.uniform1f(this.u(print, 'uDpr'), f.whole)
    gl.uniform1i(this.u(print, 'uScreen'), screen)
    gl.uniform1i(this.u(print, 'uShape'), SHAPE[a.shape] ?? 0)
    const [ink, paper, plate] = a.invert
      ? [pre(v.paper), pre(v.ink), pre(mixc(v.ink, v.paper, 0.1))]
      : [pre(v.ink), [0, 0, 0, 0] as RGBA, pre(v.ink, 0.05)]
    gl.uniform4fv(this.u(print, 'uInk'), ink)
    gl.uniform4fv(this.u(print, 'uPaper'), paper)
    gl.uniform4fv(this.u(print, 'uPlate'), plate)
    gl.uniform1f(this.u(print, 'uPlateOn'), a.plate ? 1 : 0)
    gl.uniform2f(this.u(print, 'uLevels'), a.contrast, a.level)
    gl.uniform2f(this.u(print, 'uFade'), FADE[a.fade] ?? 0, a.fadeAmount)
    const r = v.gpu!.r
    gl.uniform1f(this.u(print, 'uReveal'), r >= 1 ? 1 : 1 - (1 - r) ** 3)
    gl.uniform2f(this.u(print, 'uShift'), (a.seed * 17) % 64, (a.seed * 29) % 64)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // A low-resolution print is scaled up pixel for pixel, so dots stay square and sharp.
    const look = f.dpr < v.dpr ? 'pixelated' : ''
    if (v.canvas.style.imageRendering !== look) v.canvas.style.imageRendering = look
    if (v.ctx instanceof ImageBitmapRenderingContext) {
      v.ctx.transferFromImageBitmap((this.canvas as OffscreenCanvas).transferToImageBitmap())
      return
    }
    // Sizing the canvas clears it, so it happens here, just before the new frame lands; until then the old one stretches.
    if (v.canvas.width !== W || v.canvas.height !== H) { v.canvas.width = W; v.canvas.height = H } else v.ctx.clearRect(0, 0, W, H)
    v.ctx.drawImage(this.canvas, 0, this.canvas.height - H, W, H, 0, 0, W, H)
  }
}

let engine: Engine | null | undefined
/** The page's engine, or null where WebGL2 is unavailable. */
export function getEngine(): Engine | null {
  if (engine === undefined) {
    try { engine = typeof document === 'undefined' ? null : new Engine() } catch { engine = null }
  }
  return engine
}
