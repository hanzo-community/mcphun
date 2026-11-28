// ScrollArea: native scrolling underneath (wheel, touch, keyboard, find-in-page all keep working), the native bar
// hidden, and a kit-drawn mirror on top: a tick ruler for a track, a square ink thumb you can drag, click-to-page
// on the track, and an optional position readout. The drawn bar is aria-hidden; the viewport is the real control.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode, type UIEvent } from 'react'

type Metrics = { y: { show: boolean; size: number; pos: number; pct: number }; x: { show: boolean; size: number; pos: number; pct: number } }
const EMPTY: Metrics = { y: { show: false, size: 0, pos: 0, pct: 0 }, x: { show: false, size: 0, pos: 0, pct: 0 } }
const MIN_THUMB = 24

export type ScrollAreaProps = {
  children: ReactNode
  /** Which axes scroll. */
  axis?: 'y' | 'x' | 'both'
  /** Accessible name of the scrolling region. */
  label: string
  /** Max height of the viewport (px or any CSS length). Omit to fill the parent. */
  maxHeight?: number | string
  /** Draw a tick ruler in the track. */
  ruler?: boolean
  /** Show the position as a three-digit percentage while scrolling. */
  readout?: boolean
  className?: string
  viewportClassName?: string
  viewportRef?: MutableRefObject<HTMLDivElement | null>
  onScroll?: (e: UIEvent<HTMLDivElement>) => void
}

export function ScrollArea({ children, axis = 'y', label, maxHeight, ruler = true, readout = false, className = '', viewportClassName = '', viewportRef, onScroll }: ScrollAreaProps) {
  const vp = useRef<HTMLDivElement | null>(null)
  const [m, setM] = useState<Metrics>(EMPTY)
  const [active, setActive] = useState(false)
  const idle = useRef<number | undefined>(undefined)
  const raf = useRef(0)
  const wantY = axis !== 'x'
  const wantX = axis !== 'y'

  const measure = useCallback(() => {
    const el = vp.current
    if (!el) return
    const trackY = el.clientHeight
    const trackX = el.clientWidth
    const showY = wantY && el.scrollHeight > el.clientHeight + 1
    const showX = wantX && el.scrollWidth > el.clientWidth + 1
    const sizeY = showY ? Math.max(MIN_THUMB, (el.clientHeight / el.scrollHeight) * trackY) : 0
    const sizeX = showX ? Math.max(MIN_THUMB, (el.clientWidth / el.scrollWidth) * trackX) : 0
    const maxY = el.scrollHeight - el.clientHeight
    const maxX = el.scrollWidth - el.clientWidth
    const pctY = maxY > 0 ? el.scrollTop / maxY : 0
    const pctX = maxX > 0 ? Math.abs(el.scrollLeft) / maxX : 0
    const next: Metrics = {
      y: { show: showY, size: sizeY, pos: pctY * (trackY - sizeY), pct: pctY },
      x: { show: showX, size: sizeX, pos: pctX * (trackX - sizeX), pct: pctX },
    }
    setM(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
  }, [wantX, wantY])

  useLayoutEffect(() => { measure() })
  useEffect(() => {
    const el = vp.current
    if (!el) return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); window.clearTimeout(idle.current) }
  }, [measure])

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(measure)
    setActive(true)
    window.clearTimeout(idle.current)
    idle.current = window.setTimeout(() => setActive(false), 900)
    onScroll?.(e)
  }

  // Drag the thumb: map pointer travel on the track to scroll distance.
  const drag = (dir: 'y' | 'x') => (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = vp.current
    if (!el) return
    e.preventDefault()
    e.stopPropagation()
    const start = dir === 'y' ? e.clientY : e.clientX
    const startScroll = dir === 'y' ? el.scrollTop : el.scrollLeft
    const track = dir === 'y' ? el.clientHeight - m.y.size : el.clientWidth - m.x.size
    const range = dir === 'y' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    target.dataset.dragging = 'true'
    const move = (ev: PointerEvent) => {
      const d = ((dir === 'y' ? ev.clientY : ev.clientX) - start) * (range / Math.max(1, track))
      if (dir === 'y') el.scrollTop = startScroll + d
      else el.scrollLeft = startScroll + d
    }
    const up = () => { delete target.dataset.dragging; target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', up); target.removeEventListener('pointercancel', up) }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', up)
  }
  // Click the track: page towards the click.
  const page = (dir: 'y' | 'x') => (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = vp.current
    if (!el || e.target !== e.currentTarget) return
    const r = e.currentTarget.getBoundingClientRect()
    if (dir === 'y') {
      const at = e.clientY - r.top
      el.scrollBy({ top: at < m.y.pos ? -el.clientHeight * 0.9 : el.clientHeight * 0.9, behavior: 'smooth' })
    } else {
      const at = e.clientX - r.left
      el.scrollBy({ left: at < m.x.pos ? -el.clientWidth * 0.9 : el.clientWidth * 0.9, behavior: 'smooth' })
    }
  }

  const style = { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight } as CSSProperties
  return (
    <div className={`relative flex min-h-0 min-w-0 flex-col ${className}`}>
      <div ref={el => { vp.current = el; if (viewportRef) viewportRef.current = el }} role="region" aria-label={label} tabIndex={0}
        onScroll={handleScroll} style={style}
        className={`kit-noscroll relative min-h-0 flex-1 outline-none s-focus:ring-focus-inset ${wantY ? 'overflow-y-auto' : 'overflow-y-hidden'} ${wantX ? 'overflow-x-auto' : 'overflow-x-hidden'} ${m.y.show ? 'pe-[calc(var(--s2)+var(--s-h))]' : ''} ${m.x.show ? 'pb-[calc(var(--s2)+var(--s-h))]' : ''} ${viewportClassName}`}>
        {children}
      </div>

      {m.y.show && (
        <span aria-hidden onPointerDown={page('y')}
          className={`group/track absolute end-0 top-0 w-[var(--s2)] cursor-pointer ${m.x.show ? 'bottom-[var(--s2)]' : 'bottom-0'}`}>
          {ruler && <span className="pointer-events-none absolute inset-y-0 end-0 w-[var(--s-h)] [background-image:repeating-linear-gradient(to_bottom,var(--line-strong)_0_1px,transparent_1px_var(--s1))] opacity-60" />}
          <span className="pointer-events-none absolute inset-y-0 end-0 w-px bg-[var(--line)]" />
          <span onPointerDown={drag('y')} style={{ height: m.y.size, transform: `translateY(${m.y.pos}px)` }}
            className="absolute end-0 top-0 flex w-full cursor-grab justify-end active:cursor-grabbing data-[dragging=true]:cursor-grabbing">
            <span className={`h-full w-[3px] transition-[width,background-color] duration-[var(--dur)] group-hover/track:w-[var(--s1)] group-hover/track:bg-[var(--ink-2)] in-data-[dragging=true]:w-[var(--s1)] in-data-[dragging=true]:bg-[var(--ink)] ${active ? 'bg-[var(--ink-2)]' : 'bg-[var(--ink-3)]'}`} />
          </span>
        </span>
      )}

      {m.x.show && (
        <span aria-hidden onPointerDown={page('x')}
          className={`group/track absolute bottom-0 start-0 h-[var(--s2)] cursor-pointer ${m.y.show ? 'end-[var(--s2)]' : 'end-0'}`}>
          {ruler && <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--s-h)] [background-image:repeating-linear-gradient(to_right,var(--line-strong)_0_1px,transparent_1px_var(--s1))] opacity-60" />}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[var(--line)]" />
          <span onPointerDown={drag('x')} style={{ width: m.x.size, transform: `translateX(${m.x.pos}px)` }}
            className="absolute bottom-0 start-0 flex h-full cursor-grab items-end active:cursor-grabbing">
            <span className={`h-[3px] w-full transition-[height,background-color] duration-[var(--dur)] group-hover/track:h-[var(--s1)] group-hover/track:bg-[var(--ink-2)] in-data-[dragging=true]:h-[var(--s1)] in-data-[dragging=true]:bg-[var(--ink)] ${active ? 'bg-[var(--ink-2)]' : 'bg-[var(--ink-3)]'}`} />
          </span>
        </span>
      )}

      {readout && (m.y.show || m.x.show) && (
        <span aria-hidden
          className={`pointer-events-none absolute end-[calc(var(--s2)+var(--s1))] bottom-[calc(var(--s2)+var(--s-h))] bg-[var(--ink)] px-[var(--s1)] t-code text-[color:var(--inverse)] transition-[opacity] duration-[var(--dur)] ${active ? 'opacity-100' : 'opacity-0'}`}>
          {String(Math.round((m.y.show ? m.y.pct : m.x.pct) * 100)).padStart(3, '0')}%
        </span>
      )}
    </div>
  )
}
