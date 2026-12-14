/**
 * Geometry for the testimonial morph: three puzzle circles that gather, then
 * stretch into the three thirds of one rounded panel. Every shape is a rounded
 * rectangle with its own corner radii, so a circle (a square whose corners are
 * all half its side) and a third of the panel (square inner corners, rounded
 * outer ones) are the same kind of path and can be blended point for point.
 */

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Corner radii, clockwise from top-left. */
type Radii = [number, number, number, number]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** A rounded rectangle with independent corner radii, as an SVG path. */
export function roundedRect({ x, y, w, h }: Box, radii: Radii): string {
  const max = Math.min(w, h) / 2
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, Math.min(r, max)))
  return (
    `M${x + tl},${y}H${x + w - tr}A${tr},${tr} 0 0 1 ${x + w},${y + tr}` +
    `V${y + h - br}A${br},${br} 0 0 1 ${x + w - br},${y + h}` +
    `H${x + bl}A${bl},${bl} 0 0 1 ${x},${y + h - bl}` +
    `V${y + tl}A${tl},${tl} 0 0 1 ${x + tl},${y}Z`
  )
}

export interface MorphLayout {
  /** Circle radius. */
  r: number
  /** Where each circle waits before the panel forms. */
  start: [number, number][]
  /** Where the circles meet, overlapping a little, before they stretch. */
  gathered: [number, number][]
  /** The three thirds of the finished panel, overlapping so no seam shows. */
  tiles: Box[]
  /** The panel's corner radius. */
  radius: number
}

/**
 * Lays the three circles out for a panel. `variant` (the review's index)
 * nudges where they wait, so each review assembles a little differently.
 */
export function layoutFor(panel: Box, variant: number): MorphLayout {
  const r = Math.max(18, Math.min(46, panel.h / 4.4, panel.w / 9))
  // The circles wait under the slot, on the left, where the pill sticks.
  const cx = panel.x + Math.min(panel.w / 2, Math.max(panel.w * 0.32, r * 4.2))
  const cy = panel.y + panel.h / 2
  const flip = variant % 2 ? -1 : 1
  const spread = Math.min(panel.w / 2 - r - 6, r * 2.9)
  const start: [number, number][] = [
    [cx - spread, cy + r * 0.9],
    [cx + flip * r * 0.5, cy - r * 1.15],
    [cx + spread, cy + r * (0.6 + (variant % 3) * 0.25)],
  ]
  // They meet just under the identity pill, as if it were swallowing them.
  const step = r * 1.7
  const gy = panel.y + r * 1.05
  const gx = panel.x + r * 3
  const gathered: [number, number][] = [
    [gx - step, gy],
    [gx, gy],
    [gx + step, gy],
  ]
  const third = panel.w / 3
  const overlap = 2
  const tiles: Box[] = [0, 1, 2].map((i) => ({
    x: panel.x + third * i - (i > 0 ? overlap : 0),
    y: panel.y,
    w: third + (i === 1 ? overlap * 2 : overlap),
    h: panel.h,
  }))
  return { r, start, gathered, tiles, radius: Math.min(30, panel.h / 2) }
}

/**
 * The path of circle `i` at a point in the morph. `gather` (0–1) moves it from
 * where it waits to where the three meet; `morph` (0–1) stretches it into its
 * third of the panel.
 */
export function circlePath(layout: MorphLayout, i: number, gather: number, morph: number): string {
  const { r, start, gathered, tiles, radius } = layout
  const cx = lerp(start[i][0], gathered[i][0], gather)
  const cy = lerp(start[i][1], gathered[i][1], gather)
  const t = tiles[i]
  const box: Box = {
    x: lerp(cx - r, t.x, morph),
    y: lerp(cy - r, t.y, morph),
    w: lerp(r * 2, t.w, morph),
    h: lerp(r * 2, t.h, morph),
  }
  const outer = lerp(r, radius, morph)
  const inner = lerp(r, 0, morph)
  const radii: Radii =
    i === 0 ? [outer, inner, inner, outer] : i === 2 ? [inner, outer, outer, inner] : [inner, inner, inner, inner]
  return roundedRect(box, radii)
}

/** The puzzle knob on circle `i`, which melts away as the circles gather. */
export function knobFor(layout: MorphLayout, i: number, gather: number): { cx: number; cy: number; r: number } {
  const { r, start, gathered } = layout
  const angle = [-0.6, Math.PI / 2 + 0.3, Math.PI + 0.7][i]
  const cx = lerp(start[i][0], gathered[i][0], gather)
  const cy = lerp(start[i][1], gathered[i][1], gather)
  return {
    cx: cx + Math.cos(angle) * r * 0.98,
    cy: cy + Math.sin(angle) * r * 0.98,
    r: r * 0.26 * Math.max(0, 1 - gather * 1.6),
  }
}

/**
 * Layout for the in-grid version: the three circles start on real grid cells
 * (`cells`, in board pixels), rush to the edge of the joined pill (`pill`) on
 * the side the panel opens (`above`), then stretch into the panel.
 */
export function layoutFromCells(cells: Box[], pill: Box, panel: Box, above: boolean): MorphLayout {
  const r = cells[0].w / 2
  const start = cells.map((c) => [c.x + c.w / 2, c.y + c.h / 2] as [number, number])
  const step = r * 1.55
  const gx = pill.x + pill.w / 2
  const gy = above ? pill.y + r * 0.35 : pill.y + pill.h - r * 0.35
  const gathered: [number, number][] = [
    [gx - step, gy],
    [gx, gy],
    [gx + step, gy],
  ]
  const third = panel.w / 3
  const overlap = 2
  const tiles: Box[] = [0, 1, 2].map((i) => ({
    x: panel.x + third * i - (i > 0 ? overlap : 0),
    y: panel.y,
    w: third + (i === 1 ? overlap * 2 : overlap),
    h: panel.h,
  }))
  return { r, start, gathered, tiles, radius: Math.min(r, panel.h / 2) }
}
