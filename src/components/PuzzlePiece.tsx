import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { piecePath, type Edges } from '../utils/piecePath'

/** Layout size of an element, ignoring any transform it is animating through. */
function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const el = ref.current!
    const update = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  return size
}

const layer = 'pointer-events-none absolute inset-0 h-full w-full overflow-visible'

/**
 * A form control on a puzzle piece. At rest it is completely flat: only the face,
 * whose outline is the colour of the page and draws the seam between fitted
 * pieces. The shadow and the cut side below it are shown by the entrance while
 * the piece is in the air.
 */
export function PuzzlePiece({ edges, children }: { edges: Edges; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const d = w ? piecePath(w, h, edges) : ''

  return (
    <div ref={ref} className="group relative flex w-full">
      <svg aria-hidden="true" data-piece-shadow className={`${layer} piece-shadow`}>
        <path d={d} className="fill-ink" />
      </svg>
      <svg aria-hidden="true" className={layer}>
        <path d={d} data-piece-side transform="translate(0 3.5)" fill="#bdb8ab" opacity="0" />
        <path
          d={d}
          className="stroke-[var(--seam,var(--color-electric))] stroke-[2.5] transition-[stroke] group-focus-within:stroke-ink group-focus-within:stroke-2"
          fill="var(--piece-face, var(--color-linen))"
          strokeLinejoin="round"
        />
        {/* The light that catches the outline as the piece clicks into place. */}
        <path d={d} data-piece-glint fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" opacity="0" />
      </svg>
      <div className="relative flex w-full">{children}</div>
    </div>
  )
}

/**
 * The empty, recessed space a piece with the same `edges` drops into. Only the
 * entrance shows it: once the piece is home, nothing of it remains.
 */
export function PuzzleSlot({ name, edges }: { name: string; edges: Edges }) {
  const ref = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const id = useId()
  const d = w ? piecePath(w, h, edges) : ''

  return (
    <div ref={ref} aria-hidden="true" data-slot={name} className="pointer-events-none absolute inset-0">
      <svg className={layer}>
        <defs>
          <clipPath id={`${id}-clip`}>
            <path d={d} />
          </clipPath>
          <pattern id={`${id}-dots`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="9" cy="9" r="1.2" fill="var(--c-1b2733)" fillOpacity="0.25" />
          </pattern>
          <filter id={`${id}-blur`} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {/* The hollow: the theme's yellow with a dot grid, shaded under its top lip, lit along the bottom one. */}
        <g data-slot-depth clipPath={`url(#${id}-clip)`} opacity="0">
          <path d={d} fill="var(--color-linen)" />
          <path d={d} fill={`url(#${id}-dots)`} />
          <g filter={`url(#${id}-blur)`}>
            <path d={d} transform="translate(2 5)" fill="none" stroke="var(--c-1b2733)" strokeOpacity="0.42" strokeWidth="7" />
          </g>
          <path d={d} transform="translate(0 -2)" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
        </g>
        <path
          d={d}
          data-slot-line
          pathLength="1"
          strokeDasharray="1 1"
          fill="none"
          stroke="var(--c-f7f6f1)"
          strokeOpacity="0.75"
          strokeWidth="1.5"
          strokeLinejoin="round"
          opacity="0"
        />
      </svg>
    </div>
  )
}
