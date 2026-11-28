// DateRangePicker: presets as rows (nobody fights a calendar for "last 30 days"), each with the dates it covers,
// the selected one checked; a custom range behind a hairline at the foot. The trigger says the range in words and
// in dates. Dates are ISO strings (YYYY-MM-DD), compared as UTC days.
import { useState } from 'react'
import { CalendarRange, Check, ChevronDown } from 'lucide-react'
import { Button, buttonClass } from '../Button'
import { TextField } from '../Fields'
import { Form } from '../Form'
import { Icon } from '../Icon'
import { Popover } from './Popover'

export type DateRange = { preset: string | null; from: string; to: string }
export type RangePreset = { id: string; label: string; days: number }

const DAY = 86400000
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)
export const dayMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
export const shortDate = (iso: string) => { const d = new Date(dayMs(iso)); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }
export const spanText = (from: string, to: string) => (from === to ? shortDate(from) : `${shortDate(from)} – ${shortDate(to)}`)
export const daysIn = (r: { from: string; to: string }) => Math.round((dayMs(r.to) - dayMs(r.from)) / DAY) + 1

/** The range a preset covers, ending today. */
export function presetRange(p: RangePreset, today: string): DateRange {
  return { preset: p.id, from: isoDay(dayMs(today) - (p.days - 1) * DAY), to: today }
}

export function DateRangePicker({ value, onChange, presets, today, min, label = 'Date range', align = 'start', compact = false }: {
  value: DateRange
  onChange: (r: DateRange) => void
  presets: RangePreset[]
  /** The last day there is data for. */
  today: string
  /** The first day a custom range may start. */
  min?: string
  label?: string
  align?: 'start' | 'end'
  /** Hide the dates in the trigger (narrow screens). */
  compact?: boolean
}) {
  const current = presets.find(p => p.id === value.preset)
  const [from, setFrom] = useState(value.from)
  const [to, setTo] = useState(value.to)
  const [error, setError] = useState<string>()
  return (
    <Popover label={label} align={align} width="calc(var(--u)*38)"
      onOpenChange={o => { if (o) { setFrom(value.from); setTo(value.to); setError(undefined) } }}
      trigger={t => (
        <button type="button" {...t} aria-label={`${label}: ${current?.label ?? 'Custom'}, ${spanText(value.from, value.to)}`}
          className={`${buttonClass({ variant: 'secondary', size: 'sm' })} max-w-full gap-[var(--s1)] px-[var(--s1)]`}>
          <Icon as={CalendarRange} />
          <span className="truncate">{current?.label ?? 'Custom'}</span>
          {!compact && <span className="hidden truncate t-caption normal-case text-[color:var(--ink-2)] min-[1100px]:inline">{spanText(value.from, value.to)}</span>}
          <Icon as={ChevronDown} className="text-[color:var(--ink-2)]" />
        </button>
      )}>
      {close => (
        <>
          <div role="radiogroup" aria-label="Presets" className="flex flex-col p-[var(--s-h)]">
            {presets.map(p => {
              const r = presetRange(p, today)
              const on = value.preset === p.id
              return (
                <button key={p.id} type="button" role="radio" aria-checked={on} data-autofocus={on || undefined}
                  onClick={() => { onChange(r); close() }}
                  className="flex h-[var(--h-sm)] w-full items-center gap-[var(--s1)] px-[var(--s1)] text-start outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-focus:ring-focus-inset">
                  <span className="grid size-[var(--icon)] place-items-center">{on && <Icon as={Check} />}</span>
                  <span className="min-w-0 flex-1 truncate t-label">{p.label}</span>
                  <span className="t-caption text-[color:var(--ink-2)]">{spanText(r.from, r.to)}</span>
                </button>
              )
            })}
          </div>
          <Form className="flex flex-col gap-[var(--s2)] border-t-[length:var(--bw)] border-solid border-[var(--line)] p-[var(--s2)]"
            onSubmit={() => {
              if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) { setError('Use dates like 2026-09-14.'); return }
              if (dayMs(from) > dayMs(to)) { setError('The range has to start before it ends.'); return }
              if (dayMs(to) > dayMs(today) || (min && dayMs(from) < dayMs(min))) { setError(`Pick days between ${shortDate(min ?? from)} and ${shortDate(today)}.`); return }
              onChange({ preset: null, from, to })
              close()
            }}>
            <p className="t-caption text-[color:var(--ink-2)]">Custom range</p>
            <div className="grid grid-cols-2 gap-[var(--s1)]">
              <TextField label="From" type="date" size="sm" defaultValue={value.from} onChange={setFrom} />
              <TextField label="To" type="date" size="sm" defaultValue={value.to} onChange={setTo} />
            </div>
            {error && <p role="alert" className="t-caption text-[color:var(--critical)]">{error}</p>}
            <Button type="submit" size="sm" variant="primary">Apply range</Button>
          </Form>
        </>
      )}
    </Popover>
  )
}
