import { useId, useRef, useState } from 'react'
import { BOARD_RADIUS, type BoardLayout } from '../../utils/workBoard'
import { cellSize, PieceContent, placed, tintOf, type BoardEntry } from './PieceContent'

interface WorkBoardProps {
  entries: BoardEntry[]
  layout: BoardLayout
  /** Picture shared by the blank sides, instead of the drawn one. */
  image?: string
  /** The piece currently out in the expanded card. */
  openIndex: number | null
  /** Reduced motion: cards are shown face up from the start. */
  still: boolean
  onOpen: (index: number, item: number, board: HTMLElement) => void
}

/** The blank sides: one continuous picture shared by all the pieces. */
function BlankArt({ layout, image }: { layout: BoardLayout; image?: string }) {
  const { width: w, height: h } = layout
  if (image) return <image href={image} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
  const r = Math.min(w, h)
  return (
    <>
      <rect width={w} height={h} fill="#C9DAEA" />
      <circle cx={w * 0.08} cy={h * 0.96} r={r * 0.6} fill="#F3E9DA" />
      <circle cx={w * 0.94} cy={h * 0.04} r={r * 0.58} fill="#7FA4C9" />
      <circle cx={w * 0.5} cy={h * 0.47} r={r * 0.38} fill="#F7F6F1" opacity="0.85" />
      <circle cx={w * 0.5} cy={h * 0.47} r={r * 0.17} fill="#192B3B" opacity="0.88" />
      <circle cx={w * 0.92} cy={h * 0.84} r={r * 0.32} fill="#F2C3A4" opacity="0.85" />
      <g fill="none" stroke="#192B3B" strokeOpacity="0.14" strokeWidth="3">
        {[0.52, 0.68, 0.86, 1.06].map((s) => (
          <circle key={s} cx={w * 0.5} cy={h * 0.47} r={r * s} />
        ))}
      </g>
    </>
  )
}

export function WorkBoard({ entries, layout, image, openIndex, still, onOpen }: WorkBoardProps) {
  const uid = `wb${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const board = useRef<HTMLDivElement>(null)
  /** Cards turned face up. A card never turns back. */
  const [flipped, setFlipped] = useState<ReadonlySet<number>>(() => new Set())

  const flip = (index: number) =>
    setFlipped((current) => (current.has(index) ? current : new Set(current).add(index)))

  return (
    <div
      ref={board}
      className="wb"
      data-still={still}
      style={{
        ...cellSize(layout),
        aspectRatio: `${layout.width} / ${layout.height}`,
        ['--ratio' as string]: layout.width / layout.height,
        borderRadius: `${(BOARD_RADIUS / layout.width) * 100}% / ${(BOARD_RADIUS / layout.height) * 100}%`,
      }}
    >
      {entries.map((entry, i) => {
        const slot = layout.slots[i]
        const { box } = slot
        const clip = `${uid}-${i}`
        const clipPath = `url(#${clip})`
        // Outline moved into the box's own coordinates.
        const local = `translate(${-box.x} ${-box.y})`
        return (
          <div
            key={i}
            className="wb-slot"
            data-card={i}
            data-flipped={still || flipped.has(i)}
            data-out={openIndex === i}
            data-dark={entry.kind !== 'work'}
            style={placed(box, { x: 0, y: 0, w: layout.width, h: layout.height })}
            // Only real movement counts: the section scrolling under a still cursor flips nothing.
            onPointerMove={(e) => e.pointerType !== 'touch' && flip(i)}
            onFocus={() => flip(i)}
          >
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <clipPath id={clip} clipPathUnits="objectBoundingBox">
                <path d={slot.d} transform={`scale(${1 / box.w} ${1 / box.h}) ${local}`} />
              </clipPath>
            </svg>
            <div className="wb-pop">
              <div className="wb-flip">
                {/* A tap on a blank card only turns it over; the next one chooses. */}
                <div className="wb-face wb-front" style={{ clipPath }} aria-hidden="true" onClick={() => flip(i)}>
                  <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="none">
                    <BlankArt layout={layout} image={image} />
                  </svg>
                </div>
                <div className="wb-face wb-back" style={{ clipPath, background: tintOf(entry) }}>
                  <PieceContent
                    entry={entry}
                    layout={layout}
                    index={i}
                    onSelect={(item) => board.current && onOpen(i, item, board.current)}
                  />
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
