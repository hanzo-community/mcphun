// Site router supporting clean pathname URLs (/blog, /blog/:slug, /about) via History API as well as hash URLs
// (#/blog) for compatibility. Navigating scrolls to the top, or to the named section below the sticky header.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Linker } from '../landing/links'

export type Route = { path: string; query: URLSearchParams; section: string; raw: string }

/** '/blog/?topic=esl#top' -> path '/blog', query topic=esl, section 'top'. */
export function parse(raw: string): Route {
  const [beforeHash, section = ''] = raw.split('#')
  const [p, q = ''] = beforeHash.split('?')
  const path = ('/' + p.split('/').filter(Boolean).join('/')).toLowerCase()
  return { path, query: new URLSearchParams(q), section, raw }
}

function fromLocation(): string | null {
  if (typeof location === 'undefined') return null
  if (location.hash.startsWith('#/')) {
    try { return decodeURI(location.hash.slice(1)) } catch { return location.hash.slice(1) }
  }
  const path = location.pathname || '/'
  const search = location.search || ''
  const hash = location.hash || ''
  if (path === '/' && !search && !hash) return null
  try { return decodeURI(`${path}${search}${hash}`) } catch { return `${path}${search}${hash}` }
}

/** Resolves a link against where we are: '#principles' stays on this page, '?topic=x' keeps the path. */
function resolve(to: string, here: Route) {
  const q = here.query.toString()
  if (to.startsWith('#')) return `${here.path}${q ? `?${q}` : ''}${to}`
  if (to.startsWith('?')) return `${here.path}${to}`
  return to.startsWith('/') ? to : `/${to}`
}

/** Scrolls the document so `id` sits just below whatever is sticky at the top. */
export function scrollToSection(id: string, smooth = false) {
  const el = document.getElementById(id)
  if (!el) return false
  if (!smooth) el.closest<HTMLElement>('.kit-page')?.getAnimations().forEach(a => a.finish())
  const sticky = document.querySelector<HTMLElement>('[data-scroll-sticky]')
  const top = el.getBoundingClientRect().top + window.scrollY - (sticky?.offsetHeight ?? 0)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduce ? 'smooth' : 'auto' })
  return true
}

export function useHashRouter(fallback: string) {
  const [raw, setRaw] = useState(() => fromLocation() ?? fallback)
  const route = useMemo(() => parse(raw), [raw])
  const last = useRef<Route | null>(null)

  const fallbackRef = useRef(fallback)
  fallbackRef.current = fallback
  useEffect(() => {
    const sync = () => setRaw(fromLocation() ?? fallbackRef.current)
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const lastParam = useRef(fallback)
  useEffect(() => {
    if (lastParam.current === fallback) return
    lastParam.current = fallback
    setRaw(fallback)
    try { history.replaceState(null, '', fallback) } catch { /* sandboxed: memory only */ }
  }, [fallback])

  useLayoutEffect(() => {
    const prev = last.current
    last.current = route
    const samePage = prev != null && prev.path === route.path && prev.query.toString() === route.query.toString()
    if (route.section) {
      if (!scrollToSection(route.section, samePage)) requestAnimationFrame(() => scrollToSection(route.section, samePage))
    } else if (!samePage) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [route])

  const go = useCallback((to: string) => {
    const next = resolve(to, parse(raw))
    if (next === raw) {
      const r = parse(next)
      if (r.section) scrollToSection(r.section, true)
      else window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    try {
      history.pushState(null, '', next)
    } catch {
      try { location.hash = next } catch { /* sandboxed: memory only */ }
    }
    setRaw(next)
  }, [raw])

  const linker = useMemo<Linker>(() => ({
    path: route.path,
    href: (to: string) => resolve(to, route),
    go,
  }), [route, go])

  return { route, linker }
}
