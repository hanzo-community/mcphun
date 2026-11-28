// Home: live dithered opening field, practice & featured project cards (including Speak2Hear), teaching approach,
// services, focus marquee, latest blog articles, and contact band.
import { useRef } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Button } from '../../components/Button'
import { Slide } from '../../components/Micro'
import { Marquee } from '../../components/portfolio/HoverPreview'
import { useArtDriver, useScrollProgress } from '../../components/portfolio/motion'
import { StackCards } from '../../components/portfolio/Pinned'
import { Reveal, RiseText, ScrubText } from '../../components/portfolio/Text'
import type { ScrollMark } from '../../components/PageScroll'
import { Illustration } from '../../illustration/Illustration'
import { useMedia } from '../../lib/tokens'
import { useTo } from '../../landing/links'
import { ArrowLink, useCurtain } from '../chrome'
import { BLOG_POSTS, FOCUS_TAGS, longDate, PERSON, PRINCIPLES, projectOf, PROJECTS, SERVICES, type Project } from '../data'
import { BAND, BIG, CopyEmail, Head, HERO, Mark, nOf, ProjectArt, Rotator, RULE, WRAP } from '../parts'

export const HOME_MARKS: ScrollMark[] = [
  { id: 'top', label: 'Hello', index: '' },
  { id: 'practice', label: 'Practice & Projects', index: '01' },
  { id: 'approach', label: 'Approach', index: '02' },
  { id: 'services', label: 'Services', index: '03' },
  { id: 'blog', label: 'Blog', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
]

function Opening() {
  const to = useTo()
  const box = useRef<HTMLElement>(null)
  const driver = useArtDriver(box, { drift: 0.16, push: 0.45 })
  const wait = useCurtain()
  const wide = useMedia('(min-width: 720px)')
  useScrollProgress(box, { range: 'exit', still: 0 })
  return (
    <section ref={box} id="top" aria-label="Introduction" className={`${BAND} min-h-[min(92svh,760px)] bg-[var(--surface)]`}>
      <Illustration
        scene="current"
        driver={driver}
        fade={wide ? 'left' : 'bottom'}
        fadeAmount={wide ? 0.78 : 0.6}
        detail={0.32}
        density={0.42}
        className={`absolute -z-10 ${wide ? 'inset-0' : 'inset-x-0 top-0 h-[46%]'}`}
        label="A marbled field of dots that drifts gently with the pointer"
      />
      <div
        className={`${WRAP} flex min-h-[min(92svh,760px)] flex-col justify-end gap-[var(--s5)] pt-[var(--s8)] pb-[var(--s6)]`}
        style={{ opacity: 'calc(1 - var(--p, 0) * 1.3)', translate: '0 calc(var(--p, 0) * -96px)' }}
      >
        <span className="t-caption text-[color:var(--ink-2)]">
          {PERSON.city} · {PERSON.region}
        </span>
        <h1 className={`${HERO} max-w-[14ch]`}>
          <Rotator words={['Literacy', 'Confidence', 'Adult Ed', 'Clarity']} />
          <br />
          <RiseText text="built one learner at a time." delay={wait} />
        </h1>
        <div className="grid items-end gap-[var(--s4)] @[960px]:grid-cols-[minmax(0,1fr)_auto]">
          <Reveal delay={wait + 160}>
            <div className="flex flex-col gap-[var(--s3)]">
              <p className="max-w-[58ch] t-lead text-[color:var(--ink-2)]">
                I’m {PERSON.name}, an educator in {PERSON.city}. I run an independent K–8 private tutoring practice and teach adult education—GED preparation, English as a Second Language (ESL), and career readiness—after years in enterprise software and technology partnerships.
              </p>
              <div className="flex flex-wrap items-center gap-[var(--s2)]">
                <Button size="md" variant="primary" iconEnd={ArrowRight} {...to('/contact')}>
                  Inquire about tutoring
                </Button>
                <Button size="md" variant="secondary" {...to('/blog')}>
                  Read the blog
                </Button>
                <a
                  href={PERSON.speak2hearUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kit-hover inline-flex h-[var(--h-md)] items-center gap-[var(--s-h)] px-[var(--s1)] t-label text-[color:var(--ink-2)] outline-none s-hover:text-[color:var(--ink)] s-focus:ring-focus"
                >
                  <span className="kit-draw">Speak2Hear</span>
                  <Slide as={ArrowUpRight} size={14} dir="ne" />
                </a>
              </div>
            </div>
          </Reveal>
          <div className="hidden items-center gap-[var(--s4)] t-caption text-[color:var(--ink-2)] @[960px]:flex">
            <span className="inline-flex items-center gap-[var(--s1)]">
              Scroll
              <span aria-hidden className="relative h-[var(--s5)] w-[var(--bw)] overflow-hidden bg-[var(--line)]">
                <span className="kit-cue absolute inset-x-0 top-0 h-1/2 bg-[var(--ink)]" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function PracticePanel({ p, i }: { p: Project; i: number }) {
  const to = useTo()
  const box = useRef<HTMLElement>(null)
  const driver = useArtDriver(box, { drift: 0.1, push: 0 })
  const leadHighlight = p.highlights[0]
  return (
    <article
      ref={box}
      className="kit-hover group relative grid min-h-[min(70vh,620px)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] @[960px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div className="flex min-w-0 flex-col justify-between gap-[var(--s5)] p-[var(--s3)] @[720px]:p-[var(--s4)]">
        <div className="flex items-center justify-between t-caption text-[color:var(--ink-2)]">
          <span>{nOf(i, PROJECTS.length)}</span>
          <span>
            {p.audience} · {p.tag}
          </span>
        </div>
        <div className="flex flex-col gap-[var(--s2)]">
          <h3 className={BIG}>
            <a {...to(`/work/${p.slug}`)} className="outline-none after:absolute after:inset-0 after:z-[1] s-focus:after:ring-focus">
              <span className="kit-draw">{p.title}</span>
            </a>
          </h3>
          <p className="max-w-[42ch] t-lead text-[color:var(--ink-2)]">{p.line}</p>
        </div>
        <div className="flex flex-col gap-[var(--s3)]">
          <div className={`flex flex-wrap items-baseline gap-x-[var(--s2)] gap-y-[var(--s-h)] border-t-[length:var(--bw)] ${RULE} pt-[var(--s2)]`}>
            <span className="shrink-0 whitespace-nowrap t-title">{leadHighlight.value}</span>
            <span className="t-caption text-[color:var(--ink-2)]">{leadHighlight.label}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-[var(--s2)]">
            <span className="t-caption text-[color:var(--ink-2)]">
              {p.role} · {p.location}
            </span>
            <div className="relative z-[2] flex items-center gap-[var(--s3)]">
              {p.externalUrl && (
                <a
                  href={p.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[4px] t-label text-[color:var(--ink)] outline-none s-focus:ring-focus"
                >
                  <span className="kit-draw">{p.externalLabel ?? 'Open app'}</span>
                  <Slide as={ArrowUpRight} size={14} dir="ne" />
                </a>
              )}
              <span aria-hidden className="inline-flex items-center gap-[var(--s1)] t-label">
                <span className="kit-draw">Overview</span>
                <Slide as={ArrowRight} size={14} />
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="relative min-h-[260px] border-t-[length:var(--bw)] border-solid border-[var(--line)] @[960px]:border-s-[length:var(--bw)] @[960px]:border-t-0">
        <ProjectArt project={p} driver={driver} className="absolute inset-0" />
      </div>
    </article>
  )
}

function Approach() {
  return (
    <section id="approach" aria-labelledby="approach-title" className={`${BAND} bg-[var(--surface)]`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s8)] py-[calc(var(--u)*14)]`}>
        <h2 id="approach-title" className="t-caption text-[color:var(--ink-2)]">
          How I teach
        </h2>
        <ScrubText
          className={`${BIG} max-w-[30ch]`}
          text="Whether a student is working through fourth-grade fractions or preparing for a GED after a long workday, learning sticks when the room feels calm, expectations are plain, and foundations come before speed."
        />
        <div className="grid gap-[var(--s4)] @[720px]:grid-cols-3">
          {PRINCIPLES.slice(0, 3).map(([t, b], i) => (
            <Reveal key={t} delay={i * 90} className={`flex flex-col gap-[var(--s1)] border-t-[length:var(--bw)] ${RULE} pt-[var(--s2)]`}>
              <span className="t-caption text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
              <p className="t-heading">{t}</p>
              <p className="t-body text-[color:var(--ink-2)]">{b}</p>
            </Reveal>
          ))}
        </div>
        <ArrowLink to="/about#principles" className="self-start">
          All five teaching principles
        </ArrowLink>
      </div>
    </section>
  )
}

function Services() {
  const to = useTo()
  return (
    <section id="services" aria-labelledby="services-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)] @[720px]:py-[var(--s12)]`}>
        <Head
          id="services-title"
          title="Teaching & Services"
          lead="Individualized K–8 private tutoring and structured adult education rooted in Martinez and the East Bay."
        />
        <ol className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
          {SERVICES.map((s, i) => (
            <li
              key={s.title}
              className={`grid gap-[var(--s2)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)] transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-canvas-hover)] @[960px]:grid-cols-[calc(var(--u)*8)_minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)] @[960px]:items-baseline @[960px]:gap-[var(--s3)]`}
            >
              <span className="t-caption text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="t-title">{s.title}</h3>
              <p className="max-w-[52ch] t-body text-[color:var(--ink-2)]">{s.body}</p>
              <ul className="flex flex-wrap gap-x-[var(--s2)] gap-y-[var(--s-h)] @[960px]:justify-end">
                {s.work.map(slug => {
                  const p = projectOf(slug)!
                  return (
                    <li key={slug}>
                      <a {...to(`/work/${slug}`)} className="kit-draw t-label outline-none s-focus:ring-focus">
                        {p.title}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function FocusMarquee() {
  return (
    <section aria-label="Focus areas" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)] py-[var(--s4)]`}>
      <Marquee label="Focus areas" seconds={52}>
        {FOCUS_TAGS.map(c => (
          <span key={c} className="inline-flex shrink-0 items-center gap-[var(--s4)] pe-[var(--s4)] t-title whitespace-nowrap">
            {c}
            <span className="text-[color:var(--ink-3)]">
              <Mark size={16} />
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  )
}

function BlogSection() {
  const to = useTo()
  return (
    <section id="blog" aria-labelledby="blog-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
      <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)] @[720px]:py-[var(--s12)]`}>
        <Head
          id="blog-title"
          title="Blog"
          lead="Practical writing on K–8 tutoring, adult education, study systems, and tools for clearer communication."
          aside={<ArrowLink to="/blog">All {BLOG_POSTS.length} articles</ArrowLink>}
        />
        <ul className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
          {BLOG_POSTS.map(post => (
            <li key={post.slug}>
              <a
                {...to(`/blog/${post.slug}`)}
                className={`kit-hover grid gap-[var(--s1)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)] outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-canvas-hover)] s-focus:ring-focus @[960px]:grid-cols-[calc(var(--u)*24)_minmax(0,1fr)_auto] @[960px]:items-baseline @[960px]:gap-[var(--s3)]`}
              >
                <span className="t-caption text-[color:var(--ink-2)]">{longDate(post.date)}</span>
                <span className="flex flex-col gap-[var(--s-h)]">
                  <span className="t-title">
                    <span className="kit-draw">{post.title}</span>
                  </span>
                  <span className="t-body text-[color:var(--ink-2)]">{post.dek}</span>
                </span>
                <span className="t-caption text-[color:var(--ink-2)]">
                  {post.topic} · {post.minutes} min
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function ContactBand({ id = 'contact', project }: { id?: string; project?: string }) {
  const to = useTo()
  const box = useRef<HTMLElement>(null)
  const driver = useArtDriver(box, { drift: 0.2, push: 0 })
  const wide = useMedia('(min-width: 960px)')
  return (
    <section ref={box} id={id} aria-labelledby={`${id}-title`} className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
      <Illustration
        scene="ridge"
        driver={driver}
        fade={wide ? 'left' : 'top'}
        fadeAmount={0.45}
        className={`absolute -z-10 ${wide ? 'inset-y-0 end-0 w-[50%]' : 'inset-x-0 bottom-0 h-[220px]'}`}
        label="Stacked topographic ridges that lean gently towards the pointer"
      />
      <div className={`${WRAP} flex flex-col gap-[var(--s5)] pt-[calc(var(--u)*14)] pb-[calc(var(--u)*16)] max-[959px]:pb-[calc(var(--u)*32)]`}>
        <RiseText
          as="h2"
          id={`${id}-title`}
          text="Looking for thoughtful support for a K–8 or adult learner?"
          className="text-[clamp(36px,5.2cqi,72px)] leading-[1.02] tracking-[-0.04em] [text-wrap:balance] max-w-[16ch]"
        />
        <p className="max-w-[46ch] t-lead text-[color:var(--ink-2)]">
          Send a short note about grade level, goals, or schedule. Based in {PERSON.city} ({PERSON.region}).
        </p>
        <div className="flex flex-wrap items-center gap-x-[var(--s4)] gap-y-[var(--s2)]">
          <Button size="lg" variant="primary" iconEnd={ArrowRight} {...to(project ? `/contact?ref=${project}` : '/contact')}>
            Send an inquiry
          </Button>
          <CopyEmail className="t-label" />
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <>
      <Opening />
      <section id="practice" aria-labelledby="practice-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)] @[720px]:py-[var(--s12)]`}>
          <Head
            id="practice-title"
            title="Practice & Projects"
            lead="K–8 private tutoring, adult education in GED, ESL, and career readiness, plus Speak2Hear."
            aside={<ArrowLink to="/work">View all practice areas</ArrowLink>}
          />
          <StackCards label="Practice and projects">
            {PROJECTS.map((p, i) => (
              <PracticePanel key={p.slug} p={p} i={i} />
            ))}
          </StackCards>
        </div>
      </section>
      <Approach />
      <Services />
      <FocusMarquee />
      <BlogSection />
      <ContactBand />
    </>
  )
}
