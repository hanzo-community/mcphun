// Text that arrives: words rising out of their own line the first time they are seen (RiseText), blocks that settle
// into place (Reveal), numbers that count up to their value (CountUp), and a paragraph whose words ink in as it is
// read down the page (ScrubText). The motion is CSS on kit duration tokens (.kit-rise, .kit-reveal, .kit-scrub in
// index.css), so with Motion off everything is simply there. Screen readers get each text once, whole.
import { createElement, Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useKit } from '../../lib/tokens'
import { useInView, useScrollProgress } from './motion'

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div' | 'li'

/** Words that rise into place, one after another, when the text first comes on screen. */
export function RiseText({ text, as = 'span', delay = 0, className = '', id }: { text: string; as?: Tag; delay?: number; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  const { moving } = useKit()
  const seen = useInView(ref, { margin: '0px' })
  const words = text.split(' ')
  return createElement(as, { ref, id, className: `kit-rise ${className}`, 'data-in': seen || !moving, style: { '--d': `${delay}ms` } as CSSProperties },
    <span className="sr-only">{text}</span>,
    // The space sits between the clipped boxes: inside one it would be trimmed at the end of its line.
    words.map((w, i) => (
      <Fragment key={i}>
        <span aria-hidden className="kit-rise-w"><span style={{ '--i': i } as CSSProperties}>{w}</span></span>{i < words.length - 1 ? ' ' : ''}
      </Fragment>
    )),
  )
}

/** A block that settles up into place the first time it is seen. `delay` staggers siblings (ms). */
export function Reveal({ children, delay = 0, as = 'div', className = '', margin }: {
  children: ReactNode; delay?: number; as?: Tag; className?: string
  /** How far inside the window it must come before it settles (an IntersectionObserver root margin). */
  margin?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const { moving } = useKit()
  const seen = useInView(ref, margin ? { margin } : undefined)
  return createElement(as, { ref, className: `kit-reveal ${className}`, 'data-in': seen || !moving, style: { '--d': `${delay}ms` } as CSSProperties }, children)
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
/** A number that counts up to `value` once it is on screen. Tabular figures keep it from jittering. */
export function CountUp({ value, format = v => Math.round(v).toLocaleString('en-GB'), duration = 1600, className = '' }: {
  value: number; format?: (v: number) => string; duration?: number; className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const { moving } = useKit()
  const seen = useInView(ref, { margin: '0px' })
  const [v, setV] = useState(moving ? 0 : value)
  useEffect(() => {
    if (!moving) { setV(value); return }
    if (!seen) return
    let raf = 0
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      setV(value * easeOut(t))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [seen, moving, value, duration])
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden>{format(v)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}

/** A paragraph read down the page: its words go from faint to ink as it passes through the window. */
export function ScrubText({ text, as = 'p', className = '' }: { text: string; as?: Tag; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  useScrollProgress(ref, { range: 'read', still: 1 })
  const words = text.split(' ')
  return createElement(as, { ref, className: `kit-scrub ${className}`, style: { '--n': words.length + 2 } as CSSProperties },
    <span className="sr-only">{text}</span>,
    words.map((w, i) => <span key={i} aria-hidden style={{ '--i': i } as CSSProperties}>{w}{i < words.length - 1 ? ' ' : ''}</span>),
  )
}
