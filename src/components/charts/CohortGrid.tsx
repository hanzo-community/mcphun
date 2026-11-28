// CohortGrid: retention as a table whose cells are shaded with ink, not hue: the more of a cohort that came back,
// the denser the ink, and the text reverses once the cell is dark enough. Period 0 is everyone by definition, so it
// carries no ink. Periods that have not happened yet are faintly hatched. One tab stop; arrows move between cells,
// Enter opens the people behind a cell.
import { useRef, useState, type KeyboardEvent } from 'react'
import { ScrollArea } from '../ScrollArea'
import { useKit } from '../../lib/tokens'
import { fmtInt, fmtPct } from './core'

export type CohortRow = { id: string; label: string; size: number; values: (number | null)[] }

export function CohortGrid({ rows, periods, label, average = true, onCell, selected, className = '' }: {
  rows: CohortRow[]
  /** Column heads: 'Week 0', 'Week 1', … */
  periods: string[]
  label: string
  /** A first row with the size-weighted average of every cohort. */
  average?: boolean
  onCell?: (row: CohortRow, period: number) => void
  selected?: { row: string; period: number } | null
  className?: string
}) {
  const avg: CohortRow = {
    id: '__avg', label: 'All cohorts', size: rows.reduce((a, r) => a + r.size, 0),
    values: periods.map((_, k) => {
      let n = 0
      let s = 0
      for (const r of rows) { const v = r.values[k]; if (v != null) { n += r.size; s += v * r.size } }
      return n ? s / n : null
    }),
  }
  const all = average ? [avg, ...rows] : rows
  const vmax = Math.max(0.01, ...rows.flatMap(r => r.values.slice(1).filter((v): v is number => v != null)))
  const [focus, setFocus] = useState<[number, number]>([average ? 1 : 0, 1])
  const [tip, setTip] = useState<{ r: number; c: number; x: number; y: number } | null>(null)
  const refs = useRef<Map<string, HTMLElement>>(new Map())
  const wrap = useRef<HTMLDivElement>(null)

  const dark = useKit().theme === 'dark'
  const ink = (v: number) => Math.round(4 + Math.min(1, v / vmax) * (dark ? 56 : 48))
  const show = (r: number, c: number, el: HTMLElement) => {
    const box = wrap.current?.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    if (box) setTip({ r, c, x: b.left - box.left + b.width / 2, y: b.top - box.top })
  }
  const move = (e: KeyboardEvent, r: number, c: number) => {
    let [nr, nc] = [r, c]
    if (e.key === 'ArrowRight') nc++
    else if (e.key === 'ArrowLeft') nc--
    else if (e.key === 'ArrowDown') nr++
    else if (e.key === 'ArrowUp') nr--
    else if (e.key === 'Home') nc = 0
    else if (e.key === 'End') nc = periods.length - 1
    else return
    e.preventDefault()
    nr = Math.max(0, Math.min(all.length - 1, nr))
    nc = Math.max(0, Math.min(periods.length - 1, nc))
    setFocus([nr, nc])
    const el = refs.current.get(`${nr}:${nc}`)
    el?.focus()
    if (el) show(nr, nc, el)
  }

  const tipRow = tip ? all[tip.r] : null
  const tipV = tipRow ? tipRow.values[tip!.c] : null
  return (
    <div ref={wrap} className={`relative min-w-0 ${className}`} onPointerLeave={() => setTip(null)}>
      <ScrollArea axis="x" label={label} ruler={false}>
        <table className="w-full min-w-max border-collapse">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>
              <th scope="col" className="h-[var(--h-sm)] pe-[var(--s2)] text-start t-caption text-[color:var(--ink-2)]">Cohort</th>
              <th scope="col" className="pe-[var(--s2)] text-end t-caption text-[color:var(--ink-2)]">People</th>
              {periods.map(p => <th key={p} scope="col" className="min-w-[calc(var(--u)*6)] px-[2px] text-center t-caption text-[color:var(--ink-2)]">{p}</th>)}
            </tr>
          </thead>
          <tbody>
            {all.map((row, r) => (
              <tr key={row.id} className={row.id === '__avg' ? 'border-b-[length:var(--bw)] border-solid border-[var(--line-strong)]' : ''}>
                <th scope="row" className="h-[calc(var(--u)*5)] whitespace-nowrap pe-[var(--s2)] text-start t-body font-normal">{row.label}</th>
                <td className="pe-[var(--s2)] text-end t-caption text-[color:var(--ink-2)]">{fmtInt(row.size)}</td>
                {periods.map((p, c) => {
                  const v = row.values[c]
                  const sel = selected && selected.row === row.id && selected.period === c
                  if (v == null) return <td key={p} className="p-[1px]"><span aria-label={`${row.label}, ${p}: not yet`} className="block h-[calc(var(--u)*4.5)] hatch" /></td>
                  const m = c === 0 ? 0 : ink(v)
                  const rev = dark ? m > 34 : m > 56
                  const isFocus = focus[0] === r && focus[1] === c
                  const cls = `relative grid h-[calc(var(--u)*4.5)] w-full place-items-center t-caption outline-none transition-[box-shadow] duration-[var(--dur)] s-focus:z-10 s-focus:ring-focus ${c === 0 ? 'border-[length:var(--bw)] border-solid border-[var(--line)] text-[color:var(--ink-2)]' : rev ? 'text-[color:var(--inverse)]' : 'text-[color:var(--ink)]'} ${sel ? '[box-shadow:inset_0_0_0_2px_var(--ink)]' : 'hover:[box-shadow:inset_0_0_0_1px_var(--ink)]'}`
                  const style = c === 0 ? undefined : { background: `color-mix(in srgb, var(--ink) ${m}%, var(--surface))` }
                  const name = `${row.label}, ${p}: ${fmtPct(v)}${c > 0 ? `, ${fmtInt(v * row.size)} of ${fmtInt(row.size)} people` : ''}`
                  return (
                    <td key={p} className="p-[1px]">
                      {onCell
                        ? <button type="button" ref={el => { if (el) refs.current.set(`${r}:${c}`, el); else refs.current.delete(`${r}:${c}`) }}
                            tabIndex={isFocus ? 0 : -1} aria-label={name} aria-pressed={sel || undefined} style={style} className={cls}
                            onClick={() => onCell(row, c)} onKeyDown={e => move(e, r, c)}
                            onFocus={e => { setFocus([r, c]); show(r, c, e.currentTarget) }}
                            onPointerEnter={e => show(r, c, e.currentTarget)}>
                            {fmtPct(v, v < 0.1 ? 1 : 0)}
                          </button>
                        : <span aria-label={name} style={style} className={cls} onPointerEnter={e => show(r, c, e.currentTarget)}>{fmtPct(v, v < 0.1 ? 1 : 0)}</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
      {tip && tipRow && tipV != null && (
        <div role="presentation" className="pointer-events-none absolute z-20 flex w-max -translate-x-1/2 -translate-y-[calc(100%+6px)] flex-col gap-[2px] bg-[var(--ink)] px-[var(--s1)] py-[var(--s-h)] text-[color:var(--inverse)]"
          style={{ left: tip.x, top: tip.y }}>
          <span className="t-caption text-[color:var(--inverse-2)]">{tipRow.label} · {periods[tip.c]}</span>
          <span className="t-label">{fmtPct(tipV)} <span className="t-caption text-[color:var(--inverse-2)]">{tip.c === 0 ? `${fmtInt(tipRow.size)} people` : `${fmtInt(tipV * tipRow.size)} of ${fmtInt(tipRow.size)} came back`}</span></span>
        </div>
      )}
      <div aria-hidden className="mt-[var(--s2)] flex items-center gap-[var(--s1)] t-caption text-[color:var(--ink-2)]">
        <span>Fewer</span>
        {[0.1, 0.3, 0.5, 0.7, 0.9].map(f => <span key={f} className="h-[var(--s1)] w-[var(--s3)]" style={{ background: `color-mix(in srgb, var(--ink) ${ink(f * vmax)}%, var(--surface))` }} />)}
        <span>More came back</span>
        <span className="ms-[var(--s2)] h-[var(--s1)] w-[var(--s3)] hatch" />
        <span>Not yet</span>
      </div>
    </div>
  )
}
