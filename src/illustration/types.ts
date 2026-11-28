import type { SceneId } from './scenes'

/** bayer: ordered 8 × 8 matrix · stipple: blue noise · halftone: 45° dot screen · hatch: hairline engraving ·
 *  line: a hard 1-bit cut with smooth edges · tone: the field before any screen (for explaining, not for use). */
export type Screen = 'bayer' | 'stipple' | 'halftone' | 'hatch' | 'line' | 'tone'
export type Shape = 'square' | 'pixel' | 'round'
/** Which part of the frame dissolves to paper, so words can sit on it. */
export type Fade = 'none' | 'left' | 'right' | 'top' | 'bottom' | 'center' | 'edges'

export type Art = {
  scene: SceneId
  screen: Screen
  /** Dot, screen or line pitch in CSS px. */
  pitch: number
  shape: Shape
  /** Light out of ink instead of ink on paper. */
  invert: boolean
  /** The pale ground some scenes sit on. */
  plate: boolean
  contrast: number
  level: number
  detail: number
  density: number
  aux: number
  /** 1 = the scene's own tempo. */
  speed: number
  seed: number
  zoom: number
  x: number
  y: number
  fade: Fade
  fadeAmount: number
  fps: number
}

export const ART_DEFAULTS: Art = {
  scene: 'current', screen: 'stipple', pitch: 2, shape: 'square', invert: false, plate: false,
  contrast: 0, level: 0, detail: 0.5, density: 0.5, aux: 0, speed: 1, seed: 1,
  zoom: 1, x: 0, y: 0, fade: 'none', fadeAmount: 0.5, fps: 30,
}

export const SCREENS: { id: Screen; name: string; reads: string }[] = [
  { id: 'bayer', name: 'Bayer', reads: 'An 8 × 8 ordered matrix. Even, mechanical, 64 tones; the crosshatch of an old screen.' },
  { id: 'stipple', name: 'Stipple', reads: 'Blue noise. Dots placed as evenly as possible without a pattern; reads as hand stippling.' },
  { id: 'halftone', name: 'Halftone', reads: 'A 45° screen of round dots that grow with the tone, like newsprint.' },
  { id: 'hatch', name: 'Hatch', reads: 'Hairlines at 45°, then crossed at 135° for the darkest tones. Every line is one pixel.' },
  { id: 'line', name: 'Line', reads: 'A hard cut at half tone with smooth edges. For scenes drawn in lines.' },
  { id: 'tone', name: 'Tone', reads: 'The field before any screen. Shown to explain the pipeline; never shipped.' },
]
