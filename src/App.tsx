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
import { TRANSITIONS, type TransitionDef } from './data/transitions'
import { AboutStory, AboutStoryBackdrop } from './sections/AboutStory'
import { getAboutWon, subscribeAboutWon } from './about/aboutWon'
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

/** The About story as a section of its own: added under About once its puzzle is won, on phones only. */
const STORY: SectionDef = {
  id: 'story',
  label: 'Story',
  theme: 'light',
  background: 'var(--sec-a)',
  Backdrop: AboutStoryBackdrop,
  Component: AboutStory,
}
/** About and its story meet along a straight edge: no tab, no socket. */
const STORY_JOIN: TransitionDef = {
  from: 'about',
  to: 'story',
  puzzle: { shape: 'flat', gap: 80 },
  timing: { pan: 0.18, rise: 0.62, align: 0.86, carry: 0.9 },
  entry: { x: 0, rotate: 0 },
  snap: { duration: 0.6, overshoot: 4 },
}
const phoneQuery = '(max-width: 820px), (orientation: portrait)'
const subscribePhone = (l: () => void) => {
  const m = window.matchMedia(phoneQuery)
  m.addEventListener('change', l)
  return () => m.removeEventListener('change', l)
}
const getPhone = () => window.matchMedia(phoneQuery).matches

export default function App() {
  const aboutWon = useSyncExternalStore(subscribeAboutWon, getAboutWon)
  const phone = useSyncExternalStore(subscribePhone, getPhone)
  const storyOpen = aboutWon && phone
  const at = SECTIONS.findIndex((s) => s.id === 'about')
  const sections = useMemo(
    () => (storyOpen ? [...SECTIONS.slice(0, at + 1), STORY, ...SECTIONS.slice(at + 1)] : SECTIONS),
    [storyOpen, at],
  )
  const transitions = useMemo(
    () =>
      storyOpen
        ? [...TRANSITIONS.slice(0, at), STORY_JOIN, { ...TRANSITIONS[at], from: 'story' }, ...TRANSITIONS.slice(at + 1)]
        : TRANSITIONS,
    [storyOpen, at],
  )
  const stageRef = useRef<HTMLElement>(null)
  const tintRef = useRef<HTMLDivElement>(null)
  // Order matters: the smooth scroller must exist before the puzzle timeline is built.
  const lenisRef = useSmoothScroll()
  const { active, topIndex, scrollToIndex } = usePuzzleScroll(stageRef, { transitions, lenisRef })

  // The browser's theme colour and the page behind the stage follow whichever section is at that screen edge, in either theme.
  const theme = useSyncExternalStore(subscribeTheme, () => getTheme() + getMode())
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
    const colourAt = (y: number, x = window.innerWidth / 2) => {
      for (const el of document.elementsFromPoint(x, y)) {
        const id = el.closest('[data-puzzle-section]')?.id
        const def = sections.find((s) => s.id === id)
        if (def) return resolve(def.background)
      }
      return null
    }
    const ios = document.documentElement.dataset.platform === 'ios'
    // iOS: the table behind the stage must be yellow too (the stage ends above the browser bar).
    // Phones: the stage ends above the browser bar, so the table colour behind it fills any gap.
    if (ios || document.documentElement.dataset.platform === 'android') document.body.style.background = resolve('var(--table)')
    let frame = 0
    let lastTop = ''
    let tintFrame = 0
    const flashTint = (colour: string) => {
      const tint = tintRef.current
      if (!tint) return
      cancelAnimationFrame(tintFrame)
      tint.style.backgroundColor = colour
      tint.style.height = '8px'
      tintFrame = requestAnimationFrame(() => {
        tintFrame = requestAnimationFrame(() => (tint.style.height = ''))
      })
    }
    const update = () => {
      frame = 0
      // A page of its own (About, a case study) covers the stage: the browser bars take its colour, not the section behind it.
      const page = document.querySelector('.ab, .cs')
      if (page) {
        const paper = getComputedStyle(page).backgroundColor
        if (ios) document.documentElement.style.setProperty('--stage-bg', paper)
        if (ios) document.documentElement.style.backgroundColor = paper
        if (ios && paper !== lastTop) flashTint(paper)
        lastTop = paper
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper)
        return
      }
      // Top: the section on screen, so the status bar never shows a band of the one above.
      const own = colourAt(1) ?? resolve(sections[topIndex]?.background ?? sections[0].background)
      const top = own
      // Behind the browser bar: the section resting at the bottom of the screen, or the yellow table while a gap
      // between two pieces is there. Read near the left edge, clear of the tabs and sockets in the middle.
      const bottom = ios ? colourAt(window.innerHeight - 24, 6) ?? resolve('var(--table)') : own
      if (ios) document.body.style.background = bottom
      if (ios) document.documentElement.style.setProperty('--stage-bg', top)
      if (ios && top !== lastTop) {
        document.documentElement.style.backgroundColor = top
        // Safari tints its status bar from a fixed strip at the top, or else the page background, and only looks again
        // when such a strip comes or goes: the hairline grows for two frames in the section's colour (so it never shows).
        flashTint(top)
        lastTop = top
      }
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
      cancelAnimationFrame(tintFrame)
      document.body.style.background = ''
      document.documentElement.style.backgroundColor = ''
    }
  }, [topIndex, theme, sections])

  const goTo = useCallback(
    (id: string) => {
      const index = sections.findIndex((s) => s.id === id)
      if (index >= 0) scrollToIndex(index)
    },
    [scrollToIndex, sections],
  )

  // The pieces never depend on scroll state: memoised so nav updates
  // (active / topIndex) don't re-render every section mid-scroll.
  const pieces = useMemo(
    () =>
      sections.map(({ id, label, theme, background, Backdrop, Component, seamColor }, i) => (
        <PuzzleSection
          key={id}
          id={id}
          index={i}
          label={label}
          theme={theme}
          background={background}
          puzzle={transitions[i - 1]?.puzzle}
          nextPuzzle={transitions[i]?.puzzle}
          seamColor={seamColor}
          backdrop={Backdrop ? <Backdrop /> : undefined}
        >
          <Component goTo={goTo} />
        </PuzzleSection>
      )),
    [goTo, sections, transitions],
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
        items={sections}
        active={active}
        theme={sections[topIndex]?.theme ?? 'dark'}
        onNavigate={scrollToIndex}
      />
      <div ref={tintRef} aria-hidden="true" className="safari-tint" />

      <main id="main" ref={stageRef} className="stage">
        {pieces}
      </main>
    </>
  )
}
