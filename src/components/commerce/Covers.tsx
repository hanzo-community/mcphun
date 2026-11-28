// Generated covers. Nothing in a catalogue is a stock photo: a composition is laid out once at a fixed size and
// scaled to whatever box it lands in (Scaled), a typeface sells itself in its own letters (TypeSpecimen, loading
// the real face), and an icon set is a sheet of its icons on the 8 px grid (IconSheet). All of it is ink on the
// theme's paper, decorative to assistive tech, and inert so nothing inside a cover can take focus.
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BODY_FONTS, DISPLAY_FONTS, stack, useBrandFonts, type FontDef } from '../../brand-kit/fonts'
import type { IconType } from '../Icon'

/** Lays `children` out at width × height and scales it to cover the parent box, centred. */
export function Scaled({ width = 480, height = 360, children, className = '' }: { width?: number; height?: number; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState<{ s: number; x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const cw = el.clientWidth, ch = el.clientHeight
      if (!cw || !ch) return
      const s = Math.max(cw / width, ch / height)
      setFit(f => (f && Math.abs(f.s - s) < 1e-4 && Math.abs(f.x - (cw - width * s) / 2) < 0.5 ? f : { s, x: (cw - width * s) / 2, y: (ch - height * s) / 2 }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width, height])
  return (
    <div ref={box} aria-hidden className={`absolute inset-0 overflow-hidden ${className}`}>
      <div inert style={{ width, height, left: fit?.x ?? 0, top: fit?.y ?? 0, transform: `scale(${fit?.s ?? 1})`, transformOrigin: '0 0', visibility: fit ? 'visible' : 'hidden' }}
        className="absolute">
        {children}
      </div>
    </div>
  )
}

const ALL_FONTS: FontDef[] = [...DISPLAY_FONTS, ...BODY_FONTS]
/** The FontDef for a family the kit ships, loaded on first use. */
export function useFace(family: string) {
  const def = ALL_FONTS.find(f => f.family === family) ?? DISPLAY_FONTS[0]
  useBrandFonts(def, def)
  return { def, css: stack(def) }
}

export type SpecimenView = 'glyph' | 'set' | 'weights' | 'text'

/** A type specimen in the real face. `glyph`: two letters, huge. `set`: the alphabet and figures. `weights`: one
 *  line per weight. `text`: a paragraph at reading size with a heading over it. Laid out at 480 × 360. */
export function TypeSpecimen({ family, name, view = 'glyph', glyph = 'Aa', line = 'Quiet type for loud ideas', italic = false, weights }: {
  family: string; name: string; view?: SpecimenView; glyph?: string; line?: string; italic?: boolean; weights?: number[]
}) {
  const { def, css } = useFace(family)
  const ws = weights ?? def.weights
  const face = { fontFamily: css, fontStyle: italic ? 'italic' : 'normal' } as CSSProperties
  const frame = 'relative flex h-[360px] w-[480px] flex-col bg-[var(--canvas)] text-[color:var(--ink)]'
  const foot = (
    <div className="absolute inset-x-[24px] bottom-[16px] flex items-baseline justify-between border-t border-[var(--line-strong)] pt-[8px] text-[11px] uppercase tracking-[0.06em] text-[color:var(--ink-2)]">
      <span>{name}</span><span>{ws.length} {ws.length === 1 ? 'style' : 'weights'}{def.faces.some(f => f.style === 'italic') ? ' + italic' : ''}</span>
    </div>
  )
  if (view === 'set') {
    return (
      <div className={frame}>
        <div className="flex flex-col gap-[6px] px-[24px] pt-[28px]" style={face}>
          <span className="text-[38px] leading-[44px] tracking-[-0.01em]">ABCDEFGHIJKLM</span>
          <span className="text-[38px] leading-[44px] tracking-[-0.01em]">NOPQRSTUVWXYZ</span>
          <span className="text-[38px] leading-[44px] tracking-[-0.01em]">abcdefghijklm</span>
          <span className="text-[38px] leading-[44px] tracking-[-0.01em]">nopqrstuvwxyz</span>
          <span className="text-[38px] leading-[44px] tracking-[0.02em] text-[color:var(--ink-2)]">0123456789&amp;@?</span>
        </div>
        {foot}
      </div>
    )
  }
  if (view === 'weights') {
    const rows = ws.slice(0, 6)
    return (
      <div className={frame}>
        <div className="flex flex-col px-[24px] pt-[20px]">
          {rows.map(w => (
            <div key={w} className="flex items-baseline justify-between gap-[12px] border-b border-[var(--line)] py-[4px]">
              <span className="truncate text-[34px] leading-[42px]" style={{ ...face, fontWeight: w }}>{line.split(' ').slice(0, 3).join(' ')}</span>
              <span className="text-[11px] text-[color:var(--ink-2)]">{w}</span>
            </div>
          ))}
        </div>
        {foot}
      </div>
    )
  }
  if (view === 'text') {
    return (
      <div className={frame}>
        <div className="flex flex-col gap-[12px] px-[24px] pt-[24px]" style={face}>
          <span className="text-[40px] leading-[44px] tracking-[-0.02em] [text-wrap:balance]">{line}</span>
          <p className="text-[15px] leading-[22px] text-[color:var(--ink-2)]">
            Good type does its work before anyone reads a word. It sets the pace, holds the measure and makes the long
            paragraph feel short. Figures line up, quotes hang, and the italic arrives when it is needed.
          </p>
        </div>
        {foot}
      </div>
    )
  }
  return (
    <div className={frame}>
      <div className="flex flex-1 items-center justify-center pb-[24px]">
        <span className="text-[200px] leading-none tracking-[-0.04em]" style={face}>{glyph}</span>
      </div>
      <div className="absolute start-[24px] top-[20px] text-[11px] uppercase tracking-[0.06em] text-[color:var(--ink-2)]">{line}</div>
      {foot}
    </div>
  )
}

/** A sheet of icons on a hairline grid, laid out at 480 × 360. `highlight` frames one cell in ink. */
export function IconSheet({ icons, cols = 8, stroke = 1.25, size = 28, label, highlight }: {
  icons: IconType[]; cols?: number; stroke?: number; size?: number; label?: string; highlight?: number
}) {
  const rows = Math.ceil(icons.length / cols)
  const cell = Math.floor(432 / cols)
  return (
    <div className="relative flex h-[360px] w-[480px] items-center justify-center bg-[var(--canvas)] text-[color:var(--ink)]">
      <div className="grid border-l border-t border-[var(--line)]" style={{ gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gridAutoRows: `${cell}px` }}>
        {icons.slice(0, cols * rows).map((I, i) => (
          <span key={i} className={`grid place-items-center border-b border-r border-[var(--line)] ${i === highlight ? 'bg-[var(--surface)] outline outline-1 -outline-offset-1 outline-[var(--ink)]' : ''}`}>
            <I size={size} strokeWidth={stroke} absoluteStrokeWidth aria-hidden />
          </span>
        ))}
      </div>
      {label && <span className="absolute bottom-[10px] start-[24px] text-[11px] uppercase tracking-[0.06em] text-[color:var(--ink-2)]">{label}</span>}
    </div>
  )
}
