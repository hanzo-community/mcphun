// Links for landing blocks. On their own (the landing kit's docs) every link is inert. Inside a site, a provider
// hands them a router: `to(path)` gives an <a> or a Button a real href plus a click that navigates in place, and
// labels the blocks already show ("Pricing", "CLI", "Privacy") resolve to the site's paths through one table.
import { createContext, useContext, type MouseEvent } from 'react'

export type Linker = {
  /** The current path, without query or section: '/pricing', '/docs/cli'. */
  path: string
  href: (to: string) => string
  go: (to: string) => void
}
export const LinkCtx = createContext<Linker | null>(null)
export const useLinker = () => useContext(LinkCtx)

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Every label a landing block can show, and where it goes on the site. */
export const ROUTES: Record<string, string> = {
  home: '/', product: '/product', pricing: '/pricing', docs: '/docs', changelog: '/changelog', company: '/company',
  about: '/company', careers: '/company#careers', press: '/company#press', customers: '/customers',
  transfers: '/product#transfers', schedules: '/product#schedules', manifests: '/product#manifests', integrations: '/product#integrations',
  cli: '/docs/cli', 'api-reference': '/docs/api', status: '/status',
  privacy: '/legal/privacy', terms: '/legal/terms', cookies: '/legal/cookies', security: '/legal/security', dpa: '/legal/dpa',
  'sign-in': '/signin', 'sign-up': '/signup', contact: '/contact',
}
/** The site path a block label leads to ('/' when the label is unknown). */
export const pathOf = (label: string) => ROUTES[slug(label)] ?? '/'

/** Props that make an <a> (or a Button with href) lead to `to`. Modified clicks open a new tab as usual. */
export function useTo() {
  const l = useLinker()
  return (to: string) => ({
    href: l ? l.href(to) : '#',
    onClick: (e: MouseEvent<HTMLElement>) => {
      if (l && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return
      e.preventDefault()
      l?.go(to)
    },
  })
}

/** Whether `to` is the section of the site being shown, for aria-current on navigation. */
export function useIsCurrent() {
  const l = useLinker()
  return (to: string) => {
    if (!l) return false
    const top = (p: string) => '/' + (p.split(/[?#]/)[0].split('/')[1] ?? '')
    return top(to) !== '/' && top(to) === top(l.path)
  }
}
