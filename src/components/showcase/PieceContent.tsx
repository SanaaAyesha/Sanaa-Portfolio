import type { CSSProperties, ReactNode } from 'react'
import { contact, type WorkGroup } from '../../data/content'
import type { BoardLayout, Rect } from '../../utils/workBoard'
import { coverId } from './ProjectArt'

/** What a board position holds: a card of projects, or the closing contact card. */
export type BoardEntry = { kind: 'work'; group: WorkGroup } | { kind: 'connect' }

/** CSS variable holding one grid cell's width, relative to the board container. */
export const cellSize = (layout: BoardLayout) => ({ '--cell': `${(layout.cell / layout.width) * 100}cqw` }) as CSSProperties

export const tintOf = (entry: BoardEntry) => (entry.kind === 'work' ? entry.group.tint : '#192B3B')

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
}

/** The printed side of a piece. Sized in container units, so it scales with the board. */
export function PieceContent({ entry, layout, index, onSelect, moving }: PieceContentProps) {
  const { box, items, header, lock } = layout.slots[index]
  const number = String(index + 1).padStart(2, '0')
  const label = (text: string) => (
    <span className="wb-label">
      <b>{number}</b>
      <span>{text}</span>
    </span>
  )

  return (
    <>
      {items.map((place, i) => {
        const project = entry.kind === 'work' ? entry.group.projects[i] : undefined
        if (entry.kind === 'work' && !project) return null
        const { zone, head, art, body } = place
        let heading: ReactNode
        let name: string
        if (entry.kind === 'connect') {
          name = 'Get in touch'
          heading = (
            <>
              {label(contact.eyebrow)}
              <span className="wb-title" data-small="true">
                {contact.title}
              </span>
              <span className="wb-more">Get in touch ↗</span>
            </>
          )
        } else {
          const { group } = entry
          name = `Open project: ${project!.title}`
          heading = (
            <>
              {i === 0 && !header && label(group.label)}
              <span className="wb-title" data-small={Boolean(header)}>
                {project!.title}
              </span>
            </>
          )
        }

        const content = (
          <>
            {i === 0 && header && entry.kind === 'work' && (
              <span className="wb-head" style={placed(header, zone)}>
                {label(entry.group.label)}
                <span className="wb-title">{entry.group.title}</span>
              </span>
            )}
            <span className="wb-head" style={placed(head, zone)}>
              {heading}
            </span>
            {body && project?.description && (
              <span className="wb-body" style={placed(body, zone)}>
                <span className="wb-desc">{project.description}</span>
              </span>
            )}
            {art && project && moving !== i && (
              <span className="wb-art" style={placed(art, zone)}>
                <Cover id={project.id} />
              </span>
            )}
            {i === 0 && lock && entry.kind === 'work' && entry.group.locked && (
              <span className="wb-lock" style={placed(lock, zone)}>
                <LockIcon /> Locked
              </span>
            )}
          </>
        )

        return onSelect ? (
          <button
            key={i}
            type="button"
            className="wb-zone"
            style={placed(zone, box)}
            aria-label={name}
            aria-haspopup={entry.kind === 'work' ? 'dialog' : undefined}
            onClick={() => onSelect(i)}
          >
            {content}
          </button>
        ) : (
          <span key={i} className="wb-zone" style={placed(zone, box)}>
            {content}
          </span>
        )
      })}
    </>
  )
}
