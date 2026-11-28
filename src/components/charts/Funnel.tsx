// Funnel: how many people reach each step. Wide, it is a row of hatched columns, each standing in a dashed outline
// of the step before it, so the drop-off is the empty part of the outline and is itself a way in (to the people who
// left). Narrow, the same funnel becomes rows. Under each step: conversion from the step before (the number to read),
// the people and share of the start, the median time it took, and the change on the previous period in points.
import type { MouseEvent, ReactNode } from 'react'
import { ArrowDownRight } from 'lucide-react'
import { Icon } from '../Icon'
import { Change } from './KpiTile'
import { HatchFill, fmtInt, fmtPct, useWidth } from './core'

export type FunnelStep = {
  id: string
  label: string
  count: number
  /** The same step in the previous period, for the change in conversion. */
  prevCount?: number
  /** Median time from the step before, as text. */
  time?: string
}

export function Funnel({ steps, label, format = fmtInt, height = 200, layout = 'auto', dropHref, onDrop, dropLabel = 'dropped', selected, className = '' }: {
  steps: FunnelStep[]
  label: string
  format?: (v: number) => string
  /** Height of the columns. */
  height?: number
  layout?: 'auto' | 'columns' | 'rows'
  /** Where the people who left before step i (i ≥ 1) are listed. */
  dropHref?: (i: number) => string
  onDrop?: (i: number, e: MouseEvent<HTMLElement>) => void
  dropLabel?: string
  /** A step drawn as selected. */
  selected?: number | null
  className?: string
}) {
  const [ref, w] = useWidth()
  const first = steps[0]?.count || 1
  const asRows = layout === 'rows' || (layout === 'auto' && w > 0 && w < 120 * steps.length + 80)
  const conv = (i: number) => (i === 0 ? 1 : steps[i - 1].count ? steps[i].count / steps[i - 1].count : 0)
  const prevConv = (i: number) => {
    const a = steps[i - 1]?.prevCount
    const b = steps[i]?.prevCount
    return i > 0 && a && b != null ? b / a : null
  }
  const total = steps.length > 1 ? steps[steps.length - 1].count / first : 1
  const drop = (i: number, cls: string, children: ReactNode) => {
    const name = `${fmtInt(steps[i - 1].count - steps[i].count)} people ${dropLabel} between ${steps[i - 1].label} and ${steps[i].label}`
    if (dropHref) return <a href={dropHref(i)} onClick={e => onDrop?.(i, e)} aria-label={name} className={cls}>{children}</a>
    if (onDrop) return <button type="button" onClick={e => onDrop(i, e)} aria-label={name} className={cls}>{children}</button>
    return <span className={cls}>{children}</span>
  }

  return (
    <figure ref={ref} aria-label={`${label}: ${fmtPct(total)} of ${fmtInt(first)} reached the last step`} className={`m-0 min-w-0 ${className}`}>
      {w > 0 && !asRows && (
        <ol className="grid min-w-0" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
          {steps.map((s, i) => {
            const h = (s.count / first) * 100
            const ph = i > 0 ? (steps[i - 1].count / first) * 100 : 100
            const pc = prevConv(i)
            return (
              <li key={s.id} data-selected={selected === i || undefined} className="group flex min-w-0 flex-col gap-[var(--s2)] pe-[var(--s3)]">
                <div className="relative mt-[var(--s3)] w-full" style={{ height }}>
                  {/* the step before, as a dashed outline; its empty part is the drop-off */}
                  {i > 0 && ph - h > 0.3 && (
                    <div className="absolute inset-x-0" style={{ top: `${100 - ph}%`, bottom: `${h}%` }}>
                      {drop(i,
                        'absolute inset-0 flex items-start border-[length:var(--bw)] border-b-0 border-dashed border-[var(--ink-3)] p-[var(--s-h)] t-caption text-[color:var(--ink-2)] outline-none transition-[background-color,color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-hover:text-[color:var(--ink)] s-focus:ring-focus',
                        <span className={`flex items-center gap-[2px] whitespace-nowrap ${((ph - h) / 100) * height < 22 ? 'absolute start-0 bottom-full mb-[2px]' : ''}`}>
                          <Icon as={ArrowDownRight} size={12} />{format(steps[i - 1].count - s.count)}
                        </span>,
                      )}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 overflow-hidden border-[length:var(--bw)] border-solid border-[var(--ink)] transition-[height] duration-[var(--dur-slow)] ease-[var(--ease)] group-data-[selected=true]:bg-[var(--fill-active)]"
                    style={{ height: `${Math.max(h, 0.6)}%` }}>
                    <HatchFill ink="ink-2" pitch={4} />
                  </div>
                </div>
                <div className="flex min-w-0 flex-col gap-[var(--s-h)]">
                  <p className="flex min-w-0 items-baseline gap-[var(--s1)] t-label">
                    <span className="t-code text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="line-clamp-2" title={s.label}>{s.label}</span>
                  </p>
                  <p className="flex flex-wrap items-baseline gap-x-[var(--s1)]">
                    <span className="t-heading">{i === 0 ? format(s.count) : fmtPct(conv(i))}</span>
                    {pc != null && <Change value={conv(i)} prev={pc} mode="pts" label="on the previous period" />}
                  </p>
                  <p className="t-caption text-[color:var(--ink-2)]">
                    {i === 0 ? 'people entered' : `${format(s.count)} · ${fmtPct(s.count / first)} of start`}
                  </p>
                  {s.time && <p className="t-caption text-[color:var(--ink-2)]">Median {s.time}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {w > 0 && asRows && (
        <ol className="flex min-w-0 flex-col">
          {steps.map((s, i) => {
            const pc = prevConv(i)
            return (
              <li key={s.id} className="flex min-w-0 flex-col">
                {i > 0 && drop(i,
                  'flex items-center gap-[var(--s1)] py-[var(--s1)] ps-[var(--s3)] t-caption text-[color:var(--ink-2)] outline-none s-hover:text-[color:var(--ink)] s-hover:underline underline-offset-4 s-focus:ring-focus',
                  <><Icon as={ArrowDownRight} size={12} />{format(steps[i - 1].count - s.count)} {dropLabel} · {fmtPct(1 - conv(i))}</>,
                )}
                <div className="flex min-w-0 flex-col gap-[var(--s1)] border-[length:var(--bw)] border-solid border-[var(--line)] p-[var(--s2)]">
                  <div className="flex min-w-0 items-baseline justify-between gap-[var(--s2)]">
                    <p className="flex min-w-0 items-baseline gap-[var(--s1)] t-label"><span className="t-code text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span><span className="truncate">{s.label}</span></p>
                    <span className="flex items-baseline gap-[var(--s1)]">{pc != null && <Change value={conv(i)} prev={pc} mode="pts" />}<span className="t-label">{i === 0 ? format(s.count) : fmtPct(conv(i))}</span></span>
                  </div>
                  <div className="relative h-[var(--s2)] w-full border-[length:var(--bw)] border-dashed border-[var(--line-strong)]">
                    <div className="absolute inset-y-[-1px] start-[-1px] overflow-hidden border-[length:var(--bw)] border-solid border-[var(--ink)]" style={{ width: `calc(${Math.max(0.5, (s.count / first) * 100)}% + 1px)` }}>
                      <HatchFill ink="ink-2" />
                    </div>
                  </div>
                  <p className="t-caption text-[color:var(--ink-2)]">{format(s.count)} · {fmtPct(s.count / first)} of start{s.time ? ` · median ${s.time}` : ''}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <div className="sr-only"><table>
        <caption>{label}</caption>
        <thead><tr><th scope="col">Step</th><th scope="col">People</th><th scope="col">From previous</th><th scope="col">Of start</th><th scope="col">Median time</th></tr></thead>
        <tbody>{steps.map((s, i) => <tr key={s.id}><th scope="row">{s.label}</th><td>{format(s.count)}</td><td>{fmtPct(conv(i))}</td><td>{fmtPct(s.count / first)}</td><td>{s.time ?? '–'}</td></tr>)}</tbody>
      </table></div>
    </figure>
  )
}
