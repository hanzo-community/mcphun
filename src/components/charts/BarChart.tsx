// BarChart: columns drawn as 1 px outlines filled with 1 px hatching, never as solid slabs. One series, several side
// by side, or stacked; stacks may go below zero (lifecycle: dormant users), split by a 1 px surface gap. The previous
// period is a dashed outline behind each column. Hovering (or arrowing to) a column lights its slot and lists every
// series there. Narrow columns (dense daily data) become plain ticks.
import { useMemo, useState, type ReactNode } from 'react'
import {
  AnnotationGlyph, ChartTip, FillKey, GHOST, LineKey, Patterns, changeText, fillUrl, fmtCompact, fmtInt, inkVar, niceTicks, stepKey, styleAt, useUid, useWidth, xTickIndices,
  type Annotation, type SeriesStyle, type TipRow,
} from './core'

export type BarSeries = { id: string; label: string; data: number[]; style?: Partial<SeriesStyle>; hidden?: boolean }

export type BarChartProps = {
  series: BarSeries[]
  labels: string[]
  axisLabels?: string[]
  /** Previous period for the column total, aligned point for point. */
  compare?: (number | null)[]
  compareLabels?: string[]
  compareName?: string
  /** Stack the series (default when there is more than one); otherwise they stand side by side. */
  stacked?: boolean
  label: string
  format?: (v: number) => string
  axisFormat?: (v: number) => string
  height?: number
  annotations?: Annotation[]
  incompleteFrom?: number
  /** Print each column's value on its cap (up to 16 columns). */
  values?: boolean
  /** A column shown as selected. */
  selected?: number | null
  focusId?: string | null
  weekly?: boolean
  onSelect?: (i: number) => void
  /** Extra line for the tooltip of column i. */
  tipNote?: (i: number) => ReactNode
  className?: string
}

const CH = 6.6

export function BarChart({
  series, labels, axisLabels, compare, compareLabels, compareName = 'Previous period', stacked, label, format = fmtInt, axisFormat = fmtCompact,
  height = 220, annotations = [], incompleteFrom, values = false, selected = null, focusId, weekly = true, onSelect, tipNote, className = '',
}: BarChartProps) {
  const uid = useUid('bc')
  const [ref, w] = useWidth()
  const [hover, setHover] = useState<number | null>(null)
  const n = labels.length
  const vis = series.map((s, i) => ({ ...s, st: { ...styleAt(i), ...s.style } as SeriesStyle })).filter(s => !s.hidden)
  const stack = stacked ?? vis.length > 1
  const k = vis.length

  const [lo, hi] = useMemo(() => {
    let a = 0
    let b = 0
    for (let i = 0; i < n; i++) {
      let pos = 0
      let neg = 0
      for (const s of vis) {
        const v = s.data[i] ?? 0
        if (stack) { if (v >= 0) pos += v; else neg += v } else { pos = Math.max(pos, v); neg = Math.min(neg, v) }
      }
      const c = compare?.[i] ?? 0
      a = Math.min(a, neg)
      b = Math.max(b, pos, c)
    }
    return [a, b || 1]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, compare, stack, n])
  const { ticks, min, max } = niceTicks(lo, hi, height < 180 ? 3 : 4)

  const top = annotations.length ? 24 : values ? 18 : 10
  const bottom = 24
  const gutter = Math.max(...ticks.map(t => axisFormat(t).length)) * CH + 12
  const plotW = Math.max(1, w - gutter - 8)
  const plotH = Math.max(1, height - top - bottom)
  const slot = plotW / Math.max(1, n)
  const barW = Math.max(1, Math.min(stack ? 28 : 32, slot * (n > 40 ? 0.72 : 0.58)))
  const subW = stack ? barW : Math.max(1, Math.min(18, (slot * 0.78) / k))
  const cx = (i: number) => gutter + slot * (i + 0.5)
  const y = (v: number) => top + (1 - (v - min) / (max - min || 1)) * plotH
  const y0 = y(0)
  const at = hover != null && hover < n ? hover : null
  const thin = (stack ? barW : subW) < 8

  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    return Math.max(0, Math.min(n - 1, Math.floor((clientX - r.left - gutter) / slot)))
  }

  const seg = (key: string, xl: number, wd: number, v0: number, v1: number, st: SeriesStyle, dim: number, i = -1, gap = false) => {
    const ya = y(Math.max(v0, v1))
    const yb = y(Math.min(v0, v1))
    let h = yb - ya
    if (h <= 0.5) return null
    const xr = Math.round(xl)
    const wr = Math.max(1, Math.round(wd))
    if (thin) { const tw = Math.max(1, Math.min(3, Math.round(wd * 0.5))); const lit = at == null ? i === n - 1 && k === 1 : at === i; return <rect key={key} x={Math.round(xl + (wd - tw) / 2)} y={ya} width={tw} height={h} fill={lit ? 'var(--ink)' : k > 1 ? inkVar(st.ink) : 'var(--ink-3)'} opacity={dim} /> }
    let top0 = ya
    if (gap && h > 3) { top0 += 1; h -= 1 }
    return (
      <rect key={key} x={xr + 0.5} y={top0 + 0.5} width={wr - 1} height={Math.max(0.5, h - 1)} opacity={dim}
        fill={fillUrl(uid, st.fill, st.ink)} stroke={inkVar(st.ink)} strokeWidth={1} />
    )
  }

  const total = (i: number) => vis.reduce((a, s) => a + (s.data[i] ?? 0), 0)
  const rows: TipRow[] = at == null ? [] : [
    ...vis.map(s => ({ key: <FillKey s={s.st} size={10} />, value: format(s.data[at] ?? 0), label: s.label })),
    ...(stack && k > 1 ? [{ key: null, value: format(total(at)), label: 'Total', aside: compare?.[at] != null ? changeText(total(at), compare[at] as number) : undefined }] : []),
    ...(k === 1 && compare?.[at] != null ? [{ key: <LineKey s={GHOST} />, value: format(compare[at] as number), label: compareLabels?.[at] ?? compareName, aside: changeText(total(at), compare[at] as number), muted: true }] : []),
  ]
  const notes = at != null ? annotations.filter(a => a.at === at).map(a => a.label) : []
  const ax = axisLabels ?? labels
  const all = n <= 16 && plotW / n >= Math.max(...ax.map(a => a.length)) * 6.6 + 8
  const xt = all ? Array.from({ length: n }, (_, i) => i) : xTickIndices(n, plotW, 76, weekly)

  return (
    <div ref={ref} className={`relative min-w-0 ${className}`} style={{ height }}>
      {w > 0 && (
        <div tabIndex={0} role="group" aria-roledescription="bar chart" aria-label={`${label}. Use the arrow keys to read values.`}
          onKeyDown={e => { const j = stepKey(e.key, at, n); if (j !== undefined) { e.preventDefault(); setHover(j) } else if (e.key === 'Enter' && at != null) onSelect?.(at) }}
          onFocus={e => { if (e.currentTarget.matches(':focus-visible') && at == null) setHover(n - 1) }}
          onBlur={() => setHover(null)}
          className="relative h-full w-full outline-none s-focus:ring-focus">
          <svg width={w} height={height} className="block overflow-visible" aria-hidden
            onPointerMove={e => setHover(pick(e.clientX, e.currentTarget))} onPointerLeave={() => setHover(null)}
            onClick={e => onSelect?.(pick(e.clientX, e.currentTarget))} style={{ cursor: onSelect ? 'pointer' : 'default' }}>
            <Patterns uid={uid} />
            {selected != null && selected < n && <rect x={gutter + slot * selected} y={top} width={slot} height={plotH} fill="var(--fill-active)" />}
            {at != null && at !== selected && <rect x={gutter + slot * at} y={top} width={slot} height={plotH} fill="var(--fill-hover)" />}
            {ticks.map(t => (
              <g key={t}>
                <line x1={gutter} x2={gutter + plotW} y1={Math.round(y(t)) + 0.5} y2={Math.round(y(t)) + 0.5} stroke={t === 0 ? 'var(--line-strong)' : 'var(--line)'} strokeWidth={1} />
                <text x={gutter - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="t-micro" fill="var(--ink-3)">{axisFormat(t)}</text>
              </g>
            ))}
            {xt.map((i, j) => (
              <text key={i} x={cx(i)} y={top + plotH + 16} className="t-micro" fill="var(--ink-3)"
                textAnchor={!all && n > 6 && j === xt.length - 1 && cx(i) > gutter + plotW - 30 ? 'end' : 'middle'}>
                {ax[i]?.toUpperCase()}
              </text>
            ))}
            {annotations.filter(a => a.at >= 0 && a.at < n).map((a, j) => (
              <g key={j}>
                <line x1={Math.round(cx(a.at)) + 0.5} x2={Math.round(cx(a.at)) + 0.5} y1={top - 6} y2={top} stroke="var(--line-strong)" />
                <AnnotationGlyph kind={a.kind} x={Math.round(cx(a.at)) + 0.5} y={top - 12} />
              </g>
            ))}
            {/* previous period: a dashed outline behind each column */}
            {compare && compare.map((c, i) => c != null && c > 0 && (
              <rect key={`c${i}`} x={Math.round(cx(i) - barW / 2) + 0.5} y={y(c) + 0.5} width={Math.max(0.5, Math.round(barW) - 1)} height={Math.max(0.5, y0 - y(c) - 1)}
                fill="none" stroke="var(--ink-3)" strokeWidth={1} strokeDasharray={thin ? undefined : '3 2'} opacity={thin ? 0.5 : 1} />
            ))}
            <g className="animate-[kit-fade_var(--dur-slow)_var(--ease)]">
              {Array.from({ length: n }, (_, i) => {
                const inc = incompleteFrom != null && i >= incompleteFrom
                if (stack) {
                  let pos = 0
                  let neg = 0
                  return (
                    <g key={i} opacity={inc ? 0.55 : 1}>
                      {vis.map((s, j) => {
                        const v = s.data[i] ?? 0
                        const dim = focusId && focusId !== s.id ? 0.25 : 1
                        if (v >= 0) { const a = pos; pos += v; return seg(`${i}-${s.id}`, cx(i) - barW / 2, barW, a, pos, s.st, dim, i, j > 0) }
                        const a = neg; neg += v; return seg(`${i}-${s.id}`, cx(i) - barW / 2, barW, neg, a, s.st, dim, i, true)
                      })}
                    </g>
                  )
                }
                return (
                  <g key={i} opacity={inc ? 0.55 : 1}>
                    {vis.map((s, j) => {
                      const v = s.data[i] ?? 0
                      const xl = cx(i) - (subW * k) / 2 + j * subW + (k > 1 ? 1 : 0)
                      return seg(`${i}-${s.id}`, xl, subW - (k > 1 ? 2 : 0), 0, v, s.st, focusId && focusId !== s.id ? 0.25 : 1, i)
                    })}
                  </g>
                )
              })}
            </g>
            {values && n <= 16 && Array.from({ length: n }, (_, i) => {
              const t = stack ? total(i) : Math.max(...vis.map(s => s.data[i] ?? 0))
              return <text key={`v${i}`} x={cx(i)} y={y(Math.max(t, compare?.[i] ?? 0)) - 6} textAnchor="middle" className="t-micro" fill="var(--ink-2)">{axisFormat(t)}</text>
            })}
          </svg>
          {at != null && (
            <ChartTip x={cx(at) + (cx(at) > w * 0.6 ? -slot / 2 : slot / 2)} y={top} width={w} title={labels[at]} rows={rows}
              note={[...notes, tipNote?.(at)].filter(Boolean).length ? <>{[...notes].join(' · ')}{tipNote?.(at)}</> : undefined} />
          )}
        </div>
      )}
      <div className="sr-only"><table>
        <caption>{label}</caption>
        <thead><tr><th scope="col">Point</th>{series.map(s => <th key={s.id} scope="col">{s.label}</th>)}{compare && <th scope="col">{compareName}</th>}</tr></thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={i}><th scope="row">{l}</th>{series.map(s => <td key={s.id}>{format(s.data[i] ?? 0)}</td>)}{compare && <td>{compare[i] == null ? '–' : format(compare[i] as number)}</td>}</tr>
          ))}
        </tbody>
      </table></div>
    </div>
  )
}

/** Stacked columns, including stacks that go below zero. */
export function StackedBars(props: Omit<BarChartProps, 'stacked'>) {
  return <BarChart {...props} stacked />
}
