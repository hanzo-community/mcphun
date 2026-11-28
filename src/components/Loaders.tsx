// Loaders: ten indeterminate indicators in the kit's language (ticks, squares, mono, ink only).
// Everything animates with CSS keyframes read from --spin, so one token sets the tempo, `speed` scales it per
// instance, and reduced motion / `paused` freeze each loader on a still frame that still reads as busy.
// Colour is currentColor (track = 16% of it), so a loader works on ink buttons and toasts as well as paper.
import { useEffect, useId, useState, type CSSProperties } from 'react'
import { useKit } from '../lib/tokens'

export type LoaderVariant = 'blocks' | 'sweep' | 'classic' | 'dial' | 'trace' | 'grid' | 'bars' | 'scan' | 'dots' | 'terminal'
/** 'arc' was the signature before Blocks replaced it; it still resolves (to Blocks) so saved settings keep working. */
export type LoaderInput = LoaderVariant | 'arc'

export const LOADERS: { id: LoaderVariant; name: string; use: string; reads: string; sizes: string }[] = [
  { id: 'blocks', name: 'Blocks', use: 'Long, signature waits: copying, exporting, syncing a volume.', reads: 'A hairline grid whose blocks are hatched in one at a time, then released in the same order.', sizes: '16–160 px' },
  { id: 'sweep', name: 'Sweep', use: 'Indeterminate work in a panel, with room for a value inside.', reads: 'A comet sweeping a ring of ticks.', sizes: '32–160 px' },
  { id: 'classic', name: 'Classic', use: 'Buttons, inline text, anything from 12 to 24 px.', reads: 'Twelve ticks with a fading trail, stepping round.', sizes: '12–32 px' },
  { id: 'dial', name: 'Dial', use: 'Queued or scheduled work: waiting for a slot or a time.', reads: 'A clock hand stepping round twelve marks.', sizes: '16–96 px' },
  { id: 'trace', name: 'Trace', use: 'A card, image or panel loading in place.', reads: 'A segment running round a square.', sizes: '16–96 px' },
  { id: 'grid', name: 'Grid', use: 'Computing, indexing, hashing: work with many parts.', reads: 'A 3 × 3 matrix lit in turn.', sizes: '16–64 px' },
  { id: 'bars', name: 'Bars', use: 'Streaming and network activity.', reads: 'Five meters rising and falling.', sizes: '16–64 px' },
  { id: 'scan', name: 'Scan', use: 'Inside rows and bars, where a circle would not fit.', reads: 'A lit window bouncing along a row of ticks.', sizes: '8–48 px high' },
  { id: 'dots', name: 'Dots', use: 'Waiting on someone else: connecting, typing, handing off.', reads: 'Three squares lit in sequence.', sizes: '8–32 px' },
  { id: 'terminal', name: 'Terminal', use: 'Logs, command output and inline mono text.', reads: 'An ASCII bar bouncing between brackets.', sizes: 'Text sizes' },
]

/** Cycle length per variant, as a multiple of --spin. */
const PERIOD: Record<LoaderVariant, number> = {
  blocks: 2, sweep: 1, classic: 1, dial: 2.4, trace: 1.5, grid: 1.1, bars: 0.9, scan: 1.4, dots: 1.2, terminal: 1,
}

/** Inline animation that reads the loader's period (--ld) and play state (--lp). delay is a fraction of the cycle. */
function anim(name: string, delay = 0, timing = 'linear', extra = ''): CSSProperties {
  return {
    animation: `${name} var(--ld) ${timing} calc(var(--ld) * ${(-delay).toFixed(4)}) infinite ${extra}`,
    animationPlayState: 'var(--lp)',
  }
}

/* ---- Blocks: the signature. A hairline grid, its blocks hatched in one at a time ----------------------- */
// Drawn like the kit's own cell grid: one hairline at the kit's line width (--bw) splits a 4 x 4 square, and a copied
// block is filled with 1 px hatching at 45 degrees, aligned across the whole grid so neighbouring blocks read as
// one filled region, as on a technical drawing. Blocks are taken in reading order, one per step: an ink outline
// while the block is written, hatched once it is verified, then released in the same order, so the grid is never
// empty and never full for long. No solid fills, no second line weight. Sizes snap to whole pixels; under 24 px the
// grid drops to 3 x 3. The still frame (paused, reduced motion) is ten blocks in.
function Blocks({ size }: { size: number }) {
  const kit = useKit()
  const pid = `kit-hatch-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const bw = Math.max(1, Math.round(kit.p?.lineWidth ?? 1))
  const g = size < 24 ? 3 : 4
  const n = g * g
  const step = Math.max(3, Math.floor((size - bw) / g))
  const box = step * g + bw
  const pitch = size < 32 ? 3 : 4
  // A 1 px clear channel keeps the hatching off the grid lines, so every hairline stays continuous.
  const inset = bw + (step >= 10 ? 1 : 0)
  const name = `kit-blocks-${n}`
  const head = (100 / (2 * n)).toFixed(3)
  const keyframes = `@keyframes ${name}-head{0%{opacity:1}${head}%,100%{opacity:0}}@keyframes ${name}-fill{0%{opacity:0}${head}%{opacity:1}50%,100%{opacity:0}}`
  const still = 0.3
  const half = bw / 2
  const lines = Array.from({ length: g + 1 }, (_, i) => i * step + half)
  return (
    <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <style>{keyframes}</style>
      <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="block overflow-visible">
        <defs>
          {/* One hatch for the whole grid (user space), so neighbouring blocks read as one filled region. */}
          <pattern id={pid} patternUnits="userSpaceOnUse" width={pitch} height={pitch} patternTransform="rotate(45)">
            <line x1={0.5} y1={0} x2={0.5} y2={pitch} stroke="currentColor" strokeWidth={1} />
          </pattern>
        </defs>
        <g stroke="var(--ld-off)" strokeWidth={bw} shapeRendering="crispEdges">
          {lines.map(at => <line key={`v${at}`} x1={at} y1={0} x2={at} y2={box} />)}
          {lines.map(at => <line key={`h${at}`} x1={0} y1={at} x2={box} y2={at} />)}
        </g>
        {Array.from({ length: n }, (_, k) => {
          const x = (k % g) * step, y = Math.floor(k / g) * step
          const d = (((still - k / (2 * n)) % 1) + 1) % 1
          return (
            <g key={k}>
              <rect x={x + inset} y={y + inset} width={step + bw - inset * 2} height={step + bw - inset * 2} fill={`url(#${pid})`}
                style={anim(`${name}-fill`, d, 'steps(1, end)')} />
              <rect x={x + half} y={y + half} width={step} height={step} fill="none" stroke="currentColor" strokeWidth={bw} shapeRendering="crispEdges"
                style={anim(`${name}-head`, d, 'steps(1, end)')} />
            </g>
          )
        })}
      </svg>
    </span>
  )
}

/* ---- Sweep: a comet round a ring of ticks ------------------------------------------------------------- */
// Every tick has the same stroke, never under ~1.6 px, so the tail never turns into a grey hairline, and the
// ticks keep ~6 px apart (4.4 px when tiny) so they never merge. The optional hub is drawn at the tick weight.
function Sweep({ size, ticks, center }: { size: number; ticks?: number; center: boolean }) {
  const small = size < 40
  let n = Math.max(12, ticks ?? (size < 40 ? 16 : size < 80 ? 24 : 36))
  const circ = 2 * Math.PI * 0.47 * size
  while (n > 12 && circ / n < (small ? 4.4 : 6)) n = Math.max(12, Math.round(n * 0.8))
  const r2 = 47
  const w = Math.max(small ? 7 : 2.4, ((small ? 1.9 : 1.6) * 100) / size)
  const l1 = small ? 20 : 16
  const l0 = small ? 9 : 6
  const vars = { '--l1': l1, '--l0': l0, '--w1': w, '--w0': w } as CSSProperties
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" aria-hidden className="shrink-0 overflow-visible" style={vars}>
      {Array.from({ length: n }, (_, i) => {
        const a = ((i / n) * 360 * Math.PI) / 180
        return (
          <line key={i} x1={Math.sin(a) * r2} y1={-Math.cos(a) * r2} x2={Math.sin(a) * (r2 - l1)} y2={-Math.cos(a) * (r2 - l1)}
            strokeWidth={w} strokeLinecap="butt" style={anim('kit-comet', ((n - i) % n) / n)} />
        )
      })}
      {center && size >= 32 && <circle r={small ? 10 : 9} fill="none" stroke="currentColor" strokeWidth={w} />}
    </svg>
  )
}

/* ---- Classic: twelve ticks, fading trail, stepping round ---------------------------------------------- */
function Classic({ size }: { size: number }) {
  const n = 12
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden className="shrink-0">
      <g style={anim('kit-spin', 0, `steps(${n})`)}>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2
          return (
            <line key={i} x1={Math.sin(a) * 5} y1={-Math.cos(a) * 5} x2={Math.sin(a) * 10.5} y2={-Math.cos(a) * 10.5}
              stroke="currentColor" strokeWidth={2} strokeLinecap="butt" opacity={0.12 + 0.88 * (i / (n - 1))} />
          )
        })}
      </g>
    </svg>
  )
}

/* ---- Dial: a clock hand stepping round twelve marks --------------------------------------------------- */
function Dial({ size }: { size: number }) {
  const thin = size < 32
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" aria-hidden className="shrink-0">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        const major = i % 3 === 0
        const r1 = major ? 34 : 39
        return (
          <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * 47} y2={-Math.cos(a) * 47}
            stroke={major ? 'currentColor' : 'var(--ld-off)'} strokeWidth={thin ? 7 : major ? 3.4 : 2.6} />
        )
      })}
      <g style={anim('kit-spin', 0.12, 'steps(12)')}>
        <line x1={0} y1={6} x2={0} y2={-30} stroke="currentColor" strokeWidth={thin ? 8 : 4} />
      </g>
      <rect x={-5} y={-5} width={10} height={10} fill="currentColor" />
    </svg>
  )
}

/* ---- Trace: a segment running round a square ---------------------------------------------------------- */
function Trace({ size }: { size: number }) {
  const sw = (Math.max(1.5, Math.min(3, size / 20)) * 100) / size
  const inset = sw / 2 + 1
  const box = 100 - inset * 2
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="shrink-0">
      <rect x={inset} y={inset} width={box} height={box} fill="none" stroke="var(--ld-off)" strokeWidth={sw} />
      <rect x={inset} y={inset} width={box} height={box} fill="none" stroke="currentColor" strokeWidth={sw}
        pathLength={100} strokeDasharray="22 78" style={anim('kit-trace', 0.08)} />
    </svg>
  )
}

/* ---- Grid: a 3 × 3 matrix lit clockwise round its edge ------------------------------------------------ */
const RING_ORDER: Record<number, number> = { 0: 0, 1: 1, 2: 2, 5: 3, 8: 4, 7: 5, 6: 6, 3: 7 }
function Grid({ size }: { size: number }) {
  const gap = Math.max(2, Math.round(size / 12))
  return (
    <span aria-hidden className="grid shrink-0 grid-cols-3 grid-rows-3" style={{ width: size, height: size, gap }}>
      {Array.from({ length: 9 }, (_, i) => {
        const k = RING_ORDER[i]
        return <span key={i} className="bg-current" style={k == null ? { opacity: 0.14 } : anim('kit-cell', ((8 - k) % 8) / 8)} />
      })}
    </span>
  )
}

/* ---- Bars: five meters rising and falling ------------------------------------------------------------- */
const BAR_PHASE = [0, 0.38, 0.72, 0.16, 0.55]
function Bars({ size }: { size: number }) {
  const w = Math.max(2, Math.round(size / 9))
  return (
    <span aria-hidden className="flex shrink-0 items-end justify-between" style={{ width: size, height: size }}>
      {BAR_PHASE.map((d, i) => <span key={i} className="h-full origin-bottom bg-current" style={{ width: w, ...anim('kit-eq', d, 'ease-in-out') }} />)}
    </span>
  )
}

/* ---- Scan: a lit window bouncing along a row of ticks ------------------------------------------------- */
function Scan({ size }: { size: number }) {
  const n = 12
  const pitch = Math.max(4, Math.round(size / 8))
  const w = Math.max(2, Math.round(pitch / 3))
  const width = (n - 1) * pitch + w
  return (
    <span aria-hidden className="relative block shrink-0" style={{ width, height: size }}>
      {Array.from({ length: n }, (_, i) => <span key={i} className="absolute top-0 h-full bg-[var(--ld-off)]" style={{ left: i * pitch, width: w }} />)}
      <span className="absolute inset-y-0 start-0 block" style={{ '--travel': `${(n - 3) * pitch}px`, width: 3 * pitch, ...anim('kit-scanx', 0, `steps(${n - 2}, jump-none)`, 'alternate') } as CSSProperties}>
        {[0.35, 1, 0.35].map((o, i) => <span key={i} className="absolute top-0 h-full bg-current" style={{ left: i * pitch, width: w, opacity: o }} />)}
      </span>
    </span>
  )
}

/* ---- Dots: three squares lit in sequence -------------------------------------------------------------- */
function Dots({ size }: { size: number }) {
  const d = Math.max(4, Math.round(size / 4))
  return (
    <span aria-hidden className="flex shrink-0 items-center" style={{ height: size, gap: Math.max(3, Math.round(size / 6)) }}>
      {[0, 1, 2].map(i => <span key={i} className="bg-current" style={{ width: d, height: d, ...anim('kit-dot3', ((3 - i) % 3) / 3) }} />)}
    </span>
  )
}

/* ---- Terminal: an ASCII bar bouncing between brackets ------------------------------------------------- */
const TERM_W = 6
const TERM_FRAMES = (() => {
  const at = (p: number) => `[${Array.from({ length: TERM_W }, (_, j) => (j === p || j === p + 1 ? '=' : ' ')).join('')}]`
  const fwd = Array.from({ length: TERM_W + 1 }, (_, k) => at(k - 1))
  return [...fwd, ...fwd.slice(1, -1).reverse()]
})()
const TERM_TYPE: Record<string, string> = { sm: 't-body', md: 't-heading', lg: 't-readout' }
function Terminal({ size, speed, paused }: { size: number; speed: number; paused: boolean }) {
  const kit = useKit()
  const [i, setI] = useState(3)
  const spin = kit.p?.spinSpeed ?? 1600
  const ms = (spin * PERIOD.terminal) / Math.max(0.1, speed) / TERM_FRAMES.length
  useEffect(() => {
    if (paused || !kit.moving) return
    const t = window.setInterval(() => setI(x => (x + 1) % TERM_FRAMES.length), ms)
    return () => window.clearInterval(t)
  }, [ms, paused, kit.moving])
  const tier = size >= 40 ? 'lg' : size >= 24 ? 'md' : 'sm'
  return <span aria-hidden className={`shrink-0 whitespace-pre ${TERM_TYPE[tier]}`}>{TERM_FRAMES[i]}</span>
}

export type LoaderProps = {
  variant?: LoaderInput
  /** Box height in px. */
  size?: number
  /** Multiplies the tempo: 2 is twice as fast. */
  speed?: number
  /** Accessible name; shown beside the loader when showLabel is on. */
  label?: string
  showLabel?: boolean
  paused?: boolean
  /** Sweep only: ticks round the ring, and a hub ring at the centre. */
  ticks?: number
  center?: boolean
  className?: string
}

export function Loader({ variant = 'classic', size = 24, speed = 1, label = 'Loading', showLabel = false, paused = false, ticks, center, className = '' }: LoaderProps) {
  const asked = variant === 'arc' ? 'blocks' : variant
  const v = (PERIOD[asked] ? asked : 'classic') as LoaderVariant
  const style = {
    '--ld': `calc(var(--spin) * ${PERIOD[v]} / ${Math.max(0.1, speed)})`,
    '--lp': paused ? 'paused' : 'var(--play)',
    '--ld-off': 'color-mix(in srgb, currentColor 16%, transparent)',
  } as CSSProperties
  return (
    <span role="status" style={style} className={`inline-flex shrink-0 items-center gap-[var(--s1)] align-middle ${className}`}>
      {v === 'blocks' && <Blocks size={size} />}
      {v === 'sweep' && <Sweep size={size} ticks={ticks} center={center ?? false} />}
      {v === 'classic' && <Classic size={size} />}
      {v === 'dial' && <Dial size={size} />}
      {v === 'trace' && <Trace size={size} />}
      {v === 'grid' && <Grid size={size} />}
      {v === 'bars' && <Bars size={size} />}
      {v === 'scan' && <Scan size={size} />}
      {v === 'dots' && <Dots size={size} />}
      {v === 'terminal' && <Terminal size={size} speed={speed} paused={paused} />}
      {showLabel ? <span className="t-label">{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  )
}

/** The small classic spinner used inside buttons and inline text. */
export function Spinner({ size = 16, label, className = '' }: { size?: number; label?: string; className?: string }) {
  if (label) return <Loader variant="classic" size={size} label={label} className={className} />
  return (
    <span aria-hidden className={`inline-flex shrink-0 ${className}`}
      style={{ '--ld': 'var(--spin)', '--lp': 'var(--play)' } as CSSProperties}>
      <Classic size={size} />
    </span>
  )
}
