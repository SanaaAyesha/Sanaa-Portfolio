import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { lockScroll } from "../../utils/scrollLock";
import { PuzzleBoard } from "./PuzzleBoard";
import { SIZE } from "./slidingPuzzleLogic";
import type { SlidingPuzzleGame } from "./useSlidingPuzzle";
import "./sliding-puzzle.css";

const RIM = 5; // the frame around the board, px; matches --rim
const two = (n: number) => String(n).padStart(2, "0");

/** One view of the game, sized to whatever box it is put in. */
function Game({
  game,
  large = false,
  onResize,
}: {
  game: SlidingPuzzleGame;
  large?: boolean;
  /** Opens the large view from the tile, or closes it. */
  onResize: () => void;
}) {
  const { level, levels, moves, won } = game;
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const [cell, setCell] = useState(0);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const measure = () =>
      setCell(
        Math.max(
          0,
          Math.floor(
            (Math.min(el.clientWidth, el.clientHeight) - RIM * 2) / SIZE,
          ),
        ),
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Too small to play with a finger: the tile shows the board, and a tap opens it large.
  const [touch] = useState(
    () => window.matchMedia("(pointer: coarse)").matches,
  );
  const still = !large && cell < (touch ? 40 : 22);

  // Keyboard players land on Play again, since the block they were holding has left the board.
  const played = useRef(false);
  useEffect(() => {
    if (!won) {
      played.current = !!root.current?.contains(document.activeElement);
      return;
    }
    if (played.current) again.current?.focus({ preventScroll: true });
  }, [won, moves]);

  return (
    <div
      ref={root}
      className="sp"
      data-large={large || undefined}
      role="group"
      aria-label="Unblock the Memory, a sliding block puzzle"
    >
      <header className="sp-head">
        <div className="sp-name">
          <p className="sp-title">Unblock the Memory</p>
          <p className="sp-stars" role="img" aria-label={`${level.name}, ${level.difficulty}`}>
            {[1, 2, 3].map((n) => (
              <span key={n} data-on={n <= level.stars || undefined}>
                ★
              </span>
            ))}
            <em>{level.difficulty}</em>
          </p>
        </div>
        <dl className="sp-stats">
          <div>
            <dt>Moves</dt>
            <dd data-stat="moves">{two(moves)}</dd>
          </div>
          <div>
            <dt>Puzzle</dt>
            <dd>
              {two(level.id)} / {two(levels)}
            </dd>
          </div>
        </dl>
      </header>
      <p className="sp-tag">Slide the pieces. Clear the path. Set Sanaa free!</p>

      <div ref={area} className="sp-area">
        {cell > 0 && (
          <PuzzleBoard key={level.id} game={game} cell={cell} still={still} />
        )}
      </div>

      <div className="sp-controls">
        {still ? (
          <span className="sp-tap">Tap to play</span>
        ) : (
          <>
            <button type="button" onClick={game.showHint} disabled={won}>
              Hint
            </button>
            <button type="button" onClick={game.undo} disabled={won || !moves}>
              Undo
            </button>
            <button ref={again} type="button" onClick={game.reset} disabled={!moves}>
              Play again
            </button>
            <button
              type="button"
              className="sp-size"
              onClick={onResize}
              aria-label={large ? "Close the large view" : "Play it larger"}
            >
              {large ? "Close" : "⤢"}
            </button>
          </>
        )}
      </div>

      {won && (
        <div className="sp-win">
          <div className="sp-spark" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ rotate: `${i * 45}deg` }}>
                <b>★</b>
              </i>
            ))}
          </div>
          <p className="sp-win-title">Memory unlocked!</p>
          <p className="sp-win-text">
            Well played! You solved it.
            <br />
            <strong>
              {moves} {moves === 1 ? "move" : "moves"}
            </strong>
          </p>
          <div className="sp-win-go">
            <button type="button" onClick={game.next}>
              Next puzzle
            </button>
          </div>
        </div>
      )}

      {still && (
        <button
          type="button"
          className="sp-open"
          onClick={onResize}
          aria-label="Play Unblock the Memory"
        />
      )}
    </div>
  );
}

/** The large view, in the browser's top layer so nothing in the gallery clips it. */
function LargeView({
  game,
  onClose,
}: {
  game: SlidingPuzzleGame;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    const release = lockScroll();
    el?.showModal();
    return () => {
      el?.close();
      release();
    };
  }, []);
  // The pages underneath listen on the window for Escape, arrows and swipes; keep them out of it.
  const keep = (e: KeyboardEvent | TouchEvent) => e.stopPropagation();
  return createPortal(
    <dialog
      ref={dialog}
      className="sp-dialog"
      aria-label="Unblock the Memory"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={keep}
      onTouchStart={keep}
      onTouchMove={keep}
      onTouchEnd={keep}
    >
      <Game game={game} large onResize={onClose} />
    </dialog>,
    document.body,
  );
}

/** The sliding-block puzzle that lives in the middle tile of the About gallery. */
export function SlidingPuzzle({ game }: { game: SlidingPuzzleGame }) {
  const [large, setLarge] = useState(false);
  return (
    <>
      <Game game={game} onResize={() => setLarge(true)} />
      {large && <LargeView game={game} onClose={() => setLarge(false)} />}
      <p className="sr-only" aria-live="polite">
        {game.won
          ? `Memory unlocked in ${game.moves} moves.`
          : game.hint
            ? "Hint shown on the board."
            : ""}
      </p>
    </>
  );
}
