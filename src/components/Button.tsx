import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from 'react'
import { Icon, type IconType } from './Icon'
import { Flap, Slide, Trace, useExpressive } from './Micro'
import { Spinner } from './Ticks'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'critical'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ForceState = 'hover' | 'focus' | 'active' | undefined

const BASE =
  'relative inline-flex shrink-0 select-none items-center justify-center gap-[var(--s1)] whitespace-nowrap rounded-[var(--radius)] border-[length:var(--bw)] border-solid t-label ' +
  'outline-none s-focus:ring-focus transition-[background-color,border-color,color,opacity,scale] duration-[var(--dur)] ease-[var(--ease)] ' +
  'live:s-active:scale-[var(--press)] disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-[var(--disabled)] data-[loading=true]:cursor-progress'

const SIZE: Record<string, string> = {
  sm: 'h-[var(--h-sm)] px-[var(--s2)]',
  md: 'h-[var(--h-md)] px-[var(--s3)]',
  lg: 'h-[var(--h-lg)] px-[var(--s4)]',
}
const SQUARE: Record<string, string> = {
  sm: 'h-[var(--h-sm)] w-[var(--h-sm)]',
  md: 'h-[var(--h-md)] w-[var(--h-md)]',
  lg: 'h-[var(--h-lg)] w-[var(--h-lg)]',
}
const VARIANT: Record<string, string> = {
  primary:
    'border-[var(--ink)] bg-[var(--ink)] text-[color:var(--inverse)] live:s-hover:border-[var(--ink-hover)] live:s-hover:bg-[var(--ink-hover)] live:s-active:bg-[var(--ink-active)] live:s-active:border-[var(--ink-active)]',
  secondary:
    'border-[var(--line-strong)] bg-[var(--surface)] text-[color:var(--ink)] live:s-hover:border-[var(--ink)] live:s-hover:bg-[var(--fill-hover)] live:s-active:bg-[var(--fill-active)] live:s-active:border-[var(--ink)]',
  ghost:
    'border-transparent bg-transparent text-[color:var(--ink)] live:s-hover:bg-[var(--fill-hover)] live:s-active:bg-[var(--fill-active)] disabled:border-transparent',
  critical:
    'border-[var(--critical)] bg-[var(--surface)] text-[color:var(--critical)] live:s-hover:bg-[var(--critical-soft)] live:s-active:bg-[var(--critical-soft-2)]',
}
// As calls to action, outline and ghost buttons keep their resting colours: the trace and the underline are the hover.
const CTA_VARIANT: Record<string, string> = {
  ...VARIANT,
  secondary: 'border-[var(--line-strong)] bg-[var(--surface)] text-[color:var(--ink)] live:s-active:bg-[var(--fill-active)]',
  ghost: 'border-transparent bg-transparent text-[color:var(--ink)] live:s-active:bg-[var(--fill-active)] disabled:border-transparent',
}

/** The classes a button of this variant and size wears, for controls that draw their own contents. */
export function buttonClass({ variant = 'secondary', size = 'md', iconOnly = false, cta = false }: { variant?: ButtonVariant; size?: ButtonSize; iconOnly?: boolean; cta?: boolean }) {
  return `${BASE} ${iconOnly ? SQUARE[size] ?? SQUARE.md : SIZE[size] ?? SIZE.md} ${(cta ? CTA_VARIANT : VARIANT)[variant] ?? VARIANT.secondary} ${cta ? 'kit-cta' : ''}`
}

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconType
  iconEnd?: IconType
  /** Icon-only: renders a square button; `label` becomes the accessible name. */
  iconOnly?: boolean
  label?: string
  loading?: boolean
  block?: boolean
  force?: ForceState
  /** Call to action: split-flap label, slide-through end icon, traced border (outline) or drawn underline (ghost).
   *  Defaults to on inside <Expressive>. */
  cta?: boolean
  /** Renders a link that looks like the button: navigation keeps open-in-new-tab and the link role. */
  href?: string
  target?: string
  rel?: string
  children?: ReactNode
}

export function Button({ variant = 'secondary', size = 'md', icon, iconEnd, iconOnly, label, loading, block, force, cta, href, target, rel, children, className = '', onClick, type = 'button', ...rest }: ButtonProps) {
  const expressive = useExpressive()
  const flair = (cta ?? expressive) && !iconOnly && variant !== 'critical'
  const content = children ?? label
  const text = typeof content === 'string' ? content : null
  const cls = `${buttonClass({ variant, size, iconOnly, cta: flair })} ${block ? 'w-full' : ''} ${className}`
  const body = (
    <>
        <span className={`inline-flex min-w-0 items-center gap-[var(--s1)] ${loading ? 'invisible' : ''}`}>
          {icon && <Icon as={icon} />}
          {!iconOnly && (flair && text
            ? <Flap text={text} className={variant === 'ghost' ? 'kit-draw' : ''} />
            : <span className="truncate">{content}</span>)}
          {iconEnd && !iconOnly && (flair ? <Slide as={iconEnd} /> : <Icon as={iconEnd} className="rtl:-scale-x-100" />)}
        </span>
        {flair && variant === 'secondary' && <Trace />}
        {loading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner size={16} />
          </span>
        )}
    </>
  )
  if (href) {
    return (
      <a href={href} target={target} rel={rel} data-force={force} aria-label={iconOnly ? label : undefined} className={cls}
        onClick={onClick as unknown as MouseEventHandler<HTMLAnchorElement>}>
        {body}
      </a>
    )
  }
  return (
    <button type={type} data-force={force} data-loading={loading || undefined} aria-busy={loading || undefined}
      aria-label={iconOnly ? label : undefined}
      onClick={loading ? undefined : onClick}
      className={cls}
      {...rest}>
      {body}
    </button>
  )
}

/** Buttons that share borders: a segmented row of actions. */
export function ButtonGroup({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-y-[var(--s1)] [&>*+*]:-ms-[var(--bw)] [&>*:focus-visible]:z-10 [&>*:hover]:z-10">
      {children}
    </div>
  )
}
