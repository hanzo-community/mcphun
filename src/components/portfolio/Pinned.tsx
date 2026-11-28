// Pinned sections: things that hold still while the page moves past them.
//  ScrollStory: a figure pinned beside steps that scroll; the figure shows the step being read.
//  HScroll: a row pinned in place that travels sideways as the page scrolls down, a gallery you walk past.
//  StackCards: panels that stick one over the other like a deck being dealt, the covered ones settling back.
// Each pins under whatever is sticky at the top (--sticky-top on an ancestor). With Motion off nothing slides: the
// row becomes a swipeable strip and the deck simply stacks; narrow screens get plain flow instead of pinning.
import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useKit, useMedia } from '../../lib/tokens'
import { buttonClass } from '../Button'
import { Icon } from '../Icon'
import { clamp, onScroll, ScrollRoot, useScrollProgress, useStep } from './motion'

const TOP = 'var(--sticky-top, 0px)'
/** The height a pinned frame fills: the window under the sticky header, or a ScrollFrame's box. */
const SCREEN = 'calc(var(--vh, 100vh) - var(--sticky-top, 0px))'

/** A box that scrolls on its own, for showing pinned sections inside a page that is itself a box (the docs).
 *  Pinned frames inside fill its height instead of the window's. */
export function ScrollFrame({ height = 560, children, label = 'Scroll inside this frame', className = '' }: { height?: number; children: ReactNode; label?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <ScrollRoot.Provider value={box}>
      <div ref={box} role="region" aria-label={label} tabIndex={0}
        className={`kit-noscroll relative min-w-0 overflow-y-auto border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] outline-none s-focus:ring-focus ${className}`}
        style={{ height, '--vh': `${height}px`, '--sticky-top': '0px' } as CSSProperties}>
        {children}
      </div>
    </ScrollRoot.Provider>
  )
}

/* ---- ScrollStory ------------------------------------------------------------------------------------------------ */
export type StoryStep = { title: string; body: ReactNode }

export function ScrollStory({ steps, figure, label, side = 'end' }: {
  steps: StoryStep[]
  /** The figure for step i (the one being read). */
  figure: (i: number) => ReactNode
  label?: string
  /** Which side the pinned figure sits on. */
  side?: 'start' | 'end'
}) {
  const wide = useMedia('(min-width: 960px)')
  const refs = useRef<(HTMLElement | null)[]>([])
  const step = useStep(refs, steps.length, 0.55)
  const n = String(steps.length).padStart(2, '0')
  if (!wide) {
    return (
      <ol aria-label={label} className="flex flex-col gap-[var(--s8)]">
        {steps.map((s, i) => (
          <li key={s.title} className="flex flex-col gap-[var(--s3)]">
            <div className="flex flex-col gap-[var(--s1)]">
              <span className="t-caption text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')} / {n}</span>
              <h3 className="t-title">{s.title}</h3>
              <div className="t-body text-[color:var(--ink-2)]">{s.body}</div>
            </div>
            {figure(i)}
          </li>
        ))}
      </ol>
    )
  }
  return (
    <div className={`grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[var(--s8)] ${side === 'start' ? '[&>ol]:order-2' : ''}`}>
      <ol aria-label={label} className="flex flex-col">
        {steps.map((s, i) => (
          <li key={s.title} ref={el => { refs.current[i] = el }} aria-current={step === i ? 'step' : undefined}
            className="flex min-h-[calc(var(--vh,100vh)*0.72)] flex-col justify-center gap-[var(--s2)] py-[var(--s6)] first:min-h-[calc(var(--vh,100vh)*0.6)] last:min-h-[calc(var(--vh,100vh)*0.6)]">
            <span className="flex items-center gap-[var(--s2)] t-caption text-[color:var(--ink-2)]">
              <span>{String(i + 1).padStart(2, '0')} / {n}</span>
              <span aria-hidden className="h-[var(--bw)] w-[var(--s6)] origin-left bg-[var(--ink)] transition-[scale] duration-[var(--dur-slow)] ease-[var(--ease)]" style={{ scale: step === i ? '1 1' : '0 1' }} />
            </span>
            <h3 className={`t-title transition-[color] duration-[var(--dur-slow)] ${step === i ? '' : 'text-[color:var(--ink-3)]'}`}>{s.title}</h3>
            <div className={`max-w-[44ch] t-body transition-[color] duration-[var(--dur-slow)] ${step === i ? 'text-[color:var(--ink-2)]' : 'text-[color:var(--ink-3)]'}`}>{s.body}</div>
          </li>
        ))}
      </ol>
      <div className="relative">
        <div className="sticky flex items-center py-[var(--s4)]" style={{ top: TOP, height: SCREEN }}>
          <div className="w-full">{figure(step)}</div>
        </div>
      </div>
    </div>
  )
}

/* ---- HScroll ---------------------------------------------------------------------------------------------------- */
export function HScroll({ children, label, head, itemWidth = 'w-[min(78vw,calc(var(--u)*56))]', pad = 'px-[var(--s3)]' }: {
  children: ReactNode
  label: string
  /** What sits above the row inside the pinned frame (a heading). */
  head?: ReactNode
  /** Width of each item. */
  itemWidth?: string
  /** Inline padding of the row and its progress line, to line them up with the page. */
  pad?: string
}) {
  const { moving } = useKit()
  const wide = useMedia('(min-width: 720px)')
  const fine = useMedia('(pointer: fine)')
  const pinned = moving && wide && fine
  const outer = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [travel, setTravel] = useState(0)
  const items = Children.toArray(children)

  // The section is as tall as the row is long, so a screen of scrolling moves the row a screen sideways.
  useEffect(() => {
    if (!pinned) return
    const measure = () => { if (track.current && frame.current) setTravel(Math.max(0, track.current.scrollWidth - frame.current.clientWidth)) }
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    if (frame.current) ro.observe(frame.current)
    return () => ro.disconnect()
  }, [pinned, items.length])
  useScrollProgress(outer, {
    range: 'contain',
    on: p => {
      if (!pinned) return
      if (track.current) track.current.style.transform = `translate3d(${-p * travel}px,0,0)`
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    },
  })

  if (!pinned) {
    const by = (d: number) => strip.current?.scrollBy({ left: d * strip.current.clientWidth * 0.8, behavior: moving ? 'smooth' : 'auto' })
    return (
      <section aria-label={label} className="flex min-w-0 flex-col gap-[var(--s4)]">
        <div className="min-w-0">{head}</div>
        <div className={`flex justify-end gap-[var(--s1)] ${pad}`}>
          <div className="flex shrink-0 gap-[var(--s1)]">
            <button type="button" aria-label="Previous" onClick={() => by(-1)} className={buttonClass({ variant: 'secondary', size: 'sm', iconOnly: true })}><Icon as={ArrowLeft} className="rtl:-scale-x-100" /></button>
            <button type="button" aria-label="Next" onClick={() => by(1)} className={buttonClass({ variant: 'secondary', size: 'sm', iconOnly: true })}><Icon as={ArrowRight} className="rtl:-scale-x-100" /></button>
          </div>
        </div>
        <div ref={strip} className={`kit-noscroll flex snap-x snap-mandatory gap-[var(--s3)] overflow-x-auto pb-[var(--s1)] ${pad}`}>
          {items.map((c, i) => <div key={i} className={`shrink-0 snap-start ${itemWidth}`}>{c}</div>)}
        </div>
      </section>
    )
  }
  return (
    <section ref={outer} aria-label={label} className="relative" style={{ height: `calc(${SCREEN} + ${travel}px)` }}>
      <div ref={frame} className="sticky flex flex-col justify-center gap-[var(--s5)] overflow-hidden" style={{ top: TOP, height: SCREEN }}>
        {head}
        <div ref={track} className={`flex w-max gap-[var(--s3)] will-change-transform ${pad}`}>
          {items.map((c, i) => <div key={i} className={`shrink-0 ${itemWidth}`}>{c}</div>)}
        </div>
        <div aria-hidden className={`flex items-center gap-[var(--s2)] t-caption text-[color:var(--ink-2)] ${pad}`}>
          <span className="relative h-[var(--bw)] flex-1 bg-[var(--line)]"><span ref={bar} className="absolute inset-0 origin-left bg-[var(--ink)]" style={{ transform: 'scaleX(0)' }} /></span>
          <span>{String(items.length).padStart(2, '0')}</span>
        </div>
      </div>
    </section>
  )
}

/* ---- StackCards ------------------------------------------------------------------------------------------------- */
export function StackCards({ children, label, step = 'var(--s2)' }: { children: ReactNode; label?: string; step?: string }) {
  const { moving } = useKit()
  const items = Children.toArray(children)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const els = refs.current
      els.forEach((el, i) => {
        const next = els[i + 1]
        if (!el) return
        let cover = 0
        if (next && moving) {
          const r = el.getBoundingClientRect(), n = next.getBoundingClientRect()
          cover = clamp(1 - (n.top - r.top) / Math.max(1, r.height))
        }
        el.style.setProperty('--cover', cover.toFixed(3))
      })
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    const off = onScroll(req)
    return () => { off(); cancelAnimationFrame(raf) }
  }, [moving, items.length])
  return (
    <ol aria-label={label} className="flex flex-col gap-[var(--s6)]">
      {items.map((c, i) => (
        <li key={i} ref={el => { refs.current[i] = el as HTMLDivElement | null }} className="sticky" style={{ top: `calc(${TOP} + var(--s2) + ${i} * ${step})`, '--cover': 0 } as CSSProperties}>
          <div className="relative origin-top [scale:calc(1-var(--cover)*0.06)]">
            {c}
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--canvas)] opacity-[calc(var(--cover)*0.7)]" />
          </div>
        </li>
      ))}
    </ol>
  )
}

