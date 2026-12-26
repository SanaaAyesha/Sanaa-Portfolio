import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { timeline } from '../data/content'
import './journeyMap.css'

/** Card and stop colours, alternating up the path. */
const TONES = [
  { card: 'bg-electric text-navy', tab: 'fill-electric' },
  { card: 'bg-royal text-ice', tab: 'fill-royal' },
]
/** Distance of the path's upright runs from the map's sides, px. */
const RAIL = 16
/** How far past the map the track begins: off the screen's right edge, px. */
const EDGE = 56
/** Room above the top stop for the path to carry on, px. */
const HEAD = 30
/** Where a card starts, measured from the side its stop is on, px. */
const POCKET = 49
/** How long a piece takes to draw to its join, and how long the journey rests there, s. */
const DRAW = 0.6
const REST = 0.85
const STEP = DRAW + REST
/** A card's jigsaw tab pointing along +x, 12px long, and the socket it unplugs from (the same shape, open at the mouth). */
const TAB = 'M0-5C3.5-5 3-8.5 6.5-8.5C10.5-8.5 12-4 12 0C12 4 10.5 8.5 6.5 8.5C3 8.5 3.5 5 0 5Z'
const SOCKET = 'M-3-5H0C3.5-5 3-8.5 6.5-8.5C10.5-8.5 12-4 12 0C12 4 10.5 8.5 6.5 8.5C3 8.5 3.5 5 0 5H-3Z'
/** Half the track's width with its outline, px: the sockets open on this line. */
const HALF = 13
/** Road colours per piece, matching its card. */
const ROAD = [
  { face: 'stroke-electric', fill: 'fill-electric', edge: 'stroke-royal' },
  { face: 'stroke-royal', fill: 'fill-royal', edge: 'stroke-navy-2' },
]
/** The assembly plays the first time the map comes into view; afterwards it just shows. */
let played = false

/** Phones: a level map climbing from the first entry to the latest, a stop and a card for each. */
export function JourneyMap() {
  const ref = useRef<HTMLDivElement>(null)
  const fadeId = useId()
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  const [state, setState] = useState<'wait' | 'play' | undefined>(() =>
    played || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? undefined : 'wait',
  )
  useEffect(() => {
    if (played) return
    // Waits for the section to settle into view, so the path draws in front of the visitor.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.9) return
        played = true
        setState((s) => s && 'play')
        observer.disconnect()
      },
      { threshold: 0.9 },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  const count = timeline.items.length
  const row = (h - HEAD - 10) / count
  /** Stops alternate sides, starting on the left at the bottom. */
  const onLeft = (i: number) => i % 2 === 0
  const stopX = (i: number) => (onLeft(i) ? RAIL : w - RAIL)
  const stopY = (i: number) => HEAD + row * (count - i - 0.5)
  const r = Math.max(0, Math.min(20, row / 2))

  const after = (s: number) => ({ '--jm-at': `${s.toFixed(2)}s` }) as CSSProperties
  /** When the last stop's card has shown, s. */
  const built = count * STEP
  /** Which way piece i runs from its joint to its stop: -1 leftwards, 1 rightwards. */
  const way = (i: number) => (onLeft(i) ? -1 : 1)

  /** The height of the last corner: half a row above the latest stop. */
  const top = stopY(count - 1) - row / 2
  /*
   * One road piece per entry, each ending under its numbered stop, so that the
   * pieces join beside the cards. The first comes in from the edge of the screen.
   */
  const pieces = !(w && h)
    ? []
    : timeline.items.map((_, i) => {
        const x = stopX(i)
        const d = way(i)
        if (i === 0) {
          const low = stopY(0) + row / 2
          return `M${w + EDGE} ${low}H${x - d * r}Q${x} ${low} ${x} ${low - r}V${stopY(0) - 12}`
        }
        const from = stopX(i - 1)
        const mid = stopY(i) + row / 2
        const path = `M${from} ${stopY(i - 1)}V${mid + r}Q${from} ${mid} ${from + d * r} ${mid}H${x - d * r}Q${x} ${mid} ${x} ${mid - r}V${stopY(i) - 12}`
        return path
      })
  /* One more, in the other colour, joined on at the latest stop: round the last corner and away. */
  if (pieces.length) {
    const x = stopX(count - 1)
    pieces.push(`M${x} ${stopY(count - 1)}V${top + r}Q${x} ${top} ${x - way(count - 1) * r} ${top}`)
  }
  /** Where the track turns its last corner and ends. */
  const endX = stopX(count - 1) - way(count - 1) * r
  /** Footsteps carrying on past it, towards "To be continued". */
  const prints = !(w && h)
    ? []
    : Array.from({ length: 5 }, (_, k) => {
        const d = -way(count - 1)
        return {
          x: endX + d * (18 + k * ((w / 2 - 50) / 4)),
          y: top + (k % 2 ? 4 : -4),
          d,
        }
      })

  return (
    <div ref={ref} data-reveal="fade" data-state={state} className="road-map jm">
      <svg aria-hidden="true" width={w} height={h} className="pointer-events-none absolute inset-0 overflow-visible">
        {/* The closing piece thins away round its corner. */}
        {w > 0 && (
          <>
            {/* The closing piece is painted with this: clear at the very end, so no cut edge shows, and solid again 52px out.
                It is a paint, not a mask, so every browser fades it the same way and there is no second layer to show through it. */}
            <radialGradient id={`${fadeId}g`} gradientUnits="userSpaceOnUse" cx={endX} cy={top} r="52">
              <stop offset="0.2" style={{ stopColor: "var(--color-royal)" }} stopOpacity="0" />
              <stop offset="1" style={{ stopColor: "var(--color-royal)" }} stopOpacity="1" />
            </radialGradient>
          </>
        )}
        {/* All the side edges first, so none shows across the face of the piece before it. */}
        {pieces.map((path, i) =>
          i === count ? null : <path key={i} d={path} pathLength={1} transform="translate(0 5)" className={`jm-road ${ROAD[i % 2].edge}`} style={after(i * STEP)} />,
        )}
        {pieces.map((path, i) => (
          <g key={i}>
            {/* The closing piece has no neighbour to be told apart from, and its outline would show as a pale halo as it thins away. */}
            {i !== count && <path d={path} pathLength={1} className="jm-road jm-outline stroke-ice" style={after(i * STEP)} />}
            {i === count ? (
              <path d={path} pathLength={1} className="jm-road" stroke={`url(#${fadeId}g)`} style={after(i * STEP)} />
            ) : (
              <path d={path} pathLength={1} className={`jm-road ${ROAD[i % 2].face}`} style={after(i * STEP)} />
            )}
          </g>
        ))}
        {/* The sockets, painted in the page's own colour so they read as cut out of the track. */}
        {w > 0 &&
          timeline.items.map((_, i) => (
            <path key={i} d={SOCKET} className="fill-ice" transform={`translate(${stopX(i) - way(i) * HALF} ${stopY(i)}) scale(${way(i)} 1)`} />
          ))}
        {prints.map((p, k) => (
          <g key={k} transform={`translate(${p.x} ${p.y}) scale(${p.d * 1.2} 1.2)`}>
            <g className="jm-print fill-navy" style={after(built + DRAW + k * 0.16)} opacity={0.8 - (0.55 * k) / (prints.length - 1)}>
              <ellipse cx="2.5" rx="4.5" ry="2.8" />
              <ellipse cx="-4.5" rx="2.3" ry="2.2" />
            </g>
          </g>
        ))}
      </svg>

      {w > 0 && (
        <p className="jm-next" style={{ top: HEAD, ...after(built + DRAW + 0.9) }}>
          {timeline.continued}
        </p>
      )}

      <ol>
        {timeline.items.map((item, i) => (
          <li
            key={item.years + item.role}
            className="absolute -translate-y-1/2"
            style={{ top: stopY(i), left: onLeft(i) ? POCKET : 0, right: onLeft(i) ? 0 : POCKET }}
          >
            <div className="jm-in" style={{ ...after(i * STEP + DRAW - 0.1), '--jm-from': `${way(i) * (POCKET - RAIL - HALF)}px` } as CSSProperties}>
            <div className={`jm-card relative shrink-0 rounded-xl px-3 ${onLeft(i) ? 'text-right' : ''} ${TONES[i % 2].card}`}>
              <svg
                aria-hidden="true"
                width="13"
                height="18"
                viewBox="0 -9 13 18"
                // Faces the track: out of the card's left side, or (mirrored) its right.
                className={`absolute top-1/2 -translate-y-1/2 ${onLeft(i) ? 'right-full -mr-px -scale-x-100' : 'left-full -ml-px'}`}
              >
                <path d={TAB} className={TONES[i % 2].tab} />
              </svg>
              <p className="jm-when">
                {item.years} · {item.place}
              </p>
              <h3 className="jm-role">{item.role}</h3>
            </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
