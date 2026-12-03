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
} as const
type CasePath = keyof typeof pages
const lazyPages = {
  '/work/vault': lazy(pages['/work/vault'].load),
  '/work/penster': lazy(pages['/work/penster'].load),
  '/work/my-skin': lazy(pages['/work/my-skin'].load),
}

/**
 * Fetches a case study and its header pictures ahead of time (when its card opens), so the
 * card can morph straight into the page without a loading gap.
 */
export function preloadCaseStudy(path = '/work/vault') {
  const page = pages[path as CasePath]
  if (!page) return
  void page.load()
  for (const src of page.hero) new Image().src = src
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
