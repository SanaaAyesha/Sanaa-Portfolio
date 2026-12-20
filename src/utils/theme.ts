import { createWaterWave } from './waterWave'
/**
 * One palette (Citrus, fixed: data-theme="citrus") and two appearances, light and dark (data-mode).
 * First-time visitors follow the OS; once the switch is used, the choice is saved under "appearance".
 * index.html resolves the same thing before first paint; keep the two in step.
 */
export type Theme = 'citrus'
export type Mode = 'light' | 'dark'

const KEY = 'appearance'
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

const read = () => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null // Storage blocked: the choice lasts for this visit only.
  }
}

export const getTheme = (): Theme => 'citrus'
export const getMode = (): Mode => (document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light')

let saved: Mode | null = null

function apply() {
  const root = document.documentElement
  const mode: Mode = saved ?? (darkQuery().matches ? 'dark' : 'light')
  root.dataset.theme = 'citrus'
  root.dataset.mode = mode
  root.style.colorScheme = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#101c27' : '#f6f6f1')
  emit()
}

/** Where the dark/light change starts spreading from (viewport px), e.g. the centre of the switch. */
export interface WaveOrigin {
  x: number
  y: number
}

export function setMode(mode: Mode, origin?: WaveOrigin) {
  saved = mode
  try {
    localStorage.setItem(KEY, mode)
  } catch {
    // Private browsing.
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!origin || reduced || typeof document.startViewTransition !== 'function') {
    apply()
    return
  }
  // The new colours spread from the switch as a water ripple: the same travelling displacement wave and soft blue
  // shade the puzzle makes when it snaps together, with the colour change riding its crest.
  const radius = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y))
  const DURATION = 1300
  const EASE = 'cubic-bezier(0.4, 0.05, 0.2, 1)'
  const transition = document.startViewTransition(() => {
    apply()
    // Let React render the new mode before the browser captures it (frames are paused until this resolves, so no rAF here).
    return new Promise<void>((resolve) => setTimeout(resolve, 30))
  })
  transition.ready
    .then(() => {
      const reveal = document.documentElement.animate(
        { clipPath: [`circle(8px at ${origin.x}px ${origin.y}px)`, `circle(${radius}px at ${origin.x}px ${origin.y}px)`] },
        { duration: DURATION, easing: EASE, pseudoElement: '::view-transition-new(root)' },
      )
      const page = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('[data-puzzle-section]')
      const wave = createWaterWave(
        [page?.querySelector<HTMLElement>('.ps-body') ?? null, document.querySelector<HTMLElement>('header[data-nav-theme]')],
        { origin, startRadius: 8, endRadius: radius, amplitude: innerWidth < 768 ? 2.5 : 5 },
      )
      // The soft shade riding the crest.
      const shade = document.createElement('div')
      shade.setAttribute('aria-hidden', 'true')
      shade.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none'
      document.body.appendChild(shade)
      const tint = getMode() === 'dark' ? '164,198,226' : '143,177,209'
      const frame = () => {
        const p = Math.min(1, Math.max(0, (reveal.effect?.getComputedTiming().progress as number) ?? 1))
        wave?.set(p)
        const r = 8 + (radius - 8) * p
        const half = r * 0.38 + 50
        const a = 0.32 * Math.min(1, p / 0.03) * Math.pow(1 - p, 0.9)
        shade.style.background = `radial-gradient(circle at ${origin.x}px ${origin.y}px, rgba(${tint},0) ${Math.max(0, r - half)}px, rgba(${tint},${a.toFixed(3)}) ${r}px, rgba(${tint},0) ${r + half}px)`
        if (reveal.playState === 'running') requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
      const done = () => {
        wave?.dispose()
        shade.remove()
      }
      reveal.finished.then(done, done)
    })
    .catch(() => {})
}

/** Syncs React-side state with what index.html applied before paint, then follows the OS until a choice is saved. */
export function restoreTheme() {
  saved = read()
  apply()
  darkQuery().addEventListener('change', () => {
    if (!saved) apply()
  })
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
