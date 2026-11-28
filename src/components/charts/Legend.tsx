// Legend: the series key. Each entry mirrors its mark (a line stroke for lines, a hatched swatch for bars, a glyph
// for annotations), names it in ink, and can carry a value. With onToggle an entry is a toggle button that hides or
// shows its series; with onFocus hovering an entry dims the others in the chart.
import type { ReactNode } from 'react'
import { AnnotationKey, FillKey, LineKey, type AnnotationKind, type SeriesStyle } from './core'

export type LegendItem = {
  id: string
  label: ReactNode
  style?: SeriesStyle
  /** What the key mirrors. */
  mark?: 'line' | 'fill' | AnnotationKind
  value?: ReactNode
  hidden?: boolean
}

export function Legend({ items, label = 'Series', onToggle, onFocus, className = '' }: {
  items: LegendItem[]
  label?: string
  onToggle?: (id: string) => void
  onFocus?: (id: string | null) => void
  className?: string
}) {
  const key = (it: LegendItem) => {
    const m = it.mark ?? 'line'
    if (m === 'line') return it.style ? <LineKey s={it.style} /> : null
    if (m === 'fill') return it.style ? <FillKey s={it.style} size={10} /> : null
    return <AnnotationKey kind={m} />
  }
  return (
    <ul aria-label={label} className={`flex min-w-0 flex-wrap items-center gap-x-[var(--s3)] gap-y-[var(--s1)] ${className}`} onPointerLeave={() => onFocus?.(null)}>
      {items.map(it => {
        const inner = (
          <>
            {key(it)}
            <span className={`truncate t-caption ${it.hidden ? 'text-[color:var(--ink-3)] line-through' : 'text-[color:var(--ink)]'}`}>{it.label}</span>
            {it.value != null && <span className="t-caption text-[color:var(--ink-2)]">{it.value}</span>}
          </>
        )
        return (
          <li key={it.id} className="min-w-0">
            {onToggle
              ? (
                <button type="button" aria-pressed={!it.hidden} onClick={() => onToggle(it.id)} onPointerEnter={() => onFocus?.(it.id)}
                  onFocus={() => onFocus?.(it.id)} onBlur={() => onFocus?.(null)}
                  className="-mx-[var(--s-h)] inline-flex h-[var(--h-xs)] min-w-0 items-center gap-[var(--s1)] px-[var(--s-h)] outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-focus:ring-focus">
                  {inner}
                </button>
              )
              : <span className="inline-flex min-w-0 items-center gap-[var(--s1)]" onPointerEnter={() => onFocus?.(it.id)}>{inner}</span>}
          </li>
        )
      })}
    </ul>
  )
}
