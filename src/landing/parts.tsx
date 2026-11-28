// Shared parts for the landing blocks. One section rhythm (padding and measure on the 8 px grid), one heading
// stack, one extra type role (Hero, for the single largest line on a page), the brand mark, the hatched field the
// kit uses for filled regions, customer wordmarks drawn as type plus a geometric glyph, and a product window made
// of real kit components. Every line is the kit's hairline.
import { useId, type CSSProperties, type ReactNode } from 'react'
import { StatusMark } from '../components/Display'
import { Loader } from '../components/Loaders'
import { TickBar } from '../components/Ticks'

/** The one type role the landing kit adds: the hero line. Scales with its container; line height stays tight. */
export const HERO = 'text-[clamp(40px,7.2cqi,88px)] leading-[1.02] tracking-[-0.04em] [text-wrap:balance] font-[var(--fw)]'

/** A full-width band. Blocks are built inside it at the page measure, and adapt to the width they are given. */
export function Section({ children, tone = 'surface', pad = 'md', className = '', inner = '', label, id }: {
  children: ReactNode; tone?: 'surface' | 'canvas'; pad?: 'sm' | 'md' | 'lg' | 'none'; className?: string; inner?: string; label?: string; id?: string
}) {
  const py = { none: '', sm: 'py-[var(--s4)] @[720px]:py-[var(--s6)]', md: 'py-[var(--s8)] @[720px]:py-[var(--s12)]', lg: 'py-[var(--s10)] @[720px]:py-[calc(var(--u)*16)]' }[pad]
  return (
    <section id={id} aria-label={label} className={`@container relative w-full min-w-0 ${tone === 'canvas' ? 'bg-[var(--canvas)]' : 'bg-[var(--surface)]'} ${className}`}>
      <div className={`mx-auto w-full max-w-[calc(var(--u)*150)] px-[var(--s3)] @[720px]:px-[var(--s6)] ${py} ${inner}`}>{children}</div>
    </section>
  )
}

/** Kicker over a heading: a small ink square and a caption. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="inline-flex items-center gap-[var(--s1)] t-caption text-[color:var(--ink-2)]"><span aria-hidden className="size-[6px] bg-[var(--ink)]" />{children}</p>
}

export function Head({ eyebrow, title, lead, align = 'start', hero = false, className = '' }: {
  eyebrow?: ReactNode; title: ReactNode; lead?: ReactNode; align?: 'start' | 'center'; hero?: boolean; className?: string
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-[var(--s2)] ${align === 'center' ? 'items-center text-center' : ''} ${className}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      {hero ? <h1 className={HERO}>{title}</h1> : <h2 className="max-w-[24ch] t-title [text-wrap:balance]">{title}</h2>}
      {lead && <p className={`max-w-[56ch] t-lead text-[color:var(--ink-2)] ${align === 'center' ? 'mx-auto' : ''}`}>{lead}</p>}
    </div>
  )
}

/** The kit's mark: three ticks reversed out of an ink square. Inside a .kit-hover, the ticks pulse once on hover,
 *  one after another, like the bars loader. */
export function BrandMark({ size = 24 }: { size?: number }) {
  const h = Math.round(size / 3)
  return (
    <span aria-hidden className="kit-bars flex shrink-0 items-center justify-center gap-[2px] bg-[var(--ink)]" style={{ width: size, height: size }}>
      {[0, 1, 2].map(i => <span key={i} className="w-[2px] bg-[var(--inverse)]" style={{ height: h, '--i': i } as CSSProperties} />)}
    </span>
  )
}

export function Brand({ name, size = 24 }: { name: string; size?: number }) {
  return <span className="kit-hover inline-flex items-center gap-[var(--s1)] t-label"><BrandMark size={size} />{name}</span>
}

/** A field of 1 px hatching at 45 degrees, one pattern for the whole area so fills read as one region. */
export function Hatch({ className = '', tone = 'var(--line-strong)', pitch = 6 }: { className?: string; tone?: string; pitch?: number }) {
  const id = `lh-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg aria-hidden className={`pointer-events-none block ${className}`} width="100%" height="100%">
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={pitch} height={pitch} patternTransform="rotate(45)">
          <line x1={0.5} y1={0} x2={0.5} y2={pitch} stroke={tone} strokeWidth={1} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/** Customer wordmarks: the name in capitals and one geometric glyph, all in ink. */
const GLYPHS = [
  <svg key="a" width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect x="0.5" y="0.5" width="13" height="13" fill="none" stroke="currentColor" /><rect x="4" y="4" width="6" height="6" fill="currentColor" /></svg>,
  <svg key="b" width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M7 1 13 13H1z" fill="none" stroke="currentColor" /></svg>,
  <svg key="c" width="14" height="14" viewBox="0 0 14 14" aria-hidden>{[1, 5, 9].map(x => <rect key={x} x={x} y={x === 5 ? 1 : 4} width="2" height={x === 5 ? 12 : 9} fill="currentColor" />)}</svg>,
  <svg key="d" width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect x="0.5" y="0.5" width="6" height="6" fill="currentColor" /><rect x="7.5" y="7.5" width="6" height="6" fill="none" stroke="currentColor" /></svg>,
  <svg key="e" width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M1 7h12M7 1v12" stroke="currentColor" /></svg>,
  <svg key="f" width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M1 13 13 1M1 7l6-6M7 13l6-6" stroke="currentColor" /></svg>,
]
export function Customer({ name, i }: { name: string; i: number }) {
  return <span className="inline-flex items-center gap-[var(--s1)] whitespace-nowrap t-heading text-[color:var(--ink-2)]">{GLYPHS[i % GLYPHS.length]}{name}</span>
}

/** A product window built from kit parts: a hairline frame, a title row and three transfers with tick bars. */
export function ProductWindow({ className = '' }: { className?: string }) {
  const rows: [string, string, number, 'active' | 'positive' | 'caution'][] = [
    ['Archive 2026 Q3', 'Local drive → Cloud archive', 50, 'active'],
    ['Render cache', 'NAS-02 → Cold storage', 100, 'positive'],
    ['Audio stems', 'Studio → Cloud archive', 61, 'caution'],
  ]
  return (
    <div className={`flex min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] ${className}`}>
      <div className="flex items-center justify-between gap-[var(--s2)] border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s2)] py-[var(--s1)]">
        <span className="t-caption text-[color:var(--ink-2)]">Transfers · 3 running</span>
        <Loader variant="blocks" size={16} label="Copying" />
      </div>
      <ul className="flex flex-col">
        {rows.map(([name, route, pct, tone]) => (
          <li key={name} className="flex flex-col gap-[var(--s1)] border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s2)] py-[var(--s2)] last:border-b-0">
            <div className="flex items-baseline justify-between gap-[var(--s2)]">
              <span className="inline-flex min-w-0 items-center gap-[var(--s1)] t-label"><StatusMark tone={tone} /><span className="truncate">{name}</span></span>
              <span className="t-caption text-[color:var(--ink-2)]">{pct}%</span>
            </div>
            <TickBar value={pct} size="xs" ticks={40} label={`${name} progress`} />
            <span className="truncate t-caption text-[color:var(--ink-2)]">{route}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Hairline grid wrapper: children become cells separated by 1 px of line colour. */
export function Cells({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`grid gap-[var(--bw)] border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--line)] ${className}`}>{children}</div>
}
