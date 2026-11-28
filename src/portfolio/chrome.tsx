// Site chrome: sticky header (brand mark, navigation with gliding hover fill, Martinez Pacific time, Command Palette,
// Inspect toggle, ThemeToggle, Contact), full-screen narrow MenuSheet, and footer with site links and kinetic wordmark.
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Menu, Search, X } from 'lucide-react'
import { Button, buttonClass } from '../components/Button'
import { StatusMark } from '../components/Display'
import { Icon } from '../components/Icon'
import { Flap, Slide } from '../components/Micro'
import { InspectToggle } from '../components/portfolio/Inspect'
import { useClock } from '../components/portfolio/motion'
import { RiseText } from '../components/portfolio/Text'
import { ThemeToggle } from '../components/ThemeToggle'
import { Illustration } from '../illustration/Illustration'
import { useIsCurrent, useLinker, useTo } from '../landing/links'
import { useKit, type ThemeName } from '../lib/tokens'
import { BLOG_POSTS, PERSON, PROJECTS } from './data'
import { Brand, CopyEmail, RULE } from './parts'

const MEASURE = 'mx-auto w-full max-w-[calc(var(--u)*150)] px-[var(--s3)] @[720px]:px-[var(--s6)]'
export const SECTIONS: [string, string][] = [
  ['Practice', '/work'],
  ['Blog', '/blog'],
  ['About', '/about'],
]

const NAV_LINK =
  'relative z-[1] inline-flex h-[var(--h-sm)] items-center px-[var(--s1)] t-label text-[color:var(--ink-2)] outline-none transition-[color] duration-[var(--dur)] ' +
  's-hover:text-[color:var(--ink)] s-focus:ring-focus aria-[current=page]:text-[color:var(--ink)] ' +
  'after:absolute after:inset-x-[var(--s1)] after:bottom-[6px] after:h-[var(--bw)] after:origin-left after:scale-x-0 after:bg-[var(--ink)] after:transition-[scale] after:duration-[var(--dur-slow)] after:ease-[var(--ease)] aria-[current=page]:after:scale-x-100'

function Sections() {
  const to = useTo()
  const isCurrent = useIsCurrent()
  const box = useRef<HTMLDivElement>(null)
  const [fill, setFill] = useState({ x: 0, w: 0, on: false, glide: false })
  const over = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse' || !box.current) return
    const a = e.currentTarget.getBoundingClientRect()
    const b = box.current.getBoundingClientRect()
    setFill(f => ({ x: a.left - b.left, w: a.width, on: true, glide: f.on }))
  }
  return (
    <div ref={box} onPointerLeave={() => setFill(f => ({ ...f, on: false, glide: false }))} className="relative hidden @[960px]:flex">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[100px] origin-left bg-[var(--fill-hover)]"
        style={{
          opacity: fill.on ? 1 : 0,
          transform: `translateX(${fill.x}px) scaleX(${fill.w / 100})`,
          transition: fill.glide ? 'transform var(--dur-slow) var(--ease), opacity var(--dur) var(--ease)' : 'opacity var(--dur) var(--ease)',
        }}
      />
      <ul className="flex items-center gap-[var(--s-h)]">
        {SECTIONS.map(([l, p]) => (
          <li key={p}>
            <a {...to(p)} onPointerEnter={over} aria-current={isCurrent(p) ? 'page' : undefined} className={NAV_LINK}>
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** "Martinez 14:32 PT", ticking. */
export function LocalTime({ short = false, className = '' }: { short?: boolean; className?: string }) {
  const now = useClock(PERSON.tz)
  return (
    <span className={`tabular-nums ${className}`}>
      {short ? 'CA' : PERSON.cityShort} {now} PT
    </span>
  )
}

export function Header({
  theme,
  onTheme,
  onPalette,
}: {
  theme: ThemeName
  onTheme: (t: ThemeName) => void
  onPalette: () => void
}) {
  const to = useTo()
  const linker = useLinker()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [linker?.path])
  return (
    <header className="@container w-full border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)]">
      <nav aria-label="Main" className={`${MEASURE} flex h-[calc(var(--u)*8)] items-center gap-[var(--s3)]`}>
        <a {...to('/')} aria-label={`${PERSON.name}, home`} className="kit-hover flex shrink-0 items-center outline-none s-focus:ring-focus">
          <Brand />
        </a>
        <Sections />
        <div className="ms-auto flex min-w-0 items-center gap-[var(--s1)]">
          <span className="hidden items-center gap-[var(--s1)] pe-[var(--s2)] t-caption text-[color:var(--ink-2)] @[1280px]:inline-flex">
            <StatusMark tone="positive" />
            {PERSON.availability}
          </span>
          <LocalTime className="hidden pe-[var(--s1)] t-caption text-[color:var(--ink-2)] @[1080px]:inline" />
          <button
            type="button"
            aria-label="Open command palette"
            title="Search & jump (⌘K)"
            onClick={onPalette}
            className={`${buttonClass({ variant: 'ghost', size: 'sm' })} hidden gap-[6px] px-[var(--s1)] @[720px]:inline-flex`}
          >
            <Icon as={Search} size={14} />
            <span className="t-caption text-[color:var(--ink-2)]">⌘K</span>
          </button>
          <InspectToggle className="hidden @[720px]:inline-flex" />
          <span className="hidden @[480px]:inline-flex">
            <ThemeToggle theme={theme} onChange={onTheme} />
          </span>
          <Button size="sm" variant="primary" {...to('/contact')} className="hidden @[480px]:inline-flex">
            Contact
          </Button>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="pf-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
            className="grid size-[var(--h-sm)] shrink-0 place-items-center border-[length:var(--bw)] border-solid border-[var(--line-strong)] outline-none s-hover:bg-[var(--fill-hover)] s-focus:ring-focus @[960px]:hidden"
          >
            <Icon as={open ? X : Menu} />
          </button>
        </div>
      </nav>
      {open && <MenuSheet theme={theme} onTheme={onTheme} onClose={() => setOpen(false)} />}
    </header>
  )
}

/** Narrow full-screen navigation menu. */
function MenuSheet({ theme, onTheme, onClose }: { theme: ThemeName; onTheme: (t: ThemeName) => void; onClose: () => void }) {
  const to = useTo()
  const isCurrent = useIsCurrent()
  useEffect(() => {
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', key)
    return () => {
      html.style.overflow = was
      window.removeEventListener('keydown', key)
    }
  }, [onClose])
  const links: [string, string][] = [...SECTIONS, ['CV', '/cv'], ['Contact', '/contact']]
  return (
    <div id="pf-menu" className="kit-print-in fixed inset-x-0 bottom-0 top-[calc(var(--u)*8)] z-40 flex flex-col overflow-y-auto border-t-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] @container">
      <Illustration scene="current" fade="top" fadeAmount={0.7} className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%]" />
      <ul className={`${MEASURE} relative flex flex-col pt-[var(--s3)]`}>
        {links.map(([l, p], i) => (
          <li key={p} className={`border-b-[length:var(--bw)] ${RULE}`}>
            <a {...to(p)} aria-current={isCurrent(p) ? 'page' : undefined} className="group flex items-baseline gap-[var(--s3)] py-[var(--s2)] outline-none s-focus:ring-focus">
              <span className="w-[3ch] t-caption text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
              <RiseText
                text={l}
                delay={i * 50}
                className="text-[clamp(32px,9cqi,56px)] leading-[1.1] tracking-[-0.035em] group-aria-[current=page]:underline group-aria-[current=page]:decoration-[length:var(--bw)] group-aria-[current=page]:underline-offset-[8px]"
              />
            </a>
          </li>
        ))}
      </ul>
      <div className={`${MEASURE} relative mt-auto flex flex-wrap items-center justify-between gap-[var(--s2)] py-[var(--s3)] t-caption`}>
        <span className="flex flex-col gap-[var(--s-h)]">
          <CopyEmail />
          <LocalTime className="text-[color:var(--ink-2)]" />
        </span>
        <ThemeToggle theme={theme} onChange={onTheme} />
      </div>
    </div>
  )
}

/* ---- Footer ----------------------------------------------------------------------------------------------------- */
function FootLink({ label, path, external = false }: { label: string; path: string; external?: boolean }) {
  const to = useTo()
  if (external) {
    return (
      <a
        href={path}
        target="_blank"
        rel="noopener noreferrer"
        className="kit-hover inline-flex items-center gap-[var(--s-h)] whitespace-nowrap t-body outline-none s-focus:ring-focus"
      >
        <span className="kit-draw">{label}</span>
        <span className="inline-flex text-[color:var(--ink-2)]">
          <Slide as={ArrowUpRight} size={12} dir="ne" />
        </span>
      </a>
    )
  }
  return (
    <a {...to(path)} className="kit-hover inline-flex items-center gap-[var(--s-h)] whitespace-nowrap t-body outline-none s-focus:ring-focus">
      <span className="kit-draw">{label}</span>
      <span className="inline-flex text-[color:var(--ink-2)]">
        <Slide as={ArrowUpRight} size={12} dir="ne" />
      </span>
    </a>
  )
}

export function Footer() {
  const to = useTo()
  const cols: [string, { label: string; path: string; external?: boolean }[]][] = [
    [
      'Site',
      [
        { label: 'Home', path: '/' },
        { label: 'Practice', path: '/work' },
        { label: 'Blog', path: '/blog' },
        { label: 'About', path: '/about' },
        { label: 'Contact', path: '/contact' },
      ],
    ],
    ['Practice', PROJECTS.map(p => ({ label: p.title, path: `/work/${p.slug}` }))],
    ['Blog', BLOG_POSTS.slice(0, 4).map(post => ({ label: post.topic, path: `/blog/${post.slug}` }))],
    [
      'Links',
      [
        { label: 'Speak2Hear', path: PERSON.speak2hearUrl, external: true },
        { label: 'GitHub', path: PERSON.githubUrl, external: true },
        { label: 'Curriculum vitae', path: '/cv' },
        { label: 'Colophon', path: '/colophon' },
      ],
    ],
  ]
  return (
    <footer className="@container w-full overflow-hidden border-t-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)]">
      <div className={`${MEASURE} flex flex-col gap-[var(--s6)] pt-[var(--s8)] pb-[var(--s4)]`}>
        <div className="grid gap-[var(--s6)] @[960px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="flex max-w-[42ch] flex-col gap-[var(--s3)]">
            <p className="t-lead text-[color:var(--ink-2)]">
              {PERSON.shortRole} in {PERSON.city} ({PERSON.region}). Independent K–8 private tutoring and adult education in GED, ESL, and career readiness.
            </p>
            <div className="flex flex-col gap-[var(--s1)] t-body">
              <CopyEmail />
              <LocalTime className="text-[color:var(--ink-2)]" />
            </div>
            <ul aria-label="Elsewhere" className="flex flex-wrap gap-x-[var(--s3)] gap-y-[var(--s1)] t-caption text-[color:var(--ink-2)]">
              {PERSON.elsewhere.map(e => (
                <li key={e.label}>
                  <a href={e.href} target="_blank" rel="noopener noreferrer" className="kit-draw text-[color:var(--ink)] outline-none s-focus:ring-focus">
                    {e.label}
                  </a>{' '}
                  {e.text}
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Site" className="grid grid-cols-2 gap-[var(--s4)] @[640px]:grid-cols-4">
            {cols.map(([h, ls]) => (
              <div key={h} className="flex min-w-0 flex-col gap-[var(--s2)]">
                <p className="t-caption text-[color:var(--ink-2)]">{h}</p>
                <ul className="flex flex-col gap-[var(--s1)]">
                  {ls.map(item => (
                    <li key={`${h}:${item.path}`}>
                      <FootLink label={item.label} path={item.path} external={item.external} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <a
          {...to('/')}
          aria-label={`${PERSON.name}, home`}
          className="kit-hover block self-start whitespace-nowrap text-[clamp(36px,10.6cqi,160px)] leading-[0.84] tracking-[-0.06em] outline-none s-focus:ring-focus"
        >
          <Flap text={PERSON.name} className="[--step:calc(var(--stagger)*6)]" />
        </a>
        <div className="flex flex-wrap items-center justify-between gap-x-[var(--s3)] gap-y-[var(--s1)] t-caption text-[color:var(--ink-2)]">
          <span>
            © 2026 {PERSON.name} · {PERSON.city} · Set in Geist Mono on an 8 px grid ·{' '}
            <a {...to('/colophon')} className="kit-draw text-[color:var(--ink)] outline-none s-focus:ring-focus">
              Colophon
            </a>
          </span>
          <span className="flex items-center gap-[var(--s3)]">
            <span className="hidden @[720px]:inline">
              Press <kbd className="border-[length:var(--bw)] border-solid border-[var(--line-strong)] px-[4px] text-[color:var(--ink)]">⌘K</kbd> to jump ·{' '}
              <kbd className="border-[length:var(--bw)] border-solid border-[var(--line-strong)] px-[4px] text-[color:var(--ink)]">I</kbd> to inspect
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
              className="kit-hover inline-flex items-center gap-[var(--s1)] text-[color:var(--ink)] outline-none s-focus:ring-focus"
            >
              <span className="kit-draw">Back to top</span>
              <Icon as={ArrowUp} size={14} />
            </button>
          </span>
        </div>
      </div>
    </footer>
  )
}

/* ---- Curtain ---------------------------------------------------------------------------------------------------- */
const CurtainCtx = createContext(0)
export const useCurtain = () => useContext(CurtainCtx)
const CURTAIN_MS = 1200

export function Curtain({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const { moving } = useKit()
  const [phase, setPhase] = useState<'count' | 'lift' | 'gone'>(enabled && moving ? 'count' : 'gone')
  const [n, setN] = useState(0)
  const wait = useRef(phase === 'gone' ? 0 : CURTAIN_MS + 150)
  useEffect(() => {
    if (phase !== 'count') return
    let raf = 0
    const t0 = performance.now()
    const run = (now: number) => {
      const k = Math.min(1, (now - t0) / (CURTAIN_MS - 400))
      setN(Math.round(100 * (1 - (1 - k) ** 2)))
      if (k < 1) raf = requestAnimationFrame(run)
      else setPhase('lift')
    }
    raf = requestAnimationFrame(run)
    const skip = () => setPhase('lift')
    window.addEventListener('keydown', skip, { once: true })
    window.addEventListener('pointerdown', skip, { once: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [phase])
  useEffect(() => {
    if (phase !== 'lift') return
    const t = window.setTimeout(() => setPhase('gone'), 600)
    return () => window.clearTimeout(t)
  }, [phase])
  return (
    <CurtainCtx.Provider value={wait.current}>
      {children}
      {phase !== 'gone' && (
        <div
          aria-hidden
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[var(--surface)] p-[var(--s3)] @container @[720px]:p-[var(--s6)]"
          style={{ clipPath: phase === 'lift' ? 'inset(0 0 100% 0)' : 'inset(0 0 0 0)', transition: 'clip-path 600ms cubic-bezier(0.65, 0, 0.35, 1)' } as CSSProperties}
        >
          <span className="flex items-center justify-between t-caption text-[color:var(--ink-2)]">
            <Brand />
            <span>{PERSON.shortRole}</span>
          </span>
          <div className="flex flex-col gap-[var(--s2)]">
            <span className="text-[clamp(64px,18cqi,240px)] leading-[0.8] tracking-[-0.06em] tabular-nums">{String(n).padStart(3, '0')}</span>
            <span className="relative block h-[var(--bw)] w-full bg-[var(--line)]">
              <span className="absolute inset-y-0 start-0 bg-[var(--ink)]" style={{ width: `${n}%` }} />
            </span>
            <span className="flex justify-between t-caption text-[color:var(--ink-2)]">
              <span>{PERSON.region}</span>
              <span>{PERSON.city}</span>
            </span>
          </div>
        </div>
      )}
    </CurtainCtx.Provider>
  )
}

/** Inline arrow link with animated underline and sliding arrow. */
export function ArrowLink({ to: path, children, className = '' }: { to: string; children: React.ReactNode; className?: string }) {
  const to = useTo()
  return (
    <a {...to(path)} className={`kit-hover inline-flex items-center gap-[var(--s1)] t-label outline-none s-focus:ring-focus ${className}`}>
      <span className="kit-draw">{children}</span>
      <Slide as={ArrowRight} size={14} />
    </a>
  )
}
