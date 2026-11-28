// DeviceFrame: a hairline device around a screen that is designed at a fixed size and scaled to the width it is
// given. The screen is scaled, not flattened, so a prototype inside it stays live: it can be tapped, typed into and
// tabbed through. Phone and tablet are a bezel and a screen; desktop is a window with its address; kiosk is a
// standing touchscreen with its plinth.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export type DeviceKind = 'phone' | 'tablet' | 'desktop' | 'kiosk'
const SIZE: Record<DeviceKind, [number, number]> = { phone: [360, 760], tablet: [768, 1024], desktop: [1280, 800], kiosk: [1080, 720] }

/** A phone's status line: the time, then signal and battery drawn as hairlines. */
export function StatusBar({ time = '9:41' }: { time?: string }) {
  return (
    <div aria-hidden className="flex h-[calc(var(--u)*5)] shrink-0 items-center justify-between px-[var(--s3)] t-caption">
      <span>{time}</span>
      <span className="flex items-center gap-[var(--s1)]">
        <span className="flex items-end gap-[2px]">{[4, 6, 8, 10].map(h => <span key={h} className="w-[3px] bg-[var(--ink)]" style={{ height: h }} />)}</span>
        <span className="relative h-[10px] w-[20px] border-[length:var(--bw)] border-solid border-[var(--ink)] p-[1px]"><span className="block h-full w-[70%] bg-[var(--ink)]" /></span>
      </span>
    </div>
  )
}

export function DeviceFrame({ kind = 'phone', size, address, children, label, max = 1, className = '' }: {
  kind?: DeviceKind
  /** The screen's design size in CSS px; defaults per kind. */
  size?: [number, number]
  /** The desktop window's address line. */
  address?: string
  children: ReactNode
  /** What the screen shows, for assistive tech. */
  label?: string
  /** Largest scale the screen may be drawn at. */
  max?: number
  className?: string
}) {
  const [w, h] = size ?? SIZE[kind]
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(0)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setS(Math.min(max, el.clientWidth / w))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, max])

  const screen = (
    <div ref={box} role={label ? 'group' : undefined} aria-label={label} className="relative w-full min-w-0 overflow-hidden bg-[var(--surface)]" style={{ height: s ? h * s : undefined, aspectRatio: s ? undefined : `${w} / ${h}` }}>
      <div className="absolute start-0 top-0 flex flex-col overflow-hidden" style={{ width: w, height: h, transform: `scale(${s || 1})`, transformOrigin: '0 0', visibility: s ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </div>
  )
  const edge = 'border-[length:var(--bw)] border-solid'

  if (kind === 'desktop') {
    return (
      <figure className={`m-0 flex min-w-0 flex-col ${edge} border-[var(--line-strong)] bg-[var(--surface)] ${className}`} style={{ maxWidth: w * max + 2 }}>
        <div aria-hidden className={`flex h-[var(--h-sm)] items-center gap-[var(--s2)] border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s1)]`}>
          <span className="flex gap-[6px]">{[0, 1, 2].map(i => <span key={i} className={`size-[8px] ${edge} border-[var(--line-strong)]`} />)}</span>
          {address && <span className={`mx-auto flex h-[var(--s3)] min-w-0 max-w-[60%] flex-1 items-center justify-center truncate ${edge} border-[var(--line)] px-[var(--s1)] t-caption text-[color:var(--ink-2)]`}>{address}</span>}
          <span className="w-[32px]" />
        </div>
        {screen}
      </figure>
    )
  }
  if (kind === 'kiosk') {
    return (
      <figure className={`m-0 flex min-w-0 flex-col items-center ${className}`} style={{ maxWidth: w * max + 34 }}>
        <div className={`flex w-full flex-col gap-[var(--s1)] ${edge} border-[var(--ink)] bg-[var(--surface)] p-[var(--s2)]`}>
          <span aria-hidden className="mx-auto h-[var(--bw)] w-[var(--s6)] bg-[var(--line-strong)]" />
          <div className={`${edge} border-[var(--line)]`}>{screen}</div>
          <span aria-hidden className="flex justify-between t-micro text-[color:var(--ink-3)]"><span>Tap to start</span><span>Card · Contactless · Cash</span></span>
        </div>
        <span aria-hidden className={`h-[var(--s5)] w-[22%] border-x-[length:var(--bw)] border-solid border-[var(--line-strong)]`} />
        <span aria-hidden className={`h-[var(--s1)] w-[44%] ${edge} border-[var(--line-strong)]`} />
      </figure>
    )
  }
  // Phone and tablet: a bezel round the screen, a camera on the phone.
  return (
    <figure className={`m-0 w-full min-w-0 ${className}`} style={{ maxWidth: w * max + (kind === 'phone' ? 18 : 26) }}>
      <div className={`relative ${edge} border-[var(--ink)] bg-[var(--surface)] ${kind === 'phone' ? 'rounded-[calc(var(--u)*5)] p-[var(--s1)]' : 'rounded-[var(--s3)] p-[var(--s1)]'}`}>
        <div className={`relative overflow-hidden ${edge} border-[var(--line)] ${kind === 'phone' ? 'rounded-[calc(var(--u)*4)]' : 'rounded-[var(--s2)]'}`}>{screen}</div>
        {kind === 'phone' && <span aria-hidden className={`absolute start-1/2 top-[calc(var(--s1)+10px)] z-10 h-[14px] w-[56px] -translate-x-1/2 rounded-full ${edge} border-[var(--line-strong)] bg-[var(--surface)]`} />}
      </div>
    </figure>
  )
}
