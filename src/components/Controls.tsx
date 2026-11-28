// Selection controls. Native inputs where the platform has one (checkbox, radio, range), APG patterns for the
// rest (switch, radiogroup-as-segmented, tabs). State lives here; a prop sets the initial or forced value.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check, Minus } from 'lucide-react'
import { Icon } from './Icon'
import type { ForceState } from './Button'

const LABEL_ROW = 'group relative inline-flex min-w-0 cursor-pointer select-none gap-[var(--s1)] t-body data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-[var(--disabled)]'
const BOX =
  'grid size-[var(--s2)] shrink-0 place-items-center border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] text-[color:var(--inverse)] ' +
  'transition-[background-color,border-color] duration-[var(--dur)] ease-[var(--ease)] g-hover:border-[var(--ink)] g-focus:ring-focus ' +
  'data-[state=checked]:border-[var(--ink)] data-[state=checked]:bg-[var(--ink)] data-[state=mixed]:border-[var(--ink)] data-[state=mixed]:bg-[var(--ink)] ' +
  'data-[disabled=true]:border-dashed'

export function Checkbox({ label, defaultChecked = false, indeterminate = false, disabled, force, description, onChange }: {
  label: ReactNode; defaultChecked?: boolean; indeterminate?: boolean; disabled?: boolean; force?: ForceState; description?: string; onChange?: (v: boolean) => void
}) {
  const [checked, setChecked] = useState(defaultChecked)
  const [mixed, setMixed] = useState(indeterminate)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => setChecked(defaultChecked), [defaultChecked])
  useEffect(() => setMixed(indeterminate), [indeterminate])
  useEffect(() => { if (ref.current) ref.current.indeterminate = mixed }, [mixed])
  const state = mixed ? 'mixed' : checked ? 'checked' : 'unchecked'
  return (
    <label data-force={force} data-disabled={disabled || undefined} className={`${LABEL_ROW} ${description ? 'items-start' : 'items-center'}`}>
      <input ref={ref} type="checkbox" className="peer sr-only" checked={checked} disabled={disabled}
        onChange={e => { setMixed(false); setChecked(e.target.checked); onChange?.(e.target.checked) }} />
      <span aria-hidden data-state={state} data-disabled={disabled || undefined} className={`${BOX} rounded-[min(var(--radius),4px)] ${description ? 'mt-[var(--s-h)]' : ''}`}>
        {state === 'checked' && <Icon as={Check} size={12} />}
        {state === 'mixed' && <Icon as={Minus} size={12} />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span>{label}</span>
        {description && <span className="t-caption text-[color:var(--ink-2)]">{description}</span>}
      </span>
    </label>
  )
}

export function Radio({ name, value, label, checked, disabled, force, onSelect }: {
  name: string; value: string; label: ReactNode; checked: boolean; disabled?: boolean; force?: ForceState; onSelect: (v: string) => void
}) {
  return (
    <label data-force={force} data-disabled={disabled || undefined} className={`${LABEL_ROW} items-center`}>
      <input type="radio" className="sr-only" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onSelect(value)} />
      <span aria-hidden data-state={checked ? 'checked' : 'unchecked'} data-disabled={disabled || undefined}
        className="grid size-[var(--s2)] shrink-0 place-items-center rounded-full border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] transition-[border-color] duration-[var(--dur)] g-hover:border-[var(--ink)] g-focus:ring-focus data-[state=checked]:border-[var(--ink)] data-[disabled=true]:border-dashed">
        <span className="size-[var(--s1)] scale-0 rounded-full bg-[var(--ink)] transition-[scale] duration-[var(--dur)] ease-[var(--ease)] in-data-[state=checked]:scale-100" />
      </span>
      <span>{label}</span>
    </label>
  )
}

export function RadioGroup({ legend, options, defaultValue, disabled, direction = 'column' }: {
  legend: string; options: { value: string; label: string; disabled?: boolean }[]; defaultValue: string; disabled?: boolean; direction?: 'row' | 'column'
}) {
  const name = useId()
  const [value, setValue] = useState(defaultValue)
  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-[var(--s1)]">
      <legend className="mb-[var(--s1)] t-caption text-[color:var(--ink-2)]">{legend}</legend>
      <div className={direction === 'row' ? 'flex flex-wrap gap-x-[var(--s3)] gap-y-[var(--s1)]' : 'flex flex-col gap-[var(--s1)]'}>
        {options.map(o => (
          <Radio key={o.value} name={name} value={o.value} label={o.label} checked={value === o.value} disabled={disabled || o.disabled} onSelect={setValue} />
        ))}
      </div>
    </fieldset>
  )
}

/** Switch: 40 x 24 track, 16 px square knob, the state also written as text. */
export function Switch({ label, defaultOn = false, disabled, force, showState = true, hideLabel = false, onChange }: {
  label: string; defaultOn?: boolean; disabled?: boolean; force?: ForceState; showState?: boolean; hideLabel?: boolean; onChange?: (v: boolean) => void
}) {
  const [on, setOn] = useState(defaultOn)
  useEffect(() => setOn(defaultOn), [defaultOn])
  const id = useId()
  return (
    <div className="relative inline-flex min-w-0 items-center gap-[var(--s2)]">
      <button id={id} type="button" role="switch" aria-checked={on} disabled={disabled} data-force={force}
        onClick={() => { setOn(!on); onChange?.(!on) }}
        className="group relative h-[var(--s3)] w-[var(--s5)] shrink-0 rounded-[var(--radius)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] outline-none transition-[background-color,border-color] duration-[var(--dur)] ease-[var(--ease)] enabled:s-hover:border-[var(--ink)] s-focus:ring-focus aria-checked:border-[var(--ink)] aria-checked:bg-[var(--ink)] enabled:aria-checked:s-hover:bg-[var(--ink-hover)] disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-[var(--disabled)]">
        <span aria-hidden className="absolute start-[calc(var(--s-h)-var(--bw))] top-[calc(var(--s-h)-var(--bw))] size-[var(--s2)] rounded-[min(var(--radius),3px)] bg-[var(--ink-3)] transition-[translate,background-color] duration-[var(--dur)] ease-[var(--ease)] group-aria-checked:translate-x-[var(--s2)] group-aria-checked:bg-[var(--inverse)] rtl:group-aria-checked:-translate-x-[var(--s2)]" />
      </button>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 't-body'}>{label}</label>
      {showState && <span aria-hidden className="t-caption text-[color:var(--ink-2)]">{on ? 'On' : 'Off'}</span>}
    </div>
  )
}

function roving(e: KeyboardEvent, i: number, n: number, go: (j: number) => void, vertical = false) {
  const rtl = (e.currentTarget as HTMLElement).closest('[dir=rtl]') != null
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
  const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
  let j = -1
  if (e.key === next) j = (i + 1) % n
  else if (e.key === prev) j = (i - 1 + n) % n
  else if (e.key === 'Home') j = 0
  else if (e.key === 'End') j = n - 1
  if (j < 0) return
  e.preventDefault()
  go(j)
}

const SEG_SIZE: Record<string, string> = { sm: 'h-[var(--h-sm)] px-[var(--s2)]', md: 'h-[var(--h-md)] px-[var(--s2)] @[480px]:px-[var(--s3)]' }
// Full-width segmented controls share the width, so their items take less padding and may shrink.
const SEG_BLOCK: Record<string, string> = { sm: 'h-[var(--h-sm)] min-w-0 px-[var(--s1)]', md: 'h-[var(--h-md)] min-w-0 px-[var(--s1)]' }

/** Segmented control: a radiogroup of joined buttons; the selected one is solid ink. */
export function Segmented({ label, options, value: controlled, defaultValue, onChange, size = 'md', force, disabled, block }: {
  label: string; options: { value: string; label: string }[]; value?: string; defaultValue?: string; onChange?: (v: string) => void
  size?: 'sm' | 'md'; force?: { index: number; state: ForceState }; disabled?: boolean; block?: boolean
}) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value)
  const value = controlled ?? inner
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const select = (j: number) => { const v = options[j].value; setInner(v); onChange?.(v); refs.current[j]?.focus() }
  return (
    <div role="radiogroup" aria-label={label}
      className={`${block ? 'flex w-full' : 'inline-flex max-w-full self-start'} min-w-0 rounded-[var(--radius)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] ${disabled ? 'border-dashed opacity-[var(--disabled)]' : ''}`}>
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button key={o.value} ref={el => { refs.current[i] = el }} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} disabled={disabled}
            data-force={force?.index === i ? force.state : undefined}
            onClick={() => select(i)} onKeyDown={e => roving(e, i, options.length, select)}
            className={`relative ${block ? `flex-1 ${SEG_BLOCK[size] ?? SEG_BLOCK.md}` : SEG_SIZE[size] ?? SEG_SIZE.md} inline-flex min-w-0 items-center justify-center whitespace-nowrap t-label text-[color:var(--ink-2)] outline-none transition-[background-color,color] duration-[var(--dur)] ease-[var(--ease)] [&+&]:border-s-[length:var(--bw)] [&+&]:border-[var(--line)] enabled:s-hover:bg-[var(--fill-hover)] enabled:s-hover:text-[color:var(--ink)] s-focus:z-10 s-focus:ring-focus aria-checked:bg-[var(--ink)] aria-checked:text-[color:var(--inverse)] enabled:aria-checked:s-hover:bg-[var(--ink)] enabled:aria-checked:s-hover:text-[color:var(--inverse)] disabled:cursor-not-allowed`}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Tabs: automatic activation, arrows / Home / End, a 2 px ink bar under the selected tab. */
export function Tabs({ label, tabs, defaultIndex = 0, force, children }: {
  label: string; tabs: { label: string; count?: number }[]; defaultIndex?: number; force?: { index: number; state: ForceState }; children?: (i: number) => ReactNode
}) {
  const [sel, setSel] = useState(defaultIndex)
  const base = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const select = (j: number) => { setSel(j); refs.current[j]?.focus() }
  return (
    <div className="flex min-w-0 flex-col">
      <div role="tablist" aria-label={label} className="flex min-w-0 gap-[var(--s3)] overflow-x-auto border-b-[length:var(--bw)] border-[var(--line)] [scrollbar-width:none]">
        {tabs.map((t, i) => (
          <button key={t.label} ref={el => { refs.current[i] = el }} id={`${base}-t${i}`} type="button" role="tab" aria-selected={sel === i}
            aria-controls={`${base}-p${i}`} tabIndex={sel === i ? 0 : -1} data-force={force?.index === i ? force.state : undefined}
            onClick={() => setSel(i)} onKeyDown={e => roving(e, i, tabs.length, select)}
            className="relative -mb-[var(--bw)] inline-flex h-[var(--h-md)] shrink-0 items-center gap-[var(--s1)] whitespace-nowrap t-label text-[color:var(--ink-2)] outline-none transition-[color] duration-[var(--dur)] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:scale-x-0 after:bg-[var(--ink)] after:transition-[scale] after:duration-[var(--dur)] after:ease-[var(--ease)] s-hover:text-[color:var(--ink)] s-focus:ring-focus-inset aria-selected:text-[color:var(--ink)] aria-selected:after:scale-x-100">
            {t.label}
            {t.count != null && <span className="t-caption text-[color:var(--ink-2)]">{String(t.count).padStart(2, '0')}</span>}
          </button>
        ))}
      </div>
      {children && tabs.map((_, i) => (
        <div key={i} id={`${base}-p${i}`} role="tabpanel" aria-labelledby={`${base}-t${i}`} hidden={sel !== i} tabIndex={0}
          className="pt-[var(--s2)] outline-none s-focus:ring-focus">
          {sel === i && children(i)}
        </div>
      ))}
    </div>
  )
}

/** Ruler slider: a native range input over drawn ticks (every fifth tick long), value read out as a Label. */
export function Slider({ label, min = 0, max = 100, step = 1, defaultValue = 40, unit = '', ticks = 41, disabled, force, format, onChange }: {
  label: string; min?: number; max?: number; step?: number; defaultValue?: number; unit?: string; ticks?: number; disabled?: boolean; force?: ForceState
  format?: (v: number) => string
  onChange?: (v: number) => void
}) {
  const id = useId()
  const [v, setV] = useState(defaultValue)
  useEffect(() => setV(defaultValue), [defaultValue])
  const t = (v - min) / (max - min)
  const lit = Math.round(t * (ticks - 1))
  const shown = format ? format(v) : `${v}${unit}`
  return (
    <div className={`flex min-w-0 flex-col gap-[var(--s1)] ${disabled ? 'opacity-[var(--disabled)]' : ''}`}>
      <div className="flex items-end justify-between gap-[var(--s2)]">
        <label htmlFor={id} className="t-caption text-[color:var(--ink-2)]">{label}</label>
        <output htmlFor={id} className="t-label">{shown}</output>
      </div>
      <div data-force={force} className="group relative h-[var(--h-md)]">
        <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-[var(--s3)] items-end justify-between">
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} data-on={i <= lit} data-major={i % 5 === 0}
              className="h-[var(--s1)] w-px bg-[var(--line-strong)] transition-[background-color] duration-[var(--dur)] data-[major=true]:h-[var(--s2)] data-[on=true]:bg-[var(--ink)]" />
          ))}
        </div>
        <span aria-hidden style={{ insetInlineStart: `calc(${t} * (100% - 1px))` }}
          className="absolute bottom-0 h-[var(--h-md)] w-[2px] -translate-x-[0.5px] bg-[var(--ink)] g-hover:w-[3px] g-focus:ring-focus rtl:translate-x-[0.5px]">
          <span className="absolute -top-px start-1/2 size-[var(--s1)] -translate-x-1/2 bg-[var(--ink)] rtl:translate-x-1/2" />
        </span>
        <input id={id} type="range" min={min} max={max} step={step} value={v} disabled={disabled} aria-valuetext={shown}
          onChange={e => { setV(Number(e.target.value)); onChange?.(Number(e.target.value)) }}
          className="kit-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0 disabled:cursor-not-allowed" />
      </div>
    </div>
  )
}
