// Popover: a panel that opens under its trigger. Focus moves in, Esc closes and returns focus, a press outside
// closes. The trigger gets aria-expanded / aria-controls. Used by the date range picker and the filter chips.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'

export type PopoverTrigger = {
  ref: RefObject<HTMLButtonElement | null>
  'aria-expanded': boolean
  'aria-controls': string
  'aria-haspopup': 'dialog'
  onClick: () => void
}

export function Popover({ trigger, children, label, align = 'start', width = 'calc(var(--u)*40)', open: controlled, onOpenChange, className = '' }: {
  trigger: (t: PopoverTrigger) => ReactNode
  children: (close: () => void) => ReactNode
  /** Accessible name of the panel. */
  label: string
  align?: 'start' | 'end'
  width?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}) {
  const [inner, setInner] = useState(false)
  const open = controlled ?? inner
  const set = (v: boolean) => { setInner(v); onOpenChange?.(v) }
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const close = (refocus = true) => { set(false); if (refocus) btn.current?.focus() }

  useEffect(() => {
    if (!open) return
    const el = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current?.querySelector<HTMLElement>('input, button, [tabindex="0"]')
    el?.focus()
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) set(false) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { e.stopPropagation(); close() } }
  return (
    <div ref={root} className={`relative inline-flex min-w-0 ${className}`} onKeyDown={onKey}>
      {trigger({ ref: btn, 'aria-expanded': open, 'aria-controls': id, 'aria-haspopup': 'dialog', onClick: () => set(!open) })}
      {open && (
        <div ref={panel} id={id} role="dialog" aria-label={label}
          style={{ width }}
          className={`absolute top-[calc(100%+var(--s-h))] z-40 flex max-w-[calc(100vw-2*var(--s2))] flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] animate-[kit-rise_var(--dur)_var(--ease)_both] ${align === 'end' ? 'end-0' : 'start-0'}`}>
          {children(() => close())}
        </div>
      )}
    </div>
  )
}
