import { useCallback, useId, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { ExternalArrow, RightArrow } from '../Chevron'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import type { Project, WorkGroup } from '../../data/content'
import type { BoardLayout } from '../../utils/workBoard'
import { buildFade, buildMorph, CLOSE_SECONDS } from './motion'
import { cellSize, Cover, PieceContent, placed } from './PieceContent'
import { navigate, setMorphOrigin } from '../../utils/route'
import { preloadCaseStudy } from '../../case-study/CaseStudyRoute'
import { flyGoyoloCover } from './goyoloExit'

interface ExpandedProjectCardProps {
  group: WorkGroup
  project: Project
  /** The card's place on the board, 0-based. */
  index: number
  /** The project's place on that card, 0-based. */
  item: number
  layout: BoardLayout
  board: HTMLElement
  reducedMotion: boolean
  /** The password has been given; a locked project then shows its details. */
  unlocked: boolean
  /** Returns whether the password was right. */
  onUnlock: (password: string) => boolean
  /** The reverse animation has finished. `goContact` when the tab asked to leave. */
  onClosed: (goContact: boolean) => void
}

/** Ignore a second click of a double-click that lands on the backdrop. */
const CLICK_GUARD_MS = 400
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section data-xp-item>
      <h3 className="text-[11px] font-semibold tracking-[0.2em] text-[var(--c-192b3b)]/60 uppercase">{title}</h3>
      <div className="mt-2 text-[15px] leading-relaxed text-[var(--c-192b3b)]/80">{children}</div>
    </section>
  )
}

/** A locked project's gate: a password field, and where to ask for the password. */
function LockGate({ onSubmit, onContact }: { onSubmit: (password: string) => boolean; onContact: (e: MouseEvent) => void }) {
  const id = useId()
  const [wrong, setWrong] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setWrong(!onSubmit(String(new FormData(e.currentTarget).get('password') ?? '')))
  }
  return (
    <section data-xp-item className="xp-gate">
      <span className="xp-gate-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="5" y="11" width="14" height="9" rx="2.5" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
      <h3>This project is locked</h3>
      <p>Enter the password to see the details.</p>
      <form onSubmit={submit}>
        <label className="sr-only" htmlFor={id}>
          Password
        </label>
        <input id={id} name="password" type="password" autoComplete="off" placeholder="Password" aria-invalid={wrong} onChange={() => setWrong(false)} />
        <button type="submit">Unlock</button>
      </form>
      <p role="status" className="xp-gate-note">
        {wrong && <span>That password is not right. </span>}
        <a href="#contact" onClick={onContact}>
          Contact Sanaa for the password
        </a>
      </p>
    </section>
  )
}

export function ExpandedProjectCard({
  group,
  project,
  index,
  item,
  layout,
  board,
  reducedMotion,
  unlocked,
  onUnlock,
  onClosed,
}: ExpandedProjectCardProps) {
  const titleId = useId()
  useLayoutEffect(() => {
    if (project.caseStudy) preloadCaseStudy(project.caseStudy)
  }, [project.caseStudy])
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const picture = useRef<HTMLDivElement>(null)
  // Read at build time, so a rotated screen re-measures against the new board.
  const layoutRef = useRef(layout)
  layoutRef.current = layout
  const controls = useRef<{ close: (goContact?: boolean) => void }>({ close: () => {} })
  const openedAt = useRef(0)

  const done = useRef(onClosed)
  done.current = onClosed

  useLayoutEffect(() => {
    const el = root.current
    const cardEl = card.current
    const scroll = scroller.current
    const slotEl = slot.current
    const pictureEl = picture.current
    if (!el || !cardEl || !scroll) return

    openedAt.current = performance.now()
    let closing = false
    let goContact = false
    let tl: gsap.core.Timeline
    let ctx: gsap.Context
    let measured = ''
    const sourceKey = () => {
      const r = board.getBoundingClientRect()
      return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}`
    }

    // Content below the fold stays out of sight until the card can scroll.
    const tuckOverflow = (hide: boolean) => {
      const bottom = cardEl.getBoundingClientRect().bottom
      el.querySelectorAll<HTMLElement>('[data-xp-item]').forEach((node) => {
        node.style.visibility = hide && node.getBoundingClientRect().bottom > bottom + 1 ? 'hidden' : ''
      })
    }
    const settle = () => {
      el.classList.add('is-settled')
      tuckOverflow(false)
    }
    const finish = () => done.current(goContact)

    const build = () => {
      measured = sourceKey()
      ctx = gsap.context(() => {
        tl = reducedMotion
          ? buildFade(el)
          : buildMorph(
              { root: el, board, card: cardEl, slot: slotEl, picture: pictureEl },
              layoutRef.current,
              index,
              item,
              group.tint,
            )
      }, el)
      tl.eventCallback('onComplete', settle)
      tl.eventCallback('onReverseComplete', finish)
    }

    /** Re-measure after a layout change, keeping the same point in the animation. */
    const rebuild = () => {
      const at = tl.progress()
      el.classList.remove('is-settled')
      ctx.revert()
      build()
      // Events on, so the shape is redrawn at this point and not left at the board card's outline.
      tl.progress(at, false)
      if (closing) reverse()
      else if (at >= 1) settle()
      else tl.play()
    }

    const reverse = () => {
      if (tl.progress() === 0) return finish()
      tl.timeScale(reducedMotion ? 1 : Math.max(1, tl.duration() / CLOSE_SECONDS)).reverse()
    }

    build()
    tuckOverflow(true)
    tl!.play()

    controls.current.close = (contact = false) => {
      if (closing) return
      closing = true
      goContact = contact
      el.classList.add('is-closing')
      const start = () => {
        el.classList.remove('is-settled')
        tuckOverflow(true)
        if (sourceKey() !== measured) rebuild()
        else reverse()
      }
      if (scroll.scrollTop > 0) gsap.to(scroll, { scrollTop: 0, duration: 0.22, ease: 'power2.inOut', onComplete: start })
      else start()
    }

    let frame = 0
    const onResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(rebuild)
    }

    /* The page behind must not move while the card is out. */
    const canScroll = () => el.classList.contains('is-settled') && scroll.scrollHeight > scroll.clientHeight + 1
    const holdPage = (e: Event) => {
      if (!(canScroll() && scroll.contains(e.target as Node))) e.preventDefault()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        controls.current.close()
      } else if (SCROLL_KEYS.has(e.key) && !canScroll()) {
        // Space still activates a focused button or link.
        if (e.key === ' ' && (e.target as HTMLElement).closest('button, a, input')) return
        e.preventDefault()
      }
    }

    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKey)
    el.addEventListener('wheel', holdPage, { passive: false })
    el.addEventListener('touchmove', holdPage, { passive: false })
    scroll.focus({ preventScroll: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
      el.removeEventListener('wheel', holdPage)
      el.removeEventListener('touchmove', holdPage)
      gsap.killTweensOf(scroll)
      el.classList.remove('is-settled', 'is-closing')
      ctx.revert()
    }
  }, [board, index, item, group.tint, reducedMotion])

  // Keep keyboard and screen readers inside the card. A layout effect, so the page is
  // usable again in the same commit that closes the card and focus can return to it.
  useLayoutEffect(() => {
    const app = document.getElementById('root')
    if (!app) return
    app.inert = true
    return () => {
      app.inert = false
    }
  }, [])

  const close = useCallback(() => controls.current.close(), [])

  const toContact = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    controls.current.close(true)
  }

  const slotShape = layout.slots[index]
  const external = Boolean(project.figma)
  const locked = Boolean(group.locked) && !unlocked
  const unlockWith = (password: string) => {
    const ok = onUnlock(password)
    // The field is about to leave the page: keep focus inside the card.
    if (ok) scroller.current?.focus({ preventScroll: true })
    return ok
  }

  return createPortal(
    <div ref={root} className="xp font-[Mulish] text-[var(--c-192b3b)]" data-lenis-prevent>
      <div
        className="xp-backdrop"
        aria-hidden="true"
        onClick={() => {
          if (performance.now() - openedAt.current > CLICK_GUARD_MS) close()
        }}
      />
      <div className="xp-shadow" aria-hidden="true" />
      <div className="xp-surface" aria-hidden="true" />
      <div className="xp-ghost" aria-hidden="true">
        <div
          className="wb-ghost-slot"
          style={{ ...cellSize(layout), ...placed(slotShape.box, { x: 0, y: 0, w: layout.width, h: layout.height }) }}
        >
          <PieceContent entry={{ kind: 'work', group }} layout={layout} index={index} moving={item} />
        </div>
      </div>

      <div ref={card} className="xp-card" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button
          type="button"
          className="xp-back"
          aria-label={`Close ${project.title} and go back to all projects`}
          onClick={(e) => {
            e.stopPropagation()
            close()
          }}
        >
          {/* The same hairline cross as the phone menu's close button. */}
          <span aria-hidden="true" className="relative block h-2 w-4">
            <span className="absolute top-0 left-0 h-px w-full translate-y-[4px] rotate-45 bg-current" />
            <span className="absolute bottom-0 left-0 h-px w-full -translate-y-[3px] -rotate-45 bg-current" />
          </span>
        </button>

        <div ref={scroller} className="xp-scroll" tabIndex={-1}>
          <div className="xp-layout">
            <header className="xp-head">
              <p data-xp-item className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[var(--c-192b3b)]/65 uppercase">
                <span>{group.title ?? group.label}</span>
              </p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
                <h2
                  data-xp-item
                  id={titleId}
                  // A long title gets a smaller size so the tags can stay beside it.
                  className={`font-[Parkinsans] leading-[1.08] font-semibold tracking-[-0.02em] ${
                    project.title.length > 12
                      ? 'text-[clamp(1.25rem,min(2.5vw,4.2svh),2.3rem)]'
                      : 'text-[clamp(1.7rem,min(3.8vw,6.4svh),3.4rem)]'
                  }`}
                >
                  {project.title}
                </h2>
                <ul data-xp-item className="flex flex-wrap gap-2 pb-1 empty:hidden">
                  {project.tags.map((t) => (
                    <li key={t} className="rounded-full border border-[var(--c-192b3b)]/15 px-3 py-1 text-[12px] text-[var(--c-192b3b)]/75">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </header>

            <div ref={slot} className="xp-hero" data-locked={locked || undefined} role="img" aria-label={`${project.title} cover artwork`}>
              <div ref={picture} className="xp-picture">
                <Cover id={project.id} />
              </div>
            </div>

            <div className="xp-info">
              {locked && <LockGate onSubmit={unlockWith} onContact={toContact} />}
              {!locked && (project.description || project.summary) && (
                <Block title="Overview">
                  {project.description && <p>{project.description}</p>}
                  {project.summary && <p className={project.description ? 'mt-2' : ''}>{project.summary}</p>}
                </Block>
              )}
              {!locked && project.role && (
                <Block title="My role">
                  <p>{project.role}</p>
                </Block>
              )}
              {!locked && project.highlights && (
                <Block title="Highlights">
                  <ul className="list-disc space-y-1 pl-4">
                    {project.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </Block>
              )}
              {!locked && project.tools && (
                <Block title="Tools">
                  <p>{project.tools.join(' · ')}</p>
                </Block>
              )}
              {!locked && project.note && (
                <p data-xp-item className="mt-auto flex items-start gap-2 text-[12px] leading-snug text-[var(--c-192b3b)]/60">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <rect x="5" y="11" width="14" height="9" rx="2.5" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
                  </svg>
                  {project.note}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="xp-tab-mask" hidden={locked}>
          <a
            className="xp-tab"
            href={project.caseStudy ?? project.figma ?? '#contact'}
            target={external && !project.caseStudy ? '_blank' : undefined}
            rel={external && !project.caseStudy ? 'noopener noreferrer' : undefined}
            onClick={
              project.caseStudy
                ? (e) => {
                    // A page on this site: open it over the portfolio, which keeps its place.
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return
                    e.preventDefault()
                    e.stopPropagation()
                    const open = () => {
                      // The page grows out of this card and its cover picture.
                      if (card.current && picture.current)
                        setMorphOrigin({ card: card.current.getBoundingClientRect(), image: picture.current.getBoundingClientRect() })
                      navigate(project.caseStudy!)
                      // Close the card underneath once the page fully covers the screen (no closing
                      // animation, nothing shows), so going back shows the board, not the card.
                      let shut = false
                      const close = () => {
                        if (shut) return
                        shut = true
                        window.removeEventListener('case-study-covered', close)
                        done.current(false)
                      }
                      window.addEventListener('case-study-covered', close)
                      window.setTimeout(close, 4000)
                    }
                    // GOYOLO's phones first fly out of the cover along their tilt.
                    if (project.id === 'goyolo' && picture.current) void flyGoyoloCover(picture.current).then(open)
                    else open()
                  }
                : external
                  ? (e) => e.stopPropagation()
                  : toContact
            }
          >
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              {project.cta}
              {project.caseStudy ? <RightArrow /> : <ExternalArrow />}
            </span>
          </a>
        </div>
      </div>
    </div>,
    document.body,
  )
}
