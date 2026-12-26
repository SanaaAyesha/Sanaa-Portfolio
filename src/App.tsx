import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore, type ComponentType } from 'react'
import { Navbar } from './components/Navbar'
import { PuzzleSection, type SectionTheme } from './components/PuzzleSection'
import { usePuzzleScroll } from './hooks/usePuzzleScroll'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { About, AboutBackdrop } from './sections/About'
import { Contact, ContactBackdrop } from './sections/Contact'
import { Hero, HeroBackdrop } from './sections/Hero'
import { Projects, ProjectsBackdrop } from './sections/Projects'
import { Testimonials, TestimonialsBackdrop } from './sections/Testimonials'
import { Timeline, TimelineBackdrop } from './sections/Timeline'
import type { SectionProps } from './sections/types'
import { TRANSITIONS } from './data/transitions'
import { getMode, getTheme, subscribeTheme } from './utils/theme'

interface SectionDef {
  id: string
  label: string
  theme: SectionTheme
  /** Base colour — also visible on the tab that pokes into the next section. */
  background: string
  Backdrop?: ComponentType
  Component: ComponentType<SectionProps>
  /** Seam flash colour when this section snaps into the previous one. */
  seamColor?: string
}

/**
 * Sections, top to bottom. Add, remove or reorder entries here — the puzzle
 * edges and scroll transitions are generated from this list.
 */
const SECTIONS: SectionDef[] = [
  { id: 'hero', label: 'Home', theme: 'light', background: 'var(--sec-a)', Backdrop: HeroBackdrop, Component: Hero },
  {
    id: 'projects',
    label: 'Projects',
    theme: 'light',
    background: 'var(--sec-b)',
    Backdrop: ProjectsBackdrop,
    Component: Projects,
    seamColor: 'var(--sec-a)',
  },
  {
    id: 'timeline',
    label: 'Timeline',
    theme: 'light',
    background: 'var(--sec-a)',
    Backdrop: TimelineBackdrop,
    Component: Timeline,
    seamColor: 'var(--sec-b)',
  },
  {
    id: 'testimonials',
    label: 'Testimonials',
    theme: 'light',
    background: 'var(--sec-b)',
    Backdrop: TestimonialsBackdrop,
    Component: Testimonials,
    seamColor: 'var(--sec-a)',
  },
  {
    id: 'about',
    label: 'About',
    theme: 'light',
    background: 'var(--sec-a)',
    Backdrop: AboutBackdrop,
    Component: About,
    seamColor: 'var(--sec-b)',
  },
  {
    id: 'contact',
    label: 'Contact',
    theme: 'dark',
    background: 'var(--sec-b)',
    Backdrop: ContactBackdrop,
    Component: Contact,
    seamColor: 'var(--sec-a)',
  },
]

// Puzzle joints between the sections above live in data/transitions.ts:
// TRANSITIONS[i] joins SECTIONS[i] to SECTIONS[i + 1].
if (import.meta.env.DEV) {
  TRANSITIONS.forEach((t, i) => {
    if (t.from !== SECTIONS[i]?.id || t.to !== SECTIONS[i + 1]?.id) {
      console.warn(`[App] TRANSITIONS[${i}] (${t.from} → ${t.to}) does not match the section order.`)
    }
  })
}

export default function App() {
  const stageRef = useRef<HTMLElement>(null)
  // Order matters: the smooth scroller must exist before the puzzle timeline is built.
  const lenisRef = useSmoothScroll()
  const { active, topIndex, scrollToIndex } = usePuzzleScroll(stageRef, { transitions: TRANSITIONS, lenisRef })

  // The phone's status bar and browser bars take the colour of whichever section is at that screen edge
  // (e.g. porcelain at the top and blue at the bottom while two pieces are mid-transition), in either theme.
  const theme = useSyncExternalStore(subscribeTheme, () => getTheme() + getMode())
  const topEdgeRef = useRef<HTMLDivElement>(null)
  const bottomEdgeRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const cache = new Map<string, string>()
    const resolve = (background: string) => {
      const hit = cache.get(background)
      if (hit) return hit
      const probe = document.createElement('i')
      probe.style.background = background
      document.body.appendChild(probe)
      const colour = getComputedStyle(probe).backgroundColor
      probe.remove()
      cache.set(background, colour)
      return colour
    }
    const colourAt = (y: number) => {
      for (const el of document.elementsFromPoint(window.innerWidth / 2, y)) {
        const id = el.closest('[data-puzzle-section]')?.id
        const def = SECTIONS.find((s) => s.id === id)
        if (def) return resolve(def.background)
      }
      return null
    }
    const ios = document.documentElement.dataset.platform === 'ios'
    // iOS: the table behind the stage must be yellow too (the stage ends above the browser bar).
    // Phones: the stage ends above the browser bar, so the table colour behind it fills any gap.
    if (ios || document.documentElement.dataset.platform === 'android') document.body.style.background = resolve('var(--table)')
    let frame = 0
    const update = () => {
      frame = 0
      // A page of its own (About, a case study) covers the stage: the browser bars take its colour, not the section behind it.
      const page = document.querySelector('.ab, .cs')
      if (page) {
        const paper = getComputedStyle(page).backgroundColor
        if (topEdgeRef.current) topEdgeRef.current.style.background = paper
        if (bottomEdgeRef.current) bottomEdgeRef.current.style.background = paper
        if (ios) document.documentElement.style.setProperty('--stage-bg', paper)
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper)
        return
      }
      // Top: the piece above the one on screen (its tab pokes in at the top); bottom: the yellow table.
      const own = colourAt(1) ?? resolve(SECTIONS[topIndex]?.background ?? SECTIONS[0].background)
      const above = SECTIONS[topIndex - 1]
      const top = ios && topIndex > 0 && above && colourAt(window.innerHeight * 0.5) === own ? resolve(above.background) : own
      // The first section rests flush with the bottom: no yellow stripe there.
      // About fills the screen with its own colour right down to the browser bar: no yellow table showing under its buttons.
      const bottom = !ios || SECTIONS[topIndex]?.id === 'about' ? own : topIndex === 0 && colourAt(window.innerHeight - 24) === own ? own : resolve('var(--table)')
      if (ios) document.body.style.background = bottom === own && SECTIONS[topIndex]?.id === 'about' ? own : resolve('var(--table)')
      if (topEdgeRef.current) topEdgeRef.current.style.background = top
      if (bottomEdgeRef.current) bottomEdgeRef.current.style.background = bottom
      if (ios) document.documentElement.style.setProperty('--stage-bg', top)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    cache.clear()
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // Section pieces move by GSAP transforms (not native scroll), so also follow the frame clock while they animate.
    const gsapTick = window.setInterval(schedule, 100)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.clearInterval(gsapTick)
      cancelAnimationFrame(frame)
      document.body.style.background = ''
    }
  }, [topIndex, theme])

  const goTo = useCallback(
    (id: string) => {
      const index = SECTIONS.findIndex((s) => s.id === id)
      if (index >= 0) scrollToIndex(index)
    },
    [scrollToIndex],
  )

  // The pieces never depend on scroll state: memoised so nav updates
  // (active / topIndex) don't re-render every section mid-scroll.
  const pieces = useMemo(
    () =>
      SECTIONS.map(({ id, label, theme, background, Backdrop, Component, seamColor }, i) => (
        <PuzzleSection
          key={id}
          id={id}
          index={i}
          label={label}
          theme={theme}
          background={background}
          puzzle={TRANSITIONS[i - 1]?.puzzle}
          nextPuzzle={TRANSITIONS[i]?.puzzle}
          seamColor={seamColor}
          backdrop={Backdrop ? <Backdrop /> : undefined}
        >
          <Component goTo={goTo} />
        </PuzzleSection>
      )),
    [goTo],
  )

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[200] -translate-y-20 rounded-full bg-ice px-4 py-2 text-sm font-medium text-ink focus:translate-y-0"
      >
        Skip to content
      </a>

      <Navbar
        items={SECTIONS}
        active={active}
        theme={SECTIONS[topIndex]?.theme ?? 'dark'}
        onNavigate={scrollToIndex}
      />

      <div ref={topEdgeRef} aria-hidden="true" className="edge-strip edge-top" />
      <div ref={bottomEdgeRef} aria-hidden="true" className="edge-strip edge-bottom" />

      <main id="main" ref={stageRef} className="stage">
        {pieces}
      </main>
    </>
  )
}
