import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { lockScroll } from "../../utils/scrollLock";
import type { Story } from "../stories";
import { COLS, ROWS, range, type Move, type Piece } from "./boardLogic";

interface Drag {
  pointer: number;
  x: number;
  y: number;
  /** One cell in px. */
  cw: number;
  ch: number;
  /** What the piece can do along each axis, in cells, as it stood when picked up. */
  room: { x: { min: number; max: number }; y: { min: number; max: number } };
  /** Chosen once, by the first few pixels of the drag, among the ways the piece can go. */
  axis: "x" | "y" | null;
  moved: boolean;
  /** Where the piece is, in px from where it was picked up. */
  at: number;
  release?: () => void;
}

export const place = (p: Piece, dx = 0, dy = 0): CSSProperties => ({
  left: `${((p.col + dx) / COLS) * 100}%`,
  top: `${((p.row + dy) / ROWS) * 100}%`,
  width: `${(p.w / COLS) * 100}%`,
  height: `${(p.h / ROWS) * 100}%`,
});

/** One story as a piece of the puzzle: drag it, or focus it and use the arrow keys. */
export function PhotoPiece({
  piece,
  pieces,
  story,
  hinted,
  hintShift,
  out,
  locked,
  onMove,
}: {
  piece: Piece;
  pieces: Piece[];
  /** None for the red block. */
  story?: Story;
  hinted: boolean;
  /** Where the hint would take it, as a share of its own size: the piece previews the move. */
  hintShift?: { x: string; y: string };
  /** Solved, and this is the piece that leaves. */
  out: boolean;
  locked: boolean;
  onMove: (m: Move) => void;
}) {
  // One picture to a piece: the first of its story.
  const slides = story?.slides.slice(0, 1) ?? [];
  const [at, setAt] = useState(0);
  const slide = slides[at];
  const title = slide?.title ?? story?.title ?? "The arrow block, to take out through the gap on the right";
  // A drag never goes through React: the piece follows the pointer by a transform set straight on the
  // element, so there is no render in the way. React hears of it once, when the piece has settled.
  const live = useRef<Drag | null>(null);
  const [bump, setBump] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const step = (n: number) => setAt((at + n + slides.length) % slides.length);

  const down = (e: PointerEvent<HTMLElement>) => {
    if (locked || live.current || e.button !== 0) return;
    const board = e.currentTarget.parentElement!.getBoundingClientRect();
    // Captured at once, so a fast drag can't slip off the piece onto its neighbour.
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = {
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      cw: board.width / COLS,
      ch: board.height / ROWS,
      room: { x: range(pieces, piece.id, "x"), y: range(pieces, piece.id, "y") },
      axis: null,
      moved: false,
      at: 0,
    };
  };
  const slideTo = (e: PointerEvent<HTMLElement>) => {
    const d = live.current;
    if (!d || d.pointer !== e.pointerId || e.buttons === 0) return;
    const el = e.currentTarget;
    const px = e.clientX - d.x;
    const py = e.clientY - d.y;
    if (!d.axis) {
      if (Math.hypot(px, py) < 4) return;
      d.moved = true;
      const canX = d.room.x.min < 0 || d.room.x.max > 0;
      const canY = d.room.y.min < 0 || d.room.y.max > 0;
      // Whichever way it can go and the pointer is going; stuck pieces only get a knock on release.
      d.axis = canX && (!canY || Math.abs(px) >= Math.abs(py)) ? "x" : canY ? "y" : null;
      if (!d.axis) return;
      el.dataset.held = "";
      // At home a swipe also turns the page. Once a piece is moving, the swipe belongs to the piece.
      d.release = lockScroll();
    }
    const { min, max } = d.room[d.axis];
    const cell = d.axis === "x" ? d.cw : d.ch;
    d.at = Math.min(Math.max(d.axis === "x" ? px : py, min * cell), max * cell);
    el.style.transform = d.axis === "x" ? `translate3d(${d.at}px,0,0)` : `translate3d(0,${d.at}px,0)`;
  };
  const drop = (e: PointerEvent<HTMLElement>, cancelled = false) => {
    const d = live.current;
    const el = e.currentTarget;
    if (!d || d.pointer !== e.pointerId || el.hasAttribute("data-settling")) return;
    // With a finger, a tap turns to the next picture.
    if (!d.moved && !cancelled && e.pointerType === "touch" && slides.length > 1) step(1);
    if (!d.axis) {
      live.current = null;
      d.release?.();
      if (d.moved && !cancelled) setBump(true);
      return;
    }
    const cell = d.axis === "x" ? d.cw : d.ch;
    // A hard flick can make the browser cancel the pointer or take the capture away. The piece still
    // settles in the nearest cell, as if let go; sending it back would undo the move.
    const n = Math.round(d.at / cell);
    // Glide to the cell it is nearest, then hand over to React, which puts the piece there for good.
    el.dataset.settling = "";
    // Longer for a longer way to go, and easing out slowly, so it settles in rather than snaps.
    const way = Math.abs(n * cell - d.at) / cell;
    const ms = Math.round(260 + Math.min(way, 1) * 240);
    el.style.transition = `transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    el.style.transform = d.axis === "x" ? `translate3d(${n * cell}px,0,0)` : `translate3d(0,${n * cell}px,0)`;
    timer.current = window.setTimeout(() => {
      el.style.transition = "none";
      el.style.transform = "";
      delete el.dataset.held;
      delete el.dataset.settling;
      live.current = null;
      // Touchend follows pointerup, and is what the page listens to.
      d.release?.();
      // Placed in this same frame: were React to commit a moment later, the piece would show at its old
      // cell for a beat and then slide across, which reads as a rebound after a hard flick.
      if (n) flushSync(() => onMove({ id: piece.id, dx: d.axis === "x" ? n : 0, dy: d.axis === "y" ? n : 0 }));
      // Once React has moved it, the glide to the next position may start again.
      requestAnimationFrame(() => requestAnimationFrame(() => (el.style.transition = "")));
    }, ms);
  };
  const key = (e: KeyboardEvent) => {
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!dir || e.target !== e.currentTarget) return;
    // Arrow keys also turn the page at home; not while a piece has them.
    e.preventDefault();
    e.stopPropagation();
    if (locked || live.current) return;
    const [dx, dy] = dir;
    const { min, max } = range(pieces, piece.id, dx ? "x" : "y");
    if (dx + dy >= min && dx + dy <= max) onMove({ id: piece.id, dx, dy });
    else setBump(true);
  };

  return (
    <section
      className="pb-piece"
      style={hintShift ? ({ ...place(piece), "--hint-x": hintShift.x, "--hint-y": hintShift.y } as CSSProperties) : place(piece)}
      data-id={piece.id}
      data-hint={hinted ? "" : undefined}
      data-bump={bump ? "" : undefined}
      data-out={out ? "" : undefined}
      data-narrow={piece.w === 1 ? "" : undefined}
      data-red={story ? undefined : ""}
      tabIndex={0}
      role="group"
      aria-roledescription="puzzle piece"
      aria-label={`${title}. Row ${piece.row + 1}, column ${piece.col + 1}. Arrow keys move it.`}
      onPointerDown={down}
      onPointerMove={slideTo}
      onPointerUp={(e) => drop(e)}
      onPointerCancel={(e) => drop(e, true)}
      onLostPointerCapture={(e) => drop(e, true)}
      onKeyDown={key}
      onAnimationEnd={(e) => e.animationName === "pb-bump" && setBump(false)}
    >
      <div className="pb-face">
        {slides.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt=""
            draggable={false}
            data-on={i === at ? "" : undefined}
            style={{ objectPosition: s.at }}
          />
        ))}
        {!story && (
          <svg viewBox="0 0 34 24" strokeWidth="4" aria-hidden="true">
            <path className="pb-chev" d="M4 4l8 8-8 8" />
            <path className="pb-chev" d="M14 4l8 8-8 8" />
            <path className="pb-chev" d="M24 4l8 8-8 8" />
          </svg>
        )}
        {slides.length > 1 && (
          <>
            <button type="button" className="pb-arrow" data-prev="" aria-label="Previous photo" onClick={() => step(-1)}>
              ‹
            </button>
            <button type="button" className="pb-arrow" aria-label="Next photo" onClick={() => step(1)}>
              ›
            </button>
            <div className="pb-dots" aria-hidden="true">
              {slides.map((s, i) => (
                <i key={s.src} data-on={i === at ? "" : undefined} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
