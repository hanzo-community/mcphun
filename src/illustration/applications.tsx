// Illustrations at work: five hero compositions and the smaller surfaces (covers, a call-to-action band, an empty
// state, a splash). Words always sit on paper the illustration has dissolved away from, never on top of dots.
import type { CSSProperties, ReactNode } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import { Button } from '../components/Button'
import { Expressive } from '../components/Micro'
import { LANDING_DEFAULTS as C } from '../landing/copy'
import { Eyebrow, HERO } from '../landing/parts'
import { paletteOf, useKit } from '../lib/tokens'
import { Illustration } from './Illustration'
import { CropMarks } from './parts'

function Actions({ center = false }: { center?: boolean }) {
  return (
    <Expressive>
      <div className={`flex flex-wrap gap-[var(--s1)] ${center ? 'justify-center' : ''}`}>
        <Button size="lg" variant="primary" iconEnd={ArrowRight}>{C.primaryCta}</Button>
        <Button size="lg" variant="secondary">{C.secondaryCta}</Button>
      </div>
    </Expressive>
  )
}

/** Swaps ink and paper for what is inside, so kit components read light on an ink ground. */
export function Reverse({ children, className = '' }: { children: ReactNode; className?: string }) {
  const kit = useKit()
  if (!kit.p) return <div className={className}>{children}</div>
  const c = paletteOf(kit.p, kit.theme)
  const m = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`
  const style = {
    colorScheme: kit.theme === 'dark' ? 'light' : 'dark',
    '--surface': c.ink, '--canvas': c.ink, '--ink': c.surface, '--inverse': c.ink, '--ring': c.surface,
    '--ink-2': m(c.surface, 68, c.ink), '--ink-3': m(c.surface, 45, c.ink), '--line': m(c.surface, 18, c.ink), '--line-strong': m(c.surface, 45, c.ink),
    '--fill-hover': m(c.surface, 10, c.ink), '--fill-active': m(c.surface, 16, c.ink), '--ink-hover': m(c.surface, 88, c.ink), '--ink-active': m(c.surface, 78, c.ink),
  } as CSSProperties
  return <div style={style} className={`text-[color:var(--ink)] ${className}`}>{children}</div>
}

const WRAP = 'relative mx-auto w-full max-w-[calc(var(--u)*150)] px-[var(--s3)] @[720px]:px-[var(--s6)]'
const BAND = '@container relative isolate w-full min-w-0 overflow-hidden'

/** Words over a live cell field that clears in the middle. */
export function HeroVeil() {
  return (
    <section className={`${BAND} bg-[var(--surface)]`}>
      <Illustration scene="lattice" fade="center" fadeAmount={0.6} detail={0.3} className="absolute inset-0 -z-10" />
      <div className={`${WRAP} flex flex-col items-center gap-[var(--s4)] py-[var(--s12)] text-center @[720px]:py-[calc(var(--u)*20)]`}>
        <Eyebrow>{C.eyebrow}</Eyebrow>
        <h1 className={`${HERO} max-w-[14ch]`}>{C.headline}</h1>
        <p className="max-w-[48ch] t-lead text-[color:var(--ink-2)]">{C.lead}</p>
        <Actions center />
      </div>
    </section>
  )
}

/** Words on the left; a blossom spray on the right that dissolves toward them. */
export function HeroSplit() {
  return (
    <section className={`${BAND} bg-[var(--surface)]`}>
      <Illustration scene="bloom" x={0.85} y={-0.05} zoom={0.95} fade="left" fadeAmount={0.5} className="absolute inset-0 -z-10" />
      <div className={`${WRAP} flex flex-col gap-[var(--s4)] py-[var(--s12)] @[720px]:py-[calc(var(--u)*18)]`}>
        <Eyebrow>{C.eyebrow}</Eyebrow>
        <h1 className={`${HERO} max-w-[11ch]`}>{C.headline}</h1>
        <p className="max-w-[40ch] t-lead text-[color:var(--ink-2)]">{C.lead}</p>
        <Actions />
      </div>
    </section>
  )
}

/** The headline in the sky over contour dunes. */
export function HeroHorizon() {
  return (
    <section className={`${BAND} bg-[var(--surface)]`}>
      <Illustration scene="dunes" y={-0.3} fade="top" fadeAmount={0.3} className="absolute inset-0 -z-10" />
      <div className={`${WRAP} flex flex-col gap-[var(--s4)] pt-[var(--s10)] pb-[calc(var(--u)*36)] @[720px]:pt-[var(--s12)] @[720px]:pb-[calc(var(--u)*44)]`}>
        <div className="flex flex-col gap-[var(--s4)] @[960px]:flex-row @[960px]:items-end @[960px]:justify-between">
          <h1 className={`${HERO} max-w-[12ch]`}>{C.headline}</h1>
          <div className="flex max-w-[40ch] flex-col gap-[var(--s3)]">
            <p className="t-lead text-[color:var(--ink-2)]">{C.lead}</p>
            <Actions />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Reversed: light out of ink, the cloth dissolving into solid ink behind the words. */
export function HeroReversed() {
  return (
    <section className={`${BAND} bg-[var(--ink)]`}>
      <Illustration scene="drape" fade="left" fadeAmount={0.55} className="absolute inset-0 -z-10" />
      <Reverse className={`${WRAP} flex flex-col gap-[var(--s4)] py-[var(--s12)] @[720px]:py-[calc(var(--u)*18)]`}>
        <Eyebrow>{C.eyebrow}</Eyebrow>
        <h1 className={`${HERO} max-w-[11ch]`}>{C.headline}</h1>
        <p className="max-w-[40ch] t-lead text-[color:var(--ink-2)]">{C.lead}</p>
        <Actions />
      </Reverse>
    </section>
  )
}

/** A framed specimen beside the words: the block yard, the kit's own motif. */
export function HeroObject() {
  return (
    <section className={`${BAND} bg-[var(--surface)]`}>
      <div className={`${WRAP} grid items-center gap-[var(--s8)] py-[var(--s10)] @[960px]:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] @[720px]:py-[calc(var(--u)*16)]`}>
        <div className="flex min-w-0 flex-col gap-[var(--s4)]">
          <Eyebrow>{C.eyebrow}</Eyebrow>
          <h1 className={HERO}>{C.headline}</h1>
          <p className="max-w-[48ch] t-lead text-[color:var(--ink-2)]">{C.lead}</p>
          <Actions />
        </div>
        <div className="relative aspect-square min-w-0 border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)]">
          <Illustration scene="volume" detail={0.6} className="absolute inset-0" />
          <CropMarks />
          <span className="absolute start-[var(--s2)] top-[var(--s2)] t-caption text-[color:var(--ink-2)]">Fig. 01 — Volume</span>
          <span className="absolute end-[var(--s2)] bottom-[var(--s2)] t-caption text-[color:var(--ink-2)]">49 stacks · live</span>
        </div>
      </div>
    </section>
  )
}

const COVERS: [string, string, string, Parameters<typeof Illustration>[0]][] = [
  ['Engineering', 'Oct 3, 2026', 'How we verify 40 PB a month without slowing down', { scene: 'ridge', density: 0.3 }],
  ['Customers', 'Sep 18, 2026', 'Northwind moved 2.1 PB of camera originals in a weekend', { scene: 'current', detail: 0.6 }],
  ['Product', 'Aug 29, 2026', 'Schedules that catch up instead of piling up', { scene: 'foam', zoom: 1.6 }],
]

/** Article covers: the same treatment at card size, so a list reads as a set. */
export function Covers() {
  return (
    <ul className="@container grid min-w-0 gap-[var(--s3)] @[720px]:grid-cols-3">
      {COVERS.map(([tag, date, title, art]) => (
        <li key={title} className="flex min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)]">
          <div className="relative aspect-[16/10] border-b-[length:var(--bw)] border-solid border-[var(--line)]"><Illustration {...art} className="absolute inset-0" /></div>
          <div className="flex flex-col gap-[var(--s1)] p-[var(--s3)]">
            <span className="flex justify-between gap-[var(--s2)] t-caption text-[color:var(--ink-2)]"><span>{tag}</span><span>{date}</span></span>
            <span className="t-label [text-wrap:balance]">{title}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** A call to action with a signal running out of its right edge. */
export function CtaBand() {
  return (
    <div className="@container relative isolate min-w-0 overflow-hidden border-[length:var(--bw)] border-solid border-[var(--ink)] bg-[var(--surface)]">
      <Illustration scene="ridge" x={1.1} density={0.2} detail={0.7} fade="left" fadeAmount={0.6} className="absolute inset-0 -z-10" />
      <div className="flex flex-col gap-[var(--s3)] p-[var(--s3)] @[720px]:p-[var(--s6)]">
        <h2 className="max-w-[18ch] t-title [text-wrap:balance]">{C.ctaHeadline}</h2>
        <p className="max-w-[40ch] t-body text-[color:var(--ink-2)]">{C.ctaLead}</p>
        <div className="flex flex-wrap gap-[var(--s1)]"><Button cta variant="primary" iconEnd={ArrowRight}>{C.primaryCta}</Button><Button cta>{C.secondaryCta}</Button></div>
      </div>
    </div>
  )
}

/** An empty state: one small subject, one sentence, one action. */
export function EmptyArt() {
  return (
    <div className="flex min-w-0 flex-col items-center gap-[var(--s3)] border-[length:var(--bw)] border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-[var(--s3)] py-[var(--s6)] text-center">
      <Illustration scene="foam" detail={0.2} className="size-[calc(var(--u)*20)]" />
      <div className="flex flex-col gap-[var(--s1)]">
        <p className="t-heading">No transfers yet</p>
        <p className="max-w-[40ch] t-body text-[color:var(--ink-2)]">Point Minimal at a drive or a bucket and the first copy starts here.</p>
      </div>
      <Button cta variant="primary" icon={Plus}>New transfer</Button>
    </div>
  )
}

/** A splash while a workspace prepares: the subject alone, the status under it. */
export function Splash() {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-[var(--s2)] bg-[var(--canvas)] p-[var(--s4)]">
      <Illustration scene="volume" detail={0.45} density={0.35} className="aspect-[4/3] w-full max-w-[calc(var(--u)*56)]" />
      <p className="t-label">Preparing your workspace</p>
      <p className="t-caption text-[color:var(--ink-2)]">Indexing 12,756 files · 561 GB</p>
    </div>
  )
}
