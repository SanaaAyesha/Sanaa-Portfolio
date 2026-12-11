import type { Block, Level } from "./slidingPuzzleLogic";

/** [row, col, length] for each block; ids are made from the position in the list. */
type Spot = [row: number, col: number, length: 2 | 3];

function board(targetCol: number, across: Spot[], down: Spot[]): Block[] {
  return [
    { id: "sanaa", orientation: "horizontal", row: 2, col: targetCol, length: 2, isTarget: true },
    ...across.map(([row, col, length], i): Block => ({ id: `h${i}`, orientation: "horizontal", row, col, length })),
    ...down.map(([row, col, length], i): Block => ({ id: `v${i}`, orientation: "vertical", row, col, length })),
  ];
}

/**
 * Every board here has been run through `solve()`. `best` is the fewest moves that free the target.
 * To add a level, append one and check that `validateLevel` gives null and `solve` gives a path.
 */
export const LEVELS: Level[] = [
  {
    id: 1,
    name: "Warm Up",
    difficulty: "Easy",
    stars: 1,
    best: 5,
    blocks: board(
      2,
      [[5, 2, 2], [4, 2, 2], [3, 2, 2], [4, 4, 2], [5, 0, 2], [5, 4, 2], [1, 4, 2]],
      [[0, 3, 2], [3, 0, 2], [0, 0, 2], [2, 4, 2], [2, 1, 2]],
    ),
  },
  {
    id: 2,
    name: "Getting Tricky",
    difficulty: "Medium",
    stars: 2,
    best: 10,
    blocks: board(
      0,
      [[1, 0, 2], [5, 0, 2], [4, 4, 2], [4, 2, 2], [5, 3, 3]],
      [[2, 3, 2], [1, 2, 3], [1, 5, 3], [2, 4, 2]],
    ),
  },
  {
    id: 3,
    name: "Brain Teaser",
    difficulty: "Hard",
    stars: 3,
    best: 28,
    blocks: board(
      0,
      [[3, 1, 2], [3, 3, 2], [5, 2, 2], [4, 1, 2], [0, 4, 2]],
      [[4, 0, 2], [0, 2, 3], [1, 5, 3], [0, 3, 2], [0, 1, 2], [4, 4, 2]],
    ),
  },
];
