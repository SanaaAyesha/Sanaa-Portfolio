/**
 * Pure rules for the About board: pictures of different sizes that slide, up, down or sideways, into
 * whatever space is free. No rendering in here.
 */
export const COLS = 6;
export const ROWS = 8;

export interface Piece {
  /** The story (see stories.ts) whose pictures it shows. */
  id: string;
  col: number;
  row: number;
  w: number;
  h: number;
}
export interface Move {
  id: string;
  dx: number;
  dy: number;
}

/** The red block: it only slides sideways, along the row with the gap in the frame. */
export const TARGET = "red";
export const EXIT_ROW = 4;
/** The fewest moves that free it, checked with `solve`. */
export const FEWEST = 6;

export const START: Piece[] = [
  { id: "a", col: 0, row: 0, w: 2, h: 4 },
  { id: "c", col: 3, row: 0, w: 3, h: 2 },
  { id: "e", col: 2, row: 2, w: 2, h: 2 },
  { id: "h", col: 5, row: 2, w: 1, h: 3 },
  { id: "f", col: 4, row: 3, w: 1, h: 3 },
  { id: TARGET, col: 0, row: EXIT_ROW, w: 3, h: 1 },
  { id: "b", col: 1, row: 5, w: 2, h: 3 },
  { id: "d", col: 3, row: 6, w: 2, h: 2 },
  { id: "i", col: 5, row: 5, w: 1, h: 3 },
];

const fits = (pieces: Piece[], p: Piece) =>
  p.col >= 0 &&
  p.row >= 0 &&
  p.col + p.w <= COLS &&
  p.row + p.h <= ROWS &&
  pieces.every(
    (o) =>
      o.id === p.id ||
      p.col >= o.col + o.w ||
      o.col >= p.col + p.w ||
      p.row >= o.row + o.h ||
      o.row >= p.row + p.h,
  );

/** How far a piece can go along one axis before it meets the frame or another piece. */
export function range(pieces: Piece[], id: string, axis: "x" | "y") {
  const p = pieces.find((x) => x.id === id);
  if (!p || (id === TARGET && axis === "y")) return { min: 0, max: 0 };
  const free = (d: number) =>
    fits(pieces, axis === "x" ? { ...p, col: p.col + d } : { ...p, row: p.row + d });
  let min = 0;
  while (free(min - 1)) min--;
  let max = 0;
  while (free(max + 1)) max++;
  return { min, max };
}

export function canMove(pieces: Piece[], { id, dx, dy }: Move) {
  if ((dx === 0) === (dy === 0)) return false; // one axis at a time
  const { min, max } = range(pieces, id, dx ? "x" : "y");
  const d = dx || dy;
  return d >= min && d <= max;
}

export const applyMove = (pieces: Piece[], { id, dx, dy }: Move) =>
  pieces.map((p) => (p.id === id ? { ...p, col: p.col + dx, row: p.row + dy } : p));

export const isSolved = (pieces: Piece[]) =>
  pieces.some((p) => p.id === TARGET && p.col + p.w === COLS);

/** The shortest way out from here (breadth-first; this board has only about 1,400 positions). */
export function solve(start: Piece[]): Move[] | null {
  if (isSolved(start)) return [];
  const key = (ps: Piece[]) => ps.map((p) => p.row * COLS + p.col).join();
  const seen = new Set([key(start)]);
  let edge: { pieces: Piece[]; path: Move[] }[] = [{ pieces: start, path: [] }];
  while (edge.length) {
    const next: typeof edge = [];
    for (const { pieces, path } of edge)
      for (const { id } of pieces)
        for (const axis of ["x", "y"] as const) {
          const { min, max } = range(pieces, id, axis);
          for (let d = min; d <= max; d++) {
            if (!d) continue;
            const move = { id, dx: axis === "x" ? d : 0, dy: axis === "y" ? d : 0 };
            const after = applyMove(pieces, move);
            const k = key(after);
            if (seen.has(k)) continue;
            seen.add(k);
            const way = [...path, move];
            if (isSolved(after)) return way;
            next.push({ pieces: after, path: way });
          }
        }
    edge = next;
  }
  return null;
}

/** The fewest moves a random start may need, and the most (so it stays a game, not a chore). */
export const RANDOM_MIN = 5;
export const RANDOM_MAX = 12;

const positionKey = (ps: Piece[]) => ps.map((p) => `${p.id}${p.col},${p.row}`).join(";");

/**
 * A fresh start for another round. It is made by sliding pieces about at random from the original
 * layout, so every one can be solved (a slide can always be undone), and is kept only if the
 * shortest solution takes between RANDOM_MIN and RANDOM_MAX moves. `not` is the layout to avoid.
 */
export function randomStart(not?: Piece[]): Piece[] {
  for (let attempt = 0; attempt < 400; attempt++) {
    let pieces = START;
    const steps = 30 + Math.floor(Math.random() * 40);
    for (let i = 0; i < steps; i++) {
      const moves: Move[] = [];
      for (const { id } of pieces)
        for (const axis of ["x", "y"] as const) {
          const { min, max } = range(pieces, id, axis);
          for (let d = min; d <= max; d++)
            if (d) moves.push({ id, dx: axis === "x" ? d : 0, dy: axis === "y" ? d : 0 });
        }
      if (!moves.length) break;
      pieces = applyMove(pieces, moves[Math.floor(Math.random() * moves.length)]);
    }
    if (not && positionKey(pieces) === positionKey(not)) continue;
    const way = solve(pieces);
    if (way && way.length >= RANDOM_MIN && way.length <= RANDOM_MAX) return pieces;
  }
  return START;
}

/**
 * Which picture each piece shows: a map from piece id to the id of the story whose picture it carries.
 * Pieces of the same size swap pictures at random, so a shuffled round has new photos in new places,
 * and every photo still fits the shape of its piece. `current` is the map to differ from, where it can.
 */
export type Pictures = Record<string, string>;
export const ownPictures = (pieces: Piece[]): Pictures =>
  Object.fromEntries(pieces.filter((p) => p.id !== TARGET).map((p) => [p.id, p.id]));

export function shufflePictures(pieces: Piece[], current: Pictures): Pictures {
  const groups = new Map<string, string[]>();
  for (const p of pieces) {
    if (p.id === TARGET) continue;
    const size = `${p.w}x${p.h}`;
    groups.set(size, [...(groups.get(size) ?? []), p.id]);
  }
  const mix = <T,>(items: T[]) => {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  let next: Pictures = current;
  for (let attempt = 0; attempt < 20; attempt++) {
    next = {};
    for (const ids of groups.values()) {
      // The pictures this size already holds, dealt out again in a new order.
      const pics = mix(ids.map((id) => current[id] ?? id));
      ids.forEach((id, i) => (next[id] = pics[i]));
    }
    if (Object.keys(next).some((id) => next[id] !== current[id])) return next;
  }
  return next;
}

/**
 * A masonry ("Pinterest") layout: equal columns, each a stack of frames shaped like their pictures, so
 * the frames differ in height and nothing lines up in rows. The columns are scaled to all end together
 * at the bottom of the box. Every way of dealing the pictures into 3 or 4 columns is tried, and the one
 * that has to stretch any frame least wins; it never uses chance, so the same pictures give the same layout.
 *
 * `aspects` are width over height, one per picture; the rectangles are in percent of the box, and `cost`
 * says how far the worst column had to be scaled (lower is a closer fit). `swap` (two indices) trades the
 * places of those two pictures in the stacking order, so where they share a column the later one goes on
 * top; `heart` (an index) is gently kept to the middle column(s); `first` (an index) goes at the top of
 * the first column, so it is the first picture you see; `span` (an index) is drawn twice as large, across
 * the top of the second and third columns.
 */
export function masonry(aspects: number[], W: number, H: number, opts: { swap?: [number, number]; heart?: number; first?: number; span?: number } = {}) {
  const n = aspects.length;
  if (n === 0) return { rects: [], cost: 0 };
  type Best = { cost: number; cols: number; assign: number[] };
  let best: Best | null = null;

  for (const cols of [3, 4]) {
    if (n < cols * 2) continue;
    const colW = W / cols;
    const natural = aspects.map((a) => colW / a);
    const spanH = opts.span !== undefined ? (2 * colW) / aspects[opts.span] : 0;
    const assign: number[] = Array(n).fill(0);
    const sums: number[] = Array(cols).fill(0);
    const walk = (i: number) => {
      if (i === n) {
        // The deal is final: measure every column.
        const dealt = [...assign];
        const heights: number[] = Array(cols).fill(0);
        const counts: number[] = Array(cols).fill(0);
        dealt.forEach((c, k) => {
          if (c < 0) return;
          heights[c] += natural[k];
          counts[c]++;
        });
        // Under the spanning picture, columns 1 and 2 have less height to fill.
        const room = (c: number) => (opts.span !== undefined && (c === 1 || c === 2) ? H - spanH : H);
        if (counts.some((c, j) => c < (room(j) < H ? 1 : 2)) || room(1) <= 0) return;
        const off = heights.map((h, j) => Math.abs(Math.log(room(j) / h)));
        let cost = Math.max(...off) + 0.4 * (off.reduce((a, b) => a + b, 0) / cols);
        if (opts.heart !== undefined) {
          cost += Math.abs(dealt[opts.heart] - (cols - 1) / 2) > 0.5 ? 0.08 : 0;
          // The heart picture is never a thin strip: its frame stays at least a third of the box high.
          const c = dealt[opts.heart];
          const tall = (natural[opts.heart] * room(c)) / heights[c] / H;
          if (tall < 0.33) cost += 1 + (0.33 - tall) * 4;
        }
        if (!best || cost < best.cost - 1e-9) best = { cost, cols, assign: dealt };
        return;
      }
      if (i === opts.span) {
        assign[i] = -1;
        walk(i + 1);
        return;
      }
      for (let c = 0; c < cols; c++) {
        // The first picture heads the first column.
        if (i === opts.first && c !== 0) continue;
        // A column already far taller than the box can only get worse.
        if (sums[c] + natural[i] > H * 1.7) continue;
        assign[i] = c;
        sums[c] += natural[i];
        walk(i + 1);
        sums[c] -= natural[i];
      }
    };
    walk(0);
  }
  if (!best) return { rects: aspects.map(() => ({ left: 0, top: 0, width: 100, height: 100 })), cost: Infinity };

  const { cols, assign, cost } = best as Best;
  const colW = W / cols;
  const rects: { left: number; top: number; width: number; height: number }[] = Array(n);
  const spanH = opts.span !== undefined ? (2 * colW) / aspects[opts.span] : 0;
  if (opts.span !== undefined)
    rects[opts.span] = { left: 100 / cols, top: 0, width: 200 / cols, height: (spanH / H) * 100 };
  for (let c = 0; c < cols; c++) {
    // Pictures stack in their given order, except that a swapped pair trades places in that order.
    const rank = aspects.map((_, k) => (k === opts.first ? -1 : opts.swap ? (k === opts.swap[0] ? opts.swap[1] : k === opts.swap[1] ? opts.swap[0] : k) : k));
    const members = assign.map((col, k) => (col === c ? k : -1)).filter((k) => k >= 0).sort((a, b) => rank[a] - rank[b]);
    const total = members.reduce((a, k) => a + colW / aspects[k], 0);
    const under = opts.span !== undefined && (c === 1 || c === 2) ? spanH : 0;
    const scale = (H - under) / total;
    let top = under;
    for (const k of members) {
      const height = (colW / aspects[k]) * scale;
      rects[k] = { left: (c * 100) / cols, top: (top / H) * 100, width: 100 / cols, height: (height / H) * 100 };
      top += height;
    }
  }
  return { rects, cost };
}

/**
 * A layout set by hand: `columns` lists, for each column, the pictures (as indices into `aspects`) top to
 * bottom. `span` (an index) is drawn across columns 2 and 3 at the top, and those two columns stack
 * below it. Every column is scaled to fill the box, so frames keep a shape close to their pictures'.
 */
export function stacked(
  aspects: number[],
  W: number,
  H: number,
  columns: number[][],
  span?: number,
  opts: { widths?: number[]; spanScale?: number } = {},
) {
  // Column widths as shares of the box (equal unless `widths` says otherwise).
  const share = (opts.widths ?? columns.map(() => 1)).map((w, _, all) => w / all.reduce((x, y) => x + y, 0));
  const left = share.map((_, c) => share.slice(0, c).reduce((x, y) => x + y, 0));
  // The spanning frame covers columns 2 and 3; `spanScale` makes it shorter than its picture's shape (it is cropped).
  const spanW = span !== undefined ? (share[1] + share[2]) * W : 0;
  const spanH = span !== undefined ? (spanW / aspects[span]) * (opts.spanScale ?? 1) : 0;
  const rects: { left: number; top: number; width: number; height: number }[] = Array(aspects.length);
  if (span !== undefined) rects[span] = { left: left[1] * 100, top: 0, width: (share[1] + share[2]) * 100, height: (spanH / H) * 100 };
  columns.forEach((members, c) => {
    const colW = share[c] * W;
    const under = span !== undefined && (c === 1 || c === 2) ? spanH : 0;
    const total = members.reduce((a, k) => a + colW / aspects[k], 0);
    const scale = (H - under) / total;
    let top = under;
    for (const k of members) {
      const height = (colW / aspects[k]) * scale;
      rects[k] = { left: left[c] * 100, top: (top / H) * 100, width: share[c] * 100, height: (height / H) * 100 };
      top += height;
    }
  });
  return rects;
}
