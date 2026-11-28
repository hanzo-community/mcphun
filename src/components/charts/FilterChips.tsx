// FilterChips: property filters as chips ("Country is United States, Germany"). Each chip opens its editor and has
// its own remove button; "Filter" adds one: pick a property from a searchable list, then its values and whether to
// keep or drop them. Every filter applies to everything below the row it sits in.
import { useMemo, useState } from 'react'
import { ArrowLeft, Check, ListFilter, Search, X } from 'lucide-react'
import { Button, buttonClass } from '../Button'
import { Segmented } from '../Controls'
import { Icon } from '../Icon'
import { Popover } from './Popover'

export type Filter = { prop: string; op: 'is' | 'is_not'; values: string[] }
export type FilterProperty = { id: string; label: string; values: { id: string; label: string }[] }

const valueName = (p: FilterProperty | undefined, v: string) => p?.values.find(x => x.id === v)?.label ?? v
export function filterText(f: Filter, props: FilterProperty[]) {
  const p = props.find(x => x.id === f.prop)
  const vs = f.values.map(v => valueName(p, v))
  return `${p?.label ?? f.prop} ${f.op === 'is' ? 'is' : 'is not'} ${vs.length > 2 ? `${vs.slice(0, 2).join(', ')} +${vs.length - 2}` : vs.join(', ')}`
}

const ROW = 'flex h-[var(--h-sm)] w-full items-center gap-[var(--s1)] px-[var(--s1)] text-start t-body outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-focus:ring-focus-inset'

function Editor({ properties, initial, onApply, onRemove, close }: {
  properties: FilterProperty[]; initial?: Filter; onApply: (f: Filter) => void; onRemove?: () => void; close: () => void
}) {
  const [prop, setProp] = useState<string | null>(initial?.prop ?? null)
  const [op, setOp] = useState<Filter['op']>(initial?.op ?? 'is')
  const [values, setValues] = useState<string[]>(initial?.values ?? [])
  const [q, setQ] = useState('')
  const p = properties.find(x => x.id === prop)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return prop ? (p?.values ?? []).filter(v => !t || v.label.toLowerCase().includes(t)) : properties.filter(x => !t || x.label.toLowerCase().includes(t))
  }, [q, prop, p, properties])
  const toggle = (v: string) => setValues(s => (s.includes(v) ? s.filter(x => x !== v) : [...s, v]))
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-[var(--s1)] border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s1)]">
        {prop && !initial && (
          <button type="button" aria-label="Back to properties" onClick={() => { setProp(null); setValues([]); setQ('') }}
            className="grid size-[var(--h-xs)] place-items-center outline-none s-hover:bg-[var(--fill-hover)] s-focus:ring-focus"><Icon as={ArrowLeft} /></button>
        )}
        <Icon as={Search} className="text-[color:var(--ink-2)]" />
        <input value={q} onChange={e => setQ(e.target.value)} data-autofocus aria-label={prop ? `Search ${p?.label} values` : 'Search properties'}
          placeholder={prop ? `${p?.label} values` : 'Filter by property'}
          className="h-[var(--h-md)] min-w-0 flex-1 bg-transparent t-body outline-none placeholder:text-[color:var(--ink-3)]" />
      </div>
      {prop && (
        <div className="flex items-center justify-between gap-[var(--s1)] px-[var(--s2)] pt-[var(--s2)]">
          <span className="t-label">{p?.label}</span>
          <Segmented label="Match" size="sm" value={op} onChange={v => setOp(v as Filter['op'])} options={[{ value: 'is', label: 'Is' }, { value: 'is_not', label: 'Is not' }]} />
        </div>
      )}
      <ul className="flex max-h-[calc(var(--u)*32)] flex-col overflow-y-auto p-[var(--s-h)] kit-noscroll">
        {list.length === 0 && <li className="px-[var(--s1)] py-[var(--s2)] t-body text-[color:var(--ink-2)]">Nothing matches “{q}”.</li>}
        {!prop && (list as FilterProperty[]).map(x => (
          <li key={x.id}><button type="button" className={ROW} onClick={() => { setProp(x.id); setQ('') }}><span className="flex-1 truncate">{x.label}</span><span className="t-caption text-[color:var(--ink-2)]">{x.values.length}</span></button></li>
        ))}
        {prop && (list as FilterProperty['values']).map(v => {
          const on = values.includes(v.id)
          return (
            <li key={v.id}>
              <button type="button" role="checkbox" aria-checked={on} className={ROW} onClick={() => toggle(v.id)}>
                <span aria-hidden className={`grid size-[var(--s2)] shrink-0 place-items-center border-[length:var(--bw)] border-solid ${on ? 'border-[var(--ink)] bg-[var(--ink)] text-[color:var(--inverse)]' : 'border-[var(--line-strong)]'}`}>{on && <Icon as={Check} size={12} />}</span>
                <span className="flex-1 truncate">{v.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {prop && (
        <div className="flex items-center justify-between gap-[var(--s1)] border-t-[length:var(--bw)] border-solid border-[var(--line)] p-[var(--s1)]">
          {onRemove ? <Button size="sm" variant="ghost" onClick={() => { onRemove(); close() }}>Remove</Button> : <span className="px-[var(--s1)] t-caption text-[color:var(--ink-2)]">{values.length} selected</span>}
          <Button size="sm" variant="primary" disabled={!values.length} onClick={() => { onApply({ prop, op, values }); close() }}>{initial ? 'Update' : 'Add filter'}</Button>
        </div>
      )}
    </div>
  )
}

export function FilterChips({ filters, properties, onChange, label = 'Filters', addLabel = 'Filter', align = 'start' }: {
  filters: Filter[]
  properties: FilterProperty[]
  onChange: (f: Filter[]) => void
  label?: string
  addLabel?: string
  align?: 'start' | 'end'
}) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-wrap items-center gap-[var(--s1)]">
      {filters.map((f, i) => (
        <span key={`${f.prop}-${i}`} className="inline-flex h-[var(--h-sm)] max-w-full items-stretch border-[length:var(--bw)] border-solid border-[var(--ink)] bg-[var(--surface)]">
          <Popover label={`Edit filter: ${filterText(f, properties)}`} align={align} width="calc(var(--u)*36)"
            trigger={t => (
              <button type="button" {...t} className="flex min-w-0 items-center px-[var(--s1)] t-caption outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-focus:ring-focus-inset">
                <span className="truncate">{filterText(f, properties)}</span>
              </button>
            )}>
            {close => <Editor properties={properties} initial={f} close={close}
              onApply={nf => onChange(filters.map((x, j) => (j === i ? nf : x)))} onRemove={() => onChange(filters.filter((_, j) => j !== i))} />}
          </Popover>
          <button type="button" aria-label={`Remove filter ${filterText(f, properties)}`} onClick={() => onChange(filters.filter((_, j) => j !== i))}
            className="grid w-[var(--h-xs)] shrink-0 place-items-center border-s-[length:var(--bw)] border-solid border-[var(--line)] text-[color:var(--ink-2)] outline-none s-hover:bg-[var(--fill-hover)] s-hover:text-[color:var(--ink)] s-focus:ring-focus-inset">
            <Icon as={X} size={12} />
          </button>
        </span>
      ))}
      <Popover label="Add a filter" align={align} width="calc(var(--u)*36)"
        trigger={t => (
          <button type="button" {...t} className={`${buttonClass({ variant: 'ghost', size: 'sm' })} gap-[var(--s1)] px-[var(--s1)]`}>
            <Icon as={ListFilter} />{addLabel}
          </button>
        )}>
        {close => <Editor properties={properties} close={close} onApply={f => onChange([...filters, f])} />}
      </Popover>
    </div>
  )
}
