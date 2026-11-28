// Figures: a number that always carries its comparison. Change is the signed difference on the previous period,
// coloured only when it is genuinely good or bad news (and flat when it is neither); MiniTrend is a sparkline with
// the previous period as a dashed ghost; KpiTile puts the three together and can lead to the full chart.
import type { MouseEvent, ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Icon } from '../Icon'
import { DASH, fmtInt } from './core'

export type ChangeMode = 'pct' | 'pts'

/** The change from `prev` to `value`. pct: relative change. pts: difference of two rates, in percentage points. */
export function changeOf(value: number, prev: number, mode: ChangeMode = 'pct') {
  if (mode === 'pts') return (value - prev) * 100
  if (!prev) return value ? Infinity : 0
  return ((value - prev) / Math.abs(prev)) * 100
}

export function Change({ value, prev, good = 'up', mode = 'pct', flat = mode === 'pts' ? 0.1 : 0.5, label = 'on the previous period', className = '' }: {
  value: number; prev: number
  /** Which direction is good news. 'none' keeps every change in ink. */
  good?: 'up' | 'down' | 'none'
  mode?: ChangeMode
  /** Changes smaller than this (in % or points) read as flat. */
  flat?: number
  /** For screen readers: what the change is against. */
  label?: string
  className?: string
}) {
  const d = changeOf(value, prev, mode)
  const isFlat = !isFinite(d) ? false : Math.abs(d) < flat
  const up = d > 0
  const goodNews = good === 'none' ? null : good === 'up' ? up : !up
  const tone = isFlat || goodNews == null ? 'text-[color:var(--ink-2)]' : goodNews ? 'text-[color:var(--positive)]' : 'text-[color:var(--critical)]'
  const text = !isFinite(d) ? 'new' : `${isFlat ? '±' : up ? '+' : '−'}${Math.abs(d).toFixed(Math.abs(d) >= 100 ? 0 : 1)}${mode === 'pts' ? ' pts' : '%'}`
  return (
    <span className={`inline-flex items-center gap-[var(--s-h)] whitespace-nowrap t-caption ${tone} ${className}`}>
      <Icon as={isFlat ? Minus : up ? ArrowUpRight : ArrowDownRight} size={14} />
      <span>{text}</span>
      <span className="sr-only">{isFlat ? ' flat' : up ? ' up' : ' down'} {label}{goodNews == null || isFlat ? '' : goodNews ? ', good' : ', bad'}</span>
    </span>
  )
}

/** A sparkline: the current period in ink, the previous one as a dashed ghost, the last point marked. Decorative. */
export function MiniTrend({ data, compare, height = 32, incomplete = false, className = '' }: {
  data: number[]; compare?: number[]; height?: number
  /** The last point is still counting: its segment is dotted. */
  incomplete?: boolean
  className?: string
}) {
  const w = 120
  const all = [...data, ...(compare ?? [])]
  const lo0 = Math.min(...all)
  const hi0 = Math.max(...all)
  const pad = (hi0 - lo0) * 0.08 || Math.abs(hi0) * 0.05 || 1
  const lo = lo0 - pad
  const hi = hi0 + pad
  const n = Math.max(data.length, compare?.length ?? 0)
  const x = (i: number) => (n <= 1 ? w / 2 : (i / (n - 1)) * w)
  const y = (v: number) => height - 1.5 - ((v - lo) / (hi - lo || 1)) * (height - 3)
  const line = (d: number[], from = 0, to = d.length - 1) => d.slice(from, to + 1).map((v, k) => `${k ? 'L' : 'M'}${x(from + k).toFixed(2)} ${y(v).toFixed(2)}`).join('')
  const last = data.length - 1
  const cut = incomplete && last > 0 ? last - 1 : last
  return (
    <div aria-hidden className={`relative min-w-0 ${className}`} style={{ height }}>
      <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible">
        {compare && <path d={line(compare)} fill="none" stroke="var(--ink-3)" strokeWidth={1} strokeDasharray={DASH.dashed} vectorEffect="non-scaling-stroke" />}
        <path d={line(data, 0, cut)} fill="none" stroke="var(--ink)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {cut < last && <path d={line(data, cut, last)} fill="none" stroke="var(--ink)" strokeWidth={1.25} strokeDasharray="1 3" vectorEffect="non-scaling-stroke" />}
      </svg>
      {last >= 0 && (
        <span className="absolute size-[5px] -translate-x-1/2 -translate-y-1/2 bg-[var(--ink)]" style={{ left: `${(x(last) / w) * 100}%`, top: y(data[last]) }} />
      )}
    </div>
  )
}

/** A key number: label, value, change on the previous period, and its trend. Pass href or onClick to make it a way in. */
export function KpiTile({ label, value, prev, format = fmtInt, mode = 'pct', good = 'up', trend, compareTrend, incomplete, note, href, onClick, size = 'md', className = '' }: {
  label: string
  value: number
  prev?: number
  format?: (v: number) => string
  mode?: ChangeMode
  good?: 'up' | 'down' | 'none'
  trend?: number[]
  compareTrend?: number[]
  incomplete?: boolean
  /** One line under the change, e.g. 'vs 10,480 the 30 days before'. */
  note?: ReactNode
  href?: string
  onClick?: (e: MouseEvent<HTMLElement>) => void
  size?: 'md' | 'lg'
  className?: string
}) {
  const body = (
    <>
      <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-[var(--s2)]">
        <span className="min-w-0 t-caption text-[color:var(--ink-2)]">{label}</span>
        {prev != null && <Change value={value} prev={prev} good={good} mode={mode} />}
      </span>
      <span className={size === 'lg' ? 't-display' : 't-title'}>{format(value)}</span>
      {note && <span className="-mt-[var(--s1)] truncate t-caption text-[color:var(--ink-2)]">{note}</span>}
      {trend && trend.length > 1 && <MiniTrend data={trend} compare={compareTrend} incomplete={incomplete} height={size === 'lg' ? 48 : 32} className="mt-auto" />}
    </>
  )
  const cls = `flex min-w-0 flex-col gap-[var(--s2)] bg-[var(--surface)] p-[var(--s3)] text-start ${className}`
  const live = 'outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-focus:ring-focus-inset'
  if (href) return <a href={href} onClick={onClick} className={`${cls} ${live}`}>{body}</a>
  if (onClick) return <button type="button" onClick={onClick} className={`${cls} ${live}`}>{body}</button>
  return <div className={cls}>{body}</div>
}
