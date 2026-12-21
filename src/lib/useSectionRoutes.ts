import { useEffect } from 'react'
import { PAGES, pageForPath, pathForId } from './seo'

/** fired whenever the section URL changes, so <Seo> can update title / description / canonical */
export const SECTION_EVENT = 'portfolio:section'

const isAdminPath = () => window.location.pathname === '/admin' || window.location.hash.startsWith('#/admin')

/** Scroll to a section and put its clean URL (/projects …) in the address bar. */
export const goToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const path = pathForId(id)
  if (!isAdminPath() && window.location.pathname !== path) {
    window.history.replaceState({}, '', path)
    window.dispatchEvent(new Event(SECTION_EVENT))
  }
}

/**
 * One-page site with real section URLs: opening /contact lands on Contact, and the
 * address bar follows the section in view. /admin is left alone.
 */
export const useSectionRoutes = () => {
  useEffect(() => {
    if (isAdminPath()) return
    const start = pageForPath(window.location.pathname)
    // wait for the sections to render before jumping to the one in the URL
    const t = start ? window.setTimeout(() => document.getElementById(start.id)?.scrollIntoView(), 300) : 0

    const ids = ['home', ...PAGES.map((p) => p.id)]
    const io = new IntersectionObserver(
      (entries) => {
        if (isAdminPath()) return
        const hit = entries.find((e) => e.isIntersecting)
        if (!hit) return
        const path = pathForId(hit.target.id)
        if (window.location.pathname !== path) {
          window.history.replaceState({}, '', path)
          window.dispatchEvent(new Event(SECTION_EVENT))
        }
      },
      // a section counts as "in view" when it crosses the middle of the screen
      { rootMargin: '-45% 0px -50% 0px' },
    )
    // observe after first paint, so the initial jump doesn't rewrite the URL to "/"
    const t2 = window.setTimeout(() => ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el) }), 900)
    return () => { window.clearTimeout(t); window.clearTimeout(t2); io.disconnect() }
  }, [])
}
