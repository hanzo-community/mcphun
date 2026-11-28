// CommandPalette: ⌘K. One field, every destination and action, grouped and ranked as you type; arrows move, Enter
// runs, Esc closes. `dynamic` adds results computed from the text itself (an answer to a typed question, a person
// found by email) above the static ones. A modal on the native <dialog>, so focus is trapped and returns on close.
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { CornerDownLeft, Search } from 'lucide-react'
import { Kbd } from '../Display'
import { Icon, type IconType } from '../Icon'

export type Command = {
  id: string
  label: string
  group: string
  hint?: string
  icon?: IconType
  /** Extra words it should be found by. */
  keywords?: string
  shortcut?: string
  run: () => void
}

function score(c: Command, q: string) {
  if (!q) return 1
  const label = c.label.toLowerCase()
  const hay = `${label} ${c.group.toLowerCase()} ${(c.keywords ?? '').toLowerCase()} ${(c.hint ?? '').toLowerCase()}`
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.every(w => hay.includes(w))) return 0
  if (label.startsWith(q.toLowerCase())) return 4
  if (label.split(/[\s/·]+/).some(w => w.startsWith(words[0]))) return 3
  return label.includes(words[0]) ? 2 : 1
}

export function CommandPalette({ open, onClose, commands, dynamic, placeholder = 'Jump to, create or ask…', label = 'Command palette', limit = 7 }: {
  open: boolean
  onClose: () => void
  commands: Command[]
  /** Results computed from the query, shown first. */
  dynamic?: (q: string) => Command[]
  placeholder?: string
  label?: string
  /** Results per group while searching. */
  limit?: number
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const id = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) { setQ(''); setActive(0); d.showModal(); input.current?.focus() }
    if (!open && d.open) d.close()
  }, [open])

  const results = useMemo(() => {
    const dyn = q.trim() ? dynamic?.(q.trim()) ?? [] : []
    const ranked = commands.map(c => ({ c, s: score(c, q.trim()) })).filter(x => x.s > 0)
    if (q.trim()) ranked.sort((a, b) => b.s - a.s)
    const groups = new Map<string, Command[]>()
    for (const c of dyn) groups.set(c.group, [...(groups.get(c.group) ?? []), c])
    for (const { c } of ranked) {
      const g = groups.get(c.group) ?? []
      if (!q.trim() || g.length < limit) groups.set(c.group, [...g, c])
    }
    return [...groups.entries()]
  }, [q, commands, dynamic, limit])
  const flat = results.flatMap(([, cs]) => cs)
  const at = Math.min(active, Math.max(0, flat.length - 1))

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${at}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [at])

  const run = (c: Command | undefined) => { if (!c) return; onClose(); c.run() }
  let k = -1
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}
      className="kit-dialog mx-auto mt-[12vh] mb-auto w-[min(640px,calc(100%-2*var(--s3)))] max-w-none bg-transparent p-0 text-[color:var(--ink)] outline-none">
      {open && (
        <div className="flex max-h-[min(560px,76vh)] w-full min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)]">
          <div className="flex items-center gap-[var(--s2)] border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s3)]">
            <Icon as={Search} className="text-[color:var(--ink-2)]" />
            <input ref={input} value={q} onChange={e => { setQ(e.target.value); setActive(0) }} placeholder={placeholder}
              role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={flat.length ? `${id}-o${at}` : undefined} aria-autocomplete="list"
              onKeyDown={e => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(flat.length - 1, at + 1)) }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, at - 1)) }
                else if (e.key === 'Home' && e.metaKey) { e.preventDefault(); setActive(0) }
                else if (e.key === 'Enter') { e.preventDefault(); run(flat[at]) }
              }}
              className="h-[calc(var(--u)*7)] min-w-0 flex-1 bg-transparent t-lead outline-none placeholder:text-[color:var(--ink-3)]" />
            <Kbd>Esc</Kbd>
          </div>
          <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="kit-noscroll min-h-0 flex-1 overflow-y-auto p-[var(--s1)]">
            {flat.length === 0 && <p className="px-[var(--s2)] py-[var(--s4)] text-center t-body text-[color:var(--ink-2)]">Nothing for “{q}”. Try “blog”, “tutoring”, “GED”, “Speak2Hear”, or “contact”.</p>}
            {results.map(([group, cs]) => (
              <div key={group} role="group" aria-label={group} className="flex flex-col pb-[var(--s1)]">
                <p aria-hidden className="px-[var(--s2)] pt-[var(--s1)] pb-[var(--s-h)] t-caption text-[color:var(--ink-2)]">{group}</p>
                {cs.map(c => {
                  k += 1
                  const i = k
                  const on = i === at
                  return (
                    <div key={c.id} id={`${id}-o${i}`} role="option" aria-selected={on} data-index={i}
                      onPointerMove={() => { if (active !== i) setActive(i) }} onClick={() => run(c)}
                      className={`flex min-h-[var(--h-md)] cursor-pointer items-center gap-[var(--s2)] px-[var(--s2)] ${on ? 'bg-[var(--fill-active)]' : ''}`}>
                      <span className="grid size-[var(--s3)] shrink-0 place-items-center text-[color:var(--ink-2)]">{c.icon && <Icon as={c.icon} />}</span>
                      <span className="min-w-0 flex-1 truncate t-body">{c.label}</span>
                      {c.hint && <span className="hidden max-w-[45%] truncate t-caption text-[color:var(--ink-2)] min-[560px]:inline">{c.hint}</span>}
                      {c.shortcut && <Kbd>{c.shortcut}</Kbd>}
                      {on && <Icon as={CornerDownLeft} size={14} className="text-[color:var(--ink-2)]" />}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          <div aria-hidden className="flex flex-wrap items-center gap-x-[var(--s3)] gap-y-[var(--s1)] border-t-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s3)] py-[var(--s1)] t-caption text-[color:var(--ink-2)]">
            <span className="inline-flex items-center gap-[var(--s1)]"><Kbd>↑</Kbd><Kbd>↓</Kbd>Move</span>
            <span className="inline-flex items-center gap-[var(--s1)]"><Kbd>↵</Kbd>Open</span>
            <span className="inline-flex items-center gap-[var(--s1)]"><Kbd>Esc</Kbd>Close</span>
          </div>
        </div>
      )}
    </dialog>
  )
}
