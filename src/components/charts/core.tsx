// Chart core: scales, nice ticks, number formats, the series styles (ink, dash, fill) every chart shares, the 1 px
// hatch patterns bars are filled with, a ResizeObserver width hook and the inverse tooltip. The kit is ink-only, so
// series are told apart by line style, ink weight and fill texture, never by hue; status colours only ever mean
// good or bad.
import { useCallback, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/* ---- Numbers -------------------------------------------------------------------------------------------- */
const nf = new Intl.NumberFormat('en-US')
export const fmtInt = (n: number) => nf.format(Math.round(n))
/** 1,284 · 12.9K · 128K · 4.2M */
export function fmtCompact(n: number) {
  const a = Math.abs(n)
  const s = n < 0 ? '−' : ''
  if (a >= 1e6) return `${s}${(a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '')}M`
  if (a >= 1e4) return `${s}${Math.round(a / 1e3)}K`
  if (a >= 1e3) return `${s}${(a / 1e3).toFixed(1).replace(/\.0$/, '')}K`
  if (a > 0 && a < 10 && !Number.isInteger(a)) return `${s}${a.toFixed(a < 1 ? 2 : 1)}`
  return `${s}${Math.round(a)}`
}
export const fmtPct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`
export function fmtDuration(sec: number) {
  const s = Math.max(0, Math.round(sec))
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`
  if (s < 86400) return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`
  return `${(s / 86400).toFixed(1)}d`
}

/** Tick values on a 1 / 2 / 2.5 / 5 × 10ⁿ step that cover [min, max] in about `count` steps. */
export function niceTicks(min: number, max: number, count = 4) {
  if (!isFinite(min) || !isFinite(max)) return { ticks: [0, 1], min: 0, max: 1 }
  if (max === min) max = min + (min === 0 ? 1 : Math.abs(min) * 0.5)
  const raw = (max - min) / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const norm = raw / mag
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10))
  return { ticks, min: lo, max: hi }
}

/** Which of n x positions get a label so that labels sit at least `minGap` px apart. Anchored on the last point. */
export function xTickIndices(n: number, width: number, minGap = 72, weekly = true) {
  if (n <= 1) return [0]
  const fit = Math.max(1, Math.floor(width / minGap))
  let step = Math.max(1, Math.ceil((n - 1) / fit))
  if (weekly && n > 14 && step > 1) step = Math.ceil(step / 7) * 7
  const out: number[] = []
  for (let i = n - 1; i >= 0; i -= step) out.unshift(i)
  return out
}

/* ---- Series styles: ink weight × line dash × fill texture ------------------------------------------------- */
export type Ink = 'ink' | 'ink-2' | 'ink-3'
export type Dash = 'solid' | 'dashed' | 'dotted' | 'dashdot' | 'long'
export type Fill = 'hatch' | 'back' | 'dense' | 'outline' | 'cross'
export type SeriesStyle = { ink: Ink; dash: Dash; fill: Fill }

export const DASH: Record<Dash, string | undefined> = { solid: undefined, dashed: '5 4', dotted: '1 3', dashdot: '7 3 1 3', long: '10 4' }
export const inkVar = (i: Ink) => `var(--${i})`

/** The order series take their style in. A sixth series folds into "Other" rather than inventing a seventh style. */
export const SERIES: SeriesStyle[] = [
  { ink: 'ink', dash: 'solid', fill: 'hatch' },
  { ink: 'ink', dash: 'dotted', fill: 'back' },
  { ink: 'ink-2', dash: 'solid', fill: 'outline' },
  { ink: 'ink-2', dash: 'dashdot', fill: 'dense' },
  { ink: 'ink', dash: 'long', fill: 'cross' },
  { ink: 'ink-3', dash: 'solid', fill: 'outline' },
]
export const styleAt = (i: number) => SERIES[Math.min(i, SERIES.length - 1)]
/** The previous period: a dashed ghost in the faintest ink. */
export const GHOST: SeriesStyle = { ink: 'ink-3', dash: 'dashed', fill: 'outline' }

/** The 1 px hatch patterns a chart's fills use. Rendered once per chart; ids are scoped by `uid`. */
export function Patterns({ uid }: { uid: string }) {
  const p = (id: string, angle: number, pitch: number, color: string, cross = false) => (
    <pattern key={id} id={`${uid}-${id}`} patternUnits="userSpaceOnUse" width={pitch} height={pitch} patternTransform={`rotate(${angle})`}>
      <line x1={0.5} y1={0} x2={0.5} y2={pitch} stroke={color} strokeWidth={1} />
      {cross && <line x1={0} y1={0.5} x2={pitch} y2={0.5} stroke={color} strokeWidth={1} />}
    </pattern>
  )
  return (
    <defs>
      {(['ink', 'ink-2', 'ink-3'] as Ink[]).flatMap(ink => [
        p(`hatch-${ink}`, 45, 4, `var(--${ink})`),
        p(`back-${ink}`, 135, 4, `var(--${ink})`),
        p(`dense-${ink}`, 45, 3, `var(--${ink})`),
        p(`cross-${ink}`, 45, 5, `var(--${ink})`, true),
      ])}
    </defs>
  )
}
/** A box of 1 px hatching for HTML marks (funnel columns, legend swatches): fills its positioned parent. */
export function HatchFill({ ink = 'ink', angle = 45, pitch = 4, opacity = 1, className = '' }: { ink?: Ink; angle?: number; pitch?: number; opacity?: number; className?: string }) {
  const uid = useUid('hf')
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 block h-full w-full ${className}`} style={{ opacity }}>
      <defs>
        <pattern id={uid} patternUnits="userSpaceOnUse" width={pitch} height={pitch} patternTransform={`rotate(${angle})`}>
          <line x1={0.5} y1={0} x2={0.5} y2={pitch} stroke={`var(--${ink})`} strokeWidth={1} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${uid})`} />
    </svg>
  )
}

/** The SVG fill for a series fill kind. Outline fills are empty. */
export const fillUrl = (uid: string, f: Fill, ink: Ink) => (f === 'outline' ? 'none' : `url(#${uid}-${f}-${ink})`)

/** A unique, CSS-safe id prefix for one chart's patterns and labels. */
export function useUid(prefix = 'c') {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`
}

/* ---- Keys: the little marks that stand for a series in legends, tooltips and tables ------------------------ */
export function LineKey({ s, width = 16, className = '' }: { s: Pick<SeriesStyle, 'ink' | 'dash'>; width?: number; className?: string }) {
  return (
    <svg aria-hidden width={width} height={8} className={`shrink-0 overflow-visible ${className}`}>
      <line x1={0} x2={width} y1={4} y2={4} stroke={inkVar(s.ink)} strokeWidth={1.25} strokeDasharray={DASH[s.dash]} />
    </svg>
  )
}
export function FillKey({ s, size = 12 }: { s: SeriesStyle; size?: number }) {
  const uid = useUid('k')
  return (
    <svg aria-hidden width={size} height={size} className="shrink-0">
      <Patterns uid={uid} />
      <rect x={0.5} y={0.5} width={size - 1} height={size - 1} fill={fillUrl(uid, s.fill, s.ink)} stroke={inkVar(s.ink)} strokeWidth={1} strokeDasharray={s.dash === 'solid' ? undefined : '2 2'} />
    </svg>
  )
}

/* ---- Size ------------------------------------------------------------------------------------------------ */
/** Width of an element, measured before paint and kept current with a ResizeObserver. */
export function useWidth<T extends HTMLElement = HTMLDivElement>() {
  const [w, setW] = useState(0)
  const ro = useRef<ResizeObserver | null>(null)
  const node = useRef<T | null>(null)
  const ref = useCallback((el: T | null) => {
    ro.current?.disconnect()
    node.current = el
    if (!el) return
    setW(Math.floor(el.getBoundingClientRect().width))
    ro.current = new ResizeObserver(([e]) => {
      const next = Math.floor(e.contentRect.width)
      setW(prev => (prev === next ? prev : next))
    })
    ro.current.observe(el)
  }, [])
  useLayoutEffect(() => () => ro.current?.disconnect(), [])
  return [ref, w] as const
}

/* ---- Tooltip: the kit's one inverse surface. Values lead, labels follow. ---------------------------------- */
export type TipRow = { key?: ReactNode; value: ReactNode; label: ReactNode; aside?: ReactNode; muted?: boolean }

export function ChartTip({ x, y, width, title, rows, note, flip }: {
  /** Anchor in the chart container's pixels. */
  x: number; y: number; width: number; title: ReactNode; rows: TipRow[]; note?: ReactNode; flip?: boolean
}) {
  const left = flip ?? x > width * 0.6
  return (
    <div role="presentation" style={{ left: x, top: y, '--tx': left ? 'calc(-100% - 12px)' : '12px' } as CSSProperties}
      className="pointer-events-none absolute z-20 flex w-max max-w-[calc(var(--u)*40)] translate-x-[var(--tx)] flex-col gap-[var(--s-h)] bg-[var(--ink)] px-[var(--s1)] py-[var(--s1)] text-[color:var(--inverse)]">
      <span className="t-caption text-[color:var(--inverse-2)]">{title}</span>
      {rows.map((r, i) => (
        <span key={i} className={`grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-x-[var(--s1)] ${r.muted ? 'opacity-70' : ''}`}>
          <span className="flex w-[var(--s2)] items-center [--ink:var(--inverse)] [--ink-2:var(--inverse-2)] [--ink-3:var(--inverse-2)]">{r.key}</span>
          <span className="t-label">{r.value}</span>
          <span className="truncate t-caption text-[color:var(--inverse-2)]">{r.label}</span>
          <span className="t-caption">{r.aside}</span>
        </span>
      ))}
      {note && <span className="border-t-[length:var(--bw)] border-solid border-[var(--inverse-line)] pt-[var(--s-h)] t-caption">{note}</span>}
    </div>
  )
}

/** Signed change between two numbers as text: +12.4% / −3.1% / ±0.0%. */
export function changeText(cur: number, prev: number) {
  if (!prev) return cur ? 'new' : '±0%'
  const v = ((cur - prev) / Math.abs(prev)) * 100
  return `${v > 0.05 ? '+' : v < -0.05 ? '−' : '±'}${Math.abs(v).toFixed(1)}%`
}

/* ---- Annotations: deploys, launches, incidents, notes -------------------------------------------------- */
export type AnnotationKind = 'deploy' | 'launch' | 'incident' | 'note'
export type Annotation = { at: number; label: string; kind: AnnotationKind; detail?: string }
export const ANNOTATION_NAMES: Record<AnnotationKind, string> = { deploy: 'Deploy', launch: 'Launch', incident: 'Incident', note: 'Note' }

/** The glyph for an annotation, centred on (x, y): deploy □, launch ■, incident ◇ in critical, note ○. */
export function AnnotationGlyph({ kind, x, y, size = 7 }: { kind: AnnotationKind; x: number; y: number; size?: number }) {
  const h = size / 2
  if (kind === 'incident') {
    return <path d={`M${x} ${y - h - 0.5}L${x + h + 0.5} ${y}L${x} ${y + h + 0.5}L${x - h - 0.5} ${y}Z`} fill="var(--surface)" stroke="var(--critical)" strokeWidth={1} />
  }
  if (kind === 'note') return <circle cx={x} cy={y} r={h} fill="var(--surface)" stroke="var(--ink-2)" strokeWidth={1} />
  return <rect x={x - h} y={y - h} width={size} height={size} fill={kind === 'launch' ? 'var(--ink)' : 'var(--surface)'} stroke="var(--ink)" strokeWidth={1} />
}
export function AnnotationKey({ kind }: { kind: AnnotationKind }) {
  return <svg aria-hidden width={10} height={10} className="shrink-0 overflow-visible"><AnnotationGlyph kind={kind} x={5} y={5} /></svg>
}

/* ---- Keyboard: arrow keys walk the points of a chart ------------------------------------------------------ */
export function stepKey(key: string, i: number | null, n: number, big = 7): number | null | undefined {
  const at = i ?? n - 1
  if (key === 'ArrowRight') return Math.min(n - 1, i == null ? n - 1 : at + 1)
  if (key === 'ArrowLeft') return Math.max(0, i == null ? n - 1 : at - 1)
  if (key === 'PageUp') return Math.max(0, at - big)
  if (key === 'PageDown') return Math.min(n - 1, at + big)
  if (key === 'Home') return 0
  if (key === 'End') return n - 1
  if (key === 'Escape') return null
  return undefined
}
