// PathsFlow: where people go next, step by step. Each step is a column of nodes (an ink tick as tall as its people)
// and the flows between them are faint ink bands, so a busy diagram stays quiet; hovering or focusing a node lifts
// its own flows and dims the rest. Labels carry a paper halo so they read over the bands. People who stop at a node
// are counted as leaving there.
import { useMemo, useState } from 'react'
import { ChartTip, fmtInt, fmtPct, useWidth } from './core'

export type PathNode = { id: string; label: string; count: number }
export type PathLink = { from: string; to: string; value: number }

type Laid = PathNode & { col: number; x: number; y: number; h: number; out: number }

export function PathsFlow({ columns, links, label, height = 320, format = fmtInt, stepName = (i: number) => `Step ${i + 1}`, onNode, selected, className = '' }: {
  /** Nodes per step, top to bottom. Node ids are unique across the whole diagram. */
  columns: PathNode[][]
  links: PathLink[]
  label: string
  /** Height the largest step is scaled to; small nodes still get room for their labels, so the chart may grow. */
  height?: number
  format?: (v: number) => string
  stepName?: (i: number) => string
  onNode?: (node: PathNode, step: number) => void
  selected?: string | null
  className?: string
}) {
  const [ref, w] = useWidth()
  const [hover, setHover] = useState<{ node?: string; link?: number } | null>(null)
  const C = columns.length
  const top = 28
  const nodeW = 4
  const gap = 10
  const slotMin = 36
  const labelW = Math.min(180, Math.max(120, w / (C + 1)))
  const colGap = C > 1 ? Math.max(40, (w - nodeW - labelW - 8) / (C - 1)) : 0

  const { nodes, bands, total } = useMemo(() => {
    const maxT = Math.max(...columns.map(c => c.reduce((a, n) => a + n.count, 0)), 1)
    const k = height / maxT
    const nodes = new Map<string, Laid>()
    let tallest = 0
    columns.forEach((col, c) => {
      let y = top
      col.forEach(n => {
        const h = Math.max(2, n.count * k)
        nodes.set(n.id, { ...n, col: c, x: 4 + c * colGap, y, h, out: 0 })
        y += Math.max(h, slotMin) + gap
      })
      tallest = Math.max(tallest, y)
    })
    for (const l of links) { const a = nodes.get(l.from); if (a) a.out += l.value }
    const outOff = new Map<string, number>()
    const inOff = new Map<string, number>()
    const sorted = links.map((l, i) => ({ l, i })).filter(({ l }) => nodes.has(l.from) && nodes.has(l.to))
      .sort((p, q) => nodes.get(p.l.from)!.y - nodes.get(q.l.from)!.y || nodes.get(p.l.to)!.y - nodes.get(q.l.to)!.y)
    const bands = sorted.map(({ l, i }) => {
      const a = nodes.get(l.from)!
      const b = nodes.get(l.to)!
      const t = Math.max(0.75, l.value * k)
      const ya = a.y + (outOff.get(a.id) ?? 0)
      outOff.set(a.id, (outOff.get(a.id) ?? 0) + t)
      return { i, l, a, b, t, ya, yb: 0 }
    })
    bands.sort((p, q) => p.b.y - q.b.y || p.a.y - q.a.y)
    for (const bd of bands) { bd.yb = bd.b.y + (inOff.get(bd.b.id) ?? 0); inOff.set(bd.b.id, (inOff.get(bd.b.id) ?? 0) + bd.t) }
    return { nodes, bands, total: tallest + 4 }
  }, [columns, links, height, colGap])

  const lit = (bd: { l: PathLink; i: number }) => !hover ? null : hover.link != null ? hover.link === bd.i : hover.node ? bd.l.from === hover.node || bd.l.to === hover.node : null
  const focusNode = hover?.node ? nodes.get(hover.node) : null
  const focusBand = hover?.link != null ? bands.find(b => b.i === hover.link) : null
  const lastCol = C - 1

  return (
    <div ref={ref} className={`relative min-w-0 ${className}`} style={{ height: w > 0 ? total : height }}>
      {w > 0 && (
        <svg width={w} height={total} role="group" aria-label={label} className="block overflow-visible" onPointerLeave={() => setHover(null)}>
          {columns.map((_, c) => (
            <text key={c} x={4 + c * colGap} y={12} className="t-micro" fill="var(--ink-3)">{stepName(c).toUpperCase()}</text>
          ))}
          <g className="animate-[kit-fade_var(--dur-slow)_var(--ease)]">
            {bands.map(bd => {
              const x0 = bd.a.x + nodeW
              const x1 = bd.b.x
              const xm = (x0 + x1) / 2
              const on = lit(bd)
              return (
                <path key={bd.i} onPointerEnter={() => setHover({ link: bd.i })}
                  d={`M${x0} ${bd.ya}C${xm} ${bd.ya} ${xm} ${bd.yb} ${x1} ${bd.yb}L${x1} ${bd.yb + bd.t}C${xm} ${bd.yb + bd.t} ${xm} ${bd.ya + bd.t} ${x0} ${bd.ya + bd.t}Z`}
                  fill="var(--ink)" fillOpacity={on == null ? 0.08 : on ? 0.2 : 0.03}
                  stroke={on ? 'var(--ink-2)' : 'none'} strokeWidth={on ? 0.75 : 0}
                  className="transition-[fill-opacity] duration-[var(--dur)]" />
              )
            })}
          </g>
          {[...nodes.values()].map(n => {
            const leftLabel = false
            const tx = leftLabel ? n.x - 8 : n.x + nodeW + 8
            const dim = hover?.node && hover.node !== n.id && !bands.some(b => (b.l.from === hover.node && b.l.to === n.id) || (b.l.to === hover.node && b.l.from === n.id))
            const sel = selected === n.id
            const name = `${stepName(n.col)}: ${n.label}, ${format(n.count)} people${n.col < lastCol ? `, ${format(Math.max(0, n.count - n.out))} left here` : ''}`
            return (
              <g key={n.id} tabIndex={0} role="button" aria-label={name} opacity={dim ? 0.4 : 1}
                onPointerEnter={() => setHover({ node: n.id })} onFocus={() => setHover({ node: n.id })} onBlur={() => setHover(null)}
                onClick={() => onNode?.(n, n.col)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNode?.(n, n.col) } }}
                className={`outline-none ${onNode ? 'cursor-pointer' : ''} [&:focus-visible>rect:first-child]:stroke-[var(--ink)] [&:focus-visible>rect:first-child]:[stroke-width:2]`}>
                <rect x={n.x - 3} y={n.y - 3} width={nodeW + 6} height={n.h + 6} fill="transparent" stroke={sel ? 'var(--ink)' : 'none'} strokeWidth={1} />
                <rect x={n.x} y={n.y} width={nodeW} height={n.h} fill="var(--ink)" />
                <text x={tx} y={n.y + 7} dominantBaseline="middle" textAnchor={leftLabel ? 'end' : 'start'}
                  className="t-code" fill="var(--ink)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">
                  {n.label.length > 22 ? `${n.label.slice(0, 21)}…` : n.label}
                </text>
                {(
                  <text x={tx} y={n.y + 23} dominantBaseline="middle" textAnchor={leftLabel ? 'end' : 'start'}
                    className="t-caption" fill="var(--ink-2)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">
                    {format(n.count)}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      )}
      {focusNode && (
        <ChartTip x={focusNode.x + nodeW} y={Math.max(0, focusNode.y)} width={w}
          title={`${stepName(focusNode.col)} · ${focusNode.label}`}
          rows={[
            { value: format(focusNode.count), label: 'people here' },
            ...(focusNode.col < lastCol ? [
              { value: format(focusNode.out), label: 'went on' },
              { value: format(Math.max(0, focusNode.count - focusNode.out)), label: `left here · ${fmtPct(focusNode.count ? (focusNode.count - focusNode.out) / focusNode.count : 0, 0)}` },
            ] : []),
          ]} />
      )}
      {focusBand && (
        <ChartTip x={(focusBand.a.x + focusBand.b.x) / 2 + nodeW} y={(focusBand.ya + focusBand.yb) / 2} width={w}
          title={`${focusBand.a.label} → ${focusBand.b.label}`}
          rows={[{ value: format(focusBand.l.value), label: `people · ${fmtPct(focusBand.a.count ? focusBand.l.value / focusBand.a.count : 0, 0)} of ${focusBand.a.label}` }]} />
      )}
      <div className="sr-only"><table>
        <caption>{label}</caption>
        <thead><tr><th scope="col">From</th><th scope="col">To</th><th scope="col">People</th></tr></thead>
        <tbody>{links.map((l, i) => <tr key={i}><td>{nodes.get(l.from)?.label}</td><td>{nodes.get(l.to)?.label}</td><td>{format(l.value)}</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}
