/**
 * Layout for the About board. The board is rows of pictures, each row as tall as it must be for its
 * pictures, at their own proportions, to fill the row's width exactly.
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

const MIN_TILE = 120

/** A tile's outline as an SVG path (also used to clip the picture window, so it can glide between tiles). */
export function rectPath({ x, y, w, h }: Rect) {
  const f = (n: number) => Math.round(n * 10) / 10
  return `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`
}

/** Every way of cutting `n` pictures, in order, into rows. */
function splits(n: number): number[][] {
  if (n === 0) return [[]]
  const out: number[][] = []
  for (let first = 1; first <= n; first++) for (const rest of splits(n - first)) out.push([first, ...rest])
  return out
}

/**
 * Lays the pictures out in rows that fill a `width × height` box without scrolling. A row is
 * `rowWidth / Σ aspect` tall, so every picture keeps its own proportions and the row fills its
 * width exactly. The pictures stay in order; the board tries every way of cutting them into rows,
 * keeps the one that fills the box best, and scales it to fit, centred.
 */
export function layoutBoard(aspects: number[], width: number, height: number): Board {
  const empty: Board = { rects: [] }
  if (width <= 0 || height <= 0 || !aspects.length) return empty

  // Height of a split when it is as wide as the box.
  const natural = (split: number[]) => {
    let at = 0
    let h = 0
    for (const n of split) {
      h += width / aspects.slice(at, at + n).reduce((sum, a) => sum + a, 0)
      at += n
    }
    return h
  }
  // The narrowest tile of a split, once it is scaled to fit.
  const narrowest = (split: number[]) => {
    const s = Math.min(1, height / natural(split))
    let at = 0
    let min = Infinity
    for (const n of split) {
      const rowH = (width * s) / aspects.slice(at, at + n).reduce((sum, a) => sum + a, 0)
      for (let i = at; i < at + n; i++) min = Math.min(min, aspects[i] * rowH)
      at += n
    }
    return min
  }
  // Tiles narrower than this cannot hold their words; prefer splits without any, if there are some.
  const all = splits(aspects.length)
  const roomy = all.filter((split) => narrowest(split) >= MIN_TILE)
  // How even the rows are: the shortest row against the tallest.
  const evenness = (split: number[]) => {
    let at = 0
    const hs = split.map((n) => {
      const h = width / aspects.slice(at, at + n).reduce((sum, a) => sum + a, 0)
      at += n
      return h
    })
    return Math.min(...hs) / Math.max(...hs)
  }
  let best = all[0]
  let bestScore = -1
  for (const split of roomy.length ? roomy : all) {
    const h = natural(split)
    const s = Math.min(1, height / h)
    const score = s * s * h * evenness(split) ** 2 // the area it covers, favouring rows of one height
    if (score > bestScore + 1e-6) {
      best = split
      bestScore = score
    }
  }

  // Scale to fit, then centre.
  const scale = Math.min(1, height / natural(best))
  const bw = width * scale
  const ox = (width - bw) / 2
  const oy = (height - natural(best) * scale) / 2

  const rects: Rect[] = []
  const rows: number[][] = []
  let y = oy
  let at = 0
  for (const n of best) {
    const idx = Array.from({ length: n }, (_, j) => at + j)
    const h = bw / idx.reduce((sum, i) => sum + aspects[i], 0)
    let x = ox
    for (const i of idx) {
      const w = aspects[i] * h
      rects[i] = { x, y, w, h }
      x += w
    }
    rows.push(idx)
    y += h
    at += n
  }

  return { rects }
}
