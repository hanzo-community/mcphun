// IntervalPlot: an estimate with its uncertainty, one row per variant, on one shared scale. The interval is a
// hairline with end caps, the estimate a square (outlined for the baseline, solid for the rest), and a dashed
// reference runs through every row so "better or worse than control" reads at a glance.
import type { ReactNode } from 'react'
import { fmtPct, niceTicks, useWidth } from './core'

export type IntervalRow = {
  id: string
  label: ReactNode
  estimate: number
  low: number
  high: number
  /** The row others are compared with: drawn outlined. */
  baseline?: boolean
  /** Text under the label. */
  note?: ReactNode
}

export function IntervalPlot({ rows, label, format = (v: number) => fmtPct(v), axisFormat, reference, referenceLabel, domain, className = '' }: {
  rows: IntervalRow[]
  label: string
  format?: (v: number) => string
  axisFormat?: (v: number) => string
  /** Value the dashed reference line marks (the baseline's estimate, or 0 for a lift). */
  reference?: number
  referenceLabel?: string
  domain?: [number, number]
  className?: string
}) {
  const [ref, w] = useWidth()
  const lo = domain?.[0] ?? Math.min(...rows.map(r => r.low), reference ?? Infinity)
  const hi = domain?.[1] ?? Math.max(...rows.map(r => r.high), reference ?? -Infinity)
  const pad = (hi - lo) * 0.08
  const af = axisFormat ?? format
  // As many ticks as fit without their labels touching.
  const first = niceTicks(lo - pad, hi + pad, 4)
  const labelW = Math.max(...first.ticks.map(t => af(t).length)) * 6.6 + 16
  const { ticks, min, max } = w > 0 ? niceTicks(lo - pad, hi + pad, Math.max(2, Math.min(5, Math.floor(w / labelW)))) : first
  const x = (v: number) => ((v - min) / (max - min || 1)) * Math.max(1, w - 2) + 1
  return (
    <div className={`@container min-w-0 ${className}`}>
    <figure className="m-0 grid min-w-0 grid-cols-[minmax(0,11ch)_minmax(0,1fr)_auto] items-center gap-x-[var(--s2)] @[440px]:grid-cols-[minmax(0,18ch)_minmax(0,1fr)_auto] @[440px]:gap-x-[var(--s3)]" aria-label={label}>
      <span />
      <div ref={ref} className="relative h-[var(--s3)]">
        {w > 0 && ticks.map(t => (
          <span key={t} aria-hidden className="absolute bottom-0 -translate-x-1/2 t-micro text-[color:var(--ink-3)]" style={{ left: x(t) }}>{af(t)}</span>
        ))}
      </div>
      <span />
      {rows.map(r => (
        <div key={r.id} className="contents">
          <div className="flex min-w-0 flex-col py-[var(--s1)]">
            <span className="truncate t-label">{r.label}</span>
            {r.note && <span className="t-caption text-[color:var(--ink-2)]">{r.note}</span>}
          </div>
          <div className="relative h-[calc(var(--u)*6)] border-t-[length:var(--bw)] border-solid border-[var(--line)]">
            {w > 0 && (
              <svg aria-hidden width={w} height={48} className="absolute inset-0 block overflow-visible">
                {ticks.map(t => <line key={t} x1={Math.round(x(t)) + 0.5} x2={Math.round(x(t)) + 0.5} y1={0} y2={48} stroke="var(--line)" />)}
                {reference != null && <line x1={Math.round(x(reference)) + 0.5} x2={Math.round(x(reference)) + 0.5} y1={0} y2={48} stroke="var(--ink-2)" strokeDasharray="3 3" />}
                <line x1={x(r.low)} x2={x(r.high)} y1={24.5} y2={24.5} stroke="var(--ink)" strokeWidth={1} />
                <line x1={Math.round(x(r.low)) + 0.5} x2={Math.round(x(r.low)) + 0.5} y1={19} y2={30} stroke="var(--ink)" />
                <line x1={Math.round(x(r.high)) + 0.5} x2={Math.round(x(r.high)) + 0.5} y1={19} y2={30} stroke="var(--ink)" />
                <rect x={x(r.estimate) - 4} y={20.5} width={8} height={8} fill={r.baseline ? 'var(--surface)' : 'var(--ink)'} stroke="var(--ink)" strokeWidth={1} />
              </svg>
            )}
          </div>
          <div className="flex flex-col items-end py-[var(--s1)] text-end">
            <span className="t-label">{format(r.estimate)}</span>
            <span className="whitespace-nowrap t-caption text-[color:var(--ink-2)]">{format(r.low)} to {format(r.high)}</span>
          </div>
        </div>
      ))}
      {reference != null && referenceLabel && (
        <>
          <span />
          <div className="relative h-[var(--s3)] border-t-[length:var(--bw)] border-solid border-[var(--line)]">
            {w > 0 && <span className="absolute top-[var(--s-h)] -translate-x-1/2 whitespace-nowrap t-caption text-[color:var(--ink-2)]" style={{ left: x(reference) }}>{referenceLabel}</span>}
          </div>
          <span />
        </>
      )}
    </figure>
    </div>
  )
}
