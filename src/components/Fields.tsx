// Text entry. One shell for every field: 1 px control border, focus doubles it to 2 px of ink on the inside,
// error swaps ink for critical and adds a glyph + text, disabled goes dashed on canvas.
import { useId, useState, type ReactNode } from 'react'
import { ChevronDown, CircleAlert, Minus, Plus, Search, X } from 'lucide-react'
import { Icon, type IconType } from './Icon'
import { Kbd } from './Display'
import type { ForceState } from './Button'

type FieldState = 'normal' | 'invalid' | 'disabled' | 'readonly'
const SHELL =
  'flex min-w-0 items-center rounded-[var(--radius)] border-[length:var(--bw)] bg-[var(--surface)] text-[color:var(--ink)] ' +
  'transition-[border-color,box-shadow,background-color] duration-[var(--dur)] ease-[var(--ease)]'
const STATE: Record<FieldState, string> = {
  normal: 'border-solid border-[var(--line-strong)] s-hover:border-[var(--ink-2)] s-within:border-[var(--ink)] s-within:[box-shadow:inset_0_0_0_var(--bw)_var(--ink)]',
  invalid: 'border-solid border-[var(--critical)] s-within:[box-shadow:inset_0_0_0_var(--bw)_var(--critical)]',
  disabled: 'cursor-not-allowed border-dashed border-[var(--line-strong)] bg-[var(--canvas)] text-[color:var(--ink-3)]',
  readonly: 'border-solid border-[var(--line)] bg-[var(--canvas)] s-within:border-[var(--ink-2)]',
}
const HEIGHT: Record<string, string> = {
  sm: 'h-[var(--h-sm)]',
  md: 'h-[var(--h-md)]',
  lg: 'h-[var(--h-lg)]',
}
const PAD: Record<string, string> = {
  sm: 'gap-[var(--s1)] px-[var(--s1)]',
  md: 'gap-[var(--s1)] px-[var(--s2)]',
  lg: 'gap-[var(--s1)] px-[var(--s2)]',
}
/** End padding when a 24 px key cap or clear button closes the field: the same inset as above and below it. */
export const KEY_END: Record<string, string> = {
  sm: 'pe-[calc((var(--h-sm)-var(--s3))/2-var(--bw))]',
  md: 'pe-[calc((var(--h-md)-var(--s3))/2-var(--bw))]',
  lg: 'pe-[calc((var(--h-lg)-var(--s3))/2-var(--bw))]',
}
const INPUT =
  'h-full min-w-0 flex-1 bg-transparent t-body outline-none placeholder:text-[color:var(--ink-3)] disabled:cursor-not-allowed ' +
  '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-search-cancel-button]:appearance-none'

function stateOf(error?: string, disabled?: boolean, readOnly?: boolean): FieldState {
  return disabled ? 'disabled' : error ? 'invalid' : readOnly ? 'readonly' : 'normal'
}

/** Label row, control, help / error row. Help and error are wired with aria-describedby by the control. */
export function FieldFrame({ id, label, hint, error, aside, required, children, className = '' }: {
  id: string; label?: string; hint?: string; error?: string; aside?: ReactNode; required?: boolean; children: ReactNode; className?: string
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-[var(--s1)] ${className}`}>
      {(label || aside) && (
        <div className="flex items-end justify-between gap-[var(--s2)]">
          {label && (
            <label htmlFor={id} className="t-caption text-[color:var(--ink-2)]">
              {label}
              {required && <span aria-hidden className="text-[color:var(--ink-3)]"> *</span>}
            </label>
          )}
          {aside && <span className="t-caption text-[color:var(--ink-2)]">{aside}</span>}
        </div>
      )}
      {children}
      {(error || hint) && (
        <p id={`${id}-help`} className={`flex items-start gap-[var(--s-h)] t-caption ${error ? 'text-[color:var(--critical)]' : 'text-[color:var(--ink-2)]'}`}>
          {error && <Icon as={CircleAlert} size={16} />}
          <span>{error ?? hint}</span>
        </p>
      )}
    </div>
  )
}

export type TextFieldProps = {
  label?: string
  placeholder?: string
  defaultValue?: string
  hint?: string
  error?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  icon?: IconType
  prefix?: string
  suffix?: string
  clearable?: boolean
  maxLength?: number
  size?: 'sm' | 'md' | 'lg'
  type?: string
  force?: ForceState
  className?: string
  onChange?: (value: string) => void
}

export function TextField({ label, placeholder, defaultValue = '', hint, error, disabled, readOnly, required, icon, prefix, suffix, clearable, maxLength, size = 'md', type = 'text', force, className, onChange }: TextFieldProps) {
  const id = useId()
  const [value, setValue] = useState(defaultValue)
  const st = stateOf(error, disabled, readOnly)
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} required={required} className={className}
      aside={maxLength ? `${String(value.length).padStart(2, '0')} / ${maxLength}` : undefined}>
      <div data-force={force} className={`${SHELL} ${STATE[st]} ${HEIGHT[size] ?? HEIGHT.md} ${PAD[size] ?? PAD.md}`}>
        {icon && <Icon as={icon} className="text-[color:var(--ink-2)]" />}
        {prefix && <span className="t-body text-[color:var(--ink-3)]">{prefix}</span>}
        <input id={id} type={type} value={value} placeholder={placeholder} disabled={disabled} readOnly={readOnly} required={required} maxLength={maxLength}
          aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-help` : undefined}
          onChange={e => { setValue(e.target.value); onChange?.(e.target.value) }} className={INPUT} />
        {suffix && <span className="t-caption text-[color:var(--ink-2)]">{suffix}</span>}
        {clearable && value && !disabled && !readOnly && (
          <button type="button" aria-label="Clear" onClick={() => setValue('')}
            className="-me-[var(--s-h)] grid size-[var(--s3)] place-items-center text-[color:var(--ink-2)] outline-none s-hover:bg-[var(--fill-hover)] s-hover:text-[color:var(--ink)] s-focus:ring-focus">
            <Icon as={X} size={14} />
          </button>
        )}
      </div>
    </FieldFrame>
  )
}

export function SearchField({ label = 'Search', placeholder = 'Search transfers', shortcut = '⌘K', size = 'md', force, className, onChange }: {
  label?: string; placeholder?: string; shortcut?: string; size?: 'sm' | 'md' | 'lg'; force?: ForceState; className?: string
  onChange?: (value: string) => void
}) {
  const id = useId()
  const [value, setRaw] = useState('')
  const setValue = (v: string) => { setRaw(v); onChange?.(v) }
  return (
    <div role="search" className={className}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div data-force={force} className={`${SHELL} ${STATE.normal} ${HEIGHT[size] ?? HEIGHT.md} ${PAD[size] ?? PAD.md} ${value || shortcut ? KEY_END[size] ?? KEY_END.md : ''}`}>
        <Icon as={Search} className="text-[color:var(--ink-2)]" />
        <input id={id} type="search" value={value} placeholder={placeholder} onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Escape') setValue('') }} className={INPUT} />
        {value
          ? (
            <button type="button" aria-label="Clear search" onClick={() => setValue('')}
              className="grid size-[var(--s3)] shrink-0 place-items-center text-[color:var(--ink-2)] outline-none s-hover:bg-[var(--fill-hover)] s-focus:ring-focus">
              <Icon as={X} size={14} />
            </button>
          )
          : shortcut ? <Kbd>{shortcut}</Kbd> : null}
      </div>
    </div>
  )
}

export function TextArea({ label, placeholder, defaultValue = '', hint, error, disabled, maxLength = 280, rows = 4, force, className }: {
  label?: string; placeholder?: string; defaultValue?: string; hint?: string; error?: string; disabled?: boolean; maxLength?: number; rows?: number; force?: ForceState; className?: string
}) {
  const id = useId()
  const [value, setValue] = useState(defaultValue)
  const st = stateOf(error, disabled)
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={className} aside={`${String(value.length).padStart(3, '0')} / ${maxLength}`}>
      <div data-force={force} className={`${SHELL} ${STATE[st]} items-stretch px-[var(--s2)] py-[var(--s1)]`}>
        <textarea id={id} rows={rows} value={value} placeholder={placeholder} disabled={disabled} maxLength={maxLength}
          aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-help` : undefined}
          onChange={e => setValue(e.target.value)}
          className="min-h-[calc(var(--t-body-lh)*2)] min-w-0 flex-1 resize-y bg-transparent t-body outline-none placeholder:text-[color:var(--ink-3)] disabled:cursor-not-allowed" />
      </div>
    </FieldFrame>
  )
}

export function Select({ label, options, defaultValue, hint, error, disabled, size = 'md', force, className, onChange }: {
  label?: string; options: string[]; defaultValue?: string; hint?: string; error?: string; disabled?: boolean; size?: 'sm' | 'md' | 'lg'; force?: ForceState; className?: string
  onChange?: (value: string) => void
}) {
  const id = useId()
  const st = stateOf(error, disabled)
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={className}>
      <div data-force={force} className={`${SHELL} ${STATE[st]} ${HEIGHT[size] ?? HEIGHT.md} relative`}>
        <select id={id} defaultValue={defaultValue} disabled={disabled} aria-invalid={!!error || undefined} onChange={e => onChange?.(e.target.value)}
          aria-describedby={error || hint ? `${id}-help` : undefined}
          className="h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent ps-[var(--s2)] pe-[var(--s5)] t-body outline-none disabled:cursor-not-allowed">
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <Icon as={ChevronDown} className="pointer-events-none absolute end-[var(--s2)] text-[color:var(--ink-2)]" />
      </div>
    </FieldFrame>
  )
}

export function NumberField({ label, defaultValue = 8, min = 0, max = 64, step = 1, unit, hint, disabled, force, className }: {
  label?: string; defaultValue?: number; min?: number; max?: number; step?: number; unit?: string; hint?: string; disabled?: boolean; force?: ForceState; className?: string
}) {
  const id = useId()
  const [value, setValue] = useState(defaultValue)
  const set = (v: number) => setValue(Math.min(max, Math.max(min, v)))
  const st = stateOf(undefined, disabled)
  const STEP =
    'grid h-full w-[var(--h-md)] shrink-0 place-items-center text-[color:var(--ink)] outline-none transition-[background-color] duration-[var(--dur)] ' +
    'enabled:s-hover:bg-[var(--fill-hover)] enabled:s-active:bg-[var(--fill-active)] disabled:text-[color:var(--ink-3)] disabled:cursor-not-allowed'
  return (
    <FieldFrame id={id} label={label} hint={hint} className={className}>
      <div data-force={force} className={`${SHELL} ${STATE[st]} h-[var(--h-md)]`}>
        <button type="button" tabIndex={-1} aria-label="Decrease" disabled={disabled || value <= min} onClick={() => set(value - step)}
          className={`${STEP} border-e-[length:var(--bw)] border-[var(--line)]`}>
          <Icon as={Minus} />
        </button>
        <input id={id} type="number" value={value} min={min} max={max} step={step} disabled={disabled}
          aria-describedby={hint ? `${id}-help` : undefined}
          onChange={e => set(Number(e.target.value) || 0)} className={`${INPUT} px-[var(--s2)] text-center`} />
        {unit && <span className="pe-[var(--s2)] t-caption text-[color:var(--ink-2)]">{unit}</span>}
        <button type="button" tabIndex={-1} aria-label="Increase" disabled={disabled || value >= max} onClick={() => set(value + step)}
          className={`${STEP} border-s-[length:var(--bw)] border-[var(--line)]`}>
          <Icon as={Plus} />
        </button>
      </div>
    </FieldFrame>
  )
}
