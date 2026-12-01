/**
 * The Selected Work board: five interlocking pieces in diagonal steps, one cell
 * per picture, so the locked piece is no larger than a single project.
 *
 *   landscape       portrait
 *   ·  2  3         1  2        1  one project
 *   2  3  1         2  3        2  two projects, joined corner to corner
 *   3  4  5         3  3        3  three projects
 *                   4  5        4  the locked project
 *                               5  contact
 *                               ·  spare cell, for the section's heading
 *                                  (portrait puts it above the board)
 *
 * Where channels bend, both sides are quarter circles about one centre, so a
 * channel keeps one width all the way round. Cells that meet only at a corner
 * are joined by the neck left between two such bends.
 */
export type Pt = readonly [number, number]

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Where one project sits on its card. */
export interface BoardItem {
  /** The part of the card that opens this project. */
  zone: Rect
  /** 16:9 picture, filling its cell. */
  art?: Rect
  /** Text, on the contact card. */
  head?: Rect
}

export interface BoardSlot {
  /** Closed outline, in board units. */
  d: string
  /** The same outline as points, for morphing into the card. */
  outline: Pt[]
  /** Bounding box of the outline. */
  box: Rect
  items: BoardItem[]
}

export interface BoardLayout {
  width: number
  height: number
  /** Width of one grid cell: text on the board is sized from it. */
  cell: number
  slots: BoardSlot[]
  /** A cell with no card, where the section's heading goes. */
  spare?: Rect
}

const GAP = 10
/** Frame around the pieces. */
const MARGIN = 14
/** Corners on the board's edge. */
const PIECE_RADIUS = 74
/** How wide a bend is, as a share of a cell's shorter side. */
const BEND = 0.46
/** Rounding where four separate cards meet: a full bend would leave a hole. */
const JUNCTION_RADIUS = 46
export const BOARD_RADIUS = PIECE_RADIUS + MARGIN
/** Corner rounding a picture starts with as it leaves the board. */
export const PICTURE_RADIUS = 90
/** Blur behind the glass of a locked card, as a share of one grid cell. */
export const LOCK_BLUR = 0.018
/** Cubic control distance that draws a quarter circle. */
const ARC = 0.5523

/** A grid line, and which side of the channel along it: -1 before, 1 after, 0 the border. */
type Line = readonly [index: number, side: -1 | 0 | 1]
/** A corner of an outline: its vertical line, its horizontal line, and whether it turns inwards. */
type Corner = readonly [Line, Line, inward?: boolean]
type Side = Line[1]

const at = (x: number, sx: Side, y: number, sy: Side, inward?: boolean): Corner => [[x, sx], [y, sy], inward]

/** A plain tile between two vertical and two horizontal lines. */
const tile = (l: Line, t: Line, r: Line, b: Line): Corner[] => [[l, t], [r, t], [r, b], [l, b]]

/* Outlines run clockwise. */

/* Landscape: 3 columns × 3 rows. */
const WIDE_SHAPES: Corner[][] = [
  tile([2, 1], [1, 1], [3, 0], [2, -1]),
  [
    at(1, 1, 0, 0), at(2, -1, 0, 0), at(2, -1, 1, -1), at(1, -1, 1, -1, true),
    at(1, -1, 2, -1), at(0, 0, 2, -1), at(0, 0, 1, 1), at(1, 1, 1, 1, true),
  ],
  [
    at(2, 1, 0, 0), at(3, 0, 0, 0), at(3, 0, 1, -1), at(2, -1, 1, -1, true),
    at(2, -1, 2, -1), at(1, -1, 2, -1, true), at(1, -1, 3, 0), at(0, 0, 3, 0),
    at(0, 0, 2, 1), at(1, 1, 2, 1, true), at(1, 1, 1, 1), at(2, 1, 1, 1, true),
  ],
  tile([1, 1], [2, 1], [2, -1], [3, 0]),
  tile([2, 1], [2, 1], [3, 0], [3, 0]),
]

/* Portrait: 2 columns × 4 rows. */
const TALL_SHAPES: Corner[][] = [
  tile([0, 0], [0, 0], [1, -1], [1, -1]),
  [
    at(1, 1, 0, 0), at(2, 0, 0, 0), at(2, 0, 1, -1), at(1, -1, 1, -1, true),
    at(1, -1, 2, -1), at(0, 0, 2, -1), at(0, 0, 1, 1), at(1, 1, 1, 1, true),
  ],
  [at(1, 1, 1, 1), at(2, 0, 1, 1), at(2, 0, 3, -1), at(0, 0, 3, -1), at(0, 0, 2, 1), at(1, 1, 2, 1, true)],
  tile([0, 0], [3, 1], [1, -1], [4, 0]),
  tile([1, 1], [3, 1], [2, 0], [4, 0]),
]

type Segment = [Pt, Pt, Pt, Pt]

const along = (from: Pt, to: Pt, d: number): Pt => {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
  return [from[0] + ((to[0] - from[0]) / len) * d, from[1] + ((to[1] - from[1]) / len) * d]
}
const blend = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** One quarter-circle per corner; straight runs join them. */
function arcs(points: readonly Pt[], radius: (i: number) => number): Segment[] {
  const n = points.length
  return points.map((p, i) => {
    const prev = points[(i + n - 1) % n]
    const next = points[(i + 1) % n]
    // Never more than half a side, so two corners cannot overlap on a short one.
    const reach = Math.min(
      radius(i),
      Math.hypot(prev[0] - p[0], prev[1] - p[1]) / 2,
      Math.hypot(next[0] - p[0], next[1] - p[1]) / 2,
    )
    const start = along(p, prev, reach)
    const end = along(p, next, reach)
    return [start, blend(start, p, ARC), blend(end, p, ARC), end]
  })
}

const fmt = ([x, y]: Pt) => `${x.toFixed(2)} ${y.toFixed(2)}`
const toPath = (segments: Segment[]) =>
  `${segments.map(([a, c1, c2, b], i) => `${i ? 'L' : 'M'}${fmt(a)}C${fmt(c1)} ${fmt(c2)} ${fmt(b)}`).join('')}Z`

const STEPS = 10
function flatten(segments: Segment[]): Pt[] {
  return segments.flatMap(([a, c1, c2, b]) =>
    Array.from({ length: STEPS + 1 }, (_, i): Pt => {
      const t = i / STEPS
      const u = 1 - t
      const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * b[k]
      return [at(0), at(1)]
    }),
  )
}

/** `count` points spaced evenly round a closed outline. */
export function resample(outline: readonly Pt[], count: number): Pt[] {
  const closed = [...outline, outline[0]]
  const lengths = [0]
  for (let i = 1; i < closed.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(closed[i][0] - closed[i - 1][0], closed[i][1] - closed[i - 1][1]))
  }
  const total = lengths[lengths.length - 1]
  let edge = 1
  return Array.from({ length: count }, (_, i) => {
    const target = (total * i) / count
    while (edge < closed.length - 1 && lengths[edge] < target) edge++
    const span = lengths[edge] - lengths[edge - 1]
    return blend(closed[edge - 1], closed[edge], span ? (target - lengths[edge - 1]) / span : 0)
  })
}

export function roundedRect(x: number, y: number, w: number, h: number, radius: number): Pt[] {
  const corners: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
  return flatten(arcs(corners, () => radius))
}

/** Cells are 16:9, so pictures fill them without cropping. */
const CELL_W = 480
const CELL_H = 270

type Cell = readonly [col: number, row: number]

interface Plan {
  cols: number
  rows: number
  shapes: Corner[][]
  /** The cells holding pictures, card by card, project by project. */
  pictures: Cell[][]
  /** The cell of the contact card. */
  contact: Cell
  spare?: Cell
  /** Grid points where four separate pieces meet. */
  junctions?: Cell[]
}

function board({ cols, rows, shapes, pictures, contact, spare, junctions = [] }: Plan): BoardLayout {
  const x = ([i, side]: Line) => MARGIN + i * CELL_W + (side * GAP) / 2
  const y = ([i, side]: Line) => MARGIN + i * CELL_H + (side * GAP) / 2
  const bend = BEND * Math.min(CELL_W, CELL_H)
  /** Inside the board a corner is part of a bend; the outer side of one is tighter. */
  const radius = ([[col, sx], [row, sy], inward]: Corner) => {
    if (!sx || !sy) return PIECE_RADIUS
    if (junctions.some(([c, r]) => c === col && r === row)) return JUNCTION_RADIUS
    return inward ? bend : bend - GAP
  }
  /** A rect at (col, row), measured in cells. */
  const r = (col: number, row: number, w: number, h: number): Rect => ({
    x: MARGIN + col * CELL_W,
    y: MARGIN + row * CELL_H,
    w: w * CELL_W,
    h: h * CELL_H,
  })
  const items: BoardItem[][] = [
    ...pictures.map((cells) => cells.map(([col, row]) => ({ zone: r(col, row, 1, 1), art: r(col, row, 1, 1) }))),
    [{ zone: r(...contact, 1, 1), head: r(contact[0] + 0.13, contact[1] + 0.15, 0.8, 0.8) }],
  ]

  return {
    width: CELL_W * cols + MARGIN * 2,
    height: CELL_H * rows + MARGIN * 2,
    cell: CELL_W,
    spare: spare && r(...spare, 1, 1),
    slots: shapes.map((shape, i) => {
      const points = shape.map(([cx, cy]): Pt => [x(cx), y(cy)])
      const segments = arcs(points, (k) => radius(shape[k]))
      const xs = points.map((p) => p[0])
      const ys = points.map((p) => p[1])
      const left = Math.min(...xs)
      const top = Math.min(...ys)
      return {
        d: toPath(segments),
        outline: flatten(segments),
        box: { x: left, y: top, w: Math.max(...xs) - left, h: Math.max(...ys) - top },
        items: items[i],
      }
    }),
  }
}

/** Landscape screens. */
export const WIDE_BOARD = board({
  cols: 3,
  rows: 3,
  shapes: WIDE_SHAPES,
  pictures: [[[2, 1]], [[1, 0], [0, 1]], [[2, 0], [0, 2], [1, 1]], [[1, 2]]],
  contact: [2, 2],
  spare: [0, 0],
  junctions: [[2, 2]],
})
/** Portrait screens (phones, upright tablets): two columns, for larger pictures. */
export const TALL_BOARD = board({
  cols: 2,
  rows: 4,
  shapes: TALL_SHAPES,
  pictures: [[[0, 0]], [[1, 0], [0, 1]], [[1, 1], [0, 2], [1, 2]], [[0, 3]]],
  contact: [1, 3],
})
