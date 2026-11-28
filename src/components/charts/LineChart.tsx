// LineChart: multi-series hairline lines on a nice scale. A crosshair snaps to the nearest point and one tooltip
// lists every series there, with its change on the previous period; the previous period itself is a dashed ghost.
// Annotations (deploys, launches, incidents) mark the top edge and run a hairline down the plot. The last point can
// be marked incomplete (today, still counting): its segment is dotted. Arrow keys walk the points; a visually hidden
// table carries every value for screen readers.
import { useMemo, useState } from 'react'
import {
  AnnotationGlyph, ChartTip, DASH, GHOST, LineKey, changeText, fmtCompact, fmtInt, inkVar, niceTicks, stepKey, styleAt, useWidth, xTickIndices,
  type Annotation, type SeriesStyle, type TipRow,
} from './core'

export type LineSeries = {
  id: string
  label: string
  data: (number | null)[]
  /** Previous period, aligned point for point. */
  compare?: (number | null)[]
  style?: Partial<SeriesStyle>
  hidden?: boolean
}

export type LineChartProps = {
  series: LineSeries[]
  /** One label per point, as the tooltip shows it ('Mon 14 Sep'). */
  labels: string[]
  /** Short labels for the x axis ('14 Sep'); defaults to `labels`. */
  axisLabels?: string[]
  /** Labels for the previous period's points, for the tooltip. */
  compareLabels?: string[]
  /** What the ghost series is called ('Previous 30 days'). */
  compareName?: string
  /** Accessible name: what is plotted. */
  label: string
  format?: (v: number) => string
  axisFormat?: (v: number) => string
  /** Total height in px, axis band included. */
  height?: number
  annotations?: Annotation[]
  /** Index of the first incomplete point; the segment into it is dotted. */
  incompleteFrom?: number
  /** A faint wash under the line (single series only). */
  area?: boolean
  /** Label each line at its right end. */
  endLabels?: boolean
  /** Draw the previous period as dashed ghosts. Default: when two series or fewer are visible. */
  ghost?: boolean
  /** Dim every series but this one. */
  focusId?: string | null
  yMin?: number
  yMax?: number
  /** Snap x-axis labels to whole weeks (daily data). */
  weekly?: boolean
  onSelect?: (i: number) => void
  className?: string
}

const CH = 6.6 // px per character of Micro text (10 px mono + tracking)

function pathOf(data: (number | null)[], x: (i: number) => number, y: (v: number) => number, from = 0, to = data.length - 1) {
  let d = ''
  let pen = false
  for (let i = from; i <= to; i++) {
    const v = data[i]
    if (v == null || !isFinite(v)) { pen = false; continue }
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`
    pen = true
  }
  return d
}

export function LineChart({
  series, labels, axisLabels, compareLabels, compareName = 'Previous period', label, format = fmtInt, axisFormat = fmtCompact,
  height = 240, annotations = [], incompleteFrom, area = false, endLabels = false, ghost, focusId, yMin = 0, yMax, weekly = true, onSelect, className = '',
}: LineChartProps) {
  const [ref, w] = useWidth()
  const [hover, setHover] = useState<number | null>(null)
  const n = labels.length
  const vis = series.map((s, i) => ({ ...s, st: { ...styleAt(i), ...s.style } as SeriesStyle })).filter(s => !s.hidden)
  const showGhost = ghost ?? vis.length <= 2
  const values = vis.flatMap(s => [...s.data, ...(showGhost && s.compare ? s.compare : [])]).filter((v): v is number => v != null && isFinite(v))
  const dataMax = values.length ? Math.max(...values) : 1
  const { ticks, min, max } = useMemo(() => niceTicks(yMin, yMax ?? Math.max(dataMax, yMin + 1), height < 180 ? 3 : 4), [yMin, yMax, dataMax, height])

  const top = annotations.length ? 24 : 10
  const bottom = 24
  const gutter = Math.max(...ticks.map(t => axisFormat(t).length)) * CH + 12
  const lastOf = (d: (number | null)[]) => { for (let i = d.length - 1; i >= 0; i--) if (d[i] != null) return i; return -1 }
  const ends = endLabels ? vis.map(s => ({ s, i: lastOf(s.data) })).filter(e => e.i >= 0) : []
  const right = endLabels ? Math.min(160, Math.max(...ends.map(e => Math.min(18, e.s.label.length)), 4) * 7 + 20) : 10
  const plotW = Math.max(1, w - gutter - right)
  const plotH = Math.max(1, height - top - bottom)
  const x = (i: number) => gutter + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW)
  const y = (v: number) => top + (1 - (v - min) / (max - min || 1)) * plotH
  const at = hover != null && hover < n ? hover : null
  const notesAt = (i: number) => annotations.filter(a => a.at === i)

  // End labels: placed at their line's last value, pushed apart where they would touch; a leader joins the moved ones.
  const placed = useMemo(() => {
    const list = ends.map(e => ({ id: e.s.id, text: e.s.label.length > 18 ? `${e.s.label.slice(0, 17)}…` : e.s.label, ly: y(e.s.data[e.i] as number), y0: y(e.s.data[e.i] as number), x0: x(e.i) }))
    list.sort((a, b) => a.ly - b.ly)
    for (let k = 1; k < list.length; k++) if (list[k].ly - list[k - 1].ly < 14) list[k].ly = list[k - 1].ly + 14
    const over = list.length ? list[list.length - 1].ly - (top + plotH) : 0
    if (over > 0) for (const l of list) l.ly -= over
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ends.map(e => `${e.s.id}:${e.i}:${e.s.data[e.i]}`).join('|'), w, min, max, height])

  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    const px = clientX - r.left
    return Math.max(0, Math.min(n - 1, Math.round(((px - gutter) / plotW) * (n - 1))))
  }

  const rows: TipRow[] = at == null ? [] : vis.flatMap(s => {
    const v = s.data[at]
    const c = s.compare?.[at]
    const row: TipRow = { key: <LineKey s={s.st} />, value: v == null ? '–' : format(v), label: s.label, aside: v != null && c != null ? changeText(v, c) : undefined }
    if (vis.length === 1 && c != null) return [row, { key: <LineKey s={GHOST} />, value: format(c), label: compareLabels?.[at] ?? compareName, muted: true }]
    return [row]
  })
  const note = at != null && notesAt(at).length ? notesAt(at).map(a => a.label).join(' · ') : undefined
  const incomplete = incompleteFrom != null && incompleteFrom > 0 && incompleteFrom < n
  const xt = xTickIndices(n, plotW, 76, weekly)
  const ax = axisLabels ?? labels

  return (
    <div ref={ref} className={`relative min-w-0 ${className}`} style={{ height }}>
      {w > 0 && (
        <div tabIndex={0} role="group" aria-roledescription="line chart" aria-label={`${label}. Use the arrow keys to read values.`}
          onKeyDown={e => { const j = stepKey(e.key, at, n); if (j !== undefined) { e.preventDefault(); setHover(j) } else if (e.key === 'Enter' && at != null) onSelect?.(at) }}
          onFocus={e => { if (e.currentTarget.matches(':focus-visible') && at == null) setHover(n - 1) }}
          onBlur={() => setHover(null)}
          className="relative h-full w-full outline-none s-focus:ring-focus">
          <svg width={w} height={height} className="block overflow-visible" aria-hidden
            onPointerMove={e => setHover(pick(e.clientX, e.currentTarget))} onPointerLeave={() => setHover(null)}
            onClick={e => onSelect?.(pick(e.clientX, e.currentTarget))} style={{ cursor: onSelect ? 'pointer' : 'crosshair' }}>
            {/* grid */}
            {ticks.map(t => (
              <g key={t}>
                <line x1={gutter} x2={gutter + plotW} y1={Math.round(y(t)) + 0.5} y2={Math.round(y(t)) + 0.5} stroke={t === min ? 'var(--line-strong)' : 'var(--line)'} strokeWidth={1} />
                <text x={gutter - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="t-micro" fill="var(--ink-3)">{axisFormat(t)}</text>
              </g>
            ))}
            {xt.map((i, k) => (
              <text key={i} x={x(i)} y={top + plotH + 16} className="t-micro" fill="var(--ink-3)"
                textAnchor={n > 1 && k === xt.length - 1 && x(i) > gutter + plotW - 30 ? 'end' : i === 0 && n > 1 ? 'start' : 'middle'}>
                {ax[i]?.toUpperCase()}
              </text>
            ))}
            {/* annotations */}
            {annotations.filter(a => a.at >= 0 && a.at < n).map((a, k) => (
              <g key={k}>
                <line x1={Math.round(x(a.at)) + 0.5} x2={Math.round(x(a.at)) + 0.5} y1={top - 6} y2={top + plotH} strokeWidth={1}
                  stroke={a.kind === 'incident' ? 'var(--critical)' : at === a.at ? 'var(--ink-2)' : 'var(--line-strong)'} strokeOpacity={a.kind === 'incident' ? 0.45 : 0.8} />
                <AnnotationGlyph kind={a.kind} x={Math.round(x(a.at)) + 0.5} y={top - 12} />
              </g>
            ))}
            {/* series */}
            <g className="animate-[kit-fade_var(--dur-slow)_var(--ease)]">
              {showGhost && vis.map(s => s.compare && (
                <path key={`g-${s.id}`} d={pathOf(s.compare, x, y)} fill="none" stroke={inkVar(GHOST.ink)} strokeWidth={1.25} strokeDasharray={DASH.dashed}
                  strokeLinejoin="round" opacity={focusId && focusId !== s.id ? 0.25 : 1} />
              ))}
              {area && vis.length === 1 && (
                <path d={`${pathOf(vis[0].data, x, y)}L${x(n - 1)} ${y(min)}L${x(0)} ${y(min)}Z`} fill="var(--ink)" fillOpacity={0.045} stroke="none" />
              )}
              {vis.map(s => {
                const dim = focusId && focusId !== s.id ? 0.22 : 1
                const cut = incomplete ? (incompleteFrom as number) - 1 : n - 1
                return (
                  <g key={s.id} opacity={dim}>
                    <path d={pathOf(s.data, x, y, 0, cut)} fill="none" stroke={inkVar(s.st.ink)} strokeWidth={1.25} strokeDasharray={DASH[s.st.dash]} strokeLinejoin="round" strokeLinecap="round" />
                    {incomplete && <path d={pathOf(s.data, x, y, cut, n - 1)} fill="none" stroke={inkVar(s.st.ink)} strokeWidth={1.25} strokeDasharray="1 3" strokeLinecap="round" />}
                  </g>
                )
              })}
            </g>
            {/* end labels */}
            {placed.map(p => {
              const s = vis.find(v => v.id === p.id)!
              return (
                <g key={p.id} opacity={focusId && focusId !== p.id ? 0.35 : 1}>
                  {Math.abs(p.ly - p.y0) > 3 && <path d={`M${p.x0 + 4} ${p.y0}L${p.x0 + 10} ${p.ly}`} stroke="var(--line-strong)" fill="none" />}
                  <rect x={p.x0 - 2.5} y={p.y0 - 2.5} width={5} height={5} fill={inkVar(s.st.ink)} />
                  <text x={p.x0 + 12} y={p.ly} dominantBaseline="middle" className="t-caption" fill="var(--ink-2)">{p.text}</text>
                </g>
              )
            })}
            {!endLabels && at == null && vis.length === 1 && (() => { const i = lastOf(vis[0].data); return i >= 0 ? <rect x={x(i) - 2.5} y={y(vis[0].data[i] as number) - 2.5} width={5} height={5} fill={inkVar(vis[0].st.ink)} /> : null })()}
            {/* crosshair */}
            {at != null && (
              <g>
                <line x1={Math.round(x(at)) + 0.5} x2={Math.round(x(at)) + 0.5} y1={top} y2={top + plotH} stroke="var(--ink)" strokeWidth={1} />
                {showGhost && vis.map(s => s.compare?.[at] != null && (
                  <rect key={`gc-${s.id}`} x={x(at) - 3} y={y(s.compare[at] as number) - 3} width={6} height={6} fill="var(--surface)" stroke="var(--ink-3)" strokeWidth={1} />
                ))}
                {vis.map(s => s.data[at] != null && (
                  <rect key={s.id} x={x(at) - 3.5} y={y(s.data[at] as number) - 3.5} width={7} height={7} fill={inkVar(s.st.ink)} stroke="var(--surface)" strokeWidth={2} paintOrder="stroke" />
                ))}
              </g>
            )}
          </svg>
          {at != null && <ChartTip x={x(at)} y={top} width={w} title={labels[at]} rows={rows} note={note} />}
        </div>
      )}
      <div className="sr-only"><table>
        <caption>{label}</caption>
        <thead><tr><th scope="col">Point</th>{series.map(s => <th key={s.id} scope="col">{s.label}</th>)}</tr></thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={i}><th scope="row">{l}</th>{series.map(s => <td key={s.id}>{s.data[i] == null ? '–' : format(s.data[i] as number)}</td>)}</tr>
          ))}
        </tbody>
      </table></div>
    </div>
  )
}
