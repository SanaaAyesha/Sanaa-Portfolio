import { lazy, Suspense } from 'react'
import { hasMorphOrigin, usePath } from '../utils/route'

const pages = {
  '/work/vault': { load: () => import('./VaultCaseStudy'), hero: ['/work/vault/hero-mockup.png'], bg: '#f8f7fb' },
  '/work/penster': {
    load: () => import('./PensterCaseStudy'),
    hero: ['/work/penster/phone-mid.png', '/work/penster/phone-left.png', '/work/penster/phone-right.png'],
    bg: '#f5f5f0',
  },
  '/work/my-skin': { load: () => import('./MySkinCaseStudy'), hero: ['/work/my-skin/hero.jpg'], bg: '#f6f5fd' },
  '/work/bajaj-finserv': {
    load: () => import('./BajajCaseStudy'),
    hero: ['/work/bajaj/phone-right.png', '/work/bajaj/phone-left.png'],
    bg: '#f7f9fc',
  },
  '/work/connected-care': {
    load: () => import('./AvizvaCaseStudy'),
    hero: ['/work/avizva/hero-1.png', '/work/avizva/hero-2.png', '/work/avizva/hero-3.png'],
    bg: '#f9f7f4',
  },
  '/work/goyolo': { load: () => import('./GoyoloCaseStudy'), hero: ['/work/goyolo/hero.jpg'], bg: '#f9f9ee' },
} as const
type CasePath = keyof typeof pages
const lazyPages = {
  '/work/vault': lazy(pages['/work/vault'].load),
  '/work/penster': lazy(pages['/work/penster'].load),
  '/work/my-skin': lazy(pages['/work/my-skin'].load),
  '/work/bajaj-finserv': lazy(pages['/work/bajaj-finserv'].load),
  '/work/connected-care': lazy(pages['/work/connected-care'].load),
  '/work/goyolo': lazy(pages['/work/goyolo'].load),
}

/**
 * Fetches a case study and its header pictures ahead of time (when its card opens), so the
 * card can morph straight into the page without a loading gap.
 */
export function preloadCaseStudy(path = '/work/vault') {
  const page = pages[path as CasePath]
  if (!page) return
  void page.load()
  for (const src of page.hero) {
    // Decode now as well as download, so the morph never waits on (or stutters for) decoding.
    const img = new Image()
    img.src = src
    img.decode?.().catch(() => undefined)
  }
}

/** Case-study pages, which open over the portfolio at their own address. */
export function CaseStudyRoute() {
  const path = usePath().replace(/\/+$/, '') as CasePath
  const page = pages[path]
  if (!page) return null
  const Page = lazyPages[path]
  // Opened from the card the portfolio stays visible until the page grows out of the card.
  const fallback = hasMorphOrigin() ? null : <div className="fixed inset-0 z-[400]" style={{ background: page.bg }} />
  return (
    <Suspense fallback={fallback}>
      <Page />
    </Suspense>
  )
}
