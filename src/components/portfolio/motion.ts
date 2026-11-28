// Scroll and pointer plumbing for immersive pages. Whatever changes every frame is written straight to a CSS custom
// property or a ref, never to React state, on one animation frame per scroll; with Motion off, scroll-linked
// transforms stand still at a neutral value while anything that tells you where you are (a step, a chapter) still follows.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Art } from '../../illustration/types'
import { useKit } from '../../lib/tokens'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Height of whatever is sticky at the top of the page (data-scroll-sticky), so pinned things sit under it. */
export const stickyTop = () => document.querySelector<HTMLElement>('[data-scroll-sticky]')?.getBoundingClientRect().height ?? 0

/** The box that scrolls, when it is not the window (a preview inside the docs). Everything here measures against it. */
export const ScrollRoot = createContext<RefObject<HTMLElement | null> | null>(null)
type View = { top: number; h: number; sticky: number }
/** The visible span things are measured against: the window under its sticky header, or the scrolling box. */
export function viewOf(root: RefObject<HTMLElement | null> | null): View {
  const el = root?.current
  if (el) return { top: el.getBoundingClientRect().top, h: el.clientHeight, sticky: 0 }
  return { top: 0, h: window.innerHeight, sticky: stickyTop() }
}
/** Scroll from the window or any box (capture catches a box's scroll, which does not bubble). */
export function onScroll(fn: () => void) {
  window.addEventListener('scroll', fn, { passive: true, capture: true })
  window.addEventListener('resize', fn)
  return () => { window.removeEventListener('scroll', fn, { capture: true }); window.removeEventListener('resize', fn) }
}

/** Whether the element has come on screen. `once` keeps it true after the first time. */
export function useInView<T extends Element>(ref: RefObject<T | null>, { once = true, margin = '0px 0px -10% 0px' }: { once?: boolean; margin?: string } = {}) {
  const [inView, setIn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setIn(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setIn(true); if (once) io.disconnect() } else if (!once) setIn(false)
    }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, once, margin])
  return inView
}

/** How far an element has travelled through the window, 0..1.
 *  cover: from its top meeting the bottom of the window to its bottom leaving the top.
 *  contain: from its top reaching the sticky line to its bottom reaching the window's bottom (a pinned section).
 *  enter: from its top meeting the bottom of the window to its top reaching the sticky line.
 *  exit: from its top at the sticky line to its bottom there.
 *  read: from its top at 85% of the window to its bottom at 45%, the span a paragraph is read over. */
export type Range = 'cover' | 'contain' | 'enter' | 'exit' | 'read'
export function progressOf(el: Element, range: Range, top = 0, view?: View) {
  const v = view ?? { top: 0, h: window.innerHeight, sticky: top }
  const b = el.getBoundingClientRect()
  const r = { top: b.top - v.top, height: b.height }
  const vh = v.h
  top = v.sticky
  switch (range) {
    case 'cover': return clamp((vh - r.top) / (vh + r.height))
    case 'contain': return clamp((top - r.top) / Math.max(1, r.height - (vh - top)))
    case 'enter': return clamp((vh - r.top) / Math.max(1, vh - top))
    case 'exit': return clamp((top - r.top) / Math.max(1, r.height))
    case 'read': return clamp((vh * 0.85 - r.top) / Math.max(1, r.height + vh * 0.4))
  }
}

/** Writes the element's progress to a custom property (`--p`) every scroll frame and hands it to `on`. With Motion
 *  off the property holds `still` (when given) so transforms rest, while `on` keeps getting the real value. */
export function useScrollProgress<T extends HTMLElement>(ref: RefObject<T | null>, { range = 'cover', on, prop = '--p', still }: {
  range?: Range; on?: (p: number) => void; prop?: string; still?: number
} = {}) {
  const { moving } = useKit()
  const root = useContext(ScrollRoot)
  const onRef = useRef(on)
  onRef.current = on
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const read = () => {
      raf = 0
      const p = progressOf(el, range, 0, viewOf(root))
      el.style.setProperty(prop, String(!moving && still != null ? still : Math.round(p * 1e4) / 1e4))
      onRef.current?.(p)
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    const off = onScroll(req)
    const ro = new ResizeObserver(req)
    ro.observe(el)
    return () => { off(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [ref, range, prop, still, moving, root])
}

/** The index of the step the reader is on: the last whose top has passed `line` (a fraction of the window). */
export function useStep(refs: RefObject<(HTMLElement | null)[]>, count: number, line = 0.5) {
  const [step, setStep] = useState(0)
  const root = useContext(ScrollRoot)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const v = viewOf(root)
      const y = v.top + v.h * line
      let cur = 0
      refs.current?.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= y) cur = i })
      setStep(cur)
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    const off = onScroll(req)
    return () => { off(); cancelAnimationFrame(raf) }
  }, [refs, count, line, root])
  return step
}

/** Drives an Illustration from the page without rendering: the pointer drifts the scene (x, y) and scrolling past
 *  pushes into it (zoom). Runs only while the box is on screen and Motion is on; pass the result as `driver`. */
export function useArtDriver<T extends HTMLElement>(ref: RefObject<T | null>, { drift = 0.12, push = 0.3, base = {}, past }: {
  drift?: number; push?: number; base?: Partial<Art>
  /** How far the box has been left behind, 0..1; defaults to how far it has scrolled off the top (a pinned box says otherwise). */
  past?: () => number
} = {}) {
  const { moving } = useKit()
  const driver = useRef<Partial<Art> | null>(null)
  const baseRef = useRef(base)
  baseRef.current = base
  const pastRef = useRef(past)
  pastRef.current = past
  useEffect(() => {
    const el = ref.current
    if (!el || !moving) { driver.current = null; return }
    const fine = matchMedia('(pointer: fine)').matches
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = false
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1)
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1)
    }
    const tick = () => {
      raf = 0
      x = lerp(x, tx, 0.05); y = lerp(y, ty, 0.05)
      const r = el.getBoundingClientRect()
      const past = pastRef.current ? pastRef.current() : clamp(-r.top / Math.max(1, r.height))
      const b = baseRef.current
      driver.current = { x: (b.x ?? 0) - x * drift, y: (b.y ?? 0) + y * drift, zoom: (b.zoom ?? 1) * (1 + past * push) }
      if (on) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      if (on && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    if (fine) window.addEventListener('pointermove', move, { passive: true })
    return () => { io.disconnect(); window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); on = false; driver.current = null }
  }, [ref, moving, drift, push])
  return driver
}

/** The time in a city, ticking each minute: "14:32". */
export function useClock(timeZone: string) {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date())
  const [now, setNow] = useState(fmt)
  useEffect(() => {
    const t = window.setInterval(() => setNow(fmt()), 15000)
    return () => window.clearInterval(t)
  }, [timeZone]) // eslint-disable-line react-hooks/exhaustive-deps
  return now
}
