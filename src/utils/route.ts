import { useSyncExternalStore } from 'react'

/**
 * A very small client-side router: the site has one page plus full-page case studies
 * (e.g. /work/vault) that open over it. Uses the History API, so links, back and forward
 * all behave like real pages.
 */
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
let moved = false
window.addEventListener('popstate', () => {
  moved = true
  emit()
})
/** True until the visitor moves within the site: the page they loaded (or reloaded) on. */
export const isLandingPage = () => !moved

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => window.location.pathname)
}

/** Goes to a path inside the site. `fromSite` marks entries opened from the portfolio itself. */
export function navigate(path: string) {
  if (path === window.location.pathname) return
  moved = true
  history.pushState({ fromSite: true }, '', path)
  emit()
}

/** Leaves a case study: back through history if we came from the portfolio, otherwise home. */
export function leaveCaseStudy() {
  if ((history.state as { fromSite?: boolean } | null)?.fromSite) history.back()
  else {
    history.replaceState(null, '', '/')
    emit()
  }
}

/** Where a case study was opened from: the card and its cover, so the page can grow out of them. */
export type MorphOrigin = { card: DOMRect; image: DOMRect }
let morph: MorphOrigin | null = null
export function setMorphOrigin(o: MorphOrigin | null) {
  morph = o
}
export const hasMorphOrigin = () => morph !== null
/** Read once by the page that opens; later visits (back/forward) open without it. */
export function takeMorphOrigin() {
  const o = morph
  morph = null
  return o
}
