import { useCallback, useMemo, useReducer } from "react";
import { LEVELS } from "./levels";
import {
  applyMove,
  canMove,
  isSolved,
  solve,
  type Block,
  type Move,
} from "./slidingPuzzleLogic";

interface State {
  level: number;
  blocks: Block[];
  /** The board before each move made so far, so its length is the move count. */
  history: Block[][];
  hint: Move | null;
}

type Action =
  | { type: "move"; move: Move }
  | { type: "hint" }
  | { type: "undo" }
  | { type: "load"; level: number };

const load = (level: number): State => ({
  level,
  blocks: LEVELS[level].blocks,
  history: [],
  hint: null,
});

function reduce(s: State, a: Action): State {
  if (a.type === "load") return load(a.level);
  if (isSolved(s.blocks)) return s;
  switch (a.type) {
    case "move":
      // The only way a block changes place, so an illegal move can't get in from anywhere.
      if (!canMove(s.blocks, a.move.id, a.move.delta)) return s;
      return {
        ...s,
        blocks: applyMove(s.blocks, a.move),
        history: [...s.history, s.blocks],
        hint: null,
      };
    case "hint":
      // Solved from the board as it stands, so it is always the next step of a shortest solution.
      return { ...s, hint: s.hint ?? solve(s.blocks)?.[0] ?? null };
    case "undo":
      if (!s.history.length) return s;
      return {
        ...s,
        blocks: s.history[s.history.length - 1],
        history: s.history.slice(0, -1),
        hint: null,
      };
  }
}

export function useSlidingPuzzle() {
  const [state, dispatch] = useReducer(reduce, 0, load);
  const move = useCallback((m: Move) => dispatch({ type: "move", move: m }), []);
  const showHint = useCallback(() => dispatch({ type: "hint" }), []);
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const { level } = state;
  const reset = useCallback(() => dispatch({ type: "load", level }), [level]);
  const next = useCallback(
    () => dispatch({ type: "load", level: (level + 1) % LEVELS.length }),
    [level],
  );
  return useMemo(
    () => ({
      level: LEVELS[level],
      levels: LEVELS.length,
      blocks: state.blocks,
      moves: state.history.length,
      hint: state.hint,
      won: isSolved(state.blocks),
      move,
      showHint,
      undo,
      reset,
      next,
    }),
    [level, state, move, showHint, undo, reset, next],
  );
}

export type SlidingPuzzleGame = ReturnType<typeof useSlidingPuzzle>;
