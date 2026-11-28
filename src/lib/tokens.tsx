// Params -> CSS custom properties. Components only ever read var(--*), so no param needs a runtime class name.
// Colour variables are written per theme scope (KitRoot, ThemeScope); everything else once on the root.
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { FONT_STACKS } from './fonts'
import { typeVars, type Density } from './type'
import type { TokenParams } from './defaults'
import './fonts'

export type ThemeName = 'light' | 'ivory' | 'dark'
/** Every theme, in switcher order, with how it reads. */
export const THEMES: { id: ThemeName; label: string; reads: string }[] = [
  { id: 'light', label: 'Light', reads: 'Neutral white paper and a near-black ink. For dense data screens.' },
  { id: 'ivory', label: 'Ivory', reads: 'Warm ivory paper and a brown-black ink. For long reading and calm dashboards.' },
  { id: 'dark', label: 'Dark', reads: 'Graphite paper and a warm white ink. For low light and long sessions.' },
]
export const themeLabel = (t: ThemeName) => THEMES.find(x => x.id === t)?.label ?? t
export type Palette = {
  canvas: string; surface: string; ink: string; ink2: string; ink3: string; line: string
  lineStrong: string; track: string; positive: string; caution: string; critical: string
}

export function paletteOf(p: TokenParams, t: ThemeName): Palette {
  if (t === 'dark') {
    return {
      canvas: p.canvasDark, surface: p.surfaceDark, ink: p.inkDark, ink2: p.ink2Dark, ink3: p.ink3Dark, line: p.lineDark,
      lineStrong: p.lineStrongDark, track: p.trackDark, positive: p.positiveDark, caution: p.cautionDark, critical: p.criticalDark,
    }
  }
  return t === 'ivory'
    ? {
        canvas: p.canvasIvory, surface: p.surfaceIvory, ink: p.inkIvory, ink2: p.ink2Ivory, ink3: p.ink3Ivory, line: p.lineIvory,
        lineStrong: p.lineStrongIvory, track: p.trackIvory, positive: p.positiveIvory, caution: p.cautionIvory, critical: p.criticalIvory,
      }
    : {
        canvas: p.canvasLight, surface: p.surfaceLight, ink: p.inkLight, ink2: p.ink2Light, ink3: p.ink3Light, line: p.lineLight,
        lineStrong: p.lineStrongLight, track: p.trackLight, positive: p.positiveLight, caution: p.cautionLight, critical: p.criticalLight,
      }
}

const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`

/** scheme: what native controls and scrollbars should draw for this palette. */
export function themeVars(c: Palette, p: TokenParams, scheme: 'light' | 'dark' = 'light'): CSSProperties {
  return {
    colorScheme: scheme,
    '--canvas': c.canvas, '--surface': c.surface, '--ink': c.ink, '--ink-2': c.ink2, '--ink-3': c.ink3,
    '--line': c.line, '--line-strong': c.lineStrong, '--track': c.track,
    '--positive': c.positive, '--caution': c.caution, '--critical': c.critical,
    '--inverse': c.surface, '--ring': c.ink,
    '--fill-hover': mix(c.ink, p.hoverTint, c.surface),
    '--fill-active': mix(c.ink, p.pressTint, c.surface),
    '--fill-canvas-hover': mix(c.ink, p.hoverTint, c.canvas),
    '--ink-hover': mix(c.ink, 100 - p.hoverTint * 4, c.surface),
    '--ink-active': mix(c.ink, 100 - p.pressTint * 3, c.surface),
    '--positive-soft': mix(c.positive, 8, c.surface),
    '--caution-soft': mix(c.caution, 8, c.surface),
    '--critical-soft': mix(c.critical, 7, c.surface),
    '--critical-soft-2': mix(c.critical, 14, c.surface),
    '--inverse-2': mix(c.surface, 68, c.ink),
    '--inverse-track': mix(c.surface, 22, c.ink),
    '--inverse-line': mix(c.surface, 16, c.ink),
    '--overlay': mix(c.canvas, 78, 'transparent'),
    '--hatch': mix(c.ink, 10, 'transparent'),
    '--grid-line': mix(c.critical, Math.round(p.gridOpacity * 100), 'transparent'),
    '--grid-col': mix(c.critical, Math.round(p.gridOpacity * 45), 'transparent'),
  } as CSSProperties
}

const EASINGS: Record<string, string> = {
  out: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  linear: 'linear',
  snap: 'cubic-bezier(0.9, 0, 0.1, 1)',
}

export function baseVars(p: TokenParams, moving: boolean, density: Density = 'comfortable'): CSSProperties {
  const u = p.unit
  const px = (n: number) => `${n}px`
  return {
    '--u': px(u), '--s-h': px(u / 2),
    '--s1': px(u), '--s2': px(u * 2), '--s3': px(u * 3), '--s4': px(u * 4), '--s5': px(u * 5),
    '--s6': px(u * 6), '--s8': px(u * 8), '--s10': px(u * 10), '--s12': px(u * 12),
    '--h-xs': px(u * 3), '--h-sm': px(u * 4), '--h-md': px(u * 5), '--h-lg': px(u * 6),
    '--bw': px(p.lineWidth), '--radius': px(p.radius),
    '--icon': px(p.iconSize),
    '--font': FONT_STACKS[p.fontFamily] ?? FONT_STACKS.geist,
    '--fw': p.fontWeight, '--fw-micro': Math.min(600, p.fontWeight + 100),
    '--track-label': `${p.labelTracking}em`,
    '--case-label': p.uppercaseLabels ? 'uppercase' : 'none',
    '--numeric': p.slashedZero ? 'tabular-nums slashed-zero' : 'tabular-nums',
    ...typeVars(p.textScale, density),
    '--tick-w': px(p.tickWidth), '--tick-h': px(p.tickHeight),
    '--dur': moving ? `${p.duration}ms` : '0ms',
    '--dur-slow': moving ? `${Math.round(p.duration * 1.75)}ms` : '0ms',
    '--ease': EASINGS[p.easing] ?? EASINGS.out,
    '--press': moving ? p.pressScale : 1,
    '--play': moving ? 'running' : 'paused',
    '--spin': `${p.spinSpeed}ms`,
    '--stagger': moving ? `${p.tickStagger}ms` : '0ms',
    '--ring-w': px(p.ringWidth), '--ring-off': px(p.ringOffset), '--ring-style': p.ringStyle,
    '--disabled': p.disabledOpacity,
    '--page-w': px(p.pageWidth), '--page-pad': px(p.pagePadding),
  } as CSSProperties
}

export function useMedia(query: string) {
  const [on, setOn] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query)
    const f = () => setOn(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [query])
  return on
}

type Kit = { iconStroke: number; iconSize: number; moving: boolean; theme: ThemeName; tickCount: number; gaugeTicks: number; gaugeArc: number; p: TokenParams | null }
const KitContext = createContext<Kit>({ iconStroke: 1.25, iconSize: 16, moving: true, theme: 'light', tickCount: 48, gaugeTicks: 22, gaugeArc: 200, p: null })
export const useKit = () => useContext(KitContext)

/** Root of every variant: tokens, theme, direction, text scale, debug outline, optional grid overlay.
 *  min-w-0: Forge's fill canvas is a grid, and a grid item would otherwise grow to its min-content width. */
/** density: 'compact' sets the type roles tighter for product screens (see Density in lib/type). */
export function KitRoot({ p, theme, density = 'comfortable', children, className = '' }: { p: TokenParams; theme: ThemeName; density?: Density; children: ReactNode; className?: string }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const moving = p.motion && !(p.respectReducedMotion && reduced)
  const style = { ...baseVars(p, moving, density), ...themeVars(paletteOf(p, theme), p, theme === 'dark' ? 'dark' : 'light') } as CSSProperties
  const kit: Kit = { iconStroke: p.iconStroke, iconSize: p.iconSize, moving, theme, tickCount: p.tickCount, gaugeTicks: p.gaugeTicks, gaugeArc: p.gaugeArc, p }
  return (
    <KitContext.Provider value={kit}>
      <div data-theme={theme} dir={p.dir} style={style}
        className={`kit-root relative min-h-dvh w-full min-w-0 bg-[var(--canvas)] text-[color:var(--ink)] ${p.outline ? 'kit-outline' : ''} ${className}`}>
        {children}
        {p.showGrid && <GridOverlay kind={p.gridKind} />}
      </div>
    </KitContext.Provider>
  )
}

/** A nested scope with another theme's colour tokens (both themes side by side). Reads params from the root. */
export function ThemeScope({ p: own, theme, children, className = '' }: { p?: TokenParams; theme: ThemeName; children: ReactNode; className?: string }) {
  const parent = useKit()
  const p = own ?? parent.p
  if (!p) return <>{children}</>
  return (
    <KitContext.Provider value={{ ...parent, theme }}>
      <div data-theme={theme} style={themeVars(paletteOf(p, theme), p, theme === 'dark' ? 'dark' : 'light')} className={`text-[color:var(--ink)] ${className}`}>
        {children}
      </div>
    </KitContext.Provider>
  )
}

function GridOverlay({ kind }: { kind: string }) {
  const rows = kind !== 'columns'
  const cols = kind !== 'baseline'
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">
      {rows && (
        <div className="absolute inset-0 [background-image:linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] [background-size:100%_var(--u)]" />
      )}
      {cols && (
        <div className="absolute inset-y-0 left-1/2 grid w-[min(100%,var(--page-w,1200px))] -translate-x-1/2 grid-cols-12 gap-[var(--s3)] px-[var(--page-pad,48px)]">
          {Array.from({ length: 12 }, (_, i) => <div key={i} className="bg-[var(--grid-col)]" />)}
        </div>
      )}
    </div>
  )
}
