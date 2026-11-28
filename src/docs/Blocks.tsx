// Presentation blocks for the docs: a live stage with a theme switch, spec tables, do / don't pairs, state
// matrices. The docs follow the kit's own readability rule: nothing a person reads is below 12 px or in Ink 3.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Segmented } from '../components/Controls'
import { THEMES, themeLabel, ThemeScope, useKit, type ThemeName } from '../lib/tokens'
import { ArrowRight } from 'lucide-react'
import { Button } from '../components/Button'
import { useDocs } from './context'

/** Token, class or prop name. */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="inline-flex h-[var(--s3)] max-w-full items-center truncate whitespace-nowrap rounded-[min(var(--radius),2px)] border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)] px-[var(--s1)] font-[family-name:var(--font)] t-code text-[color:var(--ink-2)]">
      {children}
    </code>
  )
}

type StageMode = ThemeName | 'split'
const LAYOUT: Record<string, string> = {
  row: 'flex flex-wrap items-center justify-center gap-[var(--s3)]',
  start: 'flex flex-wrap items-start gap-[var(--s3)]',
  stack: 'flex flex-col gap-[var(--s3)]',
  free: '',
}
const MIN_H: Record<string, string> = {
  none: '',
  sm: 'min-h-[calc(var(--u)*16)]',
  md: 'min-h-[calc(var(--u)*24)]',
}

/** A live specimen on the canvas tone. The switch re-themes only this stage: Light, Ivory, Dark, or Light and Dark side by side. */
export function Stage({ title, note, children, layout = 'row', split = true, stack = false, pad = true, minH = 'md' }: {
  title: string; note?: ReactNode; children: ReactNode; layout?: keyof typeof LAYOUT; split?: boolean; stack?: boolean
  pad?: boolean; minH?: keyof typeof MIN_H
}) {
  const kit = useKit()
  const docs = useDocs()
  const initial: StageMode = split && docs.splitStages ? 'split' : kit.theme
  const [mode, setMode] = useState<StageMode>(initial)
  useEffect(() => setMode(initial), [initial])
  const themes: ThemeName[] = mode === 'split' ? ['light', 'dark'] : [mode]
  const two = themes.length > 1
  return (
    <figure className="@container m-0 min-w-0 border-[length:var(--bw)] border-solid border-[var(--line)]">
      <figcaption className="flex min-h-[var(--h-lg)] flex-wrap items-center justify-between gap-x-[var(--s2)] gap-y-[var(--s1)] border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] py-[var(--s1)] ps-[var(--s3)] pe-[var(--s1)]">
        <span className="flex min-w-0 flex-col">
          <span className="t-label">{title}</span>
          {note && <span className="t-caption text-[color:var(--ink-2)]">{note}</span>}
        </span>
        {split && (
          <Segmented label={`Theme for ${title}`} size="sm" value={mode} onChange={v => setMode(v as StageMode)}
            options={[...THEMES.map(t => ({ value: t.id, label: t.label })), { value: 'split', label: 'Split' }]} />
        )}
      </figcaption>
      <div className={`grid gap-[var(--bw)] bg-[var(--line)] ${two && !stack ? '@[720px]:grid-cols-2' : ''}`}>
        {themes.map(t => (
          <ThemeScope key={t} theme={t} className="flex min-w-0 flex-col bg-[var(--canvas)]">
            {two && <p className="px-[var(--s3)] pt-[var(--s2)] t-caption text-[color:var(--ink-2)]">{themeLabel(t)}</p>}
            <div className={`min-w-0 flex-1 ${LAYOUT[layout] ?? LAYOUT.row} ${pad ? 'p-[var(--s3)] @[640px]:p-[var(--s6)]' : ''} ${MIN_H[minH] ?? ''}`}>
              {children}
            </div>
          </ThemeScope>
        ))}
      </div>
    </figure>
  )
}

/** A caption under a specimen inside a stage. */
export function Item({ label, children, className = '' }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col items-start gap-[var(--s1)] ${className}`}>
      <div className="flex w-full min-w-0 flex-wrap items-center gap-[var(--s1)]">{children}</div>
      <p className="t-caption text-[color:var(--ink-2)]">{label}</p>
    </div>
  )
}

/** Property / value / token rows. */
export function SpecTable({ caption, rows }: { caption: string; rows: [string, ReactNode, string?][] }) {
  return (
    <div className="min-w-0 overflow-x-auto border-[length:var(--bw)] border-solid border-[var(--line)]">
      <table className="w-full min-w-[calc(var(--s12)*5)] border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)]">
            {['Property', 'Value', 'Token'].map(h => (
              <th key={h} scope="col" className="h-[var(--h-md)] px-[var(--s3)] text-start t-caption text-[color:var(--ink-2)]">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, v, t]) => (
            <tr key={k} className="border-b-[length:var(--bw)] border-solid border-[var(--line)] last:border-b-0">
              <th scope="row" className="h-[var(--h-lg)] w-[34%] px-[var(--s3)] text-start t-body">{k}</th>
              <td className="px-[var(--s3)] t-body">{v}</td>
              <td className="px-[var(--s3)] text-end">{t && <Code>{t}</Code>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Do / don't pairs: the specimen on canvas, the verdict and the reason underneath. */
export function DoDont({ items }: { items: { ok: boolean; note: string; children: ReactNode }[] }) {
  return (
    <div className="@container min-w-0">
      <div className="grid gap-[var(--s3)] @[640px]:grid-cols-2">
        {items.map((it, i) => (
          <figure key={i} className="m-0 flex min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line)]">
            <div className="flex min-h-[calc(var(--u)*20)] flex-1 items-center justify-center bg-[var(--canvas)] p-[var(--s4)]">{it.children}</div>
            <figcaption className={`flex flex-col gap-[var(--s-h)] border-t-2 border-solid bg-[var(--surface)] px-[var(--s3)] py-[var(--s2)] ${it.ok ? 'border-[var(--positive)]' : 'border-[var(--critical)]'}`}>
              <span className={`t-label ${it.ok ? 'text-[color:var(--positive)]' : 'text-[color:var(--critical)]'}`}>{it.ok ? '✓ Do' : '✕ Don’t'}</span>
              <span className="t-body text-[color:var(--ink-2)]">{it.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

/** States as a table: one row per variant, one column per state. Scrolls sideways when narrow. */
export function Matrix({ cols, rows, rowWidth = 120 }: { cols: string[]; rows: { label: string; cells: ReactNode[] }[]; rowWidth?: number }) {
  const grid = { gridTemplateColumns: `${rowWidth}px repeat(${cols.length}, minmax(${rowWidth}px, 1fr))` } as CSSProperties
  return (
    <div className="relative w-full min-w-0 overflow-x-auto">
      <div className="grid min-w-max items-center" style={grid}>
        <span />
        {cols.map(c => <span key={c} className="pe-[var(--s3)] pb-[var(--s2)] t-caption text-[color:var(--ink-2)]">{c}</span>)}
        {rows.map(r => (
          <div key={r.label} className="contents">
            <span className="flex items-center self-stretch border-t-[length:var(--bw)] border-solid border-[var(--line)] py-[var(--s2)] pe-[var(--s3)] t-label">{r.label}</span>
            {r.cells.map((c, i) => (
              <div key={i} className="flex min-h-[var(--h-lg)] items-center self-stretch border-t-[length:var(--bw)] border-solid border-[var(--line)] py-[var(--s2)] pe-[var(--s3)]">{c}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A ruler: a tick every unit, a long tick + number every 8 units. Decorative. */
export function Ruler({ units = 96, every = 8, unitPx = 8 }: { units?: number; every?: number; unitPx?: number }) {
  return (
    <div aria-hidden className="flex h-[var(--s3)] min-w-0 items-end overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%-var(--s8)),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-var(--s8)),transparent)]">
      {Array.from({ length: units }, (_, i) => (
        <span key={i} className="relative flex w-[var(--u)] shrink-0 items-end">
          <span className={`w-px ${i % every === 0 ? 'h-[var(--s2)] bg-[var(--ink)]' : 'h-[var(--s-h)] bg-[var(--line-strong)]'}`} />
          {i % every === 0 && <span className="absolute bottom-[var(--s1)] start-[4px] t-micro text-[color:var(--ink-2)]">{i * unitPx}</span>}
        </span>
      ))}
    </div>
  )
}

/** Numbered callout around a part of a specimen. */
export function Callout({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="relative">
      <span aria-hidden className="absolute -start-[var(--s4)] top-1/2 grid h-[var(--s3)] min-w-[var(--s3)] -translate-y-1/2 place-items-center bg-[var(--ink)] px-[var(--s-h)] t-caption text-[color:var(--inverse)]">{n}</span>
      <div className="outline-1 outline-offset-2 outline-dashed outline-[var(--line-strong)]">{children}</div>
    </div>
  )
}

/** Numbered list with a Label and a Body line per entry. */
export function Points({ items }: { items: [string, string][] }) {
  return (
    <ol className="grid gap-[var(--bw)] border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--line)] @[720px]:grid-cols-2">
      {items.map(([h, b], i) => (
        <li key={h} className={`flex flex-col gap-[var(--s1)] bg-[var(--surface)] p-[var(--s3)] ${items.length % 2 === 1 && i === items.length - 1 ? '@[720px]:col-span-2' : ''}`}>
          <span className="t-code text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
          <p className="t-label">{h}</p>
          <p className="t-body text-[color:var(--ink-2)]">{b}</p>
        </li>
      ))}
    </ol>
  )
}

/** Parts of a widget and the kit components they are made of, each linking to its page. */
export function PartsTable({ parts }: { parts: [string, string, string, string][] }) {
  const { go } = useDocs()
  return (
    <div className="min-w-0 overflow-x-auto border-[length:var(--bw)] border-solid border-[var(--line)]">
      <table className="w-full min-w-[calc(var(--s12)*6)] border-collapse">
        <caption className="sr-only">Parts and the components they use</caption>
        <thead>
          <tr className="border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)]">
            {['Part', 'Component', 'Role', ''].map(h => <th key={h} scope="col" className="h-[var(--h-md)] px-[var(--s3)] text-start t-caption text-[color:var(--ink-2)]">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {parts.map(([part, comp, page, role]) => (
            <tr key={part} className="border-b-[length:var(--bw)] border-solid border-[var(--line)] last:border-b-0">
              <th scope="row" className="h-[var(--h-lg)] px-[var(--s3)] text-start t-label">{part}</th>
              <td className="px-[var(--s3)]"><Code>{comp}</Code></td>
              <td className="px-[var(--s3)] py-[var(--s1)] t-body text-[color:var(--ink-2)]">{role}</td>
              <td className="px-[var(--s1)] text-end">{page && <Button size="sm" variant="ghost" iconEnd={ArrowRight} onClick={() => go(page)}>Open</Button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
