// PageScrollbar: a scrollbar drawn over the content instead of beside it, so it never takes width. Native scrolling
// stays (wheel, trackpad momentum, touch, keys, find-in-page); only the native bar is hidden. A rail on the right
// edge mirrors it: a thin ink thumb that wakes while scrolling and fades when idle, widens under the pointer and
// drags, click-to-page on the rail, and one tick per section that jumps there. The current section's name rides
// beside the thumb and is a handle too: drag it and the page follows. There is no track: every mark takes its tone
// from what is under it (reversed over data-scroll-tone="ink") and carries a 1 px ring of the opposite colour,
// invisible on plain paper and enough to hold it over an illustration. On touch screens it is an indicator only.
//
// It follows the document by default (fixed to the window, native bar hidden). Pass `scroller` to follow a box
// instead: render the rail as that box's sibling inside a positioned parent, and give the box `kit-noscroll`.
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { ChevronsUpDown } from 'lucide-react'
import { useKit, useMedia } from '../lib/tokens'
import { Icon } from './Icon'

/** A section the rail marks: the id of its element, the name beside the thumb, and its number ('' for none). */
export type ScrollMark = { id: string; label: string; index?: string }

/** inks: the reversed sections under the rail, as [top, bottom] in rail coordinates. */
type Rail = { show: boolean; size: number; pos: number; track: number; ticks: number[]; current: number; inks: [number, number][] }
const NONE: Rail = { show: false, size: 0, pos: 0, track: 0, ticks: [], current: -1, inks: [] }
const INSET = 8
const MIN_THUMB = 40
const HIDE = 'html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}'
const doc = () => document.scrollingElement ?? document.documentElement

export function PageScrollbar({ marks = [], scroller, offset = 0, line = 0.35 }: {
  marks?: ScrollMark[]
  /** The box that scrolls. Omit to follow the document. */
  scroller?: RefObject<HTMLElement | null>
  /** Space left above a section when a tick lands on it, on top of anything marked data-scroll-sticky. */
  offset?: number
  /** Where a section becomes current, as a fraction of the visible height. */
  line?: number
}) {
  const kit = useKit()
  const touch = useMedia('(pointer: coarse)')
  const [r, setR] = useState<Rail>(NONE)
  const [awake, setAwake] = useState(false)
  const [hover, setHover] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [peek, setPeek] = useState(-1)
  const root = useRef<HTMLDivElement>(null)
  const marksRef = useRef(marks)
  marksRef.current = marks
  const last = useRef('')
  const raf = useRef(0)
  const idle = useRef<number | undefined>(undefined)

  // Where everything is read from and written to: the box, or the document.
  const box = useCallback(() => scroller?.current ?? null, [scroller])
  const view = useCallback(() => {
    const el = box()
    if (el) return { top: el.getBoundingClientRect().top, vh: el.clientHeight, sh: el.scrollHeight, st: el.scrollTop }
    const d = doc()
    return { top: 0, vh: window.innerHeight, sh: d.scrollHeight, st: d.scrollTop }
  }, [box])
  const sticky = useCallback(() => (box() ?? document).querySelector<HTMLElement>('[data-scroll-sticky]')?.getBoundingClientRect().height ?? 0, [box])
  const sectionTop = useCallback((id: string, v = view()) => {
    const el = document.getElementById(id)
    return el ? el.getBoundingClientRect().top - v.top + v.st : -1
  }, [view])

  const measure = useCallback(() => {
    const v = view()
    const range = Math.max(1, v.sh - v.vh)
    const track = v.vh - INSET * 2
    const size = Math.round(Math.min(track, Math.max(MIN_THUMB, (v.vh / v.sh) * track)))
    const travel = track - size
    const pos = Math.round((v.st / range) * travel)
    const lift = sticky() + offset
    const tops = marksRef.current.map(m => sectionTop(m.id, v))
    const ticks = tops.map(t => (t < 0 ? -1 : Math.round(Math.min(1, Math.max(0, (t - lift) / range)) * travel)))
    let current = -1
    tops.forEach((t, i) => { if (t >= 0 && t <= v.st + v.vh * line) current = i })
    const inks = [...(box() ?? document).querySelectorAll<HTMLElement>('[data-scroll-tone=ink]')]
      .map(el => el.getBoundingClientRect())
      .filter(b => b.bottom > v.top && b.top < v.top + v.vh)
      .map(b => [Math.round(b.top - v.top - INSET), Math.round(b.bottom - v.top - INSET)] as [number, number])
    const next: Rail = { show: v.sh > v.vh + 1, size, pos, track, ticks, current, inks }
    const key = JSON.stringify(next)
    if (key !== last.current) { last.current = key; setR(next) }
  }, [view, sticky, sectionTop, box, offset, line])

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(measure)
      setAwake(true)
      window.clearTimeout(idle.current)
      idle.current = window.setTimeout(() => setAwake(false), 1100)
    }
    const onResize = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(measure) }
    const el = box()
    const target: HTMLElement | Window = el ?? window
    target.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    // Content grows when an answer opens or a font loads; neither the document nor the box reports it on scroll.
    const ro = new ResizeObserver(onResize)
    if (el) { ro.observe(el); if (el.firstElementChild) ro.observe(el.firstElementChild) }
    else if (root.current?.parentElement) ro.observe(root.current.parentElement)
    measure()
    return () => {
      target.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
      cancelAnimationFrame(raf.current)
      window.clearTimeout(idle.current)
    }
  }, [measure, box])
  useEffect(() => { measure() }, [measure, marks.length])

  const behavior: ScrollBehavior = kit.moving ? 'smooth' : 'auto'
  const jump = (i: number) => {
    const t = sectionTop(marks[i].id)
    if (t >= 0) (box() ?? window).scrollTo({ top: i === 0 ? 0 : Math.max(0, t - sticky() - offset), behavior })
  }

  // Drag the thumb or its name tag: pointer travel on the rail maps to scroll distance.
  const drag = (e: ReactPointerEvent<HTMLSpanElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const target = box() ?? doc()
    const v = view()
    const startY = e.clientY
    const startScroll = v.st
    const ratio = (v.sh - v.vh) / Math.max(1, r.track - r.size)
    const handle = e.currentTarget
    handle.setPointerCapture(e.pointerId)
    setDragging(true)
    const move = (ev: PointerEvent) => { target.scrollTop = startScroll + (ev.clientY - startY) * ratio }
    const up = () => {
      setDragging(false)
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
      handle.removeEventListener('pointercancel', up)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', up)
  }
  // Click the rail itself: page towards the click.
  const page = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top
    ;(box() ?? window).scrollBy({ top: (y < r.pos ? -1 : 1) * view().vh * 0.9, behavior })
  }

  const open = hover || dragging
  const visible = r.show && (awake || open)
  const inkAt = (y: number) => r.inks.some(([a, b]) => y >= a && y <= b)
  const mid = r.pos + r.size / 2
  const rev = inkAt(mid)
  const thumb = rev ? 'bg-[var(--inverse)] shadow-[0_0_0_1px_var(--ink)]' : `${open ? 'bg-[var(--ink)]' : 'bg-[var(--ink-2)]'} shadow-[0_0_0_1px_var(--surface)]`
  const tag = (reversed: boolean) => `absolute end-[calc(var(--s2)+var(--s-h))] flex -translate-y-1/2 items-center gap-[var(--s-h)] whitespace-nowrap px-[var(--s1)] py-[2px] t-caption ${reversed ? 'bg-[var(--inverse)] text-[color:var(--ink)] shadow-[0_0_0_1px_var(--ink)]' : 'bg-[var(--ink)] text-[color:var(--inverse)] shadow-[0_0_0_1px_var(--surface)]'}`
  const tick = (y: number, strong: boolean) => inkAt(y)
    ? `${strong ? 'bg-[var(--inverse)]' : 'bg-[color-mix(in_srgb,var(--inverse)_55%,var(--ink))]'} shadow-[0_0_0_1px_var(--ink)]`
    : `${strong ? 'bg-[var(--ink)]' : 'bg-[var(--line-strong)]'} shadow-[0_0_0_1px_var(--surface)]`
  const name = (i: number) => {
    const m = marks[i]
    // Marks without an index are counted in order; marks that bring their own ('' for none) are skipped.
    const num = m.index ?? String(marks.slice(0, i + 1).filter(x => x.index === undefined).length).padStart(2, '0')
    return num ? `${num} · ${m.label}` : m.label
  }
  // The current section's tag sits on the thumb whenever the rail is awake; a hovered tick shows its own instead.
  const here = peek < 0 && (dragging || awake || open) && r.current >= 0 ? r.current : -1

  return (
    <div ref={root} aria-hidden onPointerEnter={() => !touch && setHover(true)} onPointerLeave={() => { setHover(false); setPeek(-1) }}
      className={`${scroller ? 'absolute' : 'fixed'} inset-y-0 end-0 z-50 w-[var(--s2)] select-none transition-opacity duration-[var(--dur-slow)] ease-[var(--ease)] ${touch ? 'pointer-events-none' : ''} ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {!scroller && <style>{HIDE}</style>}
      {r.show && (
        <div onPointerDown={page} className="absolute inset-x-0 cursor-pointer" style={{ top: INSET, bottom: INSET }}>
          {r.ticks.map((y, i) => y < 0 ? null : (
            <span key={marks[i]?.id ?? i} onPointerEnter={() => setPeek(i)} onPointerLeave={() => setPeek(-1)} onPointerDown={e => { e.stopPropagation(); jump(i) }}
              className={`absolute end-0 flex h-[12px] w-[var(--s3)] -translate-y-1/2 cursor-pointer items-center justify-end pe-[4px] transition-opacity duration-[var(--dur)] ${open ? 'opacity-100' : 'opacity-0'}`}
              style={{ top: y }}>
              <span className={`h-px transition-[width] duration-[var(--dur)] ${i === r.current || i === peek ? 'w-[var(--s1)]' : 'w-[var(--s-h)]'} ${tick(y, i === r.current || i === peek)}`} />
            </span>
          ))}
          <span onPointerDown={drag} style={{ height: r.size, transform: `translateY(${r.pos}px)` }}
            className="absolute end-0 top-0 flex w-full cursor-grab justify-end pe-[4px] active:cursor-grabbing">
            <span className={`h-full transition-[width,background-color] duration-[var(--dur)] ${open ? 'w-[6px]' : 'w-[3px]'} ${thumb}`} />
          </span>
          {here >= 0 && marks[here] && (
            <span onPointerDown={drag} style={{ top: mid }}
              className={`${tag(rev)} ${touch ? 'pointer-events-none' : dragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
              {!touch && <Icon as={ChevronsUpDown} size={12} />}
              {name(here)}
            </span>
          )}
          {peek >= 0 && marks[peek] && (
            <span className={`${tag(inkAt(r.ticks[peek]))} pointer-events-none`} style={{ top: r.ticks[peek] }}>{name(peek)}</span>
          )}
        </div>
      )}
    </div>
  )
}
