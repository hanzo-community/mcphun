// Micro-interactions for marketing surfaces: the parts a call to action and a link are animated with. Product UI
// stays calm; a page opts in with <Expressive>, and every Button inside it becomes a call to action. All motion is
// CSS in index.css (.kit-flap, .kit-slide, .kit-trace, .kit-draw) on kit duration tokens, so the Motion switch and
// reduced motion turn it into an instant change of state, and it only answers a fine pointer's hover.
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { Icon, type IconType } from './Icon'

const ExpressiveContext = createContext(false)
/** Inside this, Buttons are calls to action: split-flap labels, slide-through arrows, traced borders. */
export function Expressive({ children, on = true }: { children: ReactNode; on?: boolean }) {
  return <ExpressiveContext.Provider value={on}>{children}</ExpressiveContext.Provider>
}
export const useExpressive = () => useContext(ExpressiveContext)

const glyph = (c: string) => (c === ' ' ? ' ' : c)

/** Split-flap label: every character rolls up to its twin, left to right on hover and right to left on leave.
 *  Monospace keeps the columns still. Screen readers get the text once. */
export function Flap({ text, className = '' }: { text: string; className?: string }) {
  const chars = [...text]
  return (
    <span className={`kit-flap ${className}`} style={{ '--n': chars.length } as CSSProperties}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => (
        <span key={i} aria-hidden style={{ '--i': i } as CSSProperties}>
          <span>{glyph(c)}</span>
          <span>{glyph(c)}</span>
        </span>
      ))}
    </span>
  )
}

/** Slide-through icon: on hover the arrow leaves along its own direction and a fresh one arrives behind it. */
export function Slide({ as, size, dir = 'e' }: { as: IconType; size?: number; dir?: 'e' | 'ne' }) {
  return (
    <span aria-hidden className="kit-slide" data-dir={dir}>
      <Icon as={as} size={size} className="rtl:-scale-x-100" />
      <Icon as={as} size={size} className="rtl:-scale-x-100" />
    </span>
  )
}

/** Border trace: an ink hairline draws round the box clockwise from the top left, and un-draws in reverse. */
export function Trace() {
  return <span aria-hidden className="kit-trace"><i /><i /><i /><i /></span>
}
