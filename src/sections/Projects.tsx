import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { SectionContent } from '../components/SectionContent'
import { ExpandedProjectCard } from '../components/showcase/ExpandedProjectCard'
import type { BoardEntry } from '../components/showcase/PieceContent'
import { ProjectArtDefs } from '../components/showcase/ProjectArt'
import { WorkBoard } from '../components/showcase/WorkBoard'
import { projects } from '../data/content'
import { lockScroll } from '../utils/scrollLock'
import { TALL_BOARD, WIDE_BOARD } from '../utils/workBoard'
import type { SectionProps } from './types'

export function ProjectsBackdrop() {
  return <div className="absolute inset-0 bg-[#8fb1d1]" />
}

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

/** The work cards in order, then the contact card. */
const ENTRIES: BoardEntry[] = [
  ...projects.groups.map((group): BoardEntry => ({ kind: 'work', group })),
  { kind: 'connect' },
]
const ALL_PROJECTS = projects.groups.flatMap((group) => group.projects)

interface Opened {
  index: number
  item: number
  board: HTMLElement
}

export function Projects({ goTo }: SectionProps) {
  const portrait = useMediaQuery('(orientation: portrait)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const touch = useMediaQuery('(hover: none)')
  const layout = portrait ? TALL_BOARD : WIDE_BOARD
  const [opened, setOpened] = useState<Opened | null>(null)
  const [unlocked, setUnlocked] = useState(false)
  const unlock = useCallback((password: string) => {
    const ok = password.trim().toLowerCase() === projects.password.toLowerCase()
    if (ok) setUnlocked(true)
    return ok
  }, [])

  // Refs mirror what event handlers need synchronously: only one card at a time.
  const busy = useRef(false)
  const session = useRef<{ release: () => void; focus: Element | null }>({ release: () => {}, focus: null })

  const open = useCallback(
    (index: number, item: number, board: HTMLElement) => {
      if (busy.current) return
      if (ENTRIES[index].kind !== 'work') return goTo('contact')
      busy.current = true
      session.current = { release: lockScroll(), focus: document.activeElement }
      setOpened({ index, item, board })
    },
    [goTo],
  )

  const closed = useCallback(
    (goContact: boolean) => {
      session.current.release()
      busy.current = false
      setOpened(null)
      const focus = session.current.focus
      requestAnimationFrame(() => {
        if (goContact) goTo('contact')
        else if (focus instanceof HTMLElement && focus !== document.body) focus.focus({ preventScroll: true })
      })
    },
    [goTo],
  )

  const entry = opened ? ENTRIES[opened.index] : null
  /** In landscape the introduction sits on the board, in its spare cell. */
  const onBoard = Boolean(layout.spare)

  const intro = (
    <header data-reveal="fade">
      <h3 className="font-[Parkinsans] text-[clamp(1.05rem,min(4.6vw,3vh),1.6rem)] leading-[1.1] font-semibold tracking-[-0.02em]">
        {projects.title}
      </h3>
      <p className="work-intro mt-2 max-w-3xl text-[14px] leading-relaxed text-[#192B3B]/80 sm:text-[16px]">{projects.description}</p>
    </header>
  )
  const hint = !reducedMotion && (
    <p className="work-hint">{touch ? 'Tap a card to flip it, then tap a project' : 'Hover a card to flip it, click a project to open'}</p>
  )

  return (
    <SectionContent align="between" className="work-section h-full font-[Mulish] text-[#192B3B]">
      <ProjectArtDefs items={ALL_PROJECTS} />

      <div data-reveal="fade" className="work-banner">
        <span className="work-number">{projects.number}</span>
        <span aria-hidden="true" className="work-rule" />
        <h2 className="work-heading">{projects.heading}</h2>
      </div>
      {!onBoard && <div className="mt-[clamp(0.5rem,1.6vh,1rem)]">{intro}</div>}

      <div data-reveal="fade" className={`flex min-h-0 flex-1 flex-col ${onBoard ? '' : 'mt-[clamp(0.75rem,2.4vh,1.75rem)]'}`}>
        <div className="wb-area">
          <WorkBoard
            entries={ENTRIES}
            layout={layout}
            image={projects.boardImage}
            openIndex={opened?.index ?? null}
            still={reducedMotion}
            onOpen={open}
            unlocked={unlocked}
            aside={
              <>
                {intro}
                {hint}
              </>
            }
          />
          {!onBoard && hint}
        </div>
      </div>

      {opened && entry?.kind === 'work' && (
        <ExpandedProjectCard
          group={entry.group}
          project={entry.group.projects[opened.item]}
          index={opened.index}
          item={opened.item}
          layout={layout}
          board={opened.board}
          reducedMotion={reducedMotion}
          unlocked={unlocked}
          onUnlock={unlock}
          onClosed={closed}
        />
      )}
    </SectionContent>
  )
}
