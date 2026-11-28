// Presentation parts for the illustration kit: a plate with printer's crop marks and a treatment line, the lab
// (one scene with every control beside it and the props it adds up to), and the library cards.
import { useState, type ReactNode } from 'react'
import { ArrowRight, RefreshCw, RotateCcw, Shuffle } from 'lucide-react'
import { Button } from '../components/Button'
import { Segmented, Slider, Switch } from '../components/Controls'
import { Select } from '../components/Fields'
import { Icon } from '../components/Icon'
import { useDocs } from '../docs/context'
import { numberOf } from '../docs/Shell'
import { artOf, describe, Illustration } from './Illustration'
import { SCENE_IDS, SCENES, type SceneId } from './scenes'
import { SCREENS, type Art, type Shape } from './types'

type ArtIn = Partial<Art> & { scene: SceneId }

/** Printer's crop marks just outside the corners of the box they sit in. Decorative. */
export function CropMarks() {
  const m = 'absolute bg-[var(--line-strong)]'
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <span className={`${m} -top-px -start-[var(--s2)] h-px w-[var(--s1)]`} /><span className={`${m} -top-[var(--s2)] -start-px h-[var(--s1)] w-px`} />
      <span className={`${m} -top-px -end-[var(--s2)] h-px w-[var(--s1)]`} /><span className={`${m} -top-[var(--s2)] -end-px h-[var(--s1)] w-px`} />
      <span className={`${m} -bottom-px -start-[var(--s2)] h-px w-[var(--s1)]`} /><span className={`${m} -bottom-[var(--s2)] -start-px h-[var(--s1)] w-px`} />
      <span className={`${m} -bottom-px -end-[var(--s2)] h-px w-[var(--s1)]`} /><span className={`${m} -bottom-[var(--s2)] -end-px h-[var(--s1)] w-px`} />
    </span>
  )
}

/** One illustration at a fixed ratio with crop marks and, under it, its name and treatment. */
export function Plate({ art, ratio = '16 / 9', caption, note, className = '', still, children }: {
  art: ArtIn; ratio?: string; caption?: ReactNode; note?: ReactNode; className?: string; still?: number; children?: ReactNode
}) {
  const a = artOf(art)
  return (
    <figure className={`m-0 flex min-w-0 flex-col gap-[var(--s2)] ${className}`}>
      <div className="relative" style={{ aspectRatio: ratio }}>
        <Illustration {...a} still={still} className="absolute inset-0" />
        <CropMarks />
        {children}
      </div>
      <figcaption className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-[var(--s2)] gap-y-[var(--s-h)]">
        <span className="t-label">{caption ?? SCENES[a.scene].name}</span>
        <span className="t-caption text-[color:var(--ink-2)]">{note ?? describe(a)}</span>
      </figcaption>
    </figure>
  )
}

/** A row of plates that wraps by container width. */
export function Plates({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = { 2: '@[720px]:grid-cols-2', 3: '@[640px]:grid-cols-2 @[960px]:grid-cols-3', 4: '@[560px]:grid-cols-2 @[880px]:grid-cols-4' }[cols]
  return <div className={`grid w-full gap-x-[var(--s4)] gap-y-[var(--s4)] ${c}`}>{children}</div>
}

const SHAPES: { value: Shape; label: string }[] = [{ value: 'square', label: 'Square' }, { value: 'pixel', label: 'Pixel' }, { value: 'round', label: 'Round' }]

/** The scene with every control beside it. Changes stay here; Reset returns to the scene's own treatment. */
export function Lab({ scene }: { scene: SceneId }) {
  const def = SCENES[scene]
  const base = artOf({ scene })
  const [a, setA] = useState<Art>(base)
  const [ver, setVer] = useState(0)
  const [play, setPlay] = useState(0)
  const set = (patch: Partial<Art>) => setA(x => ({ ...x, ...patch }))
  const dotted = a.screen === 'bayer' || a.screen === 'stipple'
  const pitched = a.screen !== 'line' && a.screen !== 'tone'
  const changed = (Object.keys(a) as (keyof Art)[]).filter(k => k !== 'scene' && a[k] !== base[k])
  const code = `<Illustration scene="${scene}"${changed.map(k => typeof a[k] === 'string' ? ` ${k}="${a[k]}"` : ` ${k}={${a[k]}}`).join('')} />`
  return (
    <div className="@container min-w-0">
      <div className="grid min-w-0 border-[length:var(--bw)] border-solid border-[var(--line)] @[880px]:grid-cols-[minmax(0,1fr)_calc(var(--u)*36)]">
        <div className="relative min-h-[calc(var(--u)*40)] border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)] @[880px]:min-h-[calc(var(--u)*60)] @[880px]:border-e-[length:var(--bw)] @[880px]:border-b-0">
          <Illustration key={play} {...a} className="absolute inset-0" />
          <span className="absolute start-[var(--s2)] bottom-[var(--s2)] bg-[var(--surface)] px-[var(--s1)] py-[var(--s-h)] t-caption text-[color:var(--ink-2)] shadow-[0_0_0_var(--bw)_var(--line)]">
            {def.name} · {describe(a)}
          </span>
        </div>
        <div key={ver} className="flex min-w-0 flex-col gap-[var(--s3)] bg-[var(--surface)] p-[var(--s3)]">
          <Select label="Screen" size="sm" options={SCREENS.map(s => s.name)} defaultValue={SCREENS.find(s => s.id === a.screen)?.name}
            hint={SCREENS.find(s => s.id === a.screen)?.reads}
            onChange={v => set({ screen: SCREENS.find(s => s.name === v)?.id ?? a.screen })} />
          {pitched && <Slider label={a.screen === 'halftone' ? 'Screen pitch' : a.screen === 'hatch' ? 'Line spacing' : 'Dot pitch'} min={1} max={8} step={1} ticks={29} unit=" px" defaultValue={a.pitch} onChange={v => set({ pitch: v })} />}
          {dotted && (
            <div className="flex flex-col gap-[var(--s1)]">
              <span className="t-caption text-[color:var(--ink-2)]">Dot</span>
              <Segmented label="Dot shape" size="sm" block value={a.shape} onChange={v => set({ shape: v as Shape })} options={SHAPES} />
            </div>
          )}
          <Slider label={def.params.detail} min={0} max={100} ticks={21} defaultValue={Math.round(a.detail * 100)} onChange={v => set({ detail: v / 100 })} />
          <Slider label={def.params.density} min={0} max={100} ticks={21} defaultValue={Math.round(a.density * 100)} onChange={v => set({ density: v / 100 })} />
          <Slider label="Tempo" min={0} max={300} step={25} ticks={13} defaultValue={Math.round(a.speed * 100)} format={v => `${(v / 100).toFixed(2)}×`} onChange={v => set({ speed: v / 100 })} />
          <div className="flex flex-col gap-[var(--s1)]">
            <Switch label="Reversed" defaultOn={a.invert} onChange={v => set({ invert: v })} />
            <Switch label="Plate" defaultOn={a.plate} onChange={v => set({ plate: v })} />
            {def.params.aux && <Switch label={def.params.aux} defaultOn={a.aux > 0.5} onChange={v => set({ aux: v ? 1 : 0 })} />}
          </div>
          <div className="mt-auto flex flex-wrap gap-[var(--s1)] pt-[var(--s1)]">
            <Button size="sm" icon={Shuffle} onClick={() => set({ seed: a.seed + 1 })}>Seed {String(a.seed).padStart(2, '0')}</Button>
            <Button size="sm" icon={RefreshCw} onClick={() => setPlay(n => n + 1)}>Print in</Button>
            <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => { setA(base); setVer(n => n + 1) }}>Reset</Button>
          </div>
        </div>
      </div>
      <pre className="m-0 overflow-x-auto border-[length:var(--bw)] border-t-0 border-solid border-[var(--line)] bg-[var(--canvas)] px-[var(--s3)] py-[var(--s2)] t-code text-[color:var(--ink-2)]"><code>{code}</code></pre>
    </div>
  )
}

const KINDS = [{ value: 'all', label: 'All' }, { value: 'field', label: 'Fields' }, { value: 'object', label: 'Objects' }]

/** Every illustration as a live card that opens its page, filtered to fields or objects. */
export function Library({ ids = SCENE_IDS }: { ids?: SceneId[] }) {
  const { pages, go } = useDocs()
  const [kind, setKind] = useState('all')
  const shown = ids.filter(id => kind === 'all' || SCENES[id].kind === kind)
  return (
    <div className="@container flex min-w-0 flex-col gap-[var(--s3)]">
    <div className="flex flex-wrap items-center justify-between gap-[var(--s2)]">
      <Segmented label="Kind" size="sm" value={kind} onChange={setKind} options={KINDS.map(k => ({ ...k, label: `${k.label} ${String(k.value === 'all' ? ids.length : ids.filter(id => SCENES[id].kind === k.value).length).padStart(2, '0')}` }))} />
      <span className="t-caption text-[color:var(--ink-2)]">Fields fill any frame · Objects sit in one</span>
    </div>
    <ul className="grid min-w-0 gap-[var(--s2)] @[560px]:grid-cols-2 @[880px]:grid-cols-3">
      {shown.map(id => {
        const def = SCENES[id]
        return (
          <li key={id} className="relative flex min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] transition-[border-color] duration-[var(--dur)] has-[>button:hover]:border-[var(--ink)]">
            <div className="relative aspect-[4/3] border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)]">
              <Illustration scene={id} className="absolute inset-0" />
            </div>
            <div className="flex flex-col gap-[var(--s1)] p-[var(--s3)]">
              <span className="flex items-baseline justify-between gap-[var(--s2)]">
                <span className="flex items-baseline gap-[var(--s2)]"><span className="t-code text-[color:var(--ink-2)]">{numberOf(pages, id)}</span><span className="t-label">{def.name}</span></span>
                <Icon as={ArrowRight} size={14} className="text-[color:var(--ink-2)] rtl:-scale-x-100" />
              </span>
              <span className="t-body text-[color:var(--ink-2)]">{def.blurb}</span>
              <span className="t-caption text-[color:var(--ink-2)]">{describe(artOf({ scene: id }))}</span>
            </div>
            <button type="button" onClick={() => go(id)} aria-label={`Open ${def.name}`} className="absolute inset-0 outline-none s-focus:ring-focus" />
          </li>
        )
      })}
    </ul>
    </div>
  )
}
