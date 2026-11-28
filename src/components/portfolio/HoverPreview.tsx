// HoverPreview: a list whose rows float a preview beside the pointer while they are hovered, the way a work index
// shows a project before you open it. Rows say what they preview with data-preview="id"; the preview trails the
// pointer a little and prints in when the row changes. Only a fine pointer gets it: on touch the rows are the links.
// Marquee: a row laid out twice, sliding by half its length forever; it pauses under the pointer and with Motion off.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useMedia } from '../../lib/tokens'
import { lerp } from './motion'

export function HoverPreview({ render, children, width = 320, height = 240, className = '' }: {
  render: (id: string) => ReactNode
  children: ReactNode
  width?: number
  height?: number
  className?: string
}) {
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const [id, setId] = useState<string | null>(null)
  const float = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0, ready: false })

  useEffect(() => {
    if (!id || !fine) return
    let raf = 0
    const tick = () => {
      const p = pos.current, t = target.current
      if (!p.ready) { p.x = t.x; p.y = t.y; p.ready = true }
      p.x = lerp(p.x, t.x, 0.18); p.y = lerp(p.y, t.y, 0.18)
      // Keep it on screen: beside the pointer, flipped to the other side near the right edge.
      const flip = t.x + width + 32 > window.innerWidth
      const x = flip ? p.x - width - 24 : p.x + 24
      const y = Math.min(Math.max(8, p.y - height / 2), window.innerHeight - height - 8)
      if (float.current) float.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [id, fine, width, height])

  return (
    <div className={className}
      onPointerMove={e => {
        if (e.pointerType !== 'mouse') return
        target.current = { x: e.clientX, y: e.clientY }
        const row = (e.target as HTMLElement).closest<HTMLElement>('[data-preview]')
        setId(row?.dataset.preview ?? null)
      }}
      onPointerLeave={() => { setId(null); pos.current.ready = false }}>
      {children}
      {fine && (
        <div ref={float} aria-hidden className="pointer-events-none fixed start-0 top-0 z-50" style={{ width, height }}>
          {id && (
            <div key={id} className="kit-print-in absolute inset-0 overflow-hidden border-[length:var(--bw)] border-solid border-[var(--ink)] bg-[var(--surface)]">
              {render(id)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function Marquee({ children, label, seconds = 48, className = '' }: { children: ReactNode; label: string; seconds?: number; className?: string }) {
  return (
    <div role="region" aria-label={label} className={`kit-marquee flex w-full overflow-hidden ${className}`} style={{ ['--marquee' as string]: `${seconds}s` }}>
      <div className="flex w-max shrink-0">
        <div className="flex shrink-0">{children}</div>
        <div aria-hidden inert className="flex shrink-0">{children}</div>
      </div>
    </div>
  )
}
