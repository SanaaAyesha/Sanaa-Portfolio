import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PROFILES } from '../utils/puzzleGeometry'

interface PuzzleFieldProps {
  /** Width of a tab or cutout along its edge, px. Pieces that fit together must share it. */
  knob: number
  /** 'cutout': one notch in the bottom edge. 'tabs': two tabs on the top edge. */
  edge: 'cutout' | 'tabs'
  children: ReactNode
  className?: string
}

const RADIUS = 14

/**
 * The knob outline on the edge at height `y`, centred on `cx`, rising out of
 * (or into) the piece above that edge. `backwards` walks it right to left, so a
 * cutout and the tab that fills it are the very same curve.
 */
function knobPath(cx: number, y: number, size: number, backwards = false) {
  const map = ([u, v]: readonly [number, number]) =>
    `${(cx + (u - 0.5) * size).toFixed(2)} ${(y - v * size * 0.32).toFixed(2)}`
  const ends = [[0, 0] as const, ...PROFILES.knob.map((segment) => segment[2])]
  if (!backwards) {
    return `L${map(ends[0])}` + PROFILES.knob.map(([a, b, to]) => `C${map(a)} ${map(b)} ${map(to)}`).join('')
  }
  let path = `L${map(ends[ends.length - 1])}`
  for (let i = PROFILES.knob.length - 1; i >= 0; i--) {
    const [a, b] = PROFILES.knob[i]
    path += `C${map(b)} ${map(a)} ${map(ends[i])}`
  }
  return path
}

/**
 * The piece's outline. `centres` are where its knobs sit, px from the left.
 */
function outline(w: number, h: number, size: number, edge: 'cutout' | 'tabs', centres: number[]) {
  const r = Math.min(RADIUS, h / 3)
  const top = edge === 'tabs' ? centres.map((cx) => knobPath(cx, 0, size)).join('') : ''
  const bottom = edge === 'cutout' ? knobPath(centres[0], h, size, true) : ''
  return (
    `M${r} 0${top}L${w - r} 0Q${w} 0 ${w} ${r}` +
    `L${w} ${h - r}Q${w} ${h} ${w - r} ${h}${bottom}` +
    `L${r} ${h}Q0 ${h} 0 ${h - r}L0 ${r}Q0 0 ${r} 0Z`
  )
}

/**
 * A form field shaped as a puzzle piece. The name and email pieces each have a
 * cutout; the message piece below has the two tabs that fill them.
 */
export function PuzzleField({ knob, edge, children, className = '' }: PuzzleFieldProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0, gap: 0 })

  useEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => {
      // The gap between the two upper pieces, which the tabs' spacing depends on.
      const gap = parseFloat(getComputedStyle(el.closest('form')!).columnGap) || 0
      setBox({ w: el.offsetWidth, h: el.offsetHeight, gap })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // A cutout sits mid-piece. The tabs sit under the middle of each upper piece.
  const half = (box.w - box.gap) / 4
  const centres = edge === 'cutout' ? [box.w / 2] : [half, box.w - half]

  return (
    <div ref={ref} data-piece className={`group relative z-20 flex w-full ${className}`}>
      <svg aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-full w-full overflow-visible">
        {box.w > 0 && (
          // The outline is the colour of the page, which draws the seam between fitted pieces.
          <path
            d={outline(box.w, box.h, knob, edge, centres)}
            className="fill-linen stroke-electric group-focus-within:stroke-ink"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
      </svg>
      {children}
    </div>
  )
}
