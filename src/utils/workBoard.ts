/**
 * The Selected Work board: five interlocking tiles, placed as in the paper sketch.
 *
 *   landscape          portrait
 *   1  2  3  4         1  2  3        1  one tile, top left
 *   2  2  3  4         2  2  3        2  an L under and beside it
 *   3  3  3  5         3  3  3        3  a larger L round the bottom and up
 *                      4  4  5        4  tall (landscape) or wide (portrait)
 *                                     5  one small tile
 *
 * Outward corners have radius R and inward corners R + GAP, so the channel
 * between two pieces keeps one width all the way round its bends.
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
  /** Number, label and title. */
  head: Rect
  /** 16:9 picture. */
  art?: Rect
  /** Description. */
  body?: Rect
}

export interface BoardSlot {
  /** Closed outline, in board units. */
  d: string
  /** The same outline as points, for morphing into the card. */
  outline: Pt[]
  /** Bounding box of the outline. */
  box: Rect
  items: BoardItem[]
  /** Heading for the card as a whole. */
  header?: Rect
  lock?: Rect
}

export interface BoardLayout {
  width: number
  height: number
  /** Width of one grid cell: text on the board is sized from it. */
  cell: number
  slots: BoardSlot[]
}

const GAP = 22
/** Frame around the pieces. */
const MARGIN = 26
export const PIECE_RADIUS = 74
export const BOARD_RADIUS = 96
/** Cubic control distance that draws a quarter circle. */
const ARC = 0.5523

/** A grid line, and which side of the channel along it: -1 before, 1 after, 0 the border. */
type Line = readonly [index: number, side: -1 | 0 | 1]
/** A corner of an outline: its vertical line, its horizontal line, and whether it turns inwards. */
type Corner = readonly [Line, Line, inward?: boolean]
type Side = Line[1]

const at = (x: number, sx: Side, y: number, sy: Side, inward?: boolean): Corner => [[x, sx], [y, sy], inward]

/** Pieces 1 and 2 are the same in both orientations. */
const FIRST: Corner[] = [at(0, 0, 0, 0), at(1, -1, 0, 0), at(1, -1, 1, -1), at(0, 0, 1, -1)]
const SECOND: Corner[] = [
  at(1, 1, 0, 0), at(2, -1, 0, 0), at(2, -1, 2, -1), at(0, 0, 2, -1), at(0, 0, 1, 1), at(1, 1, 1, 1, true),
]
/** A plain tile between two vertical and two horizontal lines. */
const tile = (l: Line, t: Line, r: Line, b: Line): Corner[] => [[l, t], [r, t], [r, b], [l, b]]

/* Landscape: 4 columns × 3 rows; the right column splits two thirds down. */
const SPLIT = 2
const WIDE_SHAPES: Corner[][] = [
  FIRST,
  SECOND,
  [at(2, 1, 0, 0), at(3, -1, 0, 0), at(3, -1, 3, 0), at(0, 0, 3, 0), at(0, 0, 2, 1), at(2, 1, 2, 1, true)],
  tile([3, 1], [0, 0], [4, 0], [SPLIT, -1]),
  tile([3, 1], [SPLIT, 1], [4, 0], [3, 0]),
]

/* Portrait: 3 columns × 3 rows, with a band underneath that splits across. */
const BAND_END = 4.4
const BAND_X = 1.8
const TALL_SHAPES: Corner[][] = [
  FIRST,
  SECOND,
  [at(2, 1, 0, 0), at(3, 0, 0, 0), at(3, 0, 3, -1), at(0, 0, 3, -1), at(0, 0, 2, 1), at(2, 1, 2, 1, true)],
  tile([0, 0], [3, 1], [BAND_X, -1], [BAND_END, 0]),
  tile([BAND_X, 1], [3, 1], [3, 0], [BAND_END, 0]),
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

type Content = Pick<BoardSlot, 'items' | 'header' | 'lock'>

function board(cellW: number, cellH: number, landscape: boolean): BoardLayout {
  const x = ([i, side]: Line) => MARGIN + i * cellW + (side * GAP) / 2
  const y = ([i, side]: Line) => MARGIN + i * cellH + (side * GAP) / 2
  /** A rect at (col, row), measured in cells. */
  const r = (col: number, row: number, w: number, h: number): Rect => ({
    x: MARGIN + col * cellW,
    y: MARGIN + row * cellH,
    w: w * cellW,
    h: h * cellH,
  })
  const picture = (col: number, row: number, w: number): Rect => ({ ...r(col, row, w, 0), h: (w * cellW * 9) / 16 })

  // Cards 1 to 3 occupy the same cells either way round; only their insets differ.
  const small = landscape ? { x: 0.23, y: 0.47, w: 0.54 } : { x: 0.17, y: 0.52, w: 0.66 }
  const first: Content = { items: [{ zone: r(0, 0, 1, 1), head: r(0.09, 0.09, 0.84, 0.4), art: picture(small.x, small.y, small.w) }] }
  const second: Content = {
    items: [
      { zone: r(1, 0, 1, 1), head: r(1.09, 0.09, 0.84, 0.4), art: picture(1 + small.x, small.y, small.w) },
      { zone: r(0, 1, 2, 1), head: r(0.1, 1.2, 0.84, 0.6), art: picture(1.12, 1.2, 0.74) },
    ],
  }
  const lab = landscape ? { x: 0.38, y: 0.36, w: 0.55 } : { x: 0.11, y: 0.42, w: 0.76 }
  const third: Content = {
    header: r(2.1, 0.1, 0.82, 0.8),
    items: [
      { zone: r(2, 0, 1, 2), head: r(2.1, 1.07, 0.82, 0.28), art: picture(2 + lab.x, 1 + lab.y, lab.w) },
      { zone: r(2, 2, 1, 1), head: r(2.1, 2.09, 0.82, 0.28), art: picture(2 + lab.x, 2 + lab.y, lab.w) },
      { zone: r(0, 2, 2, 1), head: r(0.1, 2.2, 0.84, 0.6), art: picture(1.12, 2.2, 0.74) },
    ],
  }
  const content: Content[] = landscape
    ? [
        first,
        second,
        third,
        {
          items: [{ zone: r(3, 0, 1, SPLIT), head: r(3.1, 0.1, 0.84, 0.44), art: picture(3.13, 0.54, 0.74), body: r(3.1, 1.2, 0.83, 0.58) }],
          lock: r(3.1, 1.8, 0.82, 0.13),
        },
        { items: [{ zone: r(3, SPLIT, 1, 3 - SPLIT), head: r(3.11, SPLIT + 0.11, 0.8, 0.8) }] },
      ]
    : [
        first,
        second,
        third,
        {
          items: [{ zone: r(0, 3, BAND_X, BAND_END - 3), head: r(0.1, 3.1, 0.82, 0.53), art: picture(0.96, 3.12, 0.74), body: r(0.1, 3.65, 1.62, 0.46) }],
          lock: r(0.1, 4.13, 1.6, 0.18),
        },
        { items: [{ zone: r(BAND_X, 3, 3 - BAND_X, BAND_END - 3), head: r(BAND_X + 0.12, 3.15, 0.96, BAND_END - 3.3) }] },
      ]
  const shapes = landscape ? WIDE_SHAPES : TALL_SHAPES
  const [cols, rows] = landscape ? [4, 3] : [3, BAND_END]

  return {
    width: cellW * cols + MARGIN * 2,
    height: cellH * rows + MARGIN * 2,
    cell: cellW,
    slots: shapes.map((shape, i) => {
      const points = shape.map(([cx, cy]): Pt => [x(cx), y(cy)])
      const segments = arcs(points, (k) => PIECE_RADIUS + (shape[k][2] ? GAP : 0))
      const xs = points.map((p) => p[0])
      const ys = points.map((p) => p[1])
      const left = Math.min(...xs)
      const top = Math.min(...ys)
      return {
        d: toPath(segments),
        outline: flatten(segments),
        box: { x: left, y: top, w: Math.max(...xs) - left, h: Math.max(...ys) - top },
        ...content[i],
      }
    }),
  }
}

/** Landscape screens: about 2 : 1. */
export const WIDE_BOARD = board(450, 300, true)
/** Portrait screens (phones, upright tablets). */
export const TALL_BOARD = board(300, 260, false)
