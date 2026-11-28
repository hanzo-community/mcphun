// Google Fonts, shipped as woff2 next to this file (the preview blocks external stylesheets) and registered with
// the FontFace API only when a face is chosen, so switching faces costs one small download.
import { useEffect, useState } from 'react'
import geistMono from './fonts/GeistMono-var.woff2'
import jetbrains from './fonts/JetBrainsMono-var.woff2'
import plexMono400 from './fonts/IBMPlexMono-400.woff2'
import plexMono500 from './fonts/IBMPlexMono-500.woff2'
import spaceGrotesk from './fonts/SpaceGrotesk-var.woff2'
import instrument from './fonts/InstrumentSerif-400.woff2'
import instrumentItalic from './fonts/InstrumentSerif-400i.woff2'
import geist from './fonts/Geist-var.woff2'
import inter from './fonts/Inter-var.woff2'
import plexSans from './fonts/IBMPlexSans-var.woff2'

type Face = { url: string; weight: string; style?: string }
export type FontDef = { family: string; kind: 'mono' | 'sans' | 'serif'; faces: Face[]; weights: number[]; fallback: string; note: string }

const MONO_FB = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace'
const SANS_FB = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
const SERIF_FB = 'ui-serif, Georgia, "Times New Roman", serif'

export const DISPLAY_FONTS: FontDef[] = [
  { family: 'Geist Mono', kind: 'mono', faces: [{ url: geistMono, weight: '100 900' }], weights: [300, 400, 500, 600, 700], fallback: MONO_FB, note: 'Slashed zero, flagged one, even widths: it measures.' },
  { family: 'JetBrains Mono', kind: 'mono', faces: [{ url: jetbrains, weight: '100 800' }], weights: [300, 400, 500, 600, 700], fallback: MONO_FB, note: 'Taller x-height, rounder; a friendlier instrument.' },
  { family: 'IBM Plex Mono', kind: 'mono', faces: [{ url: plexMono400, weight: '400' }, { url: plexMono500, weight: '500' }], weights: [400, 500], fallback: MONO_FB, note: 'Engineered and archival, with a little more grain.' },
  { family: 'Space Grotesk', kind: 'sans', faces: [{ url: spaceGrotesk, weight: '300 700' }], weights: [300, 400, 500, 600, 700], fallback: SANS_FB, note: 'A grotesk with monospace bones, for a softer brand.' },
  { family: 'Instrument Serif', kind: 'serif', faces: [{ url: instrument, weight: '400' }, { url: instrumentItalic, weight: '400', style: 'italic' }], weights: [400], fallback: SERIF_FB, note: 'A condensed editorial serif, for a quieter, literary brand.' },
]
export const BODY_FONTS: FontDef[] = [
  { family: 'Geist', kind: 'sans', faces: [{ url: geist, weight: '100 900' }], weights: [300, 400, 500, 600, 700], fallback: SANS_FB, note: 'Geist Mono’s sans sibling: same skeleton, built for reading.' },
  { family: 'Inter', kind: 'sans', faces: [{ url: inter, weight: '100 900' }], weights: [300, 400, 500, 600, 700], fallback: SANS_FB, note: 'Neutral and dense; disappears into long reading.' },
  { family: 'IBM Plex Sans', kind: 'sans', faces: [{ url: plexSans, weight: '100 700' }], weights: [300, 400, 500, 600, 700], fallback: SANS_FB, note: 'Plex’s sans, with the same engineered detail.' },
  { family: 'Geist Mono', kind: 'mono', faces: [{ url: geistMono, weight: '100 900' }], weights: [300, 400, 500, 600, 700], fallback: MONO_FB, note: 'All mono, all the time: the purest expression of the brand.' },
]

export const fontDef = (list: FontDef[], family: string) => list.find(f => f.family === family) ?? list[0]
export const stack = (f: FontDef) => `"${f.family}", ${f.fallback}`

const loaded = new Map<string, Promise<unknown>>()
function load(f: FontDef) {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return Promise.resolve()
  const key = f.family
  if (!loaded.has(key)) {
    loaded.set(key, Promise.all(f.faces.map(face => {
      const ff = new FontFace(f.family, `url(${new URL(face.url, document.baseURI).href}) format("woff2")`, { weight: face.weight, style: face.style ?? 'normal', display: 'swap' })
      document.fonts.add(ff)
      return ff.load().catch(() => undefined)
    })))
  }
  return loaded.get(key)!
}

/** Loads the chosen faces; returns a counter that bumps when they arrive (so measured text can re-measure). */
export function useBrandFonts(display: FontDef, body: FontDef) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    Promise.all([load(display), load(body)]).then(() => { if (live) setTick(t => t + 1) })
    return () => { live = false }
  }, [display.family, body.family])
  return tick
}
