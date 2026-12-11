import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type TouchEvent,
} from "react";
import { EXIT_ROW, SIZE, slideRange, type Block } from "./slidingPuzzleLogic";
import type { SlidingPuzzleGame } from "./useSlidingPuzzle";

interface Drag {
  id: string;
  pointer: number;
  from: number;
  cell: number;
  min: number;
  max: number;
  /** Where the block is, in cells from where it was picked up. */
  offset: number;
  /** How far past its limit it has been pushed, in cells. */
  push: number;
}

const pct = (cells: number) => `${(cells / SIZE) * 100}%`;

const place = (b: Block, offset = 0): CSSProperties => {
  const across = b.orientation === "horizontal";
  return {
    left: pct(b.col + (across ? offset : 0)),
    top: pct(b.row + (across ? 0 : offset)),
    width: pct(across ? b.length : 1),
    height: pct(across ? 1 : b.length),
  };
};

// The home page turns a swipe into a step to the next section; a swipe on a block is only for the block.
const keepTouch = (e: TouchEvent) => e.stopPropagation();

/** The board itself: blocks that slide along their own axis under a finger, a mouse or arrow keys. */
export function PuzzleBoard({
  game,
  cell,
  still,
}: {
  game: SlidingPuzzleGame;
  /** The side of one cell in px. */
  cell: number;
  /** Shown as a picture of the game, not to be played. */
  still: boolean;
}) {
  const { blocks, hint, won } = game;
  const board = useRef<HTMLDivElement>(null);
  // The ref is what the handlers trust (several moves can land between renders); the state draws it.
  const live = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [bump, setBump] = useState<string | null>(null);
  const update = (d: Drag | null) => {
    live.current = d;
    setDrag(d);
  };

  const down = (e: PointerEvent<HTMLButtonElement>, b: Block) => {
    if (won || live.current || e.button !== 0 || !board.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setBump(null);
    update({
      id: b.id,
      pointer: e.pointerId,
      from: b.orientation === "horizontal" ? e.clientX : e.clientY,
      cell: board.current.getBoundingClientRect().width / SIZE,
      ...slideRange(blocks, b.id),
      offset: 0,
      push: 0,
    });
  };
  const slide = (e: PointerEvent, b: Block) => {
    const d = live.current;
    if (!d || d.pointer !== e.pointerId) return;
    const at = b.orientation === "horizontal" ? e.clientX : e.clientY;
    const want = (at - d.from) / d.cell;
    const offset = Math.min(Math.max(want, d.min), d.max);
    update({ ...d, offset, push: Math.abs(want - offset) });
  };
  const release = (e: PointerEvent) => {
    const d = live.current;
    if (!d || d.pointer !== e.pointerId) return;
    update(null);
    // A cancelled drag (a hard flick can cause one) settles like a release: sending the block back
    // to where it started would undo the move.
    const delta = Math.round(d.offset);
    if (delta !== 0) game.move({ id: d.id, delta });
    else if (d.push > 0.25) setBump(d.id);
  };
  const key = (e: KeyboardEvent, b: Block) => {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[
      e.key
    ];
    if (!step) return;
    // Arrow keys also turn the page at home; not while a block has them.
    e.preventDefault();
    e.stopPropagation();
    if (live.current || won) return;
    const across = e.key === "ArrowLeft" || e.key === "ArrowRight";
    const { min, max } = slideRange(blocks, b.id);
    if (
      across === (b.orientation === "horizontal") &&
      step >= min &&
      step <= max
    )
      game.move({ id: b.id, delta: step });
    else setBump(b.id);
  };

  const hinted = hint && blocks.find((b) => b.id === hint.id);
  const hintAcross = hinted?.orientation === "horizontal";
  const hintWord = !hint ? "" : hintAcross ? (hint.delta > 0 ? "right" : "left") : hint.delta > 0 ? "down" : "up";
  const hintArrow = { right: "→", left: "←", down: "↓", up: "↑" }[hintWord as "right"] ?? "";

  return (
    <div className="sp-frame" style={{ "--cell": `${cell}px` } as CSSProperties}>
      <span
        className="sp-exit"
        style={{ top: `calc(var(--rim) + ${EXIT_ROW} * var(--cell))` }}
        aria-hidden="true"
      />
      <div
        ref={board}
        className="sp-board"
        role="group"
        aria-label="Puzzle board, 6 by 6. The exit is on the right of row 3."
      >
        {hinted && (
          <span
            className="sp-ghost"
            data-dir={hintWord}
            style={place(hinted, hint.delta)}
            aria-hidden="true"
          >
            <b className="sp-tip">
              {hintArrow} {Math.abs(hint.delta)}
            </b>
          </span>
        )}
        {blocks.map((b) => {
          const held = drag?.id === b.id;
          const across = b.orientation === "horizontal";
          return (
            <button
              key={b.id}
              type="button"
              className="sp-block"
              data-id={b.id}
              data-dir={b.orientation}
              data-target={b.isTarget || undefined}
              data-held={held || undefined}
              data-hint={hint?.id === b.id || undefined}
              data-bump={bump === b.id || undefined}
              data-out={(won && b.isTarget) || undefined}
              style={{
                ...place(b, held ? drag.offset : 0),
                // The hinted block previews its move: how far to travel, as a share of its own size.
                ...(hint?.id === b.id
                  ? ({
                      "--hint-x": b.orientation === "horizontal" ? `${(hint.delta / b.length) * 100}%` : "0%",
                      "--hint-y": b.orientation === "horizontal" ? "0%" : `${(hint.delta / b.length) * 100}%`,
                    } as CSSProperties)
                  : null),
              }}
              disabled={still || won}
              aria-label={`${b.isTarget ? "Sanaa, the block to free" : `${across ? "Horizontal" : "Vertical"} block`}, ${b.length} long, row ${b.row + 1}, column ${b.col + 1}. Use the ${across ? "left and right" : "up and down"} arrow keys.`}
              onPointerDown={(e) => down(e, b)}
              onPointerMove={(e) => slide(e, b)}
              onPointerUp={(e) => release(e)}
              onPointerCancel={(e) => release(e)}
              onLostPointerCapture={(e) => release(e)}
              onTouchStart={keepTouch}
              onTouchMove={keepTouch}
              onTouchEnd={keepTouch}
              onKeyDown={(e) => key(e, b)}
              onAnimationEnd={(e) =>
                e.animationName.startsWith("sp-bump") && setBump(null)
              }
            >
              <span className="sp-wood">{b.isTarget && "SANAA"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
