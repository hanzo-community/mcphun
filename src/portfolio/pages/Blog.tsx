// /blog?topic=…: essays by Melissa McPhun, filtered by topic. /blog/:slug: full article at a comfortable reading
// measure, with a sticky reading-progress hairline, related practice/project card, and next-article link.
import { useRef, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Avatar } from '../../components/Display'
import { Slide } from '../../components/Micro'
import type { ScrollMark } from '../../components/PageScroll'
import { useScrollProgress } from '../../components/portfolio/motion'
import { Reveal, RiseText } from '../../components/portfolio/Text'
import { CropMarks } from '../../illustration/parts'
import { slug, useTo } from '../../landing/links'
import { BackLink } from '../../site/parts'
import { ArrowLink } from '../chrome'
import { BLOG_POSTS, longDate, PERSON, projectOf, type BlogPost } from '../data'
import { BAND, BIG, HERO, PageTop, ProjectArt, RULE, WRAP } from '../parts'

export const BLOG_MARKS: ScrollMark[] = [
  { id: 'top', label: 'Blog', index: '' },
  { id: 'list', label: 'Articles', index: '01' },
]

const heads = (n: BlogPost) => n.body.flatMap(b => ('h' in b ? [b.h] : []))
export const blogMarks = (n: BlogPost): ScrollMark[] => [
  { id: 'top', label: n.title, index: '' },
  ...heads(n).map((h, i) => ({ id: slug(h), label: h, index: String(i + 1).padStart(2, '0') })),
  { id: 'more', label: 'Read next', index: '' },
]

const TOPICS = [...new Set(BLOG_POSTS.map(n => n.topic))]
const CHIP =
  'inline-flex h-[var(--h-sm)] items-center gap-[var(--s1)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] px-[var(--s1)] t-label outline-none transition-[background-color,border-color,color] duration-[var(--dur)] s-hover:border-[var(--ink)] s-focus:ring-focus aria-[current=true]:border-[var(--ink)] aria-[current=true]:bg-[var(--ink)] aria-[current=true]:text-[color:var(--inverse)]'

function BlogRow({ post }: { post: BlogPost }) {
  const to = useTo()
  return (
    <li>
      <a
        {...to(`/blog/${post.slug}`)}
        className={`kit-hover grid gap-[var(--s1)] border-b-[length:var(--bw)] ${RULE} py-[var(--s4)] outline-none transition-[background-color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-focus:ring-focus @[960px]:grid-cols-[calc(var(--u)*24)_minmax(0,1fr)_calc(var(--u)*22)] @[960px]:items-baseline @[960px]:gap-[var(--s3)]`}
      >
        <span className="t-caption text-[color:var(--ink-2)]">{longDate(post.date)}</span>
        <span className="flex flex-col gap-[var(--s1)]">
          <span className="text-[clamp(22px,2.6cqi,34px)] leading-[1.18] tracking-[-0.03em]">
            <span className="kit-draw">{post.title}</span>
          </span>
          <span className="max-w-[60ch] t-body text-[color:var(--ink-2)]">{post.dek}</span>
        </span>
        <span className="t-caption text-[color:var(--ink-2)] @[960px]:text-end">
          {post.topic} · {post.minutes} min
        </span>
      </a>
    </li>
  )
}

export function BlogIndex({ query }: { query: URLSearchParams }) {
  const to = useTo()
  const topic = query.get('topic')
  const shown = BLOG_POSTS.filter(n => !topic || n.topic === topic)
  return (
    <>
      <PageTop
        title="Writing on teaching, study habits, and clear communication"
        lead="Notes from my K–8 tutoring table, adult GED and ESL classrooms in the East Bay, and lessons carried over from enterprise technology."
      />
      <section id="list" aria-label="Blog articles" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s4)] py-[var(--s6)] pb-[var(--s10)]`}>
          <nav aria-label="Topic" className="flex flex-wrap gap-[var(--s1)]">
            <a {...to('/blog')} aria-current={!topic ? 'true' : undefined} className={CHIP}>
              All <span className="opacity-60">{BLOG_POSTS.length}</span>
            </a>
            {TOPICS.map(t => (
              <a key={t} {...to(`/blog?topic=${encodeURIComponent(t)}`)} aria-current={topic === t ? 'true' : undefined} className={CHIP}>
                {t}
              </a>
            ))}
          </nav>
          <ol className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
            {shown.map(post => (
              <BlogRow key={post.slug} post={post} />
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

export function BlogPage({ post: n }: { post: BlogPost }) {
  const to = useTo()
  const article = useRef<HTMLElement>(null)
  useScrollProgress(article, { range: 'contain' })
  const i = BLOG_POSTS.indexOf(n)
  const next = BLOG_POSTS[(i + 1) % BLOG_POSTS.length]
  const rel = n.related ? projectOf(n.related) : undefined
  return (
    <>
      <article ref={article} aria-labelledby="top-title" className="relative" style={{ '--p': 0 } as CSSProperties}>
        <div aria-hidden className="sticky top-[var(--sticky-top)] z-20 h-[2px] w-full origin-left bg-[var(--ink)]" style={{ transform: 'scaleX(var(--p))' }} />
        <header id="top" className={`${BAND} bg-[var(--surface)]`}>
          <div className={`${WRAP} flex flex-col gap-[var(--s4)] pt-[var(--s6)] pb-[var(--s6)] @[720px]:pt-[var(--s10)]`}>
            <BackLink to="/blog">Blog</BackLink>
            <RiseText as="h1" id="top-title" text={n.title} className={`${HERO} max-w-[20ch]`} />
            <Reveal delay={150}>
              <p className="max-w-[58ch] t-lead text-[color:var(--ink-2)]">{n.dek}</p>
            </Reveal>
            <div className="flex flex-wrap items-center gap-x-[var(--s3)] gap-y-[var(--s1)] t-caption text-[color:var(--ink-2)]">
              <span className="inline-flex items-center gap-[var(--s1)]">
                <Avatar name={PERSON.name} src={null} size="xs" decorative />
                {PERSON.name}
              </span>
              <span>{longDate(n.date)}</span>
              <span>{n.minutes} min read</span>
              <a {...to(`/blog?topic=${encodeURIComponent(n.topic)}`)} className="kit-draw text-[color:var(--ink)] outline-none s-focus:ring-focus">
                {n.topic}
              </a>
            </div>
          </div>
        </header>
        <div className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
          <div className={`${WRAP} flex flex-col gap-[var(--s3)] py-[var(--s8)] @[960px]:ps-[calc(var(--u)*12+var(--s6))]`}>
            {n.body.map((b, k) => {
              if ('h' in b) {
                return (
                  <h2 key={k} id={slug(b.h)} className="max-w-[42ch] scroll-mt-[var(--s4)] pt-[var(--s4)] t-title">
                    {b.h}
                  </h2>
                )
              }
              if ('q' in b) {
                return (
                  <blockquote key={k} className={`my-[var(--s3)] max-w-[32ch] border-s-[length:var(--bw)] border-solid border-[var(--ink)] ps-[var(--s3)] ${BIG}`}>
                    {b.q}
                  </blockquote>
                )
              }
              if ('list' in b) {
                return (
                  <ol key={k} className="flex max-w-[64ch] list-none flex-col gap-[var(--s2)]">
                    {b.list.map((x, j) => (
                      <li key={j} className="grid grid-cols-[var(--s4)_minmax(0,1fr)] t-lead">
                        <span className="t-caption text-[color:var(--ink-2)] leading-[inherit]">{j + 1}.</span>
                        <span>{x}</span>
                      </li>
                    ))}
                  </ol>
                )
              }
              return (
                <p key={k} className="max-w-[64ch] t-lead">
                  {b.p}
                </p>
              )
            })}
            <p className="mt-[var(--s4)] flex flex-wrap items-center gap-[var(--s2)] border-t-[length:var(--bw)] border-solid border-[var(--line)] pt-[var(--s3)] t-caption text-[color:var(--ink-2)]">
              <Avatar name={PERSON.name} src={null} size="sm" decorative />
              <span>
                Written by {PERSON.name} in {PERSON.city}. Questions or tutoring inquiries welcome at{' '}
                <a href={`mailto:${PERSON.email}`} className="kit-draw text-[color:var(--ink)] outline-none s-focus:ring-focus">
                  {PERSON.email}
                </a>
                .
              </span>
            </p>
          </div>
        </div>
      </article>
      <section id="more" aria-labelledby="more-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
        <div className={`${WRAP} grid gap-[var(--s6)] py-[var(--s8)] @[960px]:grid-cols-2`}>
          <h2 id="more-title" className="sr-only">
            Read next
          </h2>
          <div className="flex flex-col gap-[var(--s2)]">
            <span className="t-caption text-[color:var(--ink-2)]">Next article</span>
            <a {...to(`/blog/${next.slug}`)} className="kit-hover flex flex-col gap-[var(--s1)] outline-none s-focus:ring-focus">
              <span className={BIG}>
                <span className="kit-draw">{next.title}</span>
              </span>
              <span className="t-body text-[color:var(--ink-2)]">{next.dek}</span>
            </a>
          </div>
          {rel ? (
            <div className="flex flex-col gap-[var(--s2)]">
              <span className="t-caption text-[color:var(--ink-2)]">Related practice &amp; project</span>
              <a {...to(`/work/${rel.slug}`)} className="kit-hover group flex flex-col gap-[var(--s2)] outline-none s-focus:ring-focus">
                <span className="relative aspect-[16/9] overflow-hidden border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] transition-[border-color] duration-[var(--dur)] group-hover:border-[var(--ink)]">
                  <ProjectArt project={rel} className="absolute inset-0" />
                  <CropMarks />
                </span>
                <span className="flex items-baseline justify-between gap-[var(--s2)]">
                  <span className="kit-draw t-title">{rel.title}</span>
                  <span className="t-caption text-[color:var(--ink-2)]">{rel.tag}</span>
                </span>
              </a>
              {rel.externalUrl && (
                <a
                  href={rel.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kit-hover inline-flex items-center gap-[var(--s-h)] self-start t-label outline-none s-focus:ring-focus"
                >
                  <span className="kit-draw">{rel.externalLabel ?? rel.externalUrl}</span>
                  <Slide as={ArrowUpRight} size={14} dir="ne" />
                </a>
              )}
            </div>
          ) : (
            <div className="flex flex-col justify-end gap-[var(--s2)]">
              <ArrowLink to="/blog">All articles</ArrowLink>
              <ArrowLink to="/work">Practice &amp; projects</ArrowLink>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
