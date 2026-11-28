// Parts the portfolio's pages are built from: the registration-mark brand, section heads, a project's art, the
// facts table, quotes with their person, chapters of a case study, a word that turns over, and the copy-email button.
// Measure, bands and links come from the site kit (src/site/parts) so every example shares one page grammar.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { Avatar } from '../components/Display'
import { useToast } from '../components/Feedback'
import { Icon } from '../components/Icon'
import { Reveal, RiseText } from '../components/portfolio/Text'
import { Illustration } from '../illustration/Illustration'
import type { Art } from '../illustration/types'
import { useKit } from '../lib/tokens'
import { BackLink, BAND, RULE, WRAP } from '../site/parts'
import { PERSON, type Project } from './data'

export { BAND, RULE, WRAP }
/** Inline padding that lines a full-bleed row up with the page measure (WRAP) on either side. */
export const GUTTER = 'px-[var(--s3)] @[720px]:px-[max(var(--s6),calc((100%-var(--u)*150)/2+var(--s6)))]'
export const HERO = 'text-[clamp(40px,7.4cqi,104px)] leading-[0.98] tracking-[-0.045em] [text-wrap:balance] font-[var(--fw)]'
export const BIG = 'text-[clamp(32px,4.6cqi,64px)] leading-[1.04] tracking-[-0.035em] [text-wrap:balance] font-[var(--fw)]'

/* ---- Brand ------------------------------------------------------------------------------------------------------ */
/** A printer's registration mark: a circle on a cross. It turns a quarter when its link is hovered. */
export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}
      className="shrink-0 transition-[rotate] duration-[var(--dur-slow)] ease-[var(--ease)] [.kit-hover:hover_&]:rotate-90">
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 0.5v23M0.5 12h23" />
    </svg>
  )
}
export function Brand() {
  return <span className="inline-flex items-center gap-[var(--s1)] t-label"><Mark />{PERSON.name}</span>
}

/* ---- Heads ------------------------------------------------------------------------------------------------------ */
/** A section's head: what it shows, a line on why, and room for a link at the end. */
export function Head({ title, lead, aside, id, as = 'h2' }: { title: string; lead?: ReactNode; aside?: ReactNode; id?: string; as?: 'h1' | 'h2' }) {
  return (
    <div className="flex flex-col gap-[var(--s3)] @[960px]:flex-row @[960px]:items-end @[960px]:justify-between">
      <div className="flex min-w-0 max-w-[56ch] flex-col gap-[var(--s2)]">
        <RiseText as={as} id={id} text={title} className={BIG} />
        {lead && <p className="t-lead text-[color:var(--ink-2)]">{lead}</p>}
      </div>
      {aside && <div className="flex shrink-0 flex-wrap gap-[var(--s2)]">{aside}</div>}
    </div>
  )
}

/** The top of a page: what it is, in big words, with a lead; nested pages get one way back above it. */
export function PageTop({ title, lead, aside, back, children }: { title: string; lead?: ReactNode; aside?: ReactNode; back?: [string, string]; children?: ReactNode }) {
  return (
    <section id="top" aria-labelledby="top-title" className={`${BAND} bg-[var(--surface)]`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s4)] pt-[var(--s6)] pb-[var(--s8)] @[720px]:pt-[var(--s10)] @[720px]:pb-[var(--s10)]`}>
        {back && <BackLink to={back[1]}>{back[0]}</BackLink>}
        <div className="grid gap-[var(--s4)] @[960px]:grid-cols-[minmax(0,1fr)_auto] @[960px]:items-end">
          <div className="flex min-w-0 flex-col gap-[var(--s3)]">
            <RiseText as="h1" id="top-title" text={title} className={`${HERO} max-w-[16ch]`} />
            {lead && <Reveal delay={160}><div className="max-w-[60ch] t-lead text-[color:var(--ink-2)]">{lead}</div></Reveal>}
          </div>
          {aside && <div className="flex min-w-0 flex-col gap-[var(--s2)] @[960px]:items-end">{aside}</div>}
        </div>
        {children}
      </div>
    </section>
  )
}

/* ---- A project's art -------------------------------------------------------------------------------------------- */
export function ProjectArt({ project, className = '', driver, still, ...art }: {
  project: Project; className?: string; driver?: { current: Partial<Art> | null }; still?: number
} & Partial<Art>) {
  return <Illustration scene={project.scene} {...project.art} {...art} still={still} driver={driver} label={`${project.title}: illustration`} className={className} />
}

/* ---- Facts ------------------------------------------------------------------------------------------------------ */
export function Facts({ rows, cols = 1, className = '' }: { rows: [string, ReactNode][]; cols?: 1 | 2 | 4; className?: string }) {
  const grid = { 1: '', 2: '@[560px]:grid-cols-2', 4: 'grid-cols-2 @[720px]:grid-cols-4' }[cols]
  return (
    <dl className={`grid gap-x-[var(--s3)] ${grid} ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k} className={`flex min-w-0 flex-col gap-[var(--s-h)] border-t-[length:var(--bw)] ${RULE} py-[var(--s2)]`}>
          <dt className="t-caption text-[color:var(--ink-2)]">{k}</dt>
          <dd className="t-body">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

/* ---- People ----------------------------------------------------------------------------------------------------- */
export function Quote({ text, name, role, size = 'lg' }: { text: string; name: string; role: string; size?: 'md' | 'lg' }) {
  return (
    <figure className="m-0 flex flex-col gap-[var(--s4)]">
      <blockquote className={size === 'lg' ? `${BIG} max-w-[30ch]` : 't-title max-w-[40ch]'}>
        <span aria-hidden className="text-[color:var(--ink-3)]">“</span>{text}<span aria-hidden className="text-[color:var(--ink-3)]">”</span>
      </blockquote>
      <figcaption className="flex items-center gap-[var(--s2)]">
        <Avatar name={name} size="md" decorative />
        <span className="flex flex-col">
          <span className="t-label">{name}</span>
          <span className="t-caption text-[color:var(--ink-2)]">{role}</span>
        </span>
      </figcaption>
    </figure>
  )
}

/* ---- Chapters --------------------------------------------------------------------------------------------------- */
/** One chapter of a case study: its number, its title, a lead, and whatever it shows. */
export function Chapter({ id, n, title, lead, children, tone = 'surface', wide = false, bleed = false }: {
  id: string; n: string; title: string; lead?: ReactNode; children?: ReactNode; tone?: 'surface' | 'canvas'
  /** The body takes the whole measure instead of sitting under the title. */
  wide?: boolean
  /** The body runs edge to edge of the window (a sideways gallery). */
  bleed?: boolean
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${BAND} border-t-[length:var(--bw)] ${RULE} ${tone === 'canvas' ? 'bg-[var(--canvas)]' : 'bg-[var(--surface)]'} ${bleed ? 'pb-[var(--s8)] @[720px]:pb-[var(--s6)]' : ''}`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s6)] ${bleed ? 'pt-[var(--s8)] @[720px]:pt-[var(--s12)]' : 'py-[var(--s8)] @[720px]:py-[var(--s12)]'}`}>
        <div className="grid gap-[var(--s3)] @[960px]:grid-cols-[calc(var(--u)*12)_minmax(0,1fr)]">
          <span className="t-caption text-[color:var(--ink-2)] @[960px]:pt-[12px]">{n}</span>
          <div className="flex min-w-0 max-w-[60ch] flex-col gap-[var(--s2)]">
            <RiseText as="h2" id={`${id}-title`} text={title} className={BIG} />
            {lead && <div className="t-lead text-[color:var(--ink-2)]">{lead}</div>}
          </div>
        </div>
        {children && !bleed && <div className={wide ? '' : '@[960px]:ps-[calc(var(--u)*12+var(--s3))]'}>{children}</div>}
      </div>
      {bleed && children}
    </section>
  )
}

export type CaseChapter = { id: string; title: string; node: ReactNode }
export type ChapterSpec = { id: string; title: string; lead?: ReactNode; body?: ReactNode; tone?: 'surface' | 'canvas'; wide?: boolean; bleed?: boolean }
/** A case study's chapters, numbered after the overview (02, 03…) and alternating paper and canvas. */
export function makeChapters(list: ChapterSpec[]): CaseChapter[] {
  return list.map((c, i) => ({
    id: c.id, title: c.title,
    node: <Chapter key={c.id} id={c.id} n={String(i + 2).padStart(2, '0')} title={c.title} lead={c.lead} tone={c.tone ?? (i % 2 ? 'surface' : 'canvas')} wide={c.wide} bleed={c.bleed}>{c.body}</Chapter>,
  }))
}

/** Paragraphs at a reading measure. */
export function Prose({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`flex max-w-[64ch] flex-col gap-[var(--s2)] t-body text-[color:var(--ink-2)] [&_strong]:font-[var(--fw)] [&_strong]:text-[color:var(--ink)] ${className}`}>{children}</div>
}

/** Numbered findings in hairline cells. */
export function Findings({ items, cols = 3 }: { items: [string, string][]; cols?: 2 | 3 }) {
  return (
    <ol className={`grid border-t-[length:var(--bw)] ${RULE} ${cols === 3 ? '@[720px]:grid-cols-3' : '@[720px]:grid-cols-2'}`}>
      {items.map(([t, b], i) => (
        <li key={t} className={`flex flex-col gap-[var(--s2)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)] @[720px]:border-e-[length:var(--bw)] @[720px]:px-[var(--s3)] ${cols === 3
          ? '@[720px]:[&:nth-child(3n+1)]:ps-0 @[720px]:[&:nth-child(3n)]:border-e-0 @[720px]:[&:nth-child(3n)]:pe-0'
          : '@[720px]:[&:nth-child(2n+1)]:ps-0 @[720px]:[&:nth-child(2n)]:border-e-0 @[720px]:[&:nth-child(2n)]:pe-0'}`}>
          <span className="t-caption text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
          <p className="t-heading">{t}</p>
          <p className="t-body text-[color:var(--ink-2)]">{b}</p>
        </li>
      ))}
    </ol>
  )
}

/** A figure with a caption line under it: what it is, and a note at the end. */
export function Fig({ children, caption, note, className = '' }: { children: ReactNode; caption?: string; note?: string; className?: string }) {
  return (
    <figure className={`m-0 flex min-w-0 flex-col gap-[var(--s2)] ${className}`}>
      {children}
      {(caption || note) && (
        <figcaption className="flex flex-wrap justify-between gap-x-[var(--s3)] gap-y-[var(--s-h)] t-caption text-[color:var(--ink-2)]">
          <span>{caption}</span>{note && <span>{note}</span>}
        </figcaption>
      )}
    </figure>
  )
}

/* ---- Small things ----------------------------------------------------------------------------------------------- */
/** A word that turns over to the next every few seconds; the sentence is read once, whole, by screen readers. */
export function Rotator({ words, every = 2600, className = '' }: { words: string[]; every?: number; className?: string }) {
  const { moving } = useKit()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!moving) return
    const t = window.setInterval(() => setI(x => (x + 1) % words.length), every)
    return () => window.clearInterval(t)
  }, [moving, words.length, every])
  return (
    <span className={`relative inline-grid overflow-clip pb-[0.12em] -mb-[0.12em] align-top ${className}`}>
      {words.map((w, k) => {
        const d = (k - i + words.length) % words.length
        const state = d === 0 ? 'on' : d === words.length - 1 ? 'gone' : 'next'
        // Only the move is animated: the word leaving slides up out of the clip, the one arriving slides up into it,
        // and the rest wait below unseen (opacity snaps, so a word going round to the back never crosses the line).
        return (
          <span key={w} aria-hidden={state !== 'on'} className={`col-start-1 row-start-1 ease-[var(--ease)] ${state === 'next' ? '' : 'transition-[translate] duration-[calc(var(--dur-slow)*2.4)]'}`}
            style={{ translate: state === 'on' ? '0 0' : state === 'gone' ? '0 -110%' : '0 110%', opacity: state === 'next' ? 0 : 1 } as CSSProperties}>
            {w}
          </span>
        )
      })}
    </span>
  )
}

/** The email address as a button that copies it. */
export function CopyEmail({ className = '', label = PERSON.email }: { className?: string; label?: string }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  const t = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(t.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email)
      setDone(true)
      window.clearTimeout(t.current)
      t.current = window.setTimeout(() => setDone(false), 1800)
      toast.push({ title: 'Email copied', body: `${PERSON.email} is on your clipboard.`, tone: 'positive' })
    } catch {
      toast.push({ title: 'Could not copy', body: `Write to ${PERSON.email}.`, tone: 'caution' })
    }
  }
  return (
    <button type="button" onClick={copy} className={`kit-hover inline-flex items-center gap-[var(--s1)] outline-none s-focus:ring-focus ${className}`}>
      <span className="kit-draw">{label}</span>
      <Icon as={done ? Check : Copy} size={14} className="text-[color:var(--ink-2)]" />
    </button>
  )
}

/** Index and total: "03 / 06". */
export const nOf = (i: number, n: number) => `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`
