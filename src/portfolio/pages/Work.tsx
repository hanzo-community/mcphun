// /work?d=tutoring&view=grid: Melissa McPhun's teaching practice & featured projects, as an index with hover
// previews or a grid of plates, filtered by focus area, followed by a concise background timeline.
import { useRef } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ScrollMark } from '../../components/PageScroll'
import { HoverPreview } from '../../components/portfolio/HoverPreview'
import { useArtDriver } from '../../components/portfolio/motion'
import { Reveal } from '../../components/portfolio/Text'
import { Slide } from '../../components/Micro'
import { CropMarks } from '../../illustration/parts'
import { useLinker, useTo } from '../../landing/links'
import { DISCIPLINES, disciplineLabel, EDUCATION, EXPERIENCE, PROJECTS, projectOf, type Discipline, type Project } from '../data'
import { BAND, Head, nOf, PageTop, ProjectArt, RULE, WRAP } from '../parts'

export const WORK_MARKS: ScrollMark[] = [
  { id: 'top', label: 'Practice', index: '' },
  { id: 'index', label: 'Areas & Projects', index: '01' },
  { id: 'background', label: 'Background', index: '02' },
]

const CHIP =
  'inline-flex h-[var(--h-sm)] items-center gap-[var(--s1)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] px-[var(--s1)] t-label outline-none transition-[background-color,border-color,color] duration-[var(--dur)] s-hover:border-[var(--ink)] s-focus:ring-focus aria-[current=true]:border-[var(--ink)] aria-[current=true]:bg-[var(--ink)] aria-[current=true]:text-[color:var(--inverse)]'

function Row({ p, i }: { p: Project; i: number }) {
  const to = useTo()
  return (
    <li data-preview={p.slug}>
      <a
        {...to(`/work/${p.slug}`)}
        className={`kit-hover group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-[var(--s3)] gap-y-[var(--s-h)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)] outline-none transition-[background-color,padding] duration-[var(--dur-slow)] ease-[var(--ease)] s-focus:ring-focus @[960px]:grid-cols-[calc(var(--u)*8)_minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)_calc(var(--u)*10)] @[960px]:hover:ps-[var(--s2)]`}
      >
        <span className="hidden t-caption text-[color:var(--ink-2)] @[960px]:block">{String(i + 1).padStart(2, '0')}</span>
        <span className="text-[clamp(24px,3.2cqi,42px)] leading-[1.12] tracking-[-0.035em]">
          <span className="kit-draw">{p.title}</span>
        </span>
        <span className="t-caption text-[color:var(--ink-2)] @[960px]:hidden">{p.tag}</span>
        <span className="col-span-2 t-body text-[color:var(--ink-2)] @[960px]:col-span-1">{p.line}</span>
        <span className="col-span-2 t-caption text-[color:var(--ink-2)] @[960px]:col-span-1">{p.disciplines.map(disciplineLabel).join(' · ')}</span>
        <span className="hidden items-center justify-end gap-[var(--s1)] t-caption text-[color:var(--ink-2)] @[960px]:flex">
          {p.externalUrl ? 'Live' : 'Read'}
          <Slide as={p.externalUrl ? ArrowUpRight : ArrowRight} size={14} dir={p.externalUrl ? 'ne' : 'e'} />
        </span>
      </a>
    </li>
  )
}

function Plate({ p, i }: { p: Project; i: number }) {
  const to = useTo()
  const box = useRef<HTMLAnchorElement>(null)
  const driver = useArtDriver(box, { drift: 0.12, push: 0 })
  return (
    <Reveal delay={(i % 2) * 90}>
      <a ref={box} {...to(`/work/${p.slug}`)} className="kit-hover group flex flex-col gap-[var(--s2)] outline-none s-focus:ring-focus">
        <div className="relative aspect-[4/3] overflow-hidden border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--canvas)] transition-[border-color] duration-[var(--dur)] group-hover:border-[var(--ink)]">
          <ProjectArt project={p} driver={driver} className="absolute inset-0" />
          <CropMarks />
          <span className="absolute start-[var(--s2)] top-[var(--s2)] t-caption">{nOf(i, PROJECTS.length)}</span>
        </div>
        <span className="flex items-baseline justify-between gap-[var(--s2)]">
          <span className="kit-draw t-title">{p.title}</span>
          <span className="t-caption text-[color:var(--ink-2)]">{p.tag}</span>
        </span>
        <span className="t-body text-[color:var(--ink-2)]">{p.line}</span>
      </a>
    </Reveal>
  )
}

function Preview({ slug }: { slug: string }) {
  const p = projectOf(slug)
  if (!p) return null
  return (
    <>
      <ProjectArt project={p} className="absolute inset-0" />
      <span className="absolute inset-x-0 bottom-0 flex justify-between border-t-[length:var(--bw)] border-solid border-[var(--ink)] bg-[var(--surface)] px-[var(--s1)] py-[var(--s-h)] t-caption">
        <span>{p.audience}</span>
        <span>{p.location}</span>
      </span>
    </>
  )
}

export function WorkIndex({ query }: { query: URLSearchParams }) {
  const to = useTo()
  const linker = useLinker()
  const d = query.get('d') as Discipline | null
  const view = query.get('view') === 'grid' ? 'grid' : 'list'
  const shown = PROJECTS.filter(p => !d || p.disciplines.includes(d))
  const href = (o: { d?: string | null; view?: string }) => {
    const q = new URLSearchParams()
    const dd = o.d === undefined ? d : o.d
    const vv = o.view ?? view
    if (dd) q.set('d', dd)
    if (vv === 'grid') q.set('view', 'grid')
    const s = q.toString()
    return `/work${s ? `?${s}` : ''}`
  }
  return (
    <>
      <PageTop
        title="Teaching practice & featured projects"
        lead="Independent K–8 private tutoring, adult education in GED, ESL, and career readiness, plus Speak2Hear—an active tool for clearer hard conversations."
      />
      <section id="index" aria-label="Practice and projects" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s4)] py-[var(--s6)]`}>
          <div className="flex flex-wrap items-center justify-between gap-[var(--s2)]">
            <nav aria-label="Focus area" className="flex flex-wrap gap-[var(--s1)]">
              <a {...to(href({ d: null }))} aria-current={!d ? 'true' : undefined} className={CHIP}>
                All <span className="opacity-60">{PROJECTS.length}</span>
              </a>
              {DISCIPLINES.map(x => {
                const n = PROJECTS.filter(p => p.disciplines.includes(x.id)).length
                return (
                  <a key={x.id} {...to(href({ d: x.id }))} aria-current={d === x.id ? 'true' : undefined} className={CHIP}>
                    {x.label} <span className="opacity-60">{n}</span>
                  </a>
                )
              })}
            </nav>
            <nav aria-label="View" className="flex">
              {(['list', 'grid'] as const).map((v, k) => (
                <a key={v} {...to(href({ view: v }))} aria-current={view === v ? 'true' : undefined} className={`${CHIP} ${k ? '-ms-[var(--bw)]' : ''}`}>
                  {v === 'list' ? 'Index' : 'Plates'}
                </a>
              ))}
            </nav>
          </div>
          {view === 'list' ? (
            <HoverPreview render={id => <Preview slug={id} />} width={360} height={270}>
              <ol aria-label="Practice and projects" className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
                {shown.map(p => (
                  <Row key={p.slug} p={p} i={PROJECTS.indexOf(p)} />
                ))}
              </ol>
            </HoverPreview>
          ) : (
            <ol aria-label="Practice and projects" className="grid gap-x-[var(--s3)] gap-y-[var(--s6)] pt-[var(--s2)] @[720px]:grid-cols-2">
              {shown.map(p => (
                <li key={p.slug}>
                  <Plate p={p} i={PROJECTS.indexOf(p)} />
                </li>
              ))}
            </ol>
          )}
          {!shown.length && (
            <p className="t-body text-[color:var(--ink-2)]">
              Nothing under that filter.{' '}
              <button type="button" onClick={() => linker?.go('/work')} className="kit-draw text-[color:var(--ink)] outline-none s-focus:ring-focus">
                Show everything
              </button>
            </p>
          )}
        </div>
      </section>
      <section id="background" aria-labelledby="background-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)]`}>
          <Head id="background-title" title="Experience & Credentials" lead="Education and career experience spanning classrooms and enterprise technology." />
          <div className="grid gap-[var(--s6)] @[960px]:grid-cols-2">
            <ol className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
              {EXPERIENCE.map(([period, where, what]) => (
                <li key={where} className={`grid gap-[var(--s1)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)]`}>
                  <span className="t-caption text-[color:var(--ink-2)]">{period}</span>
                  <span className="t-heading">{where}</span>
                  <span className="t-body text-[color:var(--ink-2)]">{what}</span>
                </li>
              ))}
            </ol>
            <ol className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
              {EDUCATION.map(([cred, inst, focus]) => (
                <li key={cred} className={`grid gap-[var(--s1)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)]`}>
                  <span className="t-caption text-[color:var(--ink-2)]">{inst}</span>
                  <span className="t-heading">{cred}</span>
                  <span className="t-body text-[color:var(--ink-2)]">{focus}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}
