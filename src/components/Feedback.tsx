// Feedback + overlays: alert, tooltip, toast (with tick countdown), dialog (native <dialog>), menu.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from 'lucide-react'
import { Icon, type IconType } from './Icon'
import { Button, type ForceState } from './Button'
import { Kbd } from './Display'

/* ---- Alert ---------------------------------------------------------------------------------------------- */
export type AlertTone = 'neutral' | 'positive' | 'caution' | 'critical'
const ALERT_ICON: Record<AlertTone, IconType> = { neutral: Info, positive: CircleCheck, caution: TriangleAlert, critical: OctagonAlert }
const ALERT_BAR: Record<AlertTone, string> = {
  neutral: 'before:bg-[var(--ink)]',
  positive: 'before:bg-[var(--positive)]',
  caution: 'before:bg-[var(--caution)]',
  critical: 'before:bg-[var(--critical)]',
}
const ALERT_ICON_TONE: Record<AlertTone, string> = {
  neutral: 'text-[color:var(--ink)]',
  positive: 'text-[color:var(--positive)]',
  caution: 'text-[color:var(--caution)]',
  critical: 'text-[color:var(--critical)]',
}
export function Alert({ tone = 'neutral', title, children, action, onDismiss, code }: {
  tone?: AlertTone; title: string; children?: ReactNode; action?: ReactNode; onDismiss?: () => void; code?: string
}) {
  return (
    <div role={tone === 'critical' || tone === 'caution' ? 'alert' : 'status'}
      className={`relative flex min-w-0 gap-[var(--s2)] border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] p-[var(--s2)] before:absolute before:-inset-y-[var(--bw)] before:-start-[var(--bw)] before:w-[2px] ${ALERT_BAR[tone]}`}>
      <span className={`flex h-[var(--t-label-lh)] items-center ${ALERT_ICON_TONE[tone]}`}><Icon as={ALERT_ICON[tone]} /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-[var(--s1)]">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-[var(--s2)]">
          <p className="t-label">{title}</p>
          {code && <span className="t-code text-[color:var(--ink-2)]">{code}</span>}
        </div>
        {children && <div className="t-body text-[color:var(--ink-2)]">{children}</div>}
        {action && <div className="flex flex-wrap gap-[var(--s1)] pt-[var(--s-h)]">{action}</div>}
      </div>
      {onDismiss && (
        <Button variant="ghost" size="sm" iconOnly icon={X} label="Dismiss" onClick={onDismiss} className="-me-[var(--s1)] -mt-[var(--s1)]" />
      )}
    </div>
  )
}

/* ---- Tooltip: shows on hover after a delay and at once on focus; Esc hides. ------------------------------ */
export function Tooltip({ content, children, delay = 300, side = 'top', forceOpen }: {
  content: ReactNode; children: ReactNode; delay?: number; side?: 'top' | 'bottom'; forceOpen?: boolean
}) {
  const [open, setOpen] = useState(false)
  const t = useRef<number | undefined>(undefined)
  const id = useId()
  const show = (d: number) => { window.clearTimeout(t.current); t.current = window.setTimeout(() => setOpen(true), d) }
  const hide = () => { window.clearTimeout(t.current); setOpen(false) }
  useEffect(() => () => window.clearTimeout(t.current), [])
  const visible = forceOpen || open
  return (
    <span className="relative inline-flex" aria-describedby={id}
      onPointerEnter={() => show(delay)} onPointerLeave={hide} onFocus={() => show(0)} onBlur={hide}
      onKeyDown={e => { if (e.key === 'Escape') hide() }}>
      {children}
      <span id={id} role="tooltip" data-open={visible}
        className={`pointer-events-none absolute start-1/2 z-50 flex h-[var(--s3)] -translate-x-1/2 items-center whitespace-nowrap bg-[var(--ink)] px-[var(--s1)] t-caption text-[color:var(--inverse)] opacity-0 transition-[opacity,translate] duration-[var(--dur)] ease-[var(--ease)] data-[open=true]:opacity-100 rtl:translate-x-1/2 ${side === 'top' ? 'bottom-[calc(100%+var(--s1))] translate-y-[var(--s-h)] data-[open=true]:translate-y-0' : 'top-[calc(100%+var(--s1))] -translate-y-[var(--s-h)] data-[open=true]:translate-y-0'}`}>
        {content}
      </span>
    </span>
  )
}

/* ---- Toast ---------------------------------------------------------------------------------------------- */
type ToastItem = { id: number; title: string; body?: string; tone: AlertTone; action?: string; onAction?: () => void }
type ToastApi = { push: (t: Omit<ToastItem, 'id'>) => void }
const ToastCtx = createContext<ToastApi>({ push: () => {} })
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children, duration = 5000 }: { children: ReactNode; duration?: number }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)
  const push = useCallback((t: Omit<ToastItem, 'id'>) => {
    seq.current += 1
    const id = seq.current
    setItems(list => [...list.slice(-2), { ...t, id }])
  }, [])
  const close = (id: number) => setItems(list => list.filter(t => t.id !== id))
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div role="region" aria-label="Notifications" className="pointer-events-none fixed bottom-[var(--s3)] end-[var(--s3)] z-[70] flex w-[min(360px,calc(100vw-2*var(--s3)))] flex-col gap-[var(--s1)]">
        {items.map(t => <Toast key={t.id} item={t} duration={duration} onClose={() => close(t.id)} />)}
      </div>
    </ToastCtx.Provider>
  )
}

const TOAST_MARK: Record<AlertTone, string> = {
  neutral: 'bg-[var(--inverse)]',
  positive: 'bg-[var(--positive)]',
  caution: 'bg-[var(--caution)]',
  critical: 'bg-[var(--critical)]',
}

/** The toast is the one inverted surface in the kit. Its countdown is a row of ticks draining. */
export function ToastView({ title, body, tone = 'neutral', action, onAction, onClose, remaining = 1, live = true }: {
  title: string; body?: string; tone?: AlertTone; action?: string; onAction?: () => void; onClose?: () => void; remaining?: number; live?: boolean
}) {
  const n = 32
  const lit = Math.ceil(remaining * n)
  return (
    <div role={live ? 'status' : undefined} className="pointer-events-auto flex min-w-0 flex-col gap-[var(--s2)] bg-[var(--ink)] p-[var(--s2)] text-[color:var(--inverse)] animate-[kit-rise_var(--dur-slow)_var(--ease)_both]">
      <div className="flex min-w-0 items-start gap-[var(--s2)]">
        <span aria-hidden className={`mt-[var(--s-h)] size-[var(--s1)] shrink-0 ${TOAST_MARK[tone]}`} />
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--s-h)]">
          <p className="t-label">{title}</p>
          {body && <p className="t-caption text-[color:var(--inverse-2)]">{body}</p>}
        </div>
        {onClose && (
          <button type="button" aria-label="Close notification" onClick={onClose}
            className="-me-[var(--s-h)] -mt-[var(--s-h)] grid size-[var(--s3)] shrink-0 place-items-center text-[color:var(--inverse-2)] outline-none s-hover:text-[color:var(--inverse)] s-focus:[outline:var(--ring-w)_solid_var(--inverse)]">
            <Icon as={X} size={14} />
          </button>
        )}
      </div>
      <div className="flex items-center gap-[var(--s2)]">
        <div aria-hidden className="flex h-[var(--s1)] min-w-0 flex-1 justify-between">
          {Array.from({ length: n }, (_, i) => (
            <span key={i} data-on={i < lit} className="w-px bg-[var(--inverse-track)] data-[on=true]:bg-[var(--inverse-2)]" />
          ))}
        </div>
        {action && (
          <button type="button" onClick={() => { onAction?.(); onClose?.() }} className="t-caption underline decoration-[var(--inverse-track)] underline-offset-4 outline-none s-hover:decoration-[var(--inverse)] s-focus:[outline:var(--ring-w)_solid_var(--inverse)] s-focus:outline-offset-2">
            {action}
          </button>
        )}
      </div>
    </div>
  )
}

function Toast({ item, duration, onClose }: { item: ToastItem; duration: number; onClose: () => void }) {
  const [left, setLeft] = useState(1)
  const paused = useRef(false)
  useEffect(() => {
    let last = performance.now()
    let acc = 0
    let raf = 0
    const tick = (now: number) => {
      if (!paused.current) acc += now - last
      last = now
      const r = Math.max(0, 1 - acc / duration)
      setLeft(prev => (Math.abs(prev - r) > 0.01 || r === 0 ? r : prev))
      if (r <= 0) { onClose(); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration])
  return (
    <div onPointerEnter={() => { paused.current = true }} onPointerLeave={() => { paused.current = false }}
      onFocus={() => { paused.current = true }} onBlur={() => { paused.current = false }}>
      <ToastView title={item.title} body={item.body} tone={item.tone} action={item.action} onAction={item.onAction} onClose={onClose} remaining={left} />
    </div>
  )
}

/* ---- Dialog --------------------------------------------------------------------------------------------- */
export function DialogPanel({ title, children, footer, onClose, eyebrow, titleId }: {
  title: string; children: ReactNode; footer?: ReactNode; onClose?: () => void; eyebrow?: string; titleId?: string
}) {
  return (
    <div className="flex w-full min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] text-[color:var(--ink)]">
      <div className="flex items-start justify-between gap-[var(--s2)] p-[var(--s3)] pb-[var(--s2)]">
        <div className="flex min-w-0 flex-col gap-[var(--s1)]">
          {eyebrow && <p className="t-caption text-[color:var(--ink-2)]">{eyebrow}</p>}
          <h3 id={titleId} className="t-heading">{title}</h3>
        </div>
        {onClose && <Button variant="ghost" size="sm" iconOnly icon={X} label="Close dialog" onClick={onClose} className="-me-[var(--s1)] -mt-[var(--s1)]" />}
      </div>
      <div className="px-[var(--s3)] pb-[var(--s3)] t-body text-[color:var(--ink-2)]">{children}</div>
      {footer && (
        <div className="flex flex-wrap justify-end gap-[var(--s1)] border-t-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s3)] py-[var(--s2)]">{footer}</div>
      )}
    </div>
  )
}

/** Modal dialog on the native element: focus moves in, is trapped, Esc closes, focus returns to the trigger. */
export function Dialog({ open, onClose, title, eyebrow, children, footer }: {
  open: boolean; onClose: () => void; title: string; eyebrow?: string; children: ReactNode; footer?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      // Native showModal focuses the first control (the close button); the kit sends focus to the safe action.
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}
      className="kit-dialog m-auto w-[min(480px,calc(100%-2*var(--s3)))] max-w-none bg-transparent p-0 text-[color:var(--ink)] outline-none">
      {open && <DialogPanel title={title} eyebrow={eyebrow} titleId={id} onClose={onClose} footer={footer}>{children}</DialogPanel>}
    </dialog>
  )
}

/* ---- Menu ----------------------------------------------------------------------------------------------- */
export type MenuItem = { label: string; icon?: IconType; shortcut?: string; critical?: boolean; disabled?: boolean } | 'divider'

const MENU_ITEM =
  'flex h-[var(--h-sm)] w-full items-center gap-[var(--s1)] px-[var(--s1)] text-start t-label outline-none ' +
  'transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] focus-visible:bg-[var(--fill-active)] data-[force=focus]:bg-[var(--fill-active)] disabled:cursor-not-allowed disabled:text-[color:var(--ink-3)] disabled:hover:bg-transparent'

export function MenuList({ items, onPick, label, focusIndex, forceIndex }: {
  items: MenuItem[]; onPick?: (label: string) => void; label: string; focusIndex?: number; forceIndex?: number
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const live = items.map((it, i) => (it !== 'divider' && !it.disabled ? i : -1)).filter(i => i >= 0)
  useEffect(() => { if (focusIndex != null) refs.current[live[focusIndex]]?.focus() }, [focusIndex])
  const move = (from: number, dir: 1 | -1 | 'home' | 'end') => {
    const k = live.indexOf(from)
    const j = dir === 'home' ? 0 : dir === 'end' ? live.length - 1 : (k + dir + live.length) % live.length
    refs.current[live[j]]?.focus()
  }
  return (
    <div role="menu" aria-label={label}
      className="flex w-[calc(var(--s8)*3.5)] max-w-[calc(100vw-2*var(--s3))] flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] p-[var(--s-h)]">
      {items.map((it, i) =>
        it === 'divider'
          ? <div key={i} role="separator" className="my-[var(--s-h)] h-[var(--bw)] bg-[var(--line)]" />
          : (
            <button key={i} ref={el => { refs.current[i] = el }} type="button" role="menuitem" tabIndex={-1} disabled={it.disabled}
              data-force={forceIndex === i ? 'focus' : undefined}
              onClick={() => onPick?.(it.label)}
              onKeyDown={e => {
                if (e.key === 'ArrowDown') { e.preventDefault(); move(i, 1) }
                if (e.key === 'ArrowUp') { e.preventDefault(); move(i, -1) }
                if (e.key === 'Home') { e.preventDefault(); move(i, 'home') }
                if (e.key === 'End') { e.preventDefault(); move(i, 'end') }
              }}
              className={`${MENU_ITEM} ${it.critical ? 'text-[color:var(--critical)]' : ''}`}>
              {it.icon ? <Icon as={it.icon} /> : <span className="size-[var(--icon)]" />}
              <span className="min-w-0 flex-1 truncate">{it.label}</span>
              {it.shortcut && <Kbd>{it.shortcut}</Kbd>}
            </button>
          ))}
    </div>
  )
}

/** Menu button: aria-haspopup + aria-expanded; opens on click / Enter / ArrowDown, Esc + Tab + outside close. */
export function Menu({ label, items, onPick, trigger = 'Actions', icon, variant = 'secondary', align = 'start', force }: {
  label: string; items: MenuItem[]; onPick?: (label: string) => void; trigger?: string; icon?: IconType; variant?: 'secondary' | 'ghost'
  align?: 'start' | 'end'; force?: ForceState
}) {
  const [open, setOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState<number | undefined>()
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [open])
  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus() }
  return (
    <div ref={root} className="relative inline-flex"
      onKeyDown={e => {
        if (e.key === 'Escape' && open) { e.stopPropagation(); close() }
        if (e.key === 'Tab' && open) setOpen(false)
      }}>
      <button ref={btn} type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={id} data-force={force}
        aria-label={icon && !trigger ? label : undefined}
        onClick={() => { setOpen(o => !o); setFocusIndex(0) }}
        onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); setFocusIndex(e.key === 'ArrowUp' ? -1 : 0) } }}
        className={`inline-flex h-[var(--h-md)] items-center gap-[var(--s1)] rounded-[var(--radius)] border-[length:var(--bw)] border-solid t-label outline-none transition-[background-color,border-color] duration-[var(--dur)] s-focus:ring-focus aria-expanded:bg-[var(--fill-active)] ${trigger ? 'px-[var(--s2)]' : 'w-[var(--h-md)] justify-center'} ${variant === 'ghost' ? 'border-transparent s-hover:bg-[var(--fill-hover)]' : 'border-[var(--line-strong)] bg-[var(--surface)] s-hover:border-[var(--ink)] s-hover:bg-[var(--fill-hover)] aria-expanded:border-[var(--ink)]'}`}>
        {icon && <Icon as={icon} />}
        {trigger}
      </button>
      {open && (
        <div id={id} className={`absolute top-[calc(100%+var(--s-h))] z-40 animate-[kit-rise_var(--dur)_var(--ease)_both] ${align === 'end' ? 'end-0' : 'start-0'}`}>
          <MenuList label={label} items={items} focusIndex={focusIndex === -1 ? items.filter(i => i !== 'divider' && !i.disabled).length - 1 : focusIndex}
            onPick={l => { onPick?.(l); close() }} />
        </div>
      )}
    </div>
  )
}
