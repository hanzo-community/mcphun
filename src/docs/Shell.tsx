// The docs app: a fixed sidebar (pages by group, the open page's sections nested under it), one page at a time
// in a scrolling main column, a top bar + menu under 960 px. Readable at every scroll position: the sidebar
// always says where you are, and the page itself uses Display / Lead / Body, never Micro, for anything to read.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, Menu as MenuIcon, X } from 'lucide-react'
import { Segmented } from '../components/Controls'
import { PageScrollbar, type ScrollMark } from '../components/PageScroll'
import { ScrollArea } from '../components/ScrollArea'
import { Icon } from '../components/Icon'
import type { KitParams } from '../lib/defaults'
import { FONT_NAMES } from '../lib/fonts'
import { THEMES, type ThemeName } from '../lib/tokens'
import { Code } from './Blocks'
import { DocsCtx, type Group, type PageDef } from './context'

const GROUPS: Group[] = ['Start', 'Foundations', 'Components', 'Widgets', 'Commerce', 'Analytics', 'Portfolio', 'Screens']

export function numberOf(pages: PageDef[], id: string) {
  const i = pages.filter(p => p.group !== 'Start').findIndex(p => p.id === id)
  return i < 0 ? '' : String(i + 1).padStart(2, '0')
}

function LogoMark() {
  return (
    <span aria-hidden className="grid size-[var(--s3)] shrink-0 place-items-center bg-[var(--ink)]">
      <span className="h-[var(--s1)] w-[2px] bg-[var(--inverse)] shadow-[4px_0_0_var(--inverse),-4px_0_0_var(--inverse)]" />
    </span>
  )
}

const NAV_ITEM =
  'relative flex h-[var(--h-sm)] w-full items-center gap-[var(--s2)] px-[var(--s1)] text-start t-label text-[color:var(--ink-2)] outline-none ' +
  'transition-[background-color,color] duration-[var(--dur)] s-hover:bg-[var(--fill-hover)] s-hover:text-[color:var(--ink)] s-focus:ring-focus-inset ' +
  'before:absolute before:inset-y-[var(--s-h)] before:start-0 before:w-[2px] before:bg-[var(--ink)] before:opacity-0 ' +
  'aria-[current=page]:bg-[var(--fill-hover)] aria-[current=page]:text-[color:var(--ink)] aria-[current=page]:before:opacity-100'
const SEC_ITEM =
  'flex min-h-[var(--h-xs)] w-full items-center gap-[var(--s1)] py-[var(--s-h)] ps-[calc(var(--s1)+2ch+var(--s2))] pe-[var(--s1)] text-start t-body text-[color:var(--ink-2)] outline-none ' +
  'transition-[color] duration-[var(--dur)] s-hover:text-[color:var(--ink)] s-focus:ring-focus-inset aria-[current=location]:text-[color:var(--ink)]'

function Nav({ pages, page, sections, active, go, jump, groups = GROUPS }: {
  pages: PageDef[]; page: string; sections: { id: string; title: string }[]; active: string; go: (id: string) => void; jump: (id: string) => void; groups?: Group[]
}) {
  return (
    <nav aria-label="Pages" className="flex flex-col pt-[var(--s2)] pb-[var(--s3)]">
      {groups.map(g => {
        const list = pages.filter(p => p.group === g)
        if (!list.length) return null
        return (
          <div key={g} className="flex flex-col">
            {g !== 'Start' && <p className="px-[var(--s1)] pt-[var(--s3)] pb-[var(--s1)] t-caption text-[color:var(--ink-2)]">{g}</p>}
            <ul className="flex flex-col">
              {list.map(pg => {
                const on = pg.id === page
                return (
                  <li key={pg.id}>
                    <button type="button" aria-current={on ? 'page' : undefined} onClick={() => go(pg.id)} className={NAV_ITEM}>
                      {g !== 'Start' && <span className="w-[2ch] shrink-0 t-code text-[color:var(--ink-2)]">{numberOf(pages, pg.id)}</span>}
                      <span className="truncate">{pg.title}</span>
                    </button>
                    {on && sections.length > 1 && (
                      <ul className="flex flex-col py-[var(--s-h)]">
                        {sections.map(s => (
                          <li key={s.id}>
                            <button type="button" aria-current={active === s.id ? 'location' : undefined} onClick={() => jump(s.id)} className={SEC_ITEM}>
                              <span aria-hidden className={`h-px shrink-0 bg-[var(--ink)] transition-[width] duration-[var(--dur)] ${active === s.id ? 'w-[var(--s1)]' : 'w-0'}`} />
                              <span className="min-w-0">{s.title}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

function ThemeSwitch({ theme, setTheme }: { theme: ThemeName; setTheme: (t: ThemeName) => void }) {
  return (
    <div className="flex flex-col gap-[var(--s1)]">
      <span className="t-caption text-[color:var(--ink-2)]">Theme</span>
      <Segmented label="Theme" size="sm" block value={theme} onChange={v => setTheme(v as ThemeName)}
        options={THEMES.map(t => ({ value: t.id, label: t.label }))} />
    </div>
  )
}

/** groups: sidebar order (defaults to the interface kit's); eyebrow: the overview's kicker, e.g. 'Landing kit';
 *  rail: scroll the page and the sidebar under the overlay PageScrollbar (no width taken, a tick per section)
 *  instead of the kit's ruler ScrollArea. */
export function DocsShell({ p, pages, theme, setTheme, groups = GROUPS, eyebrow = 'Interface kit', rail = false }: {
  p: KitParams; pages: PageDef[]; theme: ThemeName; setTheme: (t: ThemeName) => void; groups?: Group[]; eyebrow?: string; rail?: boolean
}) {
  const [page, setPage] = useState(p.page)
  useEffect(() => setPage(p.page), [p.page])
  const current = pages.find(x => x.id === page) ?? pages[0]
  const sections = current.sections(p)
  const secList = sections.map(s => ({ id: s.id, title: s.title }))
  const [active, setActive] = useState(sections[0]?.id ?? '')
  const [menu, setMenu] = useState(false)
  const main = useRef<HTMLDivElement | null>(null)
  const side = useRef<HTMLDivElement | null>(null)
  const flat = pages
  const idx = flat.findIndex(x => x.id === current.id)
  const prev = idx > 0 ? flat[idx - 1] : null
  const next = idx < flat.length - 1 ? flat[idx + 1] : null

  const go = (id: string) => { setPage(id); setMenu(false) }
  useEffect(() => {
    main.current?.scrollTo({ top: 0 })
    setActive(current.sections(p)[0]?.id ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.id])

  const anchor = (id: string) => `${current.id}--${id}`
  const jump = (id: string) => {
    const el = main.current?.querySelector<HTMLElement>(`#${anchor(id)}`)
    if (!el || !main.current) return
    main.current.scrollTo({ top: el.offsetTop - 24, behavior: 'smooth' })
    setActive(id)
    setMenu(false)
  }
  // Scroll spy: the last section whose top has passed the upper third of the column.
  const spy = () => {
    const root = main.current
    if (!root) return
    const line = root.scrollTop + root.clientHeight * 0.3
    let on = secList[0]?.id ?? ''
    for (const s of secList) {
      const el = root.querySelector<HTMLElement>(`#${anchor(s.id)}`)
      if (el && el.offsetTop <= line) on = s.id
    }
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) on = secList[secList.length - 1]?.id ?? on
    setActive(a => (a === on ? a : on))
  }

  const n = numberOf(pages, current.id)
  // The page itself, the same in both scroll modes. Its header and every section are marks on the rail.
  const body = (
            <div style={{ zoom: p.zoom }} className="@container mx-auto w-full max-w-[calc(var(--page-w)+2*var(--page-pad))] px-[var(--s3)] pt-[var(--s6)] pb-[var(--s12)] min-[640px]:px-[var(--page-pad)] min-[640px]:pt-[var(--s8)]">
              <header id={anchor('top')} className="flex min-w-0 flex-col gap-[var(--s3)] pb-[var(--s6)]">
                <p className="t-caption text-[color:var(--ink-2)]">{current.group === 'Start' ? `${eyebrow} · v${p.kitVersion}` : `${current.group} · ${n}`}</p>
                <h1 className="t-display break-words">{current.id === 'overview' ? p.kitName : current.title}</h1>
                <p className="max-w-[60ch] t-lead text-[color:var(--ink-2)]">{current.id === 'overview' ? p.tagline : current.lead}</p>
                {current.exports && (
                  <div className="flex flex-wrap items-center gap-[var(--s1)]">
                    <span className="t-caption text-[color:var(--ink-2)]">Exports</span>
                    {current.exports.map(e => <Code key={e}>{`<${e} />`}</Code>)}
                  </div>
                )}
                {current.header?.(p)}
              </header>

              {sections.map((s, i) => (
                <section key={s.id} id={anchor(s.id)} aria-labelledby={`${anchor(s.id)}-h`}
                  className="flex min-w-0 flex-col gap-[var(--s3)] border-t-[length:var(--bw)] border-solid border-[var(--line)] pt-[var(--s4)] pb-[var(--s8)]">
                  <div className="flex min-w-0 flex-col gap-[var(--s1)]">
                    <h2 id={`${anchor(s.id)}-h`} className="flex items-baseline gap-[var(--s2)] t-heading">
                      <span className="t-code text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
                      {s.title}
                    </h2>
                    {s.desc && <p className="max-w-[64ch] t-body text-[color:var(--ink-2)]">{s.desc}</p>}
                  </div>
                  {s.body}
                </section>
              ))}

              <nav aria-label="Previous and next page" className="grid gap-[var(--s2)] border-t-[length:var(--bw)] border-solid border-[var(--line)] pt-[var(--s4)] @[640px]:grid-cols-2">
                {prev && (
                  <button type="button" onClick={() => go(prev.id)}
                    className="group flex flex-col items-start gap-[var(--s1)] border-[length:var(--bw)] border-solid border-[var(--line)] p-[var(--s3)] text-start outline-none transition-[border-color] duration-[var(--dur)] s-hover:border-[var(--ink)] s-focus:ring-focus">
                    <span className="flex items-center gap-[var(--s1)] t-caption text-[color:var(--ink-2)]"><Icon as={ArrowLeft} size={14} className="rtl:-scale-x-100" />Previous</span>
                    <span className="t-label">{prev.title}</span>
                  </button>
                )}
                {next && (
                  <button type="button" onClick={() => go(next.id)}
                    className="group flex flex-col items-end gap-[var(--s1)] border-[length:var(--bw)] border-solid border-[var(--line)] p-[var(--s3)] text-end outline-none transition-[border-color] duration-[var(--dur)] s-hover:border-[var(--ink)] s-focus:ring-focus @[640px]:col-start-2">
                    <span className="flex items-center gap-[var(--s1)] t-caption text-[color:var(--ink-2)]">Next<Icon as={ArrowRight} size={14} className="rtl:-scale-x-100" /></span>
                    <span className="t-label">{next.title}</span>
                  </button>
                )}
              </nav>
            </div>
  )
  const marks: ScrollMark[] = [
    { id: anchor('top'), label: current.title, index: '' },
    ...sections.map((x, i) => ({ id: anchor(x.id), label: x.title, index: String(i + 1).padStart(2, '0') })),
  ]

  const docs = useMemo(() => ({ splitStages: p.splitStages, go, pages }), [p.splitStages, pages])

  return (
    <DocsCtx.Provider value={docs}>
      <div className="flex h-dvh w-full min-w-0" style={{ '--side-w': `${p.sidebarWidth}px` } as CSSProperties}>
        <aside aria-label="Documentation" className="hidden w-[var(--side-w)] shrink-0 flex-col border-e-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] min-[960px]:flex">
          <div className="flex h-[calc(var(--u)*8)] shrink-0 items-center gap-[var(--s1)] border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s3)]">
            <LogoMark />
            <span className="truncate t-label">{p.kitName}</span>
            <span className="ms-auto t-code text-[color:var(--ink-2)]">v{p.kitVersion}</span>
          </div>
          <div className="shrink-0 border-b-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s3)] py-[var(--s2)]">
            <ThemeSwitch theme={theme} setTheme={setTheme} />
          </div>
          {rail ? (
            <div className="relative flex min-h-0 flex-1 flex-col">
              <div ref={side} role="region" aria-label="Pages" tabIndex={0} className="kit-noscroll min-h-0 flex-1 overflow-y-auto px-[var(--s2)] outline-none s-focus:ring-focus-inset">
                <Nav pages={pages} page={current.id} sections={secList} active={active} go={go} jump={jump} groups={groups} />
              </div>
              <PageScrollbar scroller={side} />
            </div>
          ) : (
            <ScrollArea label="Pages" className="min-h-0 flex-1" viewportClassName="px-[var(--s2)]">
              <Nav pages={pages} page={current.id} sections={secList} active={active} go={go} jump={jump} groups={groups} />
            </ScrollArea>
          )}
          <div className="shrink-0 border-t-[length:var(--bw)] border-solid border-[var(--line)] px-[var(--s3)] py-[var(--s2)] t-caption text-[color:var(--ink-2)]">
            {FONT_NAMES[p.fontFamily] ?? 'Geist Mono'} · {p.unit} px grid
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[calc(var(--u)*7)] shrink-0 items-center gap-[var(--s2)] border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] px-[var(--s3)] min-[960px]:hidden">
            <LogoMark />
            <span className="t-label">{p.kitName}</span>
            <span aria-hidden className="text-[color:var(--ink-3)]">/</span>
            <span className="min-w-0 truncate t-label text-[color:var(--ink-2)]">{current.title}</span>
            <button type="button" aria-expanded={menu} aria-controls="docs-menu" aria-label={menu ? 'Close pages' : 'Open pages'} onClick={() => setMenu(!menu)}
              className="ms-auto grid size-[var(--h-md)] shrink-0 place-items-center border-[length:var(--bw)] border-solid border-[var(--line-strong)] outline-none s-hover:bg-[var(--fill-hover)] s-focus:ring-focus">
              <Icon as={menu ? X : MenuIcon} />
            </button>
          </header>
          <div id="docs-menu" hidden={!menu} className="max-h-[75dvh] shrink-0 overflow-y-auto border-b-[length:var(--bw)] border-solid border-[var(--line)] bg-[var(--surface)] px-[var(--s2)] pt-[var(--s2)] min-[960px]:hidden">
            <div className="px-[var(--s1)]"><ThemeSwitch theme={theme} setTheme={setTheme} /></div>
            <Nav pages={pages} page={current.id} sections={secList} active={active} go={go} jump={jump} groups={groups} />
          </div>

          <main className="relative flex min-h-0 flex-1 flex-col bg-[var(--surface)]">
           {rail ? (
            <>
              <div ref={main} role="region" aria-label={`${current.title} page`} tabIndex={0} onScroll={spy}
                className="kit-noscroll min-h-0 flex-1 overflow-y-auto outline-none s-focus:ring-focus-inset">
                {body}
              </div>
              <PageScrollbar key={current.id} scroller={main} marks={marks} offset={24} line={0.3} />
            </>
           ) : (
            <ScrollArea label={`${current.title} page`} readout viewportRef={main} onScroll={spy} className="min-h-0 flex-1">{body}</ScrollArea>
           )}
          </main>
        </div>
      </div>
    </DocsCtx.Provider>
  )
}
