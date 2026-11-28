// DitherImage: a photograph printed in the theme's ink, so a portrait sits in the kit the way its illustrations do:
// one colour, dot by dot, re-inked with Light, Ivory and Dark. Dots (a halftone whose dots grow with the shadow) or
// Bayer (an 8 × 8 ordered screen). It develops the first time it is seen, darkest dots first, and is still with
// Motion off. Where a browser will not let a canvas read the photo, the photo is shown in greyscale instead.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useKit } from '../../lib/tokens'
import { rgba } from '../../illustration/engine'
import { useInView } from './motion'

const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64)

const images = new Map<string, Promise<HTMLImageElement>>()
function load(src: string) {
  if (!images.has(src)) {
    images.set(src, new Promise((ok, fail) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => ok(img)
      img.onerror = fail
      img.src = src
    }))
  }
  return images.get(src)!
}

export function DitherImage({ src, alt, screen = 'dots', pitch = 4, contrast = 1.25, lift = 0, focus = [0.5, 0.4], className = '' }: {
  src: string
  alt: string
  screen?: 'dots' | 'bayer'
  /** Dot pitch in CSS px. */
  pitch?: number
  contrast?: number
  /** Brightens (positive) or darkens the print, -1..1. */
  lift?: number
  /** Which part of the photo stays in frame when it is cropped, 0..1 on each axis. */
  focus?: [number, number]
  className?: string
}) {
  const kit = useKit()
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [tainted, setTainted] = useState(false)
  const [size, setSize] = useState<[number, number]>([0, 0])
  const seen = useInView(box, { margin: '0px' })
  const tones = useRef<{ key: string; t: Float32Array; cols: number; rows: number } | null>(null)
  const started = useRef<number | null>(null)

  useEffect(() => {
    let live = true
    load(src).then(i => { if (live) setImg(i) }).catch(() => { if (live) setTainted(true) })
    return () => { live = false }
  }, [src])

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize([Math.round(e.contentRect.width), Math.round(e.contentRect.height)]))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Every render: re-ink (the theme may have changed) and redraw; develop on first sight.
  useEffect(() => {
    const c = canvas.current
    const [w, h] = size
    if (!c || !img || !w || !h || tainted) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const cols = Math.ceil(w / pitch), rows = Math.ceil(h / pitch)
    const key = `${src}|${cols}|${rows}|${contrast}|${lift}|${focus.join(',')}`
    if (tones.current?.key !== key) {
      // Average the photo into one tone per cell, cropped to cover the box.
      const off = document.createElement('canvas')
      off.width = cols; off.height = rows
      const o = off.getContext('2d', { willReadFrequently: true })!
      const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight)
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s
      o.imageSmoothingQuality = 'high'
      o.drawImage(img, (cols - dw) * focus[0], (rows - dh) * focus[1], dw, dh)
      let data: Uint8ClampedArray
      try { data = o.getImageData(0, 0, cols, rows).data } catch { setTainted(true); return }
      const t = new Float32Array(cols * rows)
      for (let i = 0; i < t.length; i++) {
        const l = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
        t[i] = Math.min(1, Math.max(0, ((1 - l) - 0.5) * contrast + 0.5 - lift * 0.5))
      }
      tones.current = { key, t, cols, rows }
    }
    const tn = tones.current!
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
    const g = c.getContext('2d')!
    const ink = rgba(getComputedStyle(c).color)
    g.fillStyle = `rgba(${ink[0] * 255}, ${ink[1] * 255}, ${ink[2] * 255}, ${ink[3]})`
    const draw = (develop: number) => {
      g.clearRect(0, 0, c.width, c.height)
      const cut = 1 - develop
      const p = pitch * dpr
      g.beginPath()
      for (let y = 0; y < tn.rows; y++) for (let x = 0; x < tn.cols; x++) {
        const v = tn.t[y * tn.cols + x]
        if (v <= cut) continue
        if (screen === 'bayer') {
          if (v > BAYER[(y % 8) * 8 + (x % 8)]) g.rect(x * p, y * p, p, p)
        } else {
          // Even the darkest dot stops short of its neighbours: a halftone, never a solid field.
          const r = Math.sqrt(v) * p * 0.5
          if (r < 0.35) continue
          g.moveTo(x * p + p / 2 + r, y * p + p / 2)
          g.arc(x * p + p / 2, y * p + p / 2, r, 0, Math.PI * 2)
        }
      }
      g.fill()
    }
    if (!kit.moving) { draw(1); return }
    if (!seen) { g.clearRect(0, 0, c.width, c.height); return }
    if (c.dataset.developed) { draw(1); return }
    let raf = 0
    // A render mid-way (a clock ticking elsewhere) carries on from where the print had got to.
    const t0 = started.current ??= performance.now()
    const run = (now: number) => {
      const k = Math.min(1, (now - t0) / 1600)
      draw(1 - (1 - k) ** 2)
      if (k < 1) raf = requestAnimationFrame(run)
      else c.dataset.developed = '1'
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  })

  return (
    <div ref={box} role="img" aria-label={alt} className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative'} min-w-0 overflow-hidden ${className}`}>
      {tainted
        ? <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover grayscale contrast-125" style={{ objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }} />
        : <canvas ref={canvas} aria-hidden className="absolute inset-0 block h-full w-full text-[color:var(--ink)]" />}
    </div>
  )
}
