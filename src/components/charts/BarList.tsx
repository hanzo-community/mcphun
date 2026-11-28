// BarList: a ranked list where each row's length is drawn as a faint ink wash behind its label (no end rule, which
// would cut through the text), so the list stays a list (readable labels, aligned numbers) and the shape still reads at a glance. The previous
// period is a dashed hairline along the row's bottom edge, as long as the previous value, so it never crosses the text. Rows that lead somewhere are links or buttons.
import type { MouseEvent, ReactNode } from 'react'
import { fmtInt, fmtPct } from './core'

export type BarListItem = {
  id: string
  label: ReactNode
  value: number
  /** Previous period, drawn as a dashed hairline along the bottom edge and used for the change column. */
  compare?: number
  /** A plain-text name, for screen readers when the label is not text. */
  name?: string
  meta?: ReactNode
  href?: string
  onClick?: (e: MouseEvent<HTMLElement>) => void
}

export function BarList({ items, label, format = fmtInt, total, column = 'share', good = 'up', labelHead, valueHead, limit, max: maxProp, className = '' }: {
  items: BarListItem[]
  /** Accessible name of the list. */
  label: string
  format?: (v: number) => string
  /** Basis for the share column; defaults to the sum of the items. */
  total?: number
  /** The third column: each row's share of the total, its change on the previous period, or nothing. */
  column?: 'share' | 'change' | 'none'
  /** Which direction of change is good news. */
  good?: 'up' | 'down'
  labelHead?: string
  valueHead?: string
  limit?: number
  /** The length a full bar stands for; defaults to the largest value. */
  max?: number
  className?: string
}) {
  const rows = limit ? items.slice(0, limit) : items
  const max = maxProp ?? Math.max(1, ...items.map(i => Math.max(i.value, i.compare ?? 0)))
  const sum = total ?? items.reduce((a, i) => a + i.value, 0)
  const third = (it: BarListItem) => {
    if (column === 'share') return <span className="text-[color:var(--ink-2)]">{sum ? fmtPct(it.value / sum, it.value / sum < 0.1 ? 1 : 0) : '–'}</span>
    if (column === 'change') {
      if (it.compare == null || it.compare === 0) return <span className="text-[color:var(--ink-2)]">new</span>
      const d = (it.value - it.compare) / it.compare
      const flat = Math.abs(d) < 0.005
      const goodNews = good === 'up' ? d > 0 : d < 0
      return (
        <span className={flat ? 'text-[color:var(--ink-2)]' : goodNews ? 'text-[color:var(--positive)]' : 'text-[color:var(--critical)]'}>
          {flat ? '±0%' : `${d > 0 ? '+' : '−'}${Math.abs(d * 100).toFixed(d * 100 >= 100 ? 0 : 1)}%`}
          <span className="sr-only">{flat ? ' flat' : goodNews ? ' better' : ' worse'}</span>
        </span>
      )
    }
    return null
  }
  const grid = column === 'none' ? 'grid-cols-[minmax(0,1fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto_7ch]'
  return (
    <div className={`flex min-w-0 flex-col ${className}`}>
      {(labelHead || valueHead) && (
        <div className={`grid ${grid} items-center gap-x-[var(--s2)] px-[var(--s1)] pb-[var(--s1)] t-caption text-[color:var(--ink-2)]`}>
          <span>{labelHead}</span>
          <span className="text-end">{valueHead}</span>
          {column !== 'none' && <span className="text-end">{column === 'share' ? 'Share' : 'Change'}</span>}
        </div>
      )}
      <ul aria-label={label} className="flex min-w-0 flex-col gap-[2px]">
        {rows.map(it => {
          const pct = Math.max(0, Math.min(1, it.value / max)) * 100
          const cpct = it.compare != null ? Math.max(0, Math.min(1, it.compare / max)) * 100 : null
          const body = (
            <>
              <span aria-hidden className="pointer-events-none absolute inset-y-0 start-0 end-[var(--track-end)]">
              <span className="absolute inset-y-0 start-0 bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] transition-[background-color,width] duration-[var(--dur-slow)] ease-[var(--ease)] group-hover:bg-[color-mix(in_srgb,var(--ink)_13%,transparent)]"
                style={{ width: `${pct}%` }} />
              {cpct != null && (
                <span className="absolute bottom-0 start-0 h-0 border-b-[length:var(--bw)] border-dashed border-[var(--ink-2)]" style={{ width: `${cpct}%` }} />
              )}
              </span>
              <span className="relative flex min-w-0 items-center gap-[var(--s1)] t-body">
                <span className="truncate">{it.label}</span>
                {it.meta && <span className="shrink-0 t-caption text-[color:var(--ink-2)]">{it.meta}</span>}
              </span>
              <span className="relative text-end t-body">{format(it.value)}</span>
              {column !== 'none' && <span className="relative text-end t-caption">{third(it)}</span>}
            </>
          )
          const cls = `group relative grid ${grid} min-h-[var(--h-sm)] w-full items-center gap-x-[var(--s2)] px-[var(--s1)] text-start ${column === 'none' ? '[--track-end:0px]' : '[--track-end:calc(7ch+var(--s2))]'}`
          return (
            <li key={it.id} className="min-w-0">
              {it.href
                ? <a href={it.href} onClick={it.onClick} aria-label={it.name} className={`${cls} outline-none s-focus:ring-focus`}>{body}</a>
                : it.onClick
                  ? <button type="button" onClick={it.onClick} aria-label={it.name} className={`${cls} outline-none s-focus:ring-focus`}>{body}</button>
                  : <div className={cls}>{body}</div>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
