// Parts every page of the site is built from: the page measure and band, the page head (words over a strip of
// dither art), a back link for nested pages, links that draw their underline, rich text with inline links and code, code blocks that copy, an
// "On this page" index that follows the scroll, and the reversed-moment scopes the home page uses on Dark.
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react'
import { useToast } from '../components/Feedback'
import { Icon } from '../components/Icon'
import { Slide } from '../components/Micro'
import { useTo } from '../landing/links'
import { HERO } from '../landing/parts'
import { Reverse } from '../illustration/applications'
import { Illustration } from '../illustration/Illustration'
import { CropMarks } from '../illustration/parts'
import type { SceneId } from '../illustration/scenes'
import type { Art } from '../illustration/types'
import { useKit } from '../lib/tokens'

export const WRAP = 'relative mx-auto w-full max-w-[calc(var(--u)*150)] px-[var(--s3)] @[720px]:px-[var(--s6)]'
// overflow: clip, not hidden, so sticky columns inside a band still stick to the page.
export const BAND = '@container relative isolate w-full min-w-0 overflow-clip'
export const RULE = 'border-[var(--line)] border-solid'

/** A full-width band at the page measure. */
export function Band({ id, label, tone = 'surface', pad = 'md', border = false, className = '', children }: {
  id?: string; label?: string; tone?: 'surface' | 'canvas'; pad?: 'sm' | 'md' | 'none'; border?: boolean; className?: string; children: ReactNode
}) {
  const py = { none: '', sm: 'py-[var(--s6)] @[720px]:py-[var(--s8)]', md: 'py-[var(--s8)] @[720px]:py-[var(--s12)]' }[pad]
  return (
    <section id={id} aria-label={label} className={`${BAND} ${tone === 'canvas' ? 'bg-[var(--canvas)]' : 'bg-[var(--surface)]'} ${border ? `border-t-[length:var(--bw)] ${RULE}` : ''}`}>
      <div className={`${WRAP} ${py} ${className}`}>{children}</div>
    </section>
  )
}

/* ---- Reversed moments (see the home page) ------------------------------------------------------------------ */
export const useDark = () => useKit().theme === 'dark'
/** Wraps art that prints light out of ink; on Dark it swaps ink and paper so the plate stays dark. */
export function ArtScope({ children, className = '' }: { children: ReactNode; className?: string }) {
  return useDark() ? <Reverse className={className}>{children}</Reverse> : <div className={className}>{children}</div>
}
/** Wraps words that sit on a reversed moment; on Dark they need no reversing. */
export function WordScope({ children, className = '' }: { children: ReactNode; className?: string }) {
  return useDark() ? <div className={className}>{children}</div> : <Reverse className={className}>{children}</Reverse>
}

/* ---- Links ---------------------------------------------------------------------------------------------------- */
/** An inline link: ink, with a hairline drawn under it on hover and an arrow that slides through. */
export function TextLink({ to, children, arrow = true, className = '' }: { to: string; children: ReactNode; arrow?: boolean; className?: string }) {
  const go = useTo()
  return (
    <a {...go(to)} className={`kit-hover inline-flex items-center gap-[var(--s1)] t-label outline-none s-focus:ring-focus ${className}`}>
      <span className="kit-draw">{children}</span>{arrow && <Slide as={ArrowRight} size={14} />}
    </a>
  )
}

/** Inline text with [links](/path) and `code`. Links lead through the site's router. */
export function Rich({ text }: { text: string }) {
  const go = useTo()
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/g)
  return (
    <>
      {parts.map((p, i) => {
        const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) return <a key={i} {...go(link[2])} className="kit-draw text-[color:var(--ink)] underline decoration-[var(--line-strong)] decoration-[length:var(--bw)] underline-offset-[3px] outline-none s-hover:no-underline s-focus:ring-focus">{link[1]}</a>
        if (p.startsWith('`') && p.endsWith('`') && p.length > 1) return <code key={i} className="border-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--canvas)] px-[var(--s-h)] t-code text-[color:var(--ink)]">{p.slice(1, -1)}</code>
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

/* ---- Page head ------------------------------------------------------------------------------------------------ */
/** The way back from a nested page (a customer story) to its index. Top-level pages need none: the nav marks them. */
export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  const go = useTo()
  return (
    <a {...go(to)} className="kit-hover inline-flex items-center gap-[var(--s1)] self-start t-caption text-[color:var(--ink-2)] outline-none s-hover:text-[color:var(--ink)] s-focus:ring-focus">
      <Icon as={ArrowLeft} size={14} className="rtl:-scale-x-100" /><span className="kit-draw">{children}</span>
    </a>
  )
}

/** The top of a page: what this page is, and a strip of art that dissolves up into the words. The nav already says
 *  where you are, so the head carries no breadcrumb and no label repeating the page's name. */
export function PageHead({ id = 'top', title, lead, actions, art, figure, aside, compact = false }: {
  id?: string; title: ReactNode; lead?: ReactNode; actions?: ReactNode
  art?: { scene: SceneId } & Partial<Art>; figure?: [string, string]; aside?: ReactNode; compact?: boolean
}) {
  const { scene, ...rest } = art ?? { scene: 'current' as SceneId }
  return (
    <section id={id} aria-label="Introduction" className={`${BAND} bg-[var(--surface)]`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s4)] ${compact ? 'pt-[var(--s6)] pb-[var(--s6)] @[720px]:pt-[var(--s8)]' : 'pt-[var(--s6)] @[720px]:pt-[var(--s10)]'} ${art ? '' : compact ? '' : 'pb-[var(--s8)] @[720px]:pb-[var(--s10)]'}`}>
        <div className="grid gap-[var(--s4)] @[960px]:grid-cols-[minmax(0,1fr)_auto] @[960px]:items-end">
          <div className="flex min-w-0 flex-col gap-[var(--s3)]">
            <h1 className={`${HERO} ${compact ? 'text-[clamp(36px,5.6cqi,64px)]' : ''} max-w-[18ch]`}>{title}</h1>
            {lead && <p className="max-w-[56ch] t-lead text-[color:var(--ink-2)]">{lead}</p>}
          </div>
          {(actions || aside) && <div className="flex min-w-0 flex-col gap-[var(--s2)] @[960px]:items-end">{aside}{actions && <div className="flex flex-wrap gap-[var(--s1)]">{actions}</div>}</div>}
        </div>
      </div>
      {art && (
        <figure className="m-0 mt-[var(--s4)] @[720px]:mt-[var(--s6)]">
          <div className="relative h-[calc(var(--u)*30)] @[720px]:h-[calc(var(--u)*40)]">
            <Illustration scene={scene} fade="top" fadeAmount={0.45} className="absolute inset-0" {...rest} />
          </div>
          {figure && (
            <figcaption className={`${WRAP} flex justify-between gap-[var(--s2)] border-t-[length:var(--bw)] ${RULE} py-[var(--s1)] t-caption text-[color:var(--ink-2)]`}>
              <span>{figure[0]}</span><span>{figure[1]}</span>
            </figcaption>
          )}
        </figure>
      )}
    </section>
  )
}

/** A square or wide plate of art with crop marks, for figures inside a page. */
export function Plate({ scene, ratio = 'aspect-[4/3]', caption, reversed = false, className = '', ...art }: {
  scene: SceneId; ratio?: string; caption?: [string, string]; reversed?: boolean; className?: string
} & Partial<Art>) {
  const dark = useDark()
  return (
    <figure className={`m-0 flex min-w-0 flex-col gap-[var(--s2)] ${className}`}>
      <div className={`relative ${ratio} ${reversed && !dark ? 'bg-[var(--ink)]' : `border-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}`}>
        {reversed
          ? <ArtScope className="absolute inset-0"><Illustration scene={scene} invert className="absolute inset-0" {...art} /></ArtScope>
          : <Illustration scene={scene} className="absolute inset-0" {...art} />}
        <CropMarks />
      </div>
      {caption && <figcaption className="flex justify-between gap-[var(--s2)] t-caption text-[color:var(--ink-2)]"><span>{caption[0]}</span><span>{caption[1]}</span></figcaption>}
    </figure>
  )
}

/* ---- Code ------------------------------------------------------------------------------------------------------ */
export function CodeBlock({ code, title = 'Terminal', lang = 'zsh' }: { code: string; title?: string; lang?: string }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  useEffect(() => { if (!done) return; const t = window.setTimeout(() => setDone(false), 1600); return () => window.clearTimeout(t) }, [done])
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setDone(true); toast.push({ title: 'Copied', body: `${code.split('\n').length} line${code.includes('\n') ? 's' : ''} on the clipboard.`, tone: 'positive' }) }
    catch { toast.push({ title: 'Could not copy', body: 'Select the text and copy it by hand.', tone: 'caution' }) }
  }
  return (
    <figure className="m-0 flex min-w-0 flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--canvas)]">
      <figcaption className={`flex items-center justify-between gap-[var(--s2)] border-b-[length:var(--bw)] ${RULE} ps-[var(--s2)] pe-[var(--s-h)] t-caption text-[color:var(--ink-2)]`}>
        <span className="py-[var(--s1)]">{title}</span>
        <span className="inline-flex items-center gap-[var(--s1)]">
          <span>{lang}</span>
          <button type="button" onClick={copy} aria-label={done ? 'Copied' : 'Copy code'}
            className="grid size-[var(--h-xs)] place-items-center text-[color:var(--ink-2)] outline-none transition-[background-color,color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-hover:text-[color:var(--ink)] s-focus:ring-focus">
            <Icon as={done ? Check : Copy} size={14} />
          </button>
        </span>
      </figcaption>
      <pre className="kit-noscroll overflow-x-auto p-[var(--s2)] t-code"><code>{code.split('\n').map((l, i) => (
        <span key={i} className="block whitespace-pre">{l.startsWith('$ ') ? <><span className="select-none text-[color:var(--ink-3)]">$ </span>{l.slice(2)}</> : l.startsWith('#') ? <span className="text-[color:var(--ink-2)]">{l}</span> : l || ' '}</span>
      ))}</code></pre>
    </figure>
  )
}

/* ---- On this page ---------------------------------------------------------------------------------------------- */
/** The id of the section the reader is in: the last one whose top has passed just under the sticky bar. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? '')
  const key = ids.join(',')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const sticky = document.querySelector<HTMLElement>('[data-scroll-sticky]')?.offsetHeight ?? 0
      const line = sticky + 96
      let cur = ids[0] ?? ''
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) cur = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = ids[ids.length - 1] ?? cur
      setActive(cur)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}

/** "On this page": the sections as links, the current one marked with an ink rule. */
export function Toc({ items, label = 'On this page' }: { items: { id: string; title: string }[]; label?: string }) {
  const go = useTo()
  const active = useActiveSection(items.map(i => i.id))
  return (
    <nav aria-label={label} className="flex flex-col gap-[var(--s2)]">
      <p className="t-caption text-[color:var(--ink-2)]">{label}</p>
      <ol className={`flex flex-col border-s-[length:var(--bw)] ${RULE}`}>
        {items.map(i => (
          <li key={i.id}>
            <a {...go(`#${i.id}`)} aria-current={active === i.id ? 'location' : undefined}
              className="relative -ms-[var(--bw)] flex border-s-[length:var(--bw)] border-solid border-transparent py-[var(--s-h)] ps-[var(--s2)] t-body text-[color:var(--ink-2)] outline-none transition-[color,border-color] duration-[var(--dur)] s-hover:text-[color:var(--ink)] s-focus:ring-focus aria-[current=location]:border-[var(--ink)] aria-[current=location]:text-[color:var(--ink)]">
              {i.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** A checked list, for what a plan or a page includes. */
export function Checks({ items, className = '' }: { items: string[]; className?: string }) {
  return <ul className={`flex flex-col gap-[var(--s1)] ${className}`}>{items.map(x => <li key={x} className="flex items-baseline gap-[var(--s1)] t-body"><span className="translate-y-[2px]"><Icon as={Check} size={14} /></span>{x}</li>)}</ul>
}

/** Key and value on a dotted leader, like the manifest. */
export function Leader({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div className="flex min-w-0 items-baseline gap-[var(--s1)]">
      <dt className="shrink-0 t-caption text-[color:var(--ink-2)]">{k}</dt>
      <span aria-hidden className="min-w-[var(--s2)] flex-1 border-b-[length:var(--bw)] border-dotted border-[var(--line-strong)]" />
      <dd className="min-w-0 truncate t-body">{v}</dd>
    </div>
  )
}
