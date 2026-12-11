/** Pure rules for a 6 × 6 sliding-block puzzle (Rush Hour style). No rendering in here. */
export const SIZE = 6;
export const EXIT_ROW = 2;

export type Orientation = "horizontal" | "vertical";

export interface Block {
  id: string;
  orientation: Orientation;
  row: number;
  col: number;
  length: 2 | 3;
  isTarget?: boolean;
}

export interface Level {
  id: number;
  name: string;
  difficulty: "Easy" | "Medium" | "Hard";
  stars: 1 | 2 | 3;
  /** The fewest moves that solve it. */
  best: number;
  blocks: Block[];
}

export interface Move {
  id: string;
  /** Cells travelled along the block's own axis; negative is up / left. */
  delta: number;
}

const along = (b: Block) => (b.orientation === "horizontal" ? b.col : b.row);

export function cellsOf(b: Block): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i < b.length; i++) {
    out.push(
      b.orientation === "horizontal" ? [b.row, b.col + i] : [b.row + i, b.col],
    );
  }
  return out;
}

function occupancy(blocks: Block[], skip?: string): boolean[][] {
  const grid = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false),
  );
  for (const b of blocks) {
    if (b.id === skip) continue;
    for (const [r, c] of cellsOf(b)) grid[r][c] = true;
  }
  return grid;
}

/** How far a block can slide each way before it meets the wall or another block. */
export function slideRange(
  blocks: Block[],
  id: string,
): { min: number; max: number } {
  const b = blocks.find((x) => x.id === id);
  if (!b) return { min: 0, max: 0 };
  const grid = occupancy(blocks, id);
  const free = (k: number) => {
    const [r, c] = b.orientation === "horizontal" ? [b.row, k] : [k, b.col];
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE && !grid[r][c];
  };
  const start = along(b);
  let min = 0;
  while (free(start + min - 1)) min--;
  let max = 0;
  while (free(start + b.length + max)) max++;
  return { min, max };
}

export function canMove(blocks: Block[], id: string, delta: number): boolean {
  if (delta === 0) return false;
  const { min, max } = slideRange(blocks, id);
  return delta >= min && delta <= max;
}

export function applyMove(blocks: Block[], m: Move): Block[] {
  return blocks.map((b) =>
    b.id !== m.id
      ? b
      : b.orientation === "horizontal"
        ? { ...b, col: b.col + m.delta }
        : { ...b, row: b.row + m.delta },
  );
}

/** The target touching the right wall means it has a clear run out through the exit. */
export function isSolved(blocks: Block[]): boolean {
  const t = blocks.find((b) => b.isTarget);
  return !!t && t.col + t.length === SIZE;
}

/** Structural checks for a level: in bounds, no overlap, target on the exit row. */
export function validateLevel(blocks: Block[]): string | null {
  const grid = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false),
  );
  let targets = 0;
  for (const b of blocks) {
    if (b.isTarget) {
      targets++;
      if (b.orientation !== "horizontal" || b.row !== EXIT_ROW)
        return "target must be horizontal on the exit row";
    }
    for (const [r, c] of cellsOf(b)) {
      if (r < 0 || r >= SIZE || c < 0 || c >= SIZE)
        return `${b.id} is out of bounds`;
      if (grid[r][c]) return `${b.id} overlaps`;
      grid[r][c] = true;
    }
  }
  return targets === 1 ? null : "need exactly one target";
}

/** Shortest list of moves that frees the target (breadth-first), or null if unsolvable. */
export function solve(start: Block[], limit = 200000): Move[] | null {
  const key = (bs: Block[]) => bs.map(along).join(",");
  if (isSolved(start)) return [];
  const seen = new Map<string, { from: string; move: Move } | null>();
  seen.set(key(start), null);
  let frontier: Block[][] = [start];
  const stateOf = new Map<string, Block[]>([[key(start), start]]);
  while (frontier.length && seen.size < limit) {
    const next: Block[][] = [];
    for (const state of frontier) {
      const k = key(state);
      for (const b of state) {
        const { min, max } = slideRange(state, b.id);
        for (let d = min; d <= max; d++) {
          if (d === 0) continue;
          const move = { id: b.id, delta: d };
          const after = applyMove(state, move);
          const ak = key(after);
          if (seen.has(ak)) continue;
          seen.set(ak, { from: k, move });
          stateOf.set(ak, after);
          if (isSolved(after)) {
            const path: Move[] = [];
            let cur: string | undefined = ak;
            while (cur) {
              const link: { from: string; move: Move } | null | undefined =
                seen.get(cur);
              if (!link) break;
              path.unshift(link.move);
              cur = link.from;
            }
            return path;
          }
          next.push(after);
        }
      }
    }
    frontier = next;
  }
  return null;
}
