/**
 * Where every reviewer goes on the circle grid so that all of them can be open at once without touching.
 *
 * A reviewer is a block: one row for the pill, then a panel of `rows` rows under it, `w` columns wide. Blocks
 * are packed into shelves (bands of rows) so that none overlap. The planner measures each real review at each
 * width, picks the smallest block that holds it, and spends spare columns on widening blocks. If the shelves do
 * not fit the screen's height it makes the circles smaller (more columns) until they do.
 */
export interface Slot {
  n: number
  r: number
  s: number
  c0: number
  c1: number
  /** Panel rows under the pill row. */
  rows: number
  /** The pill row is `pc` circles wide and `pr` circles tall (taller and wider when the circles are small). */
  pr: number
  pc: number
}
export interface Plan {
  cols: number
  rows: number
  slots: Slot[]
  /** Review text size, as a fraction of normal. 1 unless nothing else lets every review fit. */
  scale: number
}

interface Block {
  n: number
  w: number
  rows: number
  pr: number
  pc: number
}

const MIN_W = 4
/** Room in a pill besides its text: side padding, the chevron and the rounded end. */
const PILL_PADDING = 44
const MAX_ROWS = 30
/** Review text sizes to try, largest first. */
const SCALES = [1, 0.97, 0.94, 0.91, 0.88, 0.85, 0.82, 0.79, 0.76, 0.74, 0.72]

/** Shelves for one ordering: first fit, left to right. */
function shelve(order: Block[], cols: number) {
  const shelves: Block[][] = []
  let used = 0
  for (const b of order) {
    if (!shelves.length || used + b.w > cols) {
      shelves.push([])
      used = 0
    }
    shelves[shelves.length - 1].push(b)
    used += b.w
  }
  return shelves
}
const shelfHeight = (s: Block[]) => Math.max(...s.map((b) => b.pr + b.rows))

function permutations<T>(a: T[]): T[][] {
  if (a.length <= 1) return [a]
  return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]))
}

/** The packing with the fewest rows; among ties, the one nearest the reviewers' own order. */
function pack(blocks: Block[], cols: number) {
  // The first two reviewers always lead, in their own order; the rest may move to fill the space.
  const [lead, rest] = [blocks.slice(0, 2), blocks.slice(2)]
  const orders = rest.length <= 6 ? permutations(rest).map((p) => [...lead, ...p]) : [blocks]
  let best: { shelves: Block[][]; height: number; moved: number } | null = null
  for (const o of orders) {
    const shelves = shelve(o, cols)
    const height = shelves.reduce((t, s) => t + shelfHeight(s), 0)
    const moved = o.reduce((t, b, i) => t + Math.abs(b.n - blocks[i].n), 0)
    if (!best || height < best.height || (height === best.height && moved < best.moved)) best = { shelves, height, moved }
  }
  return best!
}

/** Lay the shelves out on the grid: spare columns widen blocks; the pill moves around inside its block for variety. */
function place(shelves: Block[][], cols: number, spacers: boolean, tight = false, scale = 1): Plan {
  const slots: Slot[] = []
  // One row of circles above the first reviewer and one below the last.
  // `tight` (when nothing else fits) drops the spare row between the first shelf and the next.
  let r = tight ? 0 : 1
  const lowered = !tight && shelves.length > 1
  shelves.forEach((shelf, si) => {
    const ws = shelf.map((b) => b.w)
    let spare = cols - ws.reduce((a, b) => a + b, 0)
    const order = shelf.map((_, i) => i).sort((a, b) => shelf[b].w * shelf[b].rows - shelf[a].w * shelf[a].rows)
    // The last shelf keeps its own widths: its widest review would otherwise run right to the edge of the board.
    if (shelves.length > 1 && si === shelves.length - 1) spare = 0
    for (let k = 0; spare > 0; k = (k + 1) % shelf.length, spare--) ws[order[k]]++
    let c = 0
    shelf.forEach((b, i) => {
      const c0 = c
      const c1 = c + ws[i] - 1
      c += ws[i]
      const mode = b.n % 3
      const s = mode === 0 ? c0 : mode === 1 ? c1 - b.pc + 1 : c0 + Math.floor((ws[i] - b.pc) / 2)
      // The first shelf (Deeksha and Gayatri) sits one row higher, in the top row.
      slots.push({ n: b.n, r: si === 0 && !tight ? r - 1 : r, s, c0, c1, rows: b.rows, pr: b.pr, pc: b.pc })
    })
    r += shelfHeight(shelf) + (spacers && si < shelves.length - 1 ? 1 : 0)
    // The reviews under the first shelf start one circle row lower. The board keeps its height: the closing row of circles goes.
    if (lowered && si === 0) r += 1
  })
  return { cols, rows: lowered ? r : r + 1, slots, scale }
}

/** A plan that needs no measuring: used for the first paint, before the real one is worked out. */
export function fallbackPlan(count: number, narrow: boolean): Plan {
  const cols = narrow ? 6 : 12
  const blocks = Array.from({ length: count }, (_, n) => ({ n, w: narrow ? 6 : 4, rows: 2, pr: 1, pc: 3 }))
  return place(shelve(blocks, cols), cols, false)
}

interface Input {
  inner: HTMLElement
  panels: HTMLElement[]
  /** Each reviewer's widest pill line (name or job title), in px. */
  labels: number[]
  width: number
  height: number
  narrow: boolean
}

/** The whole search, as a generator that pauses between attempts so it can be run in small slices. */
function* planSteps({ inner, panels: livePanels, labels, width, height, narrow }: Input): Generator<void, Plan, void> {
  const gap = width * 0.011
  // Measure copies in a hidden twin of the board, next to the real one. Changing --cols on the real board would
  // make the browser restyle its ~1,500 circles for every single reading; the twin holds only the five reviews.
  const probe = inner.cloneNode(false) as HTMLElement
  probe.removeAttribute('id')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText += `;position:absolute;left:0;top:0;width:${inner.offsetWidth}px;visibility:hidden;pointer-events:none`
  const panels = livePanels.map((p) => probe.appendChild(p.cloneNode(true) as HTMLElement))
  inner.parentElement!.appendChild(probe)
  let fallback: { plan: Plan; px: number } | null = null
  // Measuring is the slow part (each reading forces the browser to lay the page out), and the blocks do
  // not depend on `tight`: measure once per text size and column count, then reuse for both.
  const measured = new Map<string, Block[]>()
  // Measure every review at its normal line spacing, not one an earlier layout had opened up.
  panels.forEach((p) => p.querySelector('p')!.style.removeProperty('line-height'))
  try {
    // At full text size first: with a spare circle row between the shelves, then without it. Only if
    // nothing fits, the review text is made a little smaller (never below 72%).
    for (const scale of SCALES) for (const tight of [false, true]) for (let cols = narrow ? 6 : 12; cols <= 26; cols++) {
      yield
      const cell = (width - (cols - 1) * gap) / cols
      const pitch = cell + gap
      // Two rows are kept back for the circles above and below the reviews (one when tight).
      const maxRows = Math.floor((height + gap) / pitch) - (tight ? 1 : 2)
      // Small circles make a tiny pill: make it taller and wider so the name and portrait stay readable and tappable.
      const pr = cell < 34 ? 2 : 1
      const rowH = pr * cell + (pr - 1) * gap
      // Each pill is only as many circles long as its own name and job title need: portrait, gap, padding, text.
      const pillCols = (n: number) => Math.min(cols - 1, Math.max(3, Math.ceil((rowH + 2 * gap + PILL_PADDING + labels[n]) / pitch)))
      // Smallest block (fewest circles) that holds each review.
      const key = `${scale}|${cols}`
      let blocks = measured.get(key)
      if (!blocks) {
      probe.style.setProperty('--cols', String(cols))
      probe.style.setProperty('--tm-scale', String(scale))
      blocks = panels.map((p, n) => {
        let pick: Block | null = null
        const pc = pillCols(n)
        const minW = Math.max(MIN_W, pc + 1)
        for (let w = Math.min(minW, cols); w <= cols; w++) {
          // A wider block needs at least two rows, so it cannot beat one already found at 2w or less.
          if (pick && w * 2 >= pick.w * pick.rows) break
          p.style.left = '0px'
          // 2px narrower than the real card: a line that only just fits here must not wrap to one more when it renders.
          p.style.width = `${w * cell + (w - 1) * gap - 2}px`
          p.style.minHeight = '0px'
          const need = p.offsetHeight
          for (let rows = 2; rows <= MAX_ROWS; rows++) {
            if (need <= rows * cell + (rows - 1) * gap + 1 && (!pick || w * rows < pick.w * pick.rows)) pick = { n, w, rows, pr, pc }
          }
        }
        return pick ?? { n, w: cols, rows: MAX_ROWS, pr, pc }
      })
      measured.set(key, blocks)
      }
      const { shelves, height: used } = pack(blocks, cols)
      const spaced = used + shelves.length - 1
      const px = (used + shelves.length - 1) * pitch
      if (tight ? used <= maxRows : spaced <= maxRows || used <= maxRows) {
        return place(shelves, cols, !tight && spaced <= maxRows, tight, scale)
      }
      if (!fallback || px < fallback.px) fallback = { plan: place(shelves, cols, false, tight, scale), px }
    }
  } finally {
    probe.remove()
  }
  return fallback!.plan
}

/** The plan, worked out in one go. */
export function planLayout(input: Input): Plan {
  const steps = planSteps(input)
  let r = steps.next()
  while (!r.done) r = steps.next()
  return r.value
}

/**
 * The same plan, worked out in slices of a few milliseconds so the page keeps scrolling and animating
 * meanwhile. Resolves with null if `stale()` turns true first (a newer plan was asked for).
 */
export function planLayoutAsync(input: Input, stale: () => boolean): Promise<Plan | null> {
  return new Promise((resolve) => {
    const steps = planSteps(input)
    const run = () => {
      if (stale()) {
        steps.return(undefined as never) // runs the clean-up (removes the hidden measuring copy)
        resolve(null)
        return
      }
      const until = performance.now() + 8
      let r = steps.next()
      while (!r.done && performance.now() < until) r = steps.next()
      if (r.done) resolve(r.value)
      else setTimeout(run, 0)
    }
    run()
  })
}
