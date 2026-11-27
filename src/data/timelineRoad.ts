/**
 * Shape of the timeline road, and where each entry sits along it. Coordinates are
 * in units of the map box (x across, y down), so the shape stretches to fit.
 * The road runs from the bottom left to the top right.
 */
import type { Curve, Point } from '../utils/puzzleRail'

export interface RoadStop {
  /** Where on the road this entry belongs: 0 = start, n = end of curve n. */
  at: number
  /** The entry's box: left edge and width, in x units. */
  left: number
  width: number
  /** y units. The box's bottom edge if it sits above the road, otherwise its top (or middle on narrow screens). */
  y: number
  place: 'above' | 'below' | 'beside'
}

export interface RoadLayout {
  size: { x: number; y: number }
  /** Piece thickness in px at the start and at the end. */
  widths: [number, number]
  /** The road's centre line: a start point, then Bézier curves as [control1, control2, end]. */
  start: Point
  curves: Curve[]
  /** How far back from its end the road starts fading out, px. */
  fade: number
  /** Footprints past the faded end: where the last one lands, and how many there are. */
  trail: { to: Point; steps: number }
  /** One per timeline entry, in order. */
  stops: RoadStop[]
}

/** Curves that flow smoothly through all the points in turn (Catmull-Rom). */
const through = (points: Point[]): Curve[] =>
  points.slice(1).map((p2, i) => {
    const [p0, p1, p3] = [points[i - 1] ?? points[i], points[i], points[i + 2] ?? p2]
    return [
      [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p2,
    ]
  })

/** Desktop: a landscape map with a card pinned above or below each stop. */
export const WIDE_ROAD: RoadLayout = {
  size: { x: 1000, y: 460 },
  widths: [116, 24],
  start: [-60, 322],
  curves: through([
    [-60, 322], [40, 345], [110, 368], [200, 408], [290, 428], [390, 420], [440, 385], [418, 345],
    [345, 312], [296, 282], [298, 248], [345, 230], [440, 238], [570, 283], [680, 304], [790, 299],
    [836, 282], [838, 255], [796, 238], [715, 224], [668, 198], [692, 172], [750, 163],
    [792, 162], [838, 158],
  ]),
  fade: 140,
  trail: { to: [950, 138], steps: 5 },
  stops: [
    { at: 2, left: 0, width: 232, y: 280, place: 'above' },
    { at: 11, left: 247, width: 230, y: 172, place: 'above' },
    { at: 13, left: 482, width: 256, y: 305, place: 'below' },
    { at: 15, left: 748, width: 252, y: 315, place: 'below' },
    { at: 22, left: 532, width: 240, y: 122, place: 'above' },
  ],
}

/** Phones and tablets: a portrait map with each entry beside its stop. */
export const NARROW_ROAD: RoadLayout = {
  size: { x: 100, y: 100 },
  widths: [46, 12],
  start: [-12, 101],
  curves: through([
    [-12, 101], [15, 92], [50, 84], [87, 75.5], [50, 67], [13, 59], [50, 51], [85, 42.5], [50, 34], [15, 26],
    [28, 18], [50, 14.5],
  ]),
  fade: 90,
  trail: { to: [86, 11], steps: 5 },
  stops: [
    { at: 1, left: 36, width: 64, y: 92, place: 'beside' },
    { at: 3, left: 0, width: 62, y: 75.5, place: 'beside' },
    { at: 5, left: 36, width: 64, y: 59, place: 'beside' },
    { at: 7, left: 0, width: 62, y: 42.5, place: 'beside' },
    { at: 9, left: 36, width: 64, y: 26, place: 'beside' },
  ],
}
