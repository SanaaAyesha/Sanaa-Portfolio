import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BOARD_RADIUS, type BoardLayout } from '../../utils/workBoard'
import { cellSize, PieceContent, placed, tintOf, type BoardEntry } from './PieceContent'
import { useEdgeColors, type EdgeColors, type RGB } from './coverColors'
import type { Rect } from '../../utils/workBoard'

const css = (c: RGB) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0})`
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as RGB
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

const lum = (c: RGB) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
/** Corners (left picture | right picture) whose fade from one into the other runs longer than usual (percent of the gradient; default 10). */
const LONG_FADES = new Map([['vault|penster', 6]])
/** Corners whose meeting point also gets a soft fading patch, and its width in cells (under 1). */
const SOFT_CORNERS = new Map([
  ['ctrl-alt-heal|goyolo', 0.6],
])

/**
 * The card's own colour, with a blend laid into each neck: the bit of bare card where two of its
 * pictures meet corner to corner. One diagonal gradient is centred on the corner where they meet.
 * Below that diagonal it is the left picture's own corner colour, so the neck runs straight on from
 * that picture; past it, the colour fades out through a muted tint into the right picture's colour.
 *
 * The very same gradient is drawn twice, over the same square of the board: as the card's
 * background, set over the right picture's edge colour, and as an overlay on the right picture
 * itself. So at every point on that picture's edge the bare card and the picture show the same
 * thing, and the flow carries on into the picture with no seam.
 */
function backgroundOf(entry: BoardEntry, slot: BoardLayout['slots'][number], cell: number, colors: Record<string, EdgeColors>) {
  const tint = tintOf(entry)
  const overlays = new Map<number, CSSProperties>()
  // The contact card: its cream with a very light wash of the page blue toward the far corner.
  if (entry.kind !== 'work') return { style: { background: `linear-gradient(135deg, var(--c-f6f4ee) 0%, var(--c-eceae3) 45%, var(--c-d3dde9) 100%)` }, overlays }
  const pics = slot.items.flatMap((item, k) => {
    const p = entry.group.projects[k]
    const c = p && colors[p.id]
    return item.art && c ? [{ r: item.art, c, k, id: p.id }] : []
  })
  const { box } = slot
  const near = (a: number, b: number) => Math.abs(a - b) <= 2
  // Same size as the box: any percentage lands it in the same place, and 0 avoids dividing by 0.
  const pos = (offset: number, room: number) => (Math.abs(room) < 0.5 ? 0 : (offset / room) * 100)
  /** Background size and position that lay a board-unit square `r` over the board-unit rect `o`. */
  const lay = (r: Rect, o: Rect) => ({
    size: `${(r.w / o.w) * 100}% ${(r.h / o.h) * 100}%`,
    // A percentage position aligns that fraction of the layer with that fraction of the box.
    spot: `${pos(r.x - o.x, o.w - r.w)}% ${pos(r.y - o.y, o.h - r.h)}%`,
  })
  const images: string[] = []
  const sizes: string[] = []
  const spots: string[] = []
  /** Layers drawn over everything else on the card's face. */
  const top: [string, string, string][] = []
  /** Adds a layer to a picture's overlay, above what it already has. */
  const overlay = (k: number, image: string, r: Rect, o: Rect) => {
    const at = lay(r, o)
    const was = overlays.get(k)
    overlays.set(k, {
      backgroundImage: was ? `${image}, ${was.backgroundImage}` : image,
      backgroundSize: was ? `${at.size}, ${was.backgroundSize}` : at.size,
      backgroundPosition: was ? `${at.spot}, ${was.backgroundPosition}` : at.spot,
      backgroundRepeat: 'no-repeat',
    })
  }
  for (const a of pics)
    for (const b of pics) {
      // `a` on the left, `b` on the right, touching only at one corner.
      if (!near(a.r.x + a.r.w, b.r.x)) continue
      const below = near(a.r.y, b.r.y + b.r.h) // a sits lower: a's top-right meets b's bottom-left
      const above = near(a.r.y + a.r.h, b.r.y) // a sits higher: a's bottom-right meets b's top-left
      if (!below && !above) continue
      // The colours actually at the corner of each picture, so both ends match the artwork.
      // a's colour right at the corner, from the same edge samples the neck is extended from below.
      const flatAlong = below ? a.c.along.t : a.c.along.b
      const rightAlong = a.c.along.r
      const left = mix(flatAlong[flatAlong.length - 1], below ? rightAlong[0] : rightAlong[rightAlong.length - 1], 0.5)
      const right = below ? b.c.bl : b.c.tl
      const mid = mix(mix(left, right, 0.5), hex(tint), 0.45)
      const reach = cell * 0.8
      const cx = b.r.x
      const cy = below ? a.r.y : a.r.y + a.r.h
      // A square centred on the corner: its diagonal through the corner is the gradient's 50% line.
      const square: Rect = { x: cx - reach, y: cy - reach, w: reach * 2, h: reach * 2 }
      const dir = below ? 'to top right' : 'to bottom right'
      // Solid a up to the corner, then gone over the next stretch (about a third of a cell).
      const rgba = (c: RGB, al: number) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${al})`
      // How far past the corner the fade runs, as a share of the gradient; quarter steps through it.
      const span = LONG_FADES.get(`${a.id}|${b.id}`) ?? 10
      const at = (q: number) => `${50 + (span * q) / 4}%`
      const flow = `linear-gradient(in oklab ${dir}, ${rgba(left, 1)} 0%, ${rgba(left, 1)} 50%, ${rgba(mix(left, mid, 0.55), 0.75)} ${at(1)}, ${rgba(mid, 0.45)} ${at(2)}, ${rgba(mix(right, mid, 0.55), 0.2)} ${at(3)}, ${rgba(right, 0)} ${at(4)}, ${rgba(right, 0)} 100%)`
      // Vault's side: the flow's fade-in of b's colour, on top.
      const toB = `linear-gradient(in oklab ${dir}, ${rgba(right, 0)} 0%, ${rgba(right, 0)} 50%, ${rgba(mix(left, mid, 0.55), 0.25)} ${at(1)}, ${rgba(mid, 0.55)} ${at(2)}, ${rgba(mix(right, mid, 0.55), 0.8)} ${at(3)}, ${rgba(right, 1)} ${at(4)}, ${rgba(right, 1)} 100%)`
      const onCard = lay(square, box)
      images.push(toB)
      sizes.push(onCard.size)
      spots.push(onCard.spot)
      // a's side: its own edges pulled straight out into the neck, so the bare card continues
      // exactly what the picture shows along each edge it shares with the neck.
      const stops = (cs: RGB[]) => cs.map((c, i) => `${css(c)} ${((i + 0.5) / cs.length) * 100}%`).join(', ')
      const strips: [Rect, string][] = [
        [{ x: a.r.x, y: below ? cy - reach : cy, w: a.r.w, h: reach }, `linear-gradient(to right, ${stops(flatAlong)})`],
        [{ x: cx, y: a.r.y, w: reach, h: a.r.h }, `linear-gradient(to bottom, ${stops(a.c.along.r)})`],
      ]
      for (const [r, g] of strips) {
        const at = lay(r, box)
        images.push(g)
        sizes.push(at.size)
        spots.push(at.spot)
      }
      const onPicture = lay(square, b.r)
      overlays.set(b.k, { backgroundImage: flow, backgroundSize: onPicture.size, backgroundPosition: onPicture.spot, backgroundRepeat: 'no-repeat' })
      // Where a's edge is a busy picture, stretching it out leaves streaks; a soft patch centred on
      // the corner fades them. It is the same layer on the card and on both pictures, so it crosses
      // their edges without a seam.
      const width = SOFT_CORNERS.get(`${a.id}|${b.id}`)
      if (width) {
        const lighter = lum(left) > lum(right) ? left : right
        const patch: Rect = { x: cx - (cell * width) / 2, y: cy - (cell * width) / 2, w: cell * width, h: cell * width }
        const soft = `radial-gradient(circle closest-side, ${rgba(lighter, 0.95)} 0%, ${rgba(lighter, 0.8)} 30%, ${rgba(lighter, 0.4)} 65%, ${rgba(lighter, 0)} 100%)`
        const onFace = lay(patch, box)
        top.push([soft, onFace.size, onFace.spot])
        overlay(a.k, soft, patch, a.r)
        overlay(b.k, soft, patch, b.r)
      }
    }
  images.unshift(...top.map((t) => t[0]))
  sizes.unshift(...top.map((t) => t[1]))
  spots.unshift(...top.map((t) => t[2]))
  if (!images.length) return { style: { background: tint }, overlays }
  const style: CSSProperties = {
    backgroundColor: tint,
    backgroundImage: images.join(', '),
    backgroundSize: sizes.join(', '),
    backgroundPosition: spots.join(', '),
    backgroundRepeat: 'no-repeat',
  }
  return { style, overlays }
}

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
  unlocked: boolean
  /** Shown in the layout's spare cell, if it has one. */
  aside?: ReactNode
}

/** The blank sides: one continuous picture shared by all the pieces. */
function BlankArt({ layout, image }: { layout: BoardLayout; image?: string }) {
  const { width: w, height: h } = layout
  if (image) return <image href={image} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
  const r = Math.min(w, h)
  return (
    <>
      <rect width={w} height={h} fill="var(--c-c9daea)" />
      <circle cx={w * 0.08} cy={h * 0.96} r={r * 0.6} fill="var(--c-f3e9da)" />
      <circle cx={w * 0.94} cy={h * 0.04} r={r * 0.58} fill="var(--c-7fa4c9)" />
      <circle cx={w * 0.5} cy={h * 0.47} r={r * 0.38} fill="var(--c-f7f6f1)" opacity="0.85" />
      <circle cx={w * 0.5} cy={h * 0.47} r={r * 0.17} fill="var(--c-192b3b)" opacity="0.88" />
      <circle cx={w * 0.92} cy={h * 0.84} r={r * 0.32} fill="var(--c-f2c3a4)" opacity="0.85" />
      <g fill="none" stroke="var(--c-192b3b)" strokeOpacity="0.14" strokeWidth="3">
        {[0.52, 0.68, 0.86, 1.06].map((s) => (
          <circle key={s} cx={w * 0.5} cy={h * 0.47} r={r * s} />
        ))}
      </g>
    </>
  )
}

export function WorkBoard({ entries, layout, image, openIndex, still, onOpen, aside, unlocked }: WorkBoardProps) {
  const uid = `wb${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const board = useRef<HTMLDivElement>(null)
  /** Cards turned face up. A card never turns back. */
  const colors = useEdgeColors(entries.flatMap((e) => (e.kind === 'work' ? e.group.projects : [])))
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
      {/* One flat layer under the cards: a shadow on a card itself would be clipped
          away by its outline, and a filter there would flatten the flip. */}
      <svg className="wb-shadows" viewBox={`0 0 ${layout.width} ${layout.height}`} aria-hidden="true">
        {entries.map((entry, i) => (
          <path
            key={i}
            d={layout.slots[i].d}
            // The locked card has no shadow: its glass would show the plate through it as an outline.
            data-on={(still || flipped.has(i)) && !(entry.kind === 'work' && entry.group.locked && !unlocked) ? '' : undefined}
            visibility={openIndex === i ? 'hidden' : undefined}
          />
        ))}
      </svg>
      {layout.spare && (
        <div className="wb-aside" style={placed(layout.spare, { x: 0, y: 0, w: layout.width, h: layout.height })}>
          {aside}
        </div>
      )}
      {entries.map((entry, i) => {
        const slot = layout.slots[i]
        const { box } = slot
        const clip = `${uid}-${i}`
        const clipPath = `url(#${clip})`
        // Outline moved into the box's own coordinates.
        const local = `translate(${-box.x} ${-box.y})`
        const back = backgroundOf(entry, slot, layout.cell, colors)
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
                <div className="wb-face wb-back" style={{ clipPath, ...back.style }}>
                  <PieceContent
                    entry={entry}
                    layout={layout}
                    index={i}
                    unlocked={unlocked}
                    blend={(item) => back.overlays.get(item)}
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
