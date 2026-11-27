/**
 * A winding chain of interlocking puzzle pieces.
 *
 * The chain runs smoothly through a hand-placed list of points, narrowing from
 * start to end. Some of those points are stops. It is cut halfway between
 * neighbouring stops with the same knob profile the section joints use, giving
 * one piece per stop, and neighbours always fit.
 */
import { PROFILES } from './puzzleGeometry'

export type Point = [number, number]
/** [start, control1, control2, end] */
type Cubic = [Point, Point, Point, Point]

const bezier = ([a, b, c, d]: Cubic, t: number): Point => {
  const u = 1 - t
  const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
  return [at(0), at(1)]
}

/** One stretch of the centre line: [control1, control2, end]. It starts where the last one ended. */
export type Curve = [Point, Point, Point]

/** Dense polyline along the curves, noting the distance to the start and to each curve's end. */
function trace(start: Point, curves: Curve[]) {
  const line: Point[] = [start]
  const dist = [0]
  const reached = [0]
  let from = start
  for (const [c1, c2, to] of curves) {
    for (let step = 1; step <= 120; step++) {
      const next = bezier([from, c1, c2, to], step / 120)
      const last = line[line.length - 1]
      dist.push(dist[dist.length - 1] + Math.hypot(next[0] - last[0], next[1] - last[1]))
      line.push(next)
    }
    reached.push(dist[dist.length - 1])
    from = to
  }
  return { line, dist, reached }
}

/**
 * @param start, curves  The centre line, px.
 * @param stops          Which joins are stops (0 = start, n = end of curve n), in order. Each gets one piece.
 * @param widths         Thickness at the start and at the end, px.
 * @returns Closed piece outlines in order, plus the road's thickness and its two
 *          edges (position and slope, radians) at each stop.
 */
export function buildPuzzleRoad(start: Point, curves: Curve[], stops: number[], widths: [number, number]) {
  const { line, dist, reached } = trace(start, curves)
  const total = dist[dist.length - 1]
  // Thins quickly at first, so the tight bends further along have room to stay round.
  const widthAt = (s: number) => widths[1] + (widths[0] - widths[1]) * Math.max(0, 1 - s / total) ** 2.4

  /** Point at distance s along the road. `side` runs from -0.5 to 0.5 across it. */
  const locate = (s: number, side: number): Point => {
    let lo = 1
    let hi = dist.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (dist[mid] < s) lo = mid + 1
      else hi = mid
    }
    const [ax, ay] = line[lo - 1]
    const [bx, by] = line[lo]
    const span = dist[lo] - dist[lo - 1] || 1
    const f = (s - dist[lo - 1]) / span
    const tx = (bx - ax) / span
    const ty = (by - ay) / span
    const t = side * widthAt(s)
    return [ax + (bx - ax) * f - ty * t, ay + (by - ay) * f + tx * t]
  }
  const format = ([x, y]: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`
  const place = (s: number, side: number) => format(locate(s, side))

  const marks = stops.map((i) => reached[i])
  const cuts = [0, ...marks.slice(1).map((s, i) => (marks[i] + s) / 2), total]

  /**
   * In a bend tighter than half the thickness, the inner side folds over itself.
   * Points of that fold lie closer to the centre line than the side should be.
   */
  const folded = (s: number, side: number) => {
    const [x, y] = locate(s, side)
    const width = widthAt(s)
    const clearance = Math.abs(side) * width * 0.97
    return line.some(([cx, cy], i) => Math.abs(dist[i] - s) < width * 2 && Math.hypot(cx - x, cy - y) < clearance)
  }

  /** A whole long side, sampled every 2px, with the folds taken out and the corners left behind rounded. */
  const sideLine = (side: number) => {
    const samples: { s: number; p: Point }[] = []
    for (let s = 0; s < total; s += 2) if (!folded(s, side)) samples.push({ s, p: locate(s, side) })
    samples.push({ s: total, p: locate(total, side) })
    for (let pass = 0; pass < 90; pass++) {
      for (let i = 1; i < samples.length - 1; i++) {
        const [a, b, c] = [samples[i - 1].p, samples[i].p, samples[i + 1].p]
        samples[i].p = [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4]
      }
    }
    return samples
  }
  const sides = new Map([-0.5, 0.5].map((side) => [side, sideLine(side)]))

  /** The knob profile, as [position along it 0–1, height 0–1] pairs. */
  const knob: Point[] = [[0, 0]]
  let from: Point = [0, 0]
  for (const [c1, c2, to] of PROFILES.knob) {
    for (let step = 1; step <= 10; step++) knob.push(bezier([from, [...c1], [...c2], [...to]], step / 10))
    from = [...to]
  }

  // The cut at s, from one side to the other. The knob points forward.
  const edge = (s: number): string[] => {
    if (s <= 0 || s >= total) return [place(s, -0.5), place(s, 0.5)]
    const depth = widthAt(s) * 0.42
    return knob.map(([u, v]) => place(s + v * depth, u - 0.5))
  }

  const pieces = cuts.slice(1).map((end, i) => {
    const start = cuts[i]
    /** One long side between the two cuts. */
    const along = (side: number) =>
      sides
        .get(side)!
        .filter(({ s }) => s > start && s < end)
        .map((sample) => format(sample.p))
    const outline = [
      ...edge(start).reverse(), // +side → −side
      ...along(-0.5),
      ...edge(end), // −side → +side
      ...along(0.5).reverse(),
    ]
    return `M${outline.join('L')}Z`
  })

  const edges = marks.map((mark) =>
    [-0.5, 0.5].map((side) => {
      const samples = sides.get(side)!
      const i = Math.max(0, samples.findIndex(({ s }) => s >= mark))
      const [ax, ay] = samples[Math.max(0, i - 8)].p
      const [bx, by] = samples[Math.min(samples.length - 1, i + 8)].p
      const [x, y] = samples[i].p
      return { x, y, slope: Math.atan2(by - ay, bx - ax) }
    }),
  )

  const centre = `M${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

  return {
    pieces,
    thickness: marks.map(widthAt),
    edges,
    /** The centre line as a path, for revealing and lighting the road. */
    centre,
    total,
    /** Distance along the road to each stop. */
    marks,
    /** Point at distance s along the road; side runs from -0.5 to 0.5 across it. */
    at: locate,
  }
}

/**
 * A card-sized piece filling 0,0 to width,height: rounded corners, and
 * optionally one tab on the side that faces the road, its middle `tabAt` px
 * from the left.
 */
export function cardPiece(width: number, height: number, knob: number, roadSide?: 'top' | 'bottom', tabAt = 0): string {
  const r = Math.min(18, height / 4)

  /** The tab on a side that starts at height y and is walked rightwards (`dir` 1) or leftwards (-1). */
  const tab = (y: number, dir: 1 | -1) => {
    const size = Math.min(knob, (width - 2 * r) * 0.6)
    const left = Math.max(r + 2, Math.min(width - size - r - 2, tabAt - size / 2))
    const start = dir > 0 ? left : left + size
    // Walking clockwise, the tab always sticks out of the card.
    const map = (u: number, v: number) =>
      `${(start + dir * u * size).toFixed(2)} ${(y - dir * v * size * 0.32).toFixed(2)}`
    const curves = PROFILES.knob.map(([c1, c2, to]) => `C${map(...c1)} ${map(...c2)} ${map(...to)}`)
    return `L${map(0, 0)}${curves.join('')}`
  }

  return [
    `M${r} 0`,
    roadSide === 'top' ? tab(0, 1) : '',
    `L${width - r} 0Q${width} 0 ${width} ${r}`,
    `L${width} ${height - r}Q${width} ${height} ${width - r} ${height}`,
    roadSide === 'bottom' ? tab(height, -1) : '',
    `L${r} ${height}Q0 ${height} 0 ${height - r}`,
    `L0 ${r}Q0 0 ${r} 0Z`,
  ].join('')
}

/**
 * The U-shaped bite a card's tab leaves in the road. The road's edge runs along
 * y = 0 and the knob reaches into the road: down for `into` 1, up for -1.
 * `overhang` stretches the cut past the edge so none of it is left behind.
 */
export function knobSocket(size: number, into: 1 | -1, overhang: number): string {
  const map = ([u, v]: readonly [number, number]) =>
    `${((u - 0.5) * size).toFixed(2)} ${(v * size * 0.32 * into).toFixed(2)}`
  const curves = PROFILES.knob.map(([c1, c2, to]) => `C${map(c1)} ${map(c2)} ${map(to)}`)
  return `M${-size / 2} ${-overhang * into}L${map([0, 0])}${curves.join('')}L${size / 2} ${-overhang * into}Z`
}
