import type { CSSProperties } from 'react'
import { ExternalArrow } from '../Chevron'
import { contact, type WorkGroup } from '../../data/content'
import { LOCK_BLUR, type BoardLayout, type Rect } from '../../utils/workBoard'
import { coverId } from './ProjectArt'

/** What a board position holds: a card of projects, or the closing contact card. */
export type BoardEntry = { kind: 'work'; group: WorkGroup } | { kind: 'connect' }

/** CSS variable holding one grid cell's width, relative to the board container. */
export const cellSize = (layout: BoardLayout) => ({ '--cell': `${(layout.cell / layout.width) * 100}cqw` }) as CSSProperties

export const tintOf = (entry: BoardEntry) => (entry.kind === 'work' ? entry.group.tint : '#F7F6F1')

/** Place a board-unit rect inside the element covering `within`, in percentages. */
export function placed(r: Rect, within: Rect): CSSProperties {
  return {
    left: `${((r.x - within.x) / within.w) * 100}%`,
    top: `${((r.y - within.y) / within.h) * 100}%`,
    width: `${(r.w / within.w) * 100}%`,
    height: `${(r.h / within.h) * 100}%`,
  }
}

export function Cover({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <use href={`#${coverId(id)}`} />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

interface PieceContentProps {
  entry: BoardEntry
  layout: BoardLayout
  index: number
  /** Makes each project's part of the card a button. Without it the card is a still copy. */
  onSelect?: (item: number) => void
  /** The project whose picture the expanded card is moving, so it is left out here. */
  moving?: number
  /** The locked card's password has been given. */
  unlocked?: boolean
  /** Overlay for the corner of a project's picture where a neighbouring picture's colour carries on into it. */
  blend?: (item: number) => CSSProperties | undefined
}

/** The printed side of a piece. Sized in container units, so it scales with the board. */
export function PieceContent({ entry, layout, index, onSelect, moving, unlocked, blend }: PieceContentProps) {
  const { box, items } = layout.slots[index]
  const locked = entry.kind === 'work' && Boolean(entry.group.locked) && !unlocked

  return (
    <>
      {items.map(({ zone, art, head }, i) => {
        const project = entry.kind === 'work' ? entry.group.projects[i] : undefined
        if (entry.kind === 'work' && !project) return null
        const name = project ? `Open project: ${project.title}${locked ? ' (locked)' : ''}` : 'Get in touch'

        const content = (
          <>
            {entry.kind === 'connect' && head && (
              <span className="wb-head" style={placed(head, zone)}>
                <span className="wb-title">{contact.title}</span>
                <span className="wb-more">Get in touch<ExternalArrow /></span>
              </span>
            )}
            {art && project && moving !== i && (
              <span className="wb-art" style={placed(art, zone)}>
                <Cover id={project.id} />
                {blend?.(i) && <span className="wb-art-blend" style={blend(i)} />}
              </span>
            )}
            {locked && (
              // A pane of frosted glass over the whole card.
              <span className="wb-lock" style={placed(box, zone)}>
                <span className="wb-lock-badge">
                  <LockIcon />
                </span>
                Locked
              </span>
            )}
            {/* Last, so it sits on top of the glass of a locked card. */}
            {i === 0 && art && entry.kind === 'work' && (
              <span className="wb-tag" style={placed(art, zone)}>
                <span>{entry.group.title ?? entry.group.label}</span>
              </span>
            )}
          </>
        )

        const shared = {
          className: 'wb-zone',
          'data-locked': locked || undefined,
          style: { ...placed(zone, box), '--blur': `calc(var(--cell) * ${LOCK_BLUR})` } as CSSProperties,
        }

        return onSelect ? (
          <button
            key={i}
            type="button"
            {...shared}
            aria-label={name}
            aria-haspopup={entry.kind === 'work' ? 'dialog' : undefined}
            onClick={() => onSelect(i)}
          >
            {content}
          </button>
        ) : (
          <span key={i} {...shared}>
            {content}
          </span>
        )
      })}
    </>
  )
}
