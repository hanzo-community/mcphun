// Compare: two states of one thing laid over each other, with a hairline divider you drag (or move with the arrow
// keys) to wipe from one to the other. To assistive tech the divider is a slider: how much of "after" is showing.
// The first time it is seen it nudges once, so the reader knows it moves.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ChevronsLeftRight } from 'lucide-react'
import { useKit } from '../../lib/tokens'
import { Icon } from '../Icon'
import { clamp, useInView } from './motion'

const TAG = 'pointer-events-none absolute top-[var(--s1)] inline-flex h-[var(--s3)] items-center border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] px-[var(--s1)] t-caption'

export function Compare({ before, after, labels = ['Before', 'After'], initial = 50, ratio = 'aspect-[4/3]', label = 'Before and after', className = '' }: {
  before: ReactNode; after: ReactNode
  labels?: [string, string]
  /** Percent of the width at which the divider starts. */
  initial?: number
  ratio?: string
  label?: string
  className?: string
}) {
  const { moving } = useKit()
  const [v, setV] = useState(initial)
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const touched = useRef(false)
  const seen = useInView(box, { margin: '0px 0px -30% 0px' })

  useEffect(() => {
    if (!seen || !moving || touched.current) return
    let raf = 0
    const t0 = performance.now()
    const run = (now: number) => {
      if (touched.current) return
      const t = Math.min(1, (now - t0) / 1400)
      setV(initial + Math.sin(t * Math.PI * 2) * 9 * (1 - t))
      if (t < 1) raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [seen, moving, initial])

  const at = (x: number) => {
    const r = box.current?.getBoundingClientRect()
    if (r) setV(clamp(((x - r.left) / r.width) * 100, 0, 100))
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true
    drag.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    at(e.clientX)
  }
  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2
    const next = { ArrowLeft: v - step, ArrowDown: v - step, ArrowRight: v + step, ArrowUp: v + step, Home: 0, End: 100, PageDown: v - 10, PageUp: v + 10 }[e.key]
    if (next == null) return
    e.preventDefault()
    touched.current = true
    setV(clamp(next, 0, 100))
  }

  return (
    <div ref={box} onPointerDown={down} onPointerMove={e => drag.current && at(e.clientX)} onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}
      dir="ltr" className={`relative ${ratio} min-w-0 cursor-ew-resize touch-pan-y select-none overflow-hidden border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)] ${className}`}>
      <div className="absolute inset-0">{before}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${v}%)` }}>{after}</div>
      <span className={`${TAG} start-[var(--s1)]`} style={{ opacity: v < 12 ? 0 : 1 }}>{labels[0]}</span>
      <span className={`${TAG} end-[var(--s1)]`} style={{ opacity: v > 88 ? 0 : 1 }}>{labels[1]}</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[var(--bw)] -translate-x-1/2 bg-[var(--ink)]" style={{ left: `${v}%` }} />
      <button type="button" role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)}
        aria-valuetext={`${Math.round(100 - v)}% ${labels[1].toLowerCase()} showing`} onKeyDown={key}
        className="absolute top-1/2 grid size-[var(--h-md)] -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center border-[length:var(--bw)] border-solid border-[var(--ink)] bg-[var(--surface)] outline-none s-focus:ring-focus"
        style={{ left: `${v}%` }}>
        <Icon as={ChevronsLeftRight} size={16} />
      </button>
    </div>
  )
}
