// Data display: badges, status marks, keys, cells, stats, sparkline, tick chart, skeleton, empty state.
import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'
import { avatarFor } from '../lib/avatars'
import { Icon, type IconType } from './Icon'

/* ---- Badge + Tag ------------------------------------------------------------------------------------------ */
const BADGE: Record<string, string> = {
  outline: 'border-[var(--line-strong)] text-[color:var(--ink)]',
  solid: 'border-[var(--ink)] bg-[var(--ink)] text-[color:var(--inverse)]',
  subtle: 'border-transparent bg-[var(--fill-active)] text-[color:var(--ink)]',
  dashed: 'border-dashed border-[var(--line-strong)] text-[color:var(--ink-2)]',
}
export function Badge({ children, variant = 'outline', size = 'md', icon }: { children: ReactNode; variant?: 'outline' | 'solid' | 'subtle' | 'dashed'; size?: 'sm' | 'md'; icon?: IconType }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-[var(--s-h)] whitespace-nowrap rounded-[var(--radius)] border-[length:var(--bw)] border-solid ${size === 'sm' ? 'h-[var(--s2)] px-[var(--s-h)] t-caption' : 'h-[var(--s3)] px-[var(--s1)] t-caption'} ${BADGE[variant] ?? BADGE.outline}`}>
      {icon && <Icon as={icon} size={size === 'sm' ? 10 : 12} />}
      {children}
    </span>
  )
}

export function Tag({ children, onRemove }: { children: ReactNode; onRemove?: () => void }) {
  return (
    <span className="inline-flex h-[var(--s3)] shrink-0 items-center gap-[var(--s-h)] whitespace-nowrap rounded-[var(--radius)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] ps-[var(--s1)] t-caption">
      {children}
      <button type="button" aria-label={`Remove ${typeof children === 'string' ? children : 'tag'}`} onClick={onRemove}
        className="grid h-full w-[calc(var(--s3)-2*var(--bw))] place-items-center border-s-[length:var(--bw)] border-[var(--line)] text-[color:var(--ink-2)] outline-none transition-[background-color,color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-hover:text-[color:var(--ink)] s-focus:ring-focus">
        <Icon as={X} size={12} />
      </button>
    </span>
  )
}

/* ---- Status: a shaped mark + words. Colour is never the only signal. ------------------------------------- */
export type Tone = 'positive' | 'caution' | 'critical' | 'neutral' | 'active'
const MARK: Record<Tone, string> = {
  positive: 'bg-[var(--positive)]',
  caution: 'bg-[var(--caution)] [clip-path:polygon(50%_0,100%_100%,0_100%)]',
  critical: 'bg-[var(--critical)] rotate-45 scale-[0.8]',
  neutral: 'border-[length:var(--bw)] border-solid border-[var(--ink-3)]',
  active: 'bg-[var(--ink)] animate-[kit-blink_1.2s_linear_infinite] [animation-play-state:var(--play)]',
}
const TONE_TEXT: Record<Tone, string> = {
  positive: 'text-[color:var(--positive)]',
  caution: 'text-[color:var(--caution)]',
  critical: 'text-[color:var(--critical)]',
  neutral: 'text-[color:var(--ink-2)]',
  active: 'text-[color:var(--ink)]',
}
export function StatusMark({ tone, className = '' }: { tone: Tone; className?: string }) {
  return <span aria-hidden className={`inline-block size-[var(--s1)] shrink-0 ${MARK[tone]} ${className}`} />
}
export function Status({ tone, children, colorText = false }: { tone: Tone; children: ReactNode; colorText?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-[var(--s1)] whitespace-nowrap t-caption ${colorText ? TONE_TEXT[tone] : ''}`}>
      <StatusMark tone={tone} />
      {children}
    </span>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[var(--s3)] min-w-[var(--s3)] shrink-0 items-center justify-center rounded-[min(var(--radius),4px)] border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)] px-[var(--s-h)] font-[family-name:var(--font)] t-micro text-[color:var(--ink-2)]">
      {children}
    </kbd>
  )
}

const AVATAR = { xs: 'size-[var(--s3)]', sm: 'size-[var(--h-sm)]', md: 'size-[var(--h-md)]', lg: 'size-[calc(var(--u)*10)]', xl: 'size-[calc(var(--u)*16)]' } as const
export type AvatarSize = keyof typeof AVATAR

/** A person: their photograph in a hairline square (a portrait chosen by name unless `src` is given), initials when
 *  `src` is null or the image fails. `decorative` when the name is already written beside it. */
export function Avatar({ name, status, src, size = 'sm', decorative = false, className = '' }: {
  name: string; status?: Tone; src?: string | null; size?: AvatarSize; decorative?: boolean; className?: string
}) {
  const [failed, setFailed] = useState(false)
  const photo = src === null || failed ? null : src ?? avatarFor(name)
  const initials = name.split(/\s+/).map(s => s[0]).join('').slice(0, 2)
  return (
    <span aria-hidden={decorative || undefined} title={decorative ? undefined : name}
      className={`relative inline-grid ${AVATAR[size]} shrink-0 place-items-center rounded-[var(--radius)] border-[length:var(--bw)] border-solid ${photo ? 'border-[var(--line)] bg-[var(--canvas)]' : 'border-[var(--line-strong)] bg-[var(--surface)]'} ${size === 'xs' || size === 'sm' ? 't-caption' : size === 'xl' ? 't-title' : 't-label'} ${className}`}>
      {photo
        ? <img src={photo} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} className="absolute inset-0 size-full rounded-[inherit] object-cover" />
        : <span aria-hidden>{initials}</span>}
      {!decorative && <span className="sr-only">{name}</span>}
      {status && <StatusMark tone={status} className="absolute -end-[var(--s-h)] -top-[var(--s-h)] outline-2 outline-[var(--surface)]" />}
    </span>
  )
}

/* ---- Cells: the reference's hairline grid. The 1 px gap shows the line colour behind the cells. ---------- */
const COLS: Record<string, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 @[480px]:grid-cols-2',
  '3': 'grid-cols-1 @[560px]:grid-cols-2 @[800px]:grid-cols-3',
  '4': 'grid-cols-1 @[480px]:grid-cols-2 @[880px]:grid-cols-4',
  cover: 'grid-cols-2 @[880px]:grid-cols-4',
  dash: 'grid-cols-1 @[880px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
  transfer: 'grid-cols-1 @[560px]:grid-cols-2 @[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1.68fr)_minmax(0,1.28fr)]',
}
export function CellGrid({ cols = '3', children, className = '' }: { cols?: string; children: ReactNode; className?: string }) {
  return (
    <div className="@container min-w-0">
      <div className={`grid gap-[var(--bw)] border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--line)] ${COLS[cols] ?? COLS['3']} ${className}`}>
        {children}
      </div>
    </div>
  )
}
export function Cell({ label, children, footer, className = '', labelId }: { label?: ReactNode; children?: ReactNode; footer?: ReactNode; className?: string; labelId?: string }) {
  return (
    <div className={`flex min-w-0 flex-col justify-between gap-[var(--s2)] bg-[var(--surface)] p-[var(--s3)] ${className}`}>
      <div className="flex min-w-0 flex-col gap-[var(--s2)]">
        {label && <p id={labelId} className="t-label">{label}</p>}
        {children}
      </div>
      {footer && <div className="min-w-0">{footer}</div>}
    </div>
  )
}

export function KeyValue({ k, v, inline = false }: { k: string; v: ReactNode; inline?: boolean }) {
  return (
    <div className={`flex min-w-0 ${inline ? 'items-baseline justify-between gap-[var(--s2)]' : 'flex-col'}`}>
      <dt className="t-caption text-[color:var(--ink-2)]">{k}</dt>
      <dd className="min-w-0 truncate t-caption">{v}</dd>
    </div>
  )
}

export function Delta({ value, suffix = '%' }: { value: number; suffix?: string }) {
  const up = value >= 0
  return (
    <span className={`inline-flex items-center gap-[var(--s-h)] t-caption ${up ? 'text-[color:var(--positive)]' : 'text-[color:var(--critical)]'}`}>
      <Icon as={up ? ArrowUpRight : ArrowDownRight} size={14} />
      <span>{up ? '+' : '−'}{Math.abs(value).toFixed(1)}{suffix}</span>
      <span className="sr-only">{up ? 'increase' : 'decrease'}</span>
    </span>
  )
}

/* ---- Sparkline: 1.25 px line, last point marked, crosshair + value on hover. --------------------------- */
export function Sparkline({ data, label, height = 40, format = (v: number) => v.toFixed(1), className = '' }: {
  data: number[]; label: string; height?: number; format?: (v: number) => string; className?: string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const w = 200
  const min = Math.min(...data)
  const max = Math.max(...data)
  const y = (v: number) => height - 2 - ((v - min) / (max - min || 1)) * (height - 4)
  const x = (i: number) => (i / (data.length - 1)) * w
  const pts = data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const last = data.length - 1
  const at = hover ?? last
  return (
    <div className={`relative min-w-0 ${className}`}>
      <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" role="img" aria-label={`${label}: ${format(data[0])} to ${format(data[last])}`}
        className="block h-[var(--sh)] w-full overflow-visible" style={{ '--sh': `${height}px` } as CSSProperties}
        onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.round(((e.clientX - r.left) / r.width) * last)) }}
        onPointerLeave={() => setHover(null)}>
        <polyline points={pts} fill="none" stroke="var(--ink)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hover != null && <line x1={x(at)} x2={x(at)} y1={0} y2={height} stroke="var(--line-strong)" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
      </svg>
      <span aria-hidden className="pointer-events-none absolute size-[6px] -translate-x-1/2 -translate-y-1/2 bg-[var(--ink)]"
        style={{ left: `${(at / last) * 100}%`, top: y(data[at]) }} />
      {hover != null && (
        <span className="pointer-events-none absolute -top-[var(--s4)] z-10 flex h-[var(--s3)] -translate-x-1/2 items-center whitespace-nowrap bg-[var(--ink)] px-[var(--s1)] t-caption text-[color:var(--inverse)]"
          style={{ left: `${(at / last) * 100}%` }}>
          {format(data[at])}
        </span>
      )}
    </div>
  )
}

/* ---- Tick chart: single series of 2 px columns, recessive dashed grid, hover tooltip per column. -------- */
export function TickChart({ data, labels, label, unit, max, height = 160, format = (v: number) => v.toFixed(1) }: {
  data: number[]; labels: string[]; label: string; unit: string; max?: number; height?: number; format?: (v: number) => string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const id = useId()
  const top = max ?? Math.ceil(Math.max(...data) / 10) * 10
  const grid = [0, 0.5, 1]
  const last = data.length - 1
  return (
    <figure className="flex min-w-0 flex-col gap-[var(--s1)]" aria-labelledby={`${id}-cap`}>
      <figcaption id={`${id}-cap`} className="sr-only">{label}, {labels[0]} to {labels[last]}, peak {format(Math.max(...data))} {unit}</figcaption>
      <div className="flex min-w-0 gap-[var(--s1)]">
        <div className="relative min-w-0 flex-1" style={{ height }}>
          {grid.map(g => (
            <span key={g} aria-hidden style={{ bottom: `${g * 100}%` }}
              className={`absolute inset-x-0 h-0 border-t-[length:var(--bw)] ${g === 0 ? 'border-solid border-[var(--line-strong)]' : 'border-dashed border-[var(--line)]'}`} />
          ))}
          <div className="absolute inset-0 flex items-end justify-between" onPointerLeave={() => setHover(null)}>
            {data.map((v, i) => (
              <button key={i} type="button" tabIndex={i === last ? 0 : -1} aria-label={`${labels[i]}: ${format(v)} ${unit}`}
                onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                onKeyDown={e => {
                  const j = e.key === 'ArrowLeft' ? i - 1 : e.key === 'ArrowRight' ? i + 1 : -1
                  if (j >= 0 && j <= last) { e.preventDefault(); ((e.currentTarget.parentElement?.children[j]) as HTMLElement)?.focus() }
                }}
                className="group relative flex h-full flex-1 cursor-crosshair items-end justify-center outline-none s-focus:[&>span]:ring-focus">
                <span data-on={hover === i || (hover == null && i === last)} style={{ height: `${(v / top) * 100}%`, transitionDelay: `calc(${i} * var(--stagger))` }}
                  className="block w-[var(--tick-w)] bg-[var(--ink-3)] transition-[background-color,height] duration-[var(--dur-slow)] ease-[var(--ease)] data-[on=true]:bg-[var(--ink)]" />
              </button>
            ))}
          </div>
          {hover != null && (
            <span className="pointer-events-none absolute -top-[var(--s1)] z-10 flex -translate-x-1/2 -translate-y-full flex-col whitespace-nowrap bg-[var(--ink)] px-[var(--s1)] py-[var(--s-h)] text-[color:var(--inverse)]"
              style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}>
              <span className="t-caption text-[color:var(--inverse-2)]">{labels[hover]}</span>
              <span className="t-caption">{format(data[hover])} {unit}</span>
            </span>
          )}
        </div>
        <div aria-hidden className="relative w-[var(--s5)] shrink-0" style={{ height }}>
          {grid.map(g => (
            <span key={g} style={{ bottom: `${g * 100}%` }} className="absolute end-0 translate-y-1/2 t-micro text-[color:var(--ink-3)]">
              {Math.round(top * g)}
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden className="flex justify-between pe-[calc(var(--s5)+var(--s1))] t-micro text-[color:var(--ink-3)]">
        <span>{labels[0]}</span>
        <span>{labels[Math.floor(last / 2)]}</span>
        <span>{labels[last]}</span>
      </div>
    </figure>
  )
}

/* ---- Skeleton + empty state ---------------------------------------------------------------------------- */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`block hatch animate-[kit-hatch_1.2s_linear_infinite] [animation-play-state:var(--play)] ${className}`} />
}

export function EmptyState({ icon, title, body, actions }: { icon: IconType; title: string; body: string; actions?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-[var(--s2)] border-[length:var(--bw)] border-dashed border-[var(--line-strong)] px-[var(--s3)] py-[var(--s6)] text-center">
      <span className="grid size-[var(--h-md)] place-items-center border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] text-[color:var(--ink-2)]">
        <Icon as={icon} size={20} />
      </span>
      <div className="flex max-w-[44ch] flex-col gap-[var(--s1)]">
        <p className="t-heading">{title}</p>
        <p className="t-body text-[color:var(--ink-2)]">{body}</p>
      </div>
      {actions && <div className="flex flex-wrap justify-center gap-[var(--s1)] pt-[var(--s1)]">{actions}</div>}
    </div>
  )
}
