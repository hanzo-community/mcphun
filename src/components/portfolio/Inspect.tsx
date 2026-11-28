// Inspect: the page as a designer's canvas. Switched on, it lays the column grid and the 8 px rows over everything,
// draws rulers along the top and the start edge with the pointer marked on both, runs a crosshair through the
// pointer, and outlines whatever is under it with its size and, for text, its type size and line height, the way a
// design tool's redlines do. The overlay never takes a click, so the page keeps working under it. Escape leaves.
// Keyboard: "i" toggles it anywhere outside a text field. A fine pointer only: on touch there is nothing to hover.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Ruler } from 'lucide-react'
import { useMedia } from '../../lib/tokens'
import { buttonClass } from '../Button'
import { Icon } from '../Icon'

type Ctx = { on: boolean; set: (v: boolean) => void; available: boolean }
const InspectCtx = createContext<Ctx>({ on: false, set: () => {}, available: false })
export const useInspect = () => useContext(InspectCtx)

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)

export function InspectProvider({ children, measure = 'max-w-[calc(var(--u)*150)] px-[var(--s3)] @[720px]:px-[var(--s6)]' }: {
  children: ReactNode
  /** Classes giving the grid overlay the page's measure and side padding. */
  measure?: string
}) {
  const available = useMedia('(hover: hover) and (pointer: fine)')
  const [on, setOn] = useState(false)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if (e.key === 'Escape' && on) setOn(false)
      else if ((e.key === 'i' || e.key === 'I') && available) setOn(v => !v)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [on, available])
  const value = useMemo(() => ({ on: on && available, set: setOn, available }), [on, available])
  return (
    <InspectCtx.Provider value={value}>
      {children}
      {on && available && <Overlay measure={measure} onClose={() => setOn(false)} />}
    </InspectCtx.Provider>
  )
}

/** The header's switch for it. */
export function InspectToggle({ className = '' }: { className?: string }) {
  const { on, set, available } = useInspect()
  if (!available) return null
  return (
    <button type="button" aria-pressed={on} aria-label="Inspect" title="Inspect (I)" onClick={() => set(!on)}
      className={`${buttonClass({ variant: 'ghost', size: 'sm', iconOnly: true })} aria-pressed:bg-[var(--fill-active)] ${className}`}>
      <Icon as={Ruler} />
    </button>
  )
}

type Box = { x: number; y: number; w: number; h: number; name: string; type: string; pad: [number, number, number, number] }
const RULER = 20
const red = 'var(--critical)'

function describe(el: Element): Box {
  const r = el.getBoundingClientRect()
  const cs = getComputedStyle(el)
  const tag = el.tagName.toLowerCase()
  const role = el.getAttribute('role')
  const t = [...el.classList].find(c => /^t-(display|title|readout|heading|lead|label|body|caption|code|micro)$/.test(c))
  const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent?.trim())
  const fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight)
  const type = ownText || t ? `${Math.round(fs)}/${Number.isFinite(lh) ? Math.round(lh) : Math.round(fs * 1.2)}${t ? ` · ${t}` : ''}` : ''
  return {
    x: r.left, y: r.top, w: r.width, h: r.height,
    name: role && role !== 'img' ? `${tag}[${role}]` : tag,
    type,
    pad: [parseFloat(cs.paddingTop), parseFloat(cs.paddingRight), parseFloat(cs.paddingBottom), parseFloat(cs.paddingLeft)],
  }
}

function Overlay({ measure, onClose }: { measure: string; onClose: () => void }) {
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null)
  const [box, setBox] = useState<Box | null>(null)
  const [vw, setVw] = useState(() => window.innerWidth)
  const [vh, setVh] = useState(() => window.innerHeight)
  const last = useRef<Element | null>(null)
  const raf = useRef(0)
  const at = useRef<{ x: number; y: number } | null>(null)

  const read = useCallback(() => {
    raf.current = 0
    const p = at.current
    if (!p) return
    setPt(p)
    const el = document.elementFromPoint(p.x, p.y)
    if (!el || el === document.documentElement || el === document.body) { setBox(null); last.current = null; return }
    last.current = el
    setBox(describe(el))
  }, [])
  useEffect(() => {
    const move = (e: PointerEvent) => { at.current = { x: e.clientX, y: e.clientY }; if (!raf.current) raf.current = requestAnimationFrame(read) }
    const again = () => { setVw(window.innerWidth); setVh(window.innerHeight); if (!raf.current) raf.current = requestAnimationFrame(read) }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', again, { passive: true })
    window.addEventListener('resize', again)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('scroll', again); window.removeEventListener('resize', again); cancelAnimationFrame(raf.current) }
  }, [read])

  const ticks = (len: number) => Array.from({ length: Math.floor(len / 80) + 1 }, (_, i) => i * 80)
  const label = 'absolute whitespace-nowrap bg-[var(--critical)] px-[4px] text-[12px] leading-[20px] text-[color:var(--surface)] tabular-nums'
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80] @container">
      {/* Columns and rows */}
      <div className={`absolute inset-y-0 start-1/2 grid w-full -translate-x-1/2 grid-cols-4 gap-[var(--s3)] @[720px]:grid-cols-12 rtl:translate-x-1/2 ${measure}`}>
        {Array.from({ length: 12 }, (_, i) => <div key={i} className={`bg-[var(--grid-col)] ${i >= 4 ? 'hidden @[720px]:block' : ''}`} />)}
      </div>
      <div className="absolute inset-0 [background-image:linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] [background-size:100%_var(--u)] opacity-60" />

      {/* The element under the pointer, its padding hatched, its size and type beside it */}
      {box && (
        <>
          <div className="absolute border border-solid" style={{ left: box.x, top: box.y, width: box.w, height: box.h, borderColor: red }}>
            <div className="absolute inset-0" style={{ borderStyle: 'solid', borderColor: 'color-mix(in srgb, var(--critical) 18%, transparent)', borderWidth: `${box.pad[0]}px ${box.pad[1]}px ${box.pad[2]}px ${box.pad[3]}px` }} />
          </div>
          <span className={label} style={{ left: Math.min(Math.max(RULER, box.x), vw - 220), top: box.y > RULER + 20 ? box.y - 18 : box.y + box.h + 2 }}>
            {box.name} · {Math.round(box.w)} × {Math.round(box.h)}{box.type ? ` · ${box.type}` : ''}
          </span>
        </>
      )}

      {/* Crosshair */}
      {pt && (
        <>
          <div className="absolute inset-x-0 h-0 border-t border-dashed" style={{ top: pt.y, borderColor: 'color-mix(in srgb, var(--critical) 55%, transparent)' }} />
          <div className="absolute inset-y-0 w-0 border-s border-dashed" style={{ left: pt.x, borderColor: 'color-mix(in srgb, var(--critical) 55%, transparent)' }} />
        </>
      )}

      {/* Rulers */}
      <div className="absolute inset-x-0 top-0 border-b border-solid border-[var(--line-strong)] bg-[var(--surface)]" style={{ height: RULER }}>
        <div className="absolute inset-0 [background-image:repeating-linear-gradient(to_right,var(--ink-3)_0_1px,transparent_1px_8px)] [background-size:100%_4px] [background-position:0_100%] bg-no-repeat" />
        {ticks(vw).map(x => <span key={x} className="absolute inset-y-0 border-s border-solid border-[var(--ink-2)] ps-[3px] pt-[2px] text-[12px] leading-[12px] text-[color:var(--ink-2)]" style={{ left: x }}>{x}</span>)}
        {pt && <span className={`${label} top-0 -translate-x-1/2`} style={{ left: pt.x }}>{Math.round(pt.x)}</span>}
      </div>
      <div className="absolute inset-y-0 start-0 border-e border-solid border-[var(--line-strong)] bg-[var(--surface)]" style={{ width: RULER, top: RULER }}>
        <div className="absolute inset-0 [background-image:repeating-linear-gradient(to_bottom,var(--ink-3)_0_1px,transparent_1px_8px)] [background-size:4px_100%] [background-position:100%_0] bg-no-repeat" />
        {ticks(vh).map(y => <span key={y} className="absolute end-0 w-[10px] border-t border-solid border-[var(--ink-2)]" style={{ top: y }} />)}
        {pt && <span className={`${label} start-0 -translate-y-1/2`} style={{ top: pt.y - RULER }}>{Math.round(pt.y)}</span>}
      </div>
      <span className="absolute start-0 top-0 grid place-items-center border-e border-b border-solid border-[var(--line-strong)] bg-[var(--surface)]" style={{ width: RULER, height: RULER }}>
        <span className="size-[5px] bg-[var(--critical)]" />
      </span>

      {/* What this is, and the way out */}
      <div className="pointer-events-auto absolute bottom-[var(--s2)] start-1/2 flex -translate-x-1/2 items-center gap-[var(--s2)] border border-solid border-[var(--ink)] bg-[var(--surface)] ps-[var(--s2)] pe-[var(--s-h)] t-caption shadow-none rtl:translate-x-1/2">
        <span className="size-[6px] bg-[var(--critical)]" />
        <span className="whitespace-nowrap">Inspect · {vw} × {vh} · 8 px grid</span>
        <button type="button" onClick={onClose} className="inline-flex h-[var(--h-xs)] items-center gap-[var(--s1)] px-[var(--s1)] t-caption outline-none s-hover:bg-[var(--fill-hover)] s-focus:ring-focus">
          Done <kbd className="border border-solid border-[var(--line-strong)] px-[4px] t-caption">Esc</kbd>
        </button>
      </div>
    </div>
  )
}
