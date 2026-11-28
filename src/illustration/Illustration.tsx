// <Illustration scene="current" />: a live dither illustration that fills its box. Ink and paper come from the
// theme (--ink, --surface), so it re-inks with Light, Ivory and Dark. It renders only while on screen, holds still when
// motion is off or reduced, and prints itself in, dot by dot, the first time it appears.
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useKit } from '../lib/tokens'
import { getEngine, rgba, type View } from './engine'
import { SCENES, type SceneId } from './scenes'
import { ART_DEFAULTS, SCREENS, type Art } from './types'

export type IllustrationProps = Partial<Art> & {
  scene: SceneId
  /** Freeze the scene this many seconds in. */
  still?: number
  /** Print in on first appearance (only while motion is on). */
  reveal?: boolean
  label?: string
  className?: string
  style?: CSSProperties
  /** Params that change every frame (scroll, pointer) without a render; see useArtDriver. */
  driver?: { current: Partial<Art> | null }
}

/** Scene defaults under the given props; undefined props fall through. */
export function artOf(props: Partial<Art> & { scene: SceneId }): Art {
  const own = Object.fromEntries(Object.entries(props).filter(([k, v]) => v !== undefined && k in ART_DEFAULTS))
  return { ...ART_DEFAULTS, ...SCENES[props.scene]?.defaults, ...own } as Art
}

/** "Stipple · 2 px · round": the treatment in words, for captions. */
export function describe(a: Art) {
  const screen = SCREENS.find(s => s.id === a.screen)?.name ?? a.screen
  const parts = [screen, a.screen === 'line' || a.screen === 'tone' ? 'hairline' : `${a.pitch} px`]
  if ((a.screen === 'bayer' || a.screen === 'stipple') && a.shape !== 'square') parts.push(a.shape)
  if (a.invert) parts.push('reversed')
  if (a.plate) parts.push('plate')
  return parts.join(' · ')
}

function readColors(v: View) {
  const cs = getComputedStyle(v.canvas)
  v.ink = rgba(cs.color)
  v.paper = rgba(cs.getPropertyValue('--surface').trim() || '#ffffff')
}

export function Illustration({ still, reveal = true, label, className = '', style, driver, ...props }: IllustrationProps) {
  const box = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  const view = useRef<View | null>(null)
  const sig = useRef('')
  const kit = useKit()
  const art = artOf(props)
  const def = SCENES[art.scene] ?? SCENES.current
  const supported = getEngine() != null

  useLayoutEffect(() => {
    const canvas = ref.current, el = box.current, eng = getEngine()
    if (!canvas || !el || !eng) return
    const v: View = {
      canvas, ctx: eng.output(canvas)!, art, moving: kit.moving, still: still ?? null, reveal,
      t: def.t0, last: 0, revealAt: 0, drawn: false, visible: false, w: 0, h: 0, dpr: 1, ink: [0, 0, 0, 1], paper: [1, 1, 1, 1],
    }
    view.current = v
    v.driver = driver
    readColors(v)
    // Colours come from CSS; if the stylesheet lands after this mount, read them again before the first draw and
    // once the page has loaded, so a reversed plate never prints on the engine's default black.
    v.refresh = () => readColors(v)
    const onLoad = () => { readColors(v); eng.kick() }
    if (document.readyState !== 'complete') window.addEventListener('load', onLoad, { once: true })
    const ro = new ResizeObserver(([e]) => {
      const cs = e.contentBoxSize?.[0]
      const dp = (e as ResizeObserverEntry & { devicePixelContentBoxSize?: ResizeObserverSize[] }).devicePixelContentBoxSize?.[0]
      const cw = cs ? cs.inlineSize : e.contentRect.width
      const ch = cs ? cs.blockSize : e.contentRect.height
      const w = Math.round(dp ? dp.inlineSize : cw * devicePixelRatio)
      const h = Math.round(dp ? dp.blockSize : ch * devicePixelRatio)
      v.dpr = cw > 0 ? w / cw : devicePixelRatio
      if (w === v.w && h === v.h) return
      // The canvas keeps its old frame, stretched, until the engine prints one at the new size.
      v.w = w; v.h = h
      eng.kick()
    })
    try { ro.observe(canvas, { box: 'device-pixel-content-box' }) } catch { ro.observe(canvas) }
    const io = new IntersectionObserver(([e]) => {
      v.visible = e.isIntersecting
      if (v.visible) eng.kick()
    }, { rootMargin: '160px' })
    io.observe(el)
    eng.add(v)
    return () => { ro.disconnect(); io.disconnect(); eng.remove(v); window.removeEventListener('load', onLoad); view.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Every render: pick up props, motion and the theme's ink, redraw only if something changed.
  useEffect(() => {
    const v = view.current
    if (!v) return
    v.driver = driver
    readColors(v)
    const next = JSON.stringify([art, kit.moving, still ?? null, reveal, v.ink, v.paper])
    if (next === sig.current) return
    if (v.art.scene !== art.scene) v.t = def.t0
    sig.current = next
    v.art = art
    v.moving = kit.moving
    v.still = still ?? null
    v.reveal = reveal
    getEngine()?.kick()
  })

  return (
    <div ref={box} role="img" aria-label={label ?? `${def.name}: ${def.blurb}`} style={style}
      className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative'} min-w-0 overflow-hidden ${supported ? '' : 'hatch'} ${className}`}>
      <canvas ref={ref} aria-hidden className="absolute inset-0 block h-full w-full text-[color:var(--ink)]" />
    </div>
  )
}
