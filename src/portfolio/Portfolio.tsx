// Melissa McPhun's personal educator site: sticky header, clean pathname & hash router, command palette (⌘K),
// blog & teaching pages, Inspect mode (I), overlay scrollbar, and footer.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowUpRight, BookOpen, Compass, Copy, FileText, GraduationCap, Home, Mail, Moon, Sun, User } from 'lucide-react'
import { CommandPalette, type Command } from '../components/charts/CommandPalette'
import { useToast } from '../components/Feedback'
import { PageScrollbar, type ScrollMark } from '../components/PageScroll'
import { InspectProvider } from '../components/portfolio/Inspect'
import { LinkCtx } from '../landing/links'
import { useKit, type ThemeName } from '../lib/tokens'
import { useHashRouter, type Route } from '../site/router'
import { Curtain, Footer, Header } from './chrome'
import { BLOG_POSTS, blogOf, PERSON, projectOf, PROJECTS } from './data'
import { ABOUT_MARKS, AboutPage } from './pages/About'
import { BLOG_MARKS, BlogIndex, BlogPage, blogMarks } from './pages/Blog'
import { CaseStudy, caseMarks } from './pages/Case'
import { CONTACT_MARKS, ContactPage } from './pages/Contact'
import { HOME_MARKS, HomePage } from './pages/Home'
import { COLOPHON_MARKS, ColophonPage, CV_MARKS, CvPage, NotFoundPage } from './pages/Misc'
import { WORK_MARKS, WorkIndex } from './pages/Work'

type Page = { title: string; marks: ScrollMark[]; node: ReactNode }

function pageFor(r: Route): Page {
  const [, top = '', sub, sub2] = r.path.split('/')
  const t = (s: string) => `${s} · ${PERSON.name}`
  if (sub2) return { title: t('Not found'), marks: [], node: <NotFoundPage path={r.path} /> }
  switch (top) {
    case '':
      return { title: `${PERSON.name} — ${PERSON.role}`, marks: HOME_MARKS, node: <HomePage /> }
    case 'work':
    case 'practice': {
      if (!sub) return { title: t('Practice & Projects'), marks: WORK_MARKS, node: <WorkIndex query={r.query} /> }
      const p = projectOf(sub)
      if (p) return { title: t(p.title), marks: caseMarks(p), node: <CaseStudy project={p} /> }
      break
    }
    case 'blog':
    case 'notes': {
      if (!sub) return { title: t('Blog'), marks: BLOG_MARKS, node: <BlogIndex query={r.query} /> }
      const post = blogOf(sub)
      if (post) return { title: t(post.title), marks: blogMarks(post), node: <BlogPage post={post} /> }
      break
    }
    case 'about':
      if (!sub) return { title: t('About'), marks: ABOUT_MARKS, node: <AboutPage /> }
      break
    case 'contact':
      if (!sub) return { title: t('Contact'), marks: CONTACT_MARKS, node: <ContactPage query={r.query} /> }
      break
    case 'cv':
      if (!sub) return { title: t('Curriculum Vitae'), marks: CV_MARKS, node: <CvPage /> }
      break
    case 'colophon':
      if (!sub) return { title: t('Colophon'), marks: COLOPHON_MARKS, node: <ColophonPage /> }
      break
  }
  return { title: t('Not found'), marks: [], node: <NotFoundPage path={r.path} /> }
}

export function Portfolio({
  route: param = '/',
  theme,
  onTheme,
  intro = false,
}: {
  route?: string
  theme: ThemeName
  onTheme: (t: ThemeName) => void
  intro?: boolean
}) {
  const { route, linker } = useHashRouter(param)
  const { moving } = useKit()
  const toast = useToast()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const page = pageFor(route)
  const key = `${route.path}?${route.query}`
  const first = useRef(key)
  const print = moving && key !== first.current && !route.section

  useEffect(() => {
    try {
      document.title = page.title
    } catch {
      /* no document */
    }
  }, [page.title])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(v => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const commands = useMemo<Command[]>(() => {
    const openExt = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')
    return [
      { id: 'home', label: 'Home', group: 'Pages', hint: PERSON.city, icon: Home, run: () => linker.go('/') },
      { id: 'work', label: 'Practice & Projects', group: 'Pages', hint: 'K–8 Tutoring, GED, ESL, Speak2Hear', icon: GraduationCap, run: () => linker.go('/work') },
      { id: 'blog', label: 'Blog', group: 'Pages', hint: `${BLOG_POSTS.length} articles`, icon: BookOpen, run: () => linker.go('/blog') },
      { id: 'about', label: 'About Melissa McPhun', group: 'Pages', hint: 'Background & credentials', icon: User, run: () => linker.go('/about') },
      { id: 'cv', label: 'Curriculum Vitae', group: 'Pages', hint: 'Printable summary', icon: FileText, run: () => linker.go('/cv') },
      { id: 'contact', label: 'Contact & Inquiries', group: 'Pages', hint: PERSON.email, icon: Mail, run: () => linker.go('/contact') },
      ...BLOG_POSTS.map(post => ({
        id: `blog-${post.slug}`,
        label: post.title,
        group: 'Blog',
        hint: `${post.topic} · ${post.minutes} min`,
        icon: BookOpen,
        keywords: post.dek,
        run: () => linker.go(`/blog/${post.slug}`),
      })),
      ...PROJECTS.map(p => ({
        id: `proj-${p.slug}`,
        label: p.title,
        group: 'Practice & Projects',
        hint: p.audience,
        icon: Compass,
        keywords: p.line,
        run: () => linker.go(`/work/${p.slug}`),
      })),
      {
        id: 'ext-speak2hear',
        label: 'Open Speak2Hear',
        group: 'External',
        hint: 'speak2hear.hanzo.app',
        icon: ArrowUpRight,
        keywords: 'mediation hard conversations app',
        run: () => openExt(PERSON.speak2hearUrl),
      },
      {
        id: 'ext-github',
        label: 'GitHub (@mcphun-spec)',
        group: 'External',
        hint: 'github.com/mcphun-spec',
        icon: ArrowUpRight,
        run: () => openExt(PERSON.githubUrl),
      },
      {
        id: 'copy-email',
        label: `Copy email (${PERSON.email})`,
        group: 'Actions',
        icon: Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(PERSON.email)
            toast.push({ title: 'Email copied', body: `${PERSON.email} is on your clipboard.`, tone: 'positive' })
          } catch {
            toast.push({ title: 'Contact email', body: PERSON.email, tone: 'caution' })
          }
        },
      },
      {
        id: 'toggle-theme',
        label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        group: 'Actions',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => onTheme(theme === 'dark' ? 'light' : 'dark'),
      },
    ]
  }, [linker, onTheme, theme, toast])

  return (
    <LinkCtx.Provider value={linker}>
      <InspectProvider>
        <Curtain enabled={intro}>
          <div className="flex min-w-0 flex-col" style={{ '--sticky-top': 'calc(var(--u) * 8)' } as CSSProperties}>
            <a
              href="#main"
              onClick={e => {
                e.preventDefault()
                document.getElementById('main')?.focus()
              }}
              className="sr-only focus:not-sr-only focus:fixed focus:start-[var(--s2)] focus:top-[var(--s2)] focus:z-[95] focus:bg-[var(--surface)] focus:p-[var(--s1)] focus:t-label focus:ring-focus"
            >
              Skip to content
            </a>
            <div data-scroll-sticky className="sticky top-0 z-30">
              <Header theme={theme} onTheme={onTheme} onPalette={() => setPaletteOpen(true)} />
            </div>
            <main id="main" tabIndex={-1} key={`page:${key}`} className={`relative flex min-w-0 flex-col outline-none ${print ? 'kit-print' : ''}`}>
              {print && <span aria-hidden className="kit-printline" />}
              {page.node}
            </main>
            <Footer />
          </div>
        </Curtain>
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          commands={commands}
          placeholder="Jump to a page, blog post, or Speak2Hear…"
        />
        <PageScrollbar key={`rail:${key}`} marks={page.marks} />
      </InspectProvider>
    </LinkCtx.Provider>
  )
}
