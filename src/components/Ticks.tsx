// The kit's signature: everything measured is drawn as ticks. A progress bar, a spinner, the transfer gauge (now the
// Blocks loader), and a radial meter. Ticks read --tick-on / --tick-off so a parent can re-ink them (toast, critical).
import type { CSSProperties } from 'react'
import { useKit } from '../lib/tokens'
import { Loader } from './Loaders'

const BAR_H: Record<string, string> = {
  xs: 'h-[var(--s1)]',
  sm: 'h-[var(--s2)]',
  md: 'h-[var(--tick-h)]',
  lg: 'h-[var(--s6)]',
}
const TONE: Record<string, string> = {
  ink: '',
  critical: '[--tick-on:var(--critical)]',
  positive: '[--tick-on:var(--positive)]',
  inverse: '[--tick-on:var(--inverse)] [--tick-off:var(--inverse-track)]',
}

export type TickBarProps = {
  value: number
  ticks?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
  tone?: 'ink' | 'critical' | 'positive' | 'inverse'
  indeterminate?: boolean
  label: string
  className?: string
}

/** Progress as a row of ticks. Ticks spread to the container width; their count and width are fixed. */
export function TickBar({ value, ticks, size = 'md', tone = 'ink', indeterminate = false, label, className = '' }: TickBarProps) {
  const kit = useKit()
  const n = Math.max(4, Math.round(ticks ?? kit.tickCount))
  const v = Math.min(100, Math.max(0, value))
  const on = Math.round((v / 100) * n)
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : Math.round(v)} aria-valuetext={indeterminate ? 'In progress' : `${Math.round(v)}%`}
      className={`flex w-full min-w-0 items-stretch justify-between ${BAR_H[size] ?? BAR_H.md} ${TONE[tone] ?? ''} ${className}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} data-on={!indeterminate && i < on}
          style={indeterminate
            ? { animation: `kit-scan ${n * 32}ms linear ${i * 32}ms infinite`, animationPlayState: 'var(--play)' } as CSSProperties
            : { transitionDelay: `calc(${i} * var(--stagger))` }}
          className="w-[var(--tick-w)] shrink-0 bg-[var(--tick-off,var(--track))] transition-[background-color] duration-[var(--dur)] ease-[var(--ease)] data-[on=true]:bg-[var(--tick-on,var(--ink))]" />
      ))}
    </div>
  )
}

export { Spinner } from './Loaders'

/** The transfer gauge: the kit's signature loader, Blocks. Kept under its old name so callers do not change. */
export function TickGauge({ size = 128, running = true, label = 'Working', className = '' }: {
  size?: number; running?: boolean; label?: string; className?: string
}) {
  return <Loader variant="blocks" size={size} paused={!running} label={label} className={className} />
}

/** Determinate radial meter: ticks over 270 degrees, every fifth one long, value in the middle. */
export function RadialMeter({ value, max = 100, ticks = 41, size = 160, label, unit, display, className = '' }: {
  value: number; max?: number; ticks?: number; size?: number; label: string; unit?: string; display?: string; className?: string
}) {
  const v = Math.min(max, Math.max(0, value))
  const lit = Math.round((v / max) * (ticks - 1))
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={v}
      className={`relative grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="-50 -50 100 100" aria-hidden className="absolute inset-0">
        {Array.from({ length: ticks }, (_, i) => {
          const a = ((-135 + (i / (ticks - 1)) * 270) * Math.PI) / 180
          const major = i % 5 === 0
          const r2 = 47
          const r1 = major ? 38 : 41.5
          return (
            <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * r2} y2={-Math.cos(a) * r2}
              strokeWidth={major ? 1.4 : 1.1} data-on={i <= lit && v > 0}
              style={{ transitionDelay: `calc(${i} * var(--stagger))` }}
              className="stroke-[var(--track)] transition-[stroke] duration-[var(--dur)] data-[on=true]:stroke-[var(--ink)]" />
          )
        })}
      </svg>
      <div className="relative flex flex-col items-center">
        <span className="t-readout">{display ?? Math.round(v)}</span>
        {unit && <span className="t-caption text-[color:var(--ink-2)]">{unit}</span>}
      </div>
    </div>
  )
}
