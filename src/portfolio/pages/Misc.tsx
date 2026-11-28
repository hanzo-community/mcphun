// Secondary pages: Curriculum Vitae (printable summary of verified facts), Colophon, and 404.
import { Printer } from 'lucide-react'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Feedback'
import type { ScrollMark } from '../../components/PageScroll'
import { RiseText } from '../../components/portfolio/Text'
import { Illustration } from '../../illustration/Illustration'
import { useTo } from '../../landing/links'
import { paletteOf, THEMES, useKit } from '../../lib/tokens'
import { useInspect } from '../../components/portfolio/Inspect'
import { EDUCATION, EXPERIENCE, PERSON, PROJECTS } from '../data'
import { BAND, Head, HERO, PageTop, RULE, WRAP } from '../parts'

export const CV_MARKS: ScrollMark[] = [{ id: 'top', label: 'Curriculum Vitae', index: '' }]
export const COLOPHON_MARKS: ScrollMark[] = [
  { id: 'top', label: 'Colophon', index: '' },
  { id: 'type', label: 'Type', index: '01' },
  { id: 'colour', label: 'Paper & Ink', index: '02' },
  { id: 'access', label: 'Access', index: '03' },
]

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`grid gap-[var(--s2)] border-t-[length:var(--bw)] ${RULE} py-[var(--s3)] @[720px]:grid-cols-[calc(var(--u)*20)_minmax(0,1fr)]`}>
      <h2 className="t-caption text-[color:var(--ink-2)]">{title}</h2>
      <div className="flex min-w-0 flex-col gap-[var(--s2)]">{children}</div>
    </section>
  )
}

export function CvPage() {
  const toast = useToast()
  const print = () => {
    try {
      window.print()
    } catch {
      toast.push({ title: 'Printing unavailable', body: 'Open this page in its own tab to print.', tone: 'caution' })
    }
  }
  return (
    <section id="top" aria-labelledby="top-title" className={`${BAND} bg-[var(--canvas)]`}>
      <div className={`${WRAP} py-[var(--s6)] @[720px]:py-[var(--s10)]`}>
        <div className="mx-auto flex max-w-[calc(var(--u)*110)] flex-col border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] p-[var(--s3)] @[720px]:p-[var(--s8)]">
          <div className="flex flex-wrap items-start justify-between gap-[var(--s3)] pb-[var(--s4)]">
            <div className="flex flex-col gap-[var(--s1)]">
              <h1 id="top-title" className="t-display">
                {PERSON.name}
              </h1>
              <p className="t-lead text-[color:var(--ink-2)]">
                {PERSON.role} · {PERSON.city}
              </p>
            </div>
            <Button size="sm" variant="secondary" icon={Printer} onClick={print}>
              Print
            </Button>
          </div>
          <Block title="Contact">
            <p className="t-body">
              {PERSON.email} · {PERSON.city} ({PERSON.region})
              <br />
              <a href={PERSON.githubUrl} target="_blank" rel="noopener noreferrer" className="kit-draw outline-none s-focus:ring-focus">
                github.com/mcphun-spec
              </a>{' '}
              ·{' '}
              <a href={PERSON.speak2hearUrl} target="_blank" rel="noopener noreferrer" className="kit-draw outline-none s-focus:ring-focus">
                speak2hear.hanzo.app
              </a>
            </p>
          </Block>
          <Block title="Profile">
            <p className="max-w-[62ch] t-body">
              Martinez, California educator running an independent K–8 private tutoring practice and teaching adult education (GED preparation, ESL, and career-readiness coursework). Combines classroom instruction and learner-centered tutoring with prior years in software, high-tech sales, enterprise channel sales, and technology partnerships.
            </p>
          </Block>
          <Block title="Experience">
            {EXPERIENCE.map(([period, where, what]) => (
              <div key={where} className="grid gap-x-[var(--s2)] @[560px]:grid-cols-[calc(var(--u)*14)_minmax(0,1fr)]">
                <span className="t-caption text-[color:var(--ink-2)]">{period}</span>
                <span className="t-body">
                  <span className="t-label">{where}.</span> {what}
                </span>
              </div>
            ))}
          </Block>
          <Block title="Practice & Projects">
            {PROJECTS.map(p => (
              <div key={p.slug} className="grid gap-x-[var(--s2)] @[560px]:grid-cols-[calc(var(--u)*14)_minmax(0,1fr)]">
                <span className="t-caption text-[color:var(--ink-2)]">{p.tag}</span>
                <span className="t-body">
                  <span className="t-label">{p.title}.</span> {p.line}
                </span>
              </div>
            ))}
          </Block>
          <Block title="Education & Credentials">
            {EDUCATION.map(([cred, inst, focus]) => (
              <div key={cred} className="grid gap-x-[var(--s2)] @[560px]:grid-cols-[calc(var(--u)*20)_minmax(0,1fr)]">
                <span className="t-caption text-[color:var(--ink-2)]">{inst}</span>
                <span className="t-body">
                  <span className="t-label">{cred}.</span> {focus}
                </span>
              </div>
            ))}
          </Block>
        </div>
      </div>
    </section>
  )
}

const ROLES = ['display', 'title', 'readout', 'heading', 'lead', 'label', 'body', 'caption', 'code', 'micro'] as const

export function ColophonPage() {
  const kit = useKit()
  const inspect = useInspect()
  return (
    <>
      <PageTop
        title="How this site is made"
        lead="Monospace editorial typography on an 8 px grid, hairline rules instead of drop shadows, live dithered scenes, and clean static routing for every page and blog article."
      />
      <section id="type" aria-labelledby="type-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)]`}>
          <Head id="type-title" title="Type" lead="Geist Mono throughout, in ten roles anchored to the 8 px baseline." />
          <ol className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
            {ROLES.map(r => (
              <li key={r} className={`grid grid-cols-[calc(var(--u)*14)_minmax(0,1fr)] items-baseline gap-[var(--s2)] border-b-[length:var(--bw)] ${RULE} py-[var(--s2)]`}>
                <span className="t-caption text-[color:var(--ink-2)]">{r}</span>
                <span className={`t-${r} truncate`}>Melissa McPhun · Martinez, California</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="colour" aria-labelledby="colour-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)]`}>
          <Head id="colour-title" title="Paper & Ink" lead="Three restrained themes. Toggle light and dark anytime from the header or ⌘K." />
          <ul className="grid gap-[var(--s3)] @[720px]:grid-cols-3">
            {THEMES.map(t => {
              const c = kit.p ? paletteOf(kit.p, t.id) : null
              return (
                <li key={t.id} className="flex flex-col gap-[var(--s2)]">
                  <div
                    aria-hidden
                    className="flex aspect-[4/3] flex-col justify-between border-[length:var(--bw)] border-solid border-[var(--line-strong)] p-[var(--s2)]"
                    style={{ background: c?.surface, color: c?.ink }}
                  >
                    <span className="t-label">{t.label}</span>
                    <span className="flex gap-[6px]">
                      {c &&
                        [c.ink, c.ink2, c.ink3, c.line].map(x => (
                          <span key={x} className="size-[var(--s3)] border border-solid" style={{ background: x, borderColor: c.line }} />
                        ))}
                    </span>
                  </div>
                  <span className="t-body text-[color:var(--ink-2)]">{t.reads}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
      <section id="access" aria-labelledby="access-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s4)] py-[var(--s8)]`}>
          <Head id="access-title" title="Accessibility & Craft" />
          <ul className={`grid border-t-[length:var(--bw)] ${RULE} @[720px]:grid-cols-2`}>
            {[
              ['Keyboard navigation', 'Full keyboard support across navigation, the ⌘K command palette, and form controls.'],
              ['Reduced motion', 'Respects prefers-reduced-motion; nothing essential relies on animation.'],
              ['Clean URLs', 'Direct links to /blog and every article work both client-side and on static hosting.'],
              ['No tracking', 'No cookies, trackers, or third-party ad scripts.'],
            ].map(([t, b]) => (
              <li
                key={t}
                className={`flex flex-col gap-[var(--s-h)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)] @[720px]:odd:pe-[var(--s3)] @[720px]:even:border-s-[length:var(--bw)] @[720px]:even:ps-[var(--s3)]`}
              >
                <span className="t-heading">{t}</span>
                <span className="t-body text-[color:var(--ink-2)]">{b}</span>
              </li>
            ))}
          </ul>
          {inspect.available && (
            <Button variant="secondary" className="self-start" onClick={() => inspect.set(true)}>
              Inspect grid overlay (I)
            </Button>
          )}
        </div>
      </section>
    </>
  )
}

export function NotFoundPage({ path }: { path: string }) {
  const to = useTo()
  return (
    <section id="top" aria-labelledby="top-title" className={`${BAND} min-h-[calc(100svh-var(--sticky-top))] bg-[var(--surface)]`}>
      <Illustration scene="foam" fade="left" fadeAmount={0.6} className="absolute inset-0 -z-10" label="Subtle stippled spheres" />
      <div className={`${WRAP} flex min-h-[calc(100svh-var(--sticky-top))] flex-col justify-center gap-[var(--s4)] py-[var(--s10)]`}>
        <span className="t-caption text-[color:var(--ink-2)]">404 · {path}</span>
        <RiseText as="h1" id="top-title" text="Page not found." className={`${HERO} max-w-[12ch]`} />
        <p className="max-w-[48ch] t-lead text-[color:var(--ink-2)]">
          That address does not exist on this site. Head back home or browse the blog and teaching practice.
        </p>
        <div className="flex flex-wrap gap-[var(--s1)]">
          <Button variant="primary" {...to('/')}>
            Home
          </Button>
          <Button variant="secondary" {...to('/blog')}>
            Blog
          </Button>
        </div>
      </div>
    </section>
  )
}
