import { PROFILES } from './puzzleGeometry'

/** A tab (sticking out) or a socket (cut in) on one edge of a form piece. */
export interface Knob {
  kind: 'tab' | 'socket'
  /** Length it takes up along the edge, px. A tab and its socket must share it. */
  size: number
  /** How far it sticks out or cuts in, px. */
  depth: number
  /** Centre, px from the left (top and bottom edges) or from the top (sides). Mid-edge if omitted. */
  at?: number
}

export interface Edges {
  top?: Knob
  right?: Knob
  bottom?: Knob
  left?: Knob
}

type Vec = readonly [number, number]

/**
 * Outline of a rounded w × h piece, clockwise from the top-left corner. The knob
 * is the same symmetric curve on every edge, so a socket and the tab that fills
 * it always match exactly.
 */
export function piecePath(w: number, h: number, edges: Edges, radius = 12) {
  const r = Math.min(radius, h / 4)
  const point = ([x, y]: Vec) => `${x.toFixed(2)} ${y.toFixed(2)}`

  /** The knob on an edge that starts at `origin` and runs in direction `along`. */
  const knob = (k: Knob | undefined, origin: Vec, along: Vec, outward: Vec, centre: number) => {
    if (!k) return ''
    const sign = k.kind === 'tab' ? 1 : -1
    const map = ([u, v]: Vec) => {
      const s = centre + (u - 0.5) * k.size
      const d = v * k.depth * sign
      return point([origin[0] + along[0] * s + outward[0] * d, origin[1] + along[1] * s + outward[1] * d])
    }
    return `L${map([0, 0])}` + PROFILES.knob.map(([a, b, to]) => `C${map(a)} ${map(b)} ${map(to)}`).join('')
  }

  const { top, right, bottom, left } = edges
  return (
    `M${r} 0` +
    knob(top, [0, 0], [1, 0], [0, -1], top?.at ?? w / 2) +
    `L${w - r} 0Q${w} 0 ${w} ${r}` +
    knob(right, [w, 0], [0, 1], [1, 0], right?.at ?? h / 2) +
    `L${w} ${h - r}Q${w} ${h} ${w - r} ${h}` +
    // The bottom and left edges are walked backwards, so their centres are too.
    knob(bottom, [w, h], [-1, 0], [0, 1], w - (bottom?.at ?? w / 2)) +
    `L${r} ${h}Q0 ${h} 0 ${h - r}` +
    knob(left, [0, h], [0, -1], [-1, 0], h - (left?.at ?? h / 2)) +
    `L0 ${r}Q0 0 ${r} 0Z`
  )
}
