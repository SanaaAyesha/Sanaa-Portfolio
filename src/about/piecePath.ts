/**
 * Layout for the About board. The board is rows of pictures with a gap between them, each row as tall
 * as it must be for its pictures, at their own proportions, to fill the row's width exactly.
 */
export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Board {
  rects: Rect[]
}

const MIN_TILE = 90

/** Every way of cutting `n` pictures, in order, into rows. */
function splits(n: number): number[][] {
  if (n === 0) return [[]]
  const out: number[][] = []
  for (let first = 1; first <= n; first++) for (const rest of splits(n - first)) out.push([first, ...rest])
  return out
}

/**
 * Lays the pictures out in rows that fill a `width × height` box without scrolling. A row is as tall
 * as its pictures need (their widths add up to the row's width, less the gaps), so every picture keeps
 * its own proportions and nothing is cropped. The pictures stay in order; the board tries every way of
 * cutting them into rows, keeps the one that fills the box best, and shrinks it to fit, centred.
 */
export function layoutBoard(aspects: number[], width: number, height: number, gap = 0): Board {
  const empty: Board = { rects: [] }
  if (width <= 0 || height <= 0 || !aspects.length) return empty

  const sums = (split: number[]) => {
    let at = 0
    return split.map((n) => {
      const sum = aspects.slice(at, at + n).reduce((s, a) => s + a, 0)
      at += n
      return sum
    })
  }
  // Row heights of a split whose board is `bw` wide.
  const heights = (split: number[], bw: number) => sums(split).map((sum, r) => (bw - (split[r] - 1) * gap) / sum)
  const total = (split: number[], bw: number) => heights(split, bw).reduce((s, h) => s + h, 0) + (split.length - 1) * gap
  // The width at which a split is exactly `height` tall (total() is linear in the width).
  const fitWidth = (split: number[]) => {
    const t0 = total(split, 0)
    const slope = (total(split, 1) - t0)
    return Math.min(width, (height - t0) / slope)
  }
  const narrowest = (split: number[]) => {
    const bw = fitWidth(split)
    let at = 0
    let min = Infinity
    heights(split, bw).forEach((h, r) => {
      for (let i = at; i < at + split[r]; i++) min = Math.min(min, aspects[i] * h)
      at += split[r]
    })
    return min
  }
  // Tiles narrower than this cannot hold their words; prefer splits without any, if there are some.
  const all = splits(aspects.length)
  const roomy = all.filter((split) => narrowest(split) >= MIN_TILE)
  // How even the rows are: the shortest row against the tallest.
  const evenness = (split: number[]) => {
    const hs = heights(split, fitWidth(split))
    return Math.min(...hs) / Math.max(...hs)
  }
  let best = all[0]
  let bestScore = -1
  for (const split of roomy.length ? roomy : all) {
    const bw = fitWidth(split)
    if (bw <= 0) continue
    const score = bw * total(split, bw) * evenness(split) ** 2 // the area it covers, favouring rows of one height
    if (score > bestScore + 1e-6) {
      best = split
      bestScore = score
    }
  }

  // Centre the board in the box.
  const bw = fitWidth(best)
  const rowHeights = heights(best, bw)
  const oy = (height - total(best, bw)) / 2
  const rects: Rect[] = []
  let y = oy
  let at = 0
  best.forEach((n, r) => {
    const h = rowHeights[r]
    let x = (width - bw) / 2
    for (let i = at; i < at + n; i++) {
      const w = aspects[i] * h
      rects[i] = { x, y, w, h }
      x += w + gap
    }
    y += h + gap
    at += n
  })
  return { rects }
}

/**
 * A puzzle piece's outline for a `w × h` tile, as an SVG path in a box `pad` larger than the tile on
 * every side (so tabs that stick out have room). Each side is plain, has a bite taken out of it, or
 * has a tab sticking out of it, `depth` deep; which, and where, and how wide, deep and bulbous, all
 * come from `seed`, so no two pieces are alike. The path has the same commands for every depth and
 * every seed, so a piece can morph by animating `depth` down to 0, which leaves a plain rounded tile.
 */
export function piecePath(w: number, h: number, depth: number, seed = 0, pad = 0) {
  const r = Math.min(12, w / 4, h / 4)
  const f = (n: number) => Math.round(n * 10) / 10
  // A steady pseudo-random number in [0, 1) for this piece's stream `k`.
  const rand = (k: number) => (((Math.sin((seed + 1) * 127.1 + k * 311.7) * 43758.5453) % 1) + 1) % 1
  // What each side has: about a third nothing, a third a bite, a third a tab (never all plain).
  const kinds: number[] = [0, 1, 2, 3].map((k) => {
    const x = rand(10 + k)
    return x < 0.28 ? 0 : x < 0.64 ? 1 : -1 // 0 plain, 1 bite (inward), -1 tab (outward)
  })
  if (kinds.every((k): boolean => k === 0)) kinds[Math.floor(rand(9) * 4)] = rand(8) < 0.5 ? 1 : -1
  type P = [number, number]
  const xy = (p: P) => `${f(p[0] + pad)} ${f(p[1] + pad)}`
  // One side from `a` to `b`: a straight run, the bite or tab (one curve), and a straight run.
  const side = (a: P, b: P, n: P, k: number) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const u: P = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
    const d = kinds[k] * depth * (0.7 + 0.7 * rand(20 + k)) // negative: sticks out
    const half = Math.min(len * (0.08 + 0.1 * rand(30 + k)), Math.abs(d) * 0.9 + 4)
    // 0: a plain round bite; more: a keyhole, narrow at the mouth. Tabs are always somewhat knobbed.
    const bulge = kinds[k] < 0 ? 0.5 + 0.7 * rand(40 + k) : 0.9 * rand(40 + k)
    const c = len * (0.28 + 0.44 * rand(50 + k))
    const pt = (s: number, dd: number): P => [a[0] + u[0] * s + n[0] * dd, a[1] + u[1] * s + n[1] * dd]
    const [s, c1, c2, e] = [
      pt(c - half, 0),
      pt(c - half * (1 + bulge), d * 1.33),
      pt(c + half * (1 + bulge), d * 1.33),
      pt(c + half, 0),
    ]
    return `L${xy(s)}C${xy(c1)} ${xy(c2)} ${xy(e)}L${xy(b)}`
  }
  const q = (c: P, p: P) => `Q${xy(c)} ${xy(p)}`
  return (
    `M${xy([r, 0])}` +
    side([r, 0], [w - r, 0], [0, 1], 0) + q([w, 0], [w, r]) +
    side([w, r], [w, h - r], [-1, 0], 1) + q([w, h], [w - r, h]) +
    side([w - r, h], [r, h], [0, -1], 2) + q([0, h], [0, h - r]) +
    side([0, h - r], [0, r], [1, 0], 3) + q([0, 0], [r, 0]) +
    'Z'
  )
}
