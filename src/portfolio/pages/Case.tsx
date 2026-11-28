// /work/:slug: detail view for a practice area or featured project. Pinned cover with live dither scene,
// overview, structured highlights, chapters, and next-item navigation.
import { useEffect, useRef } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Button } from '../../components/Button'
import { Slide } from '../../components/Micro'
import type { ScrollMark } from '../../components/PageScroll'
import { stickyTop, useArtDriver } from '../../components/portfolio/motion'
import { Reveal, RiseText } from '../../components/portfolio/Text'
import { useTo } from '../../landing/links'
import { CHAPTERS } from '../cases'
import { SCENES } from '../../illustration/scenes'
import { disciplineLabel, nextOf, PROJECTS, type Project } from '../data'
import { BAND, Facts, HERO, nOf, ProjectArt, RULE, WRAP } from '../parts'
import { BackLink } from '../../site/parts'
import { useKit } from '../../lib/tokens'

export const caseMarks = (p: Project): ScrollMark[] => [
  { id: 'top', label: p.title, index: '' },
  { id: 'overview', label: 'Overview', index: '01' },
  ...(CHAPTERS[p.slug]?.() ?? []).map((c, i) => ({ id: c.id, label: c.title, index: String(i + 2).padStart(2, '0') })),
  { id: 'next', label: 'Next', index: '' },
]

function useCovered(cover: React.RefObject<HTMLElement | null>, sheet: React.RefObject<HTMLDivElement | null>) {
  const { moving } = useKit()
  const p = useRef(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const c = cover.current,
        s = sheet.current
      if (!c || !s) return
      const h = c.getBoundingClientRect().height
      p.current = Math.min(1, Math.max(0, 1 - (s.getBoundingClientRect().top - stickyTop()) / Math.max(1, h)))
      c.style.setProperty('--p', String(moving ? Math.round(p.current * 1e3) / 1e3 : 0))
      c.dataset.covered = String(p.current >= 1)
    }
    const req = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', req, { passive: true })
    window.addEventListener('resize', req)
    return () => {
      window.removeEventListener('scroll', req)
      window.removeEventListener('resize', req)
      cancelAnimationFrame(raf)
    }
  }, [cover, sheet, moving])
  return p
}

function Cover({ p, sheet }: { p: Project; sheet: React.RefObject<HTMLDivElement | null> }) {
  const box = useRef<HTMLElement>(null)
  const covered = useCovered(box, sheet)
  const driver = useArtDriver(box, { drift: 0.14, push: 0.6, past: () => covered.current })
  const i = PROJECTS.indexOf(p)
  return (
    <section
      ref={box}
      id="top"
      aria-labelledby="case-title"
      className="group/cover @container sticky top-[var(--sticky-top)] z-0 h-[calc(100svh-var(--sticky-top))] min-h-[560px] overflow-clip bg-[var(--surface)]"
    >
      <ProjectArt
        project={p}
        driver={driver}
        fade="bottom"
        fadeAmount={SCENES[p.scene].kind === 'object' ? 0.15 : 0.5}
        className="absolute inset-x-0 top-0 h-[60%] group-data-[covered=true]/cover:hidden"
      />
      <div className={`${WRAP} flex h-full flex-col justify-end pt-[var(--s4)] pb-[var(--s5)]`} style={{ opacity: 'calc(1 - var(--p, 0) * 1.6)', translate: '0 calc(var(--p, 0) * -120px)' }}>
        <div className="flex flex-col gap-[var(--s4)]">
          <div className="flex items-center justify-between gap-[var(--s2)]">
            <BackLink to="/work">Practice &amp; Projects</BackLink>
            <span className="t-caption text-[color:var(--ink-2)]">{nOf(i, PROJECTS.length)}</span>
          </div>
          <div className="flex flex-col gap-[var(--s2)]">
            <RiseText as="h1" id="case-title" text={p.title} className={HERO} />
            <Reveal delay={200} margin="0px">
              <p className="max-w-[46ch] t-lead">{p.line}</p>
            </Reveal>
            {p.externalUrl && (
              <div className="pt-[var(--s1)]">
                <Button variant="primary" iconEnd={ArrowUpRight} href={p.externalUrl} target="_blank" rel="noopener noreferrer">
                  {p.externalLabel ?? 'Open live app'}
                </Button>
              </div>
            )}
          </div>
          <Reveal delay={320} margin="0px">
            <dl className="grid grid-cols-2 gap-x-[var(--s3)] gap-y-[var(--s2)] @[720px]:grid-cols-4">
              {([
                ['Focus', p.audience],
                ['Role', p.role],
                ['Format', p.format],
                ['Location', p.location],
              ] as const).map(([k, v]) => (
                <div key={k} className="flex flex-col gap-[var(--s-h)] border-t-[length:var(--bw)] border-solid border-[var(--ink)] pt-[var(--s1)]">
                  <dt className="t-caption text-[color:var(--ink-2)]">{k}</dt>
                  <dd className="t-label">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Overview({ p }: { p: Project }) {
  return (
    <section id="overview" aria-labelledby="overview-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s8)] py-[var(--s8)] @[720px]:py-[var(--s12)]`}>
        <div className="grid gap-[var(--s6)] @[960px]:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] @[960px]:gap-[var(--s8)]">
          <div className="flex flex-col gap-[var(--s3)]">
            <h2 id="overview-title" className="t-caption text-[color:var(--ink-2)]">
              01 · Overview
            </h2>
            <Reveal>
              <p className="text-[clamp(20px,2.2cqi,28px)] leading-[1.45] tracking-[-0.015em]">{p.summary}</p>
            </Reveal>
          </div>
          <Facts
            rows={[
              ['Audience', p.audience],
              ['Role', p.role],
              ['Format', p.format],
              ['Location', p.location],
              ['Areas', p.disciplines.map(disciplineLabel).join(', ')],
            ]}
          />
        </div>
        <ul aria-label="Key pillars" className={`grid grid-cols-2 border-t-[length:var(--bw)] ${RULE} @[960px]:grid-cols-4`}>
          {p.highlights.map((h, i) => (
            <li
              key={h.value}
              className={`flex flex-col gap-[var(--s1)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)] pe-[var(--s2)] @[960px]:border-b-0 ${
                i ? '@[960px]:border-s-[length:var(--bw)] @[960px]:ps-[var(--s3)]' : ''
              } ${i % 2 ? 'border-s-[length:var(--bw)] ps-[var(--s2)] @[960px]:ps-[var(--s3)]' : ''}`}
            >
              <span className="text-[clamp(22px,2.6cqi,32px)] leading-[1.1] tracking-[-0.03em]">{h.value}</span>
              <span className="max-w-[26ch] t-caption text-[color:var(--ink-2)]">{h.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Next({ p }: { p: Project }) {
  const to = useTo()
  const n = nextOf(p.slug)
  const box = useRef<HTMLAnchorElement>(null)
  const driver = useArtDriver(box, { drift: 0.2, push: 0 })
  return (
    <section id="next" aria-label="Next practice area" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
      <a ref={box} {...to(`/work/${n.slug}`)} className="kit-hover group relative block min-h-[min(70vh,600px)] outline-none s-focus:ring-focus">
        <ProjectArt
          project={n}
          driver={driver}
          fade="left"
          fadeAmount={SCENES[n.scene].kind === 'object' ? 0.2 : 0.5}
          className="absolute inset-y-0 end-0 w-full transition-[opacity] duration-[var(--dur-slow)] [opacity:0.55] group-hover:opacity-100 @[960px]:w-[60%]"
        />
        <span className={`${WRAP} relative flex min-h-[min(70vh,600px)] flex-col justify-between py-[var(--s6)]`}>
          <span className="flex items-center justify-between t-caption text-[color:var(--ink-2)]">
            <span>Next</span>
            <span>{nOf(PROJECTS.indexOf(n), PROJECTS.length)}</span>
          </span>
          <span className="flex flex-col gap-[var(--s3)]">
            <span className={`${HERO} kit-draw self-start`}>{n.title}</span>
            <span className="max-w-[42ch] t-lead text-[color:var(--ink-2)]">{n.line}</span>
            <span className="inline-flex items-center gap-[var(--s1)] t-label">
              Explore {n.title} <Slide as={ArrowRight} size={14} />
            </span>
          </span>
        </span>
      </a>
    </section>
  )
}

export function CaseStudy({ project: p }: { project: Project }) {
  const chapters = CHAPTERS[p.slug]?.() ?? []
  const sheet = useRef<HTMLDivElement>(null)
  return (
    <>
      <Cover p={p} sheet={sheet} />
      <div ref={sheet} className="relative z-[1] flex min-w-0 flex-col">
        <Overview p={p} />
        {chapters.map(c => (
          <div key={c.id} className="contents">
            {c.node}
          </div>
        ))}
        <Next p={p} />
      </div>
    </>
  )
}
