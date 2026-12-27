import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { aboutMe } from "../../data/content";
import { STORIES, type Slide } from "../stories";
import { PhotoPiece, place } from "./PhotoPiece";
import {
  EXIT_ROW,
  ROWS,
  START,
  randomStart,
  masonry,
  stacked,
  ownPictures,
  shufflePictures,
  type Pictures,
  TARGET,
  applyMove,
  canMove,
  isSolved,
  solve,
  COLS,
  type Move,
} from "./boardLogic";
import "./board.css";

const BEST = "about-puzzle-best";
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST)) || null;
  } catch {
    return null;
  }
};
const story = (id: string) => STORIES.find((s) => s.id === id);
/** Pictures in the About folder that no story uses, kept for the board that fills when it is won. */
const EXTRA_PICTURES = ["/about/icecream3.jpg", "/about/ride.jpg", "/about/badminton.jpg", "/about/shake.jpg", "/about/convocation.jpg", "/about/bloom.jpg", "/about/foodie.jpg", "/about/stones.jpg", "/about/mountains.jpg"];
/** Pictures that are always on the filled board: the layout may leave out others to fit these, never these. */
const MUST_SHOW = ["/about/bloom.jpg"];
/** The picture that comes first: at the top of the first column, and the first to appear. */
const FIRST = "/about/bloom.jpg";
/**
 * Pictures that share one frame on the filled board and fade into each other, over and over. The frame
 * takes the shape of the first picture where `wide` is set (the landscape one), else of them all on average.
 */
/** Pictures shown in a frame of another shape than their own, and where to centre the crop: the AVIZVA wall in a landscape frame. */
const REFRAMED: Record<string, { shape: number; at: string }> = {
  "/about/avizva2.jpg": { shape: 1.6, at: "50% 27%" },
};
/** Two frames that trade places on the filled board, named by the first picture of each: the dogs and the ice cream. */
const SWAP_PLACES: [string, string] = ["/about/paws.jpg", "/about/icecream3.jpg"];
/** Frames that trade places (and sizes) once the layout is made, named by their first picture. */
const TRADE_FRAMES: [string, string][] = [];
/**
 * The filled board's layout, by hand: the pictures in each column, top to bottom, named by the first picture
 * of each frame. The AVIZVA / Work & Wins frame is drawn large across the middle two columns.
 */
const ARRANGEMENT = {
  span: "/about/avizva2.jpg",
  columns: [
    ["/about/bloom.jpg", "/about/paws.jpg"],
    ["/about/icecream3.jpg"],
    ["/about/ride.jpg", "/about/foodie.jpg"],
    ["/about/fern.jpg", "/about/badminton.jpg"],
  ],
  /** Column widths: the ice cream column a little narrower, the AVIZVA one wider. */
  widths: [1, 1.2, 1.1, 0.95],
  /** The big frame at its picture's own shape. */
  spanScale: 1,
  /** A frame shape to use in place of the picture's own: the AVIZVA frame wide, for the top. */
  shapes: { "/about/avizva2.jpg": 1.8, "/about/ride.jpg": 1.5, "/about/foodie.jpg": 1.4 } as Record<string, number>,
};
/** Pictures shown zoomed in on the filled board: the scale, and the point it grows from (the umbrella girl). */
const ZOOM: Record<string, { scale: number; origin: string }> = {
  "/about/memory.jpg": { scale: 1.9, origin: "48% 64%" },
  "/about/paws.jpg": { scale: 1.35, origin: "45% 62%" },
};
/** Where to centre the crop of a picture that has no story of its own (a larger second number shows more of the bottom). */
const CROP_AT: Record<string, string> = { "/about/icecream3.jpg": "60% 50%", "/about/bloom.jpg": "50% 68%", "/about/mountains.jpg": "50% 38%" };
const PAIRS: { srcs: string[]; wide?: boolean }[] = [
  { srcs: ["/about/ride.jpg", "/about/memory.jpg"], wide: true },
  { srcs: ["/about/avizva2.jpg", "/about/convocation.jpg"], wide: true },
  { srcs: ["/about/icecream3.jpg", "/about/shake.jpg"] },
  { srcs: ["/about/fern.jpg", "/about/stones.jpg"] },
  { srcs: ["/about/bloom.jpg", "/about/mountains.jpg"] },
];

/**
 * The words that go with a picture on the filled board: its own title and quote, else its story's. Pictures
 * that belong to no story take the words of the one they sit closest to.
 */
const BORROWS: Record<string, string> = {
  "/about/ride.jpg": "c",
  "/about/icecream3.jpg": "e",
  "/about/shake.jpg": "e",
  "/about/badminton.jpg": "f",
  "/about/bloom.jpg": "a",
  "/about/foodie.jpg": "d",
  "/about/stones.jpg": "h",
  "/about/mountains.jpg": "a",
};
/** Pictures that always take their story's words, even where the picture has a title of its own. */
const STORY_WORDS: Record<string, string> = {
  "/about/avizva2.jpg": "g",
  "/about/convocation.jpg": "g",
  "/about/ride.jpg": "c",
  "/about/memory.jpg": "c",
};
function captionOf(slide: Slide): { title: string; quote?: string } {
  const set = story(STORY_WORDS[slide.src] ?? "");
  if (set) return { title: set.title, quote: set.quote };
  const owner = STORIES.find((s) => s.slides.some((sl) => sl.src === slide.src)) ?? story(BORROWS[slide.src] ?? "");
  const own = STORIES.flatMap((s) => s.slides).find((sl) => sl.src === slide.src);
  return { title: own?.title ?? owner?.title ?? "", quote: own?.quote ?? owner?.quote };
}

/** One tile of the filled board: a single picture, or several that fade into one another. `at` says which shows. */
function FadeTile({ slides, at }: { slides: Slide[]; at: number }) {
  /* The words stay the same on a frame: only its pictures change. */
  const words = 0;
  return (
    <>
      {slides.map((s, i) => (
        <img
          key={s.src}
          src={s.src}
          alt=""
          data-on={i === at % slides.length ? "" : undefined}
          style={{ objectPosition: s.at, ...(ZOOM[s.src] ? { transform: `scale(${ZOOM[s.src].scale})`, transformOrigin: ZOOM[s.src].origin } : null) }}
        />
      ))}
      {slides.map((s, i) => {
        const { title, quote } = captionOf(s);
        return title ? (
          <p key={s.src} className="pb-caption" data-on={i === words % slides.length ? "" : undefined}>
            {/* The paw prints are a near-black emoji, lost on a dark photo, so they're set apart and drawn white. */}
            <b>{title.split("🐾").flatMap((part, n) => (n ? [<i key={n} className="pb-paw">🐾</i>, part] : [part]))}</b>
            {quote && <span>{quote}</span>}
          </p>
        ) : null;
      })}
    </>
  );
}

/** How often one of the changing frames moves on. They take turns, so only one changes at a time. */
const TURN_MS = 1700;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ICON = {
  moves: "M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4",
  best: "M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.600l6.300-.8z",
  reset: "M20 5v5h-5M19.500 10A8 8 0 1 0 20 14",
  hint: "M9 18h6M10 21h4M8.500 15c0-2-2.500-3-2.500-6.500a6 6 0 0 1 12 0c0 3.500-2.500 4.500-2.500 6.500z",
};

/** The About gallery as a sliding puzzle: move the pictures about until the red block can slide out. */
export function AboutBoardGame({ onWon }: { onWon?: (won: boolean) => void } = {}) {
  const [pieces, setPieces] = useState(START);
  // Which picture each piece carries; Play again deals them out again among pieces of the same size.
  const [pictures, setPictures] = useState<Pictures>(() => ownPictures(START));
  const [moves, setMoves] = useState(0);
  /** The frame on the filled board whose words are up: tap one to darken it and read it, tap again to put it away. */
  const [openFill, setOpenFill] = useState<number | null>(null);
  const [best, setBest] = useState(readBest);
  const [hint, setHint] = useState<Move | null>(null);
  // "Skip & read" unlocks the board without solving it.
  const [skipped, setSkipped] = useState(false);
  const solved = isSolved(pieces);
  // The exit arrow wakes up as the block gets within two cells of the opening.
  const target = pieces.find((p) => p.id === TARGET);
  const near = !!target && target.col + target.w >= COLS - 2;
  const won = solved || skipped;
  useEffect(() => onWon?.(won), [won, onWon]);
  const board = useRef<HTMLDivElement>(null);
  // Once it is won, the board is filled with pictures that were not on it, each used once, never one that
  // was. Every frame takes the shape of its own picture. A story that fades keeps its spare pictures in
  // one frame that changes by itself.
  const [tick, setTick] = useState(0);
  const [fill, setFill] = useState<{ left: number; top: number; width: number; height: number; slides: Slide[] }[]>([]);
  useEffect(() => {
    if (!won) {
      setFill([]);
      setTick(0);
      return;
    }
    let live = true;
    const shown = new Set(Object.values(pictures).map((id) => story(id)?.slides[0]?.src));
    const spare = [
      ...STORIES.flatMap((s) => s.slides),
      ...EXTRA_PICTURES.map((src) => ({ src, at: CROP_AT[src] ?? "50% 50%" })),
    ].filter((sl, i, all) => !shown.has(sl.src) && all.findIndex((o) => o.src === sl.src) === i);
    const fading = STORIES.filter((s) => s.fade)
      .map((s) => s.slides.filter((sl) => spare.some((o) => o.src === sl.src)))
      .filter((g) => g.length > 1);
    // Each pair that shares a frame, where all of its pictures are among the spare ones.
    const together = PAIRS.map((p) => p.srcs.map((src) => spare.find((sl) => sl.src === src)).filter((sl): sl is Slide => Boolean(sl))).filter(
      (g, i) => g.length === PAIRS[i].srcs.length,
    );
    const inFading = new Set([...fading, ...together].flat().map((sl) => sl.src));
    const groups: Slide[][] = [...fading, ...together, ...spare.filter((sl) => !inFading.has(sl.src)).map((sl) => [sl])].map((g) =>
      g.map((sl) => (REFRAMED[sl.src] ? { ...sl, at: REFRAMED[sl.src].at } : sl)),
    );
    const size = (src: string) =>
      new Promise<number>((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth / img.naturalHeight || 1);
        img.onerror = () => resolve(1);
        img.src = src;
      });
    (async () => {
      // A frame's shape is its picture's; where several share one, the average of them.
      // A wide pair takes the shape of its first picture, the landscape one; other groups the average.
      const wide = new Set(PAIRS.filter((p) => p.wide).map((p) => p.srcs[0]));
      const shapes = await Promise.all(
        groups.map(async (g) => {
          // A reframed picture, alone or leading a wide pair, sets the frame's shape.
          if (REFRAMED[g[0].src] && (g.length === 1 || wide.has(g[0].src))) return REFRAMED[g[0].src].shape;
          const all = await Promise.all(g.map((s) => size(s.src)));
          return g.length > 1 && wide.has(g[0].src) ? all[0] : all.reduce((a, b) => a + b, 0) / g.length;
        }),
      );
      const el = board.current;
      if (!live || !el || !groups.length) return;
      const [W, H] = [el.clientWidth, el.clientHeight];
      // Nine frames of different shapes cannot all fill the box without cropping. A picture or two may
      // be left out where that gives the others a closer fit; the fading pets and the landscape one stay.
      const keep = (i: number) => groups[i].length > 1 || Boolean(REFRAMED[groups[i][0].src]) || MUST_SHOW.includes(groups[i][0].src);
      // The reframed AVIZVA picture goes in the middle of the board.
      const heart = groups.findIndex((g) => g.some((s) => Boolean(REFRAMED[s.src])));
      const spare = groups.map((_, i) => i).filter((i) => !keep(i));
      let pick = { cost: Infinity, chosen: groups.map((_, i) => i), rects: [] as ReturnType<typeof masonry>["rects"] };
      const cuts: number[][] = [[]];
      for (const a of spare) {
        cuts.push([a]);
        for (const b of spare) if (b > a) cuts.push([a, b]);
      }
      for (const cut of cuts) {
        const chosen = groups.map((_, i) => i).filter((i) => !cut.includes(i));
        const traded = SWAP_PLACES.map((src) => chosen.indexOf(groups.findIndex((g) => g[0].src === src)));
        const got = masonry(
          chosen.map((i) => shapes[i]),
          W,
          H,
          {
            heart: heart >= 0 ? chosen.indexOf(heart) : undefined,
            // The Ghumi Ghumi pair is drawn large, across two columns.
            span: chosen.indexOf(groups.findIndex((g) => g[0].src === "/about/ride.jpg")) >= 0 ? chosen.indexOf(groups.findIndex((g) => g[0].src === "/about/ride.jpg")) : undefined,
            first: chosen.indexOf(groups.findIndex((g) => g[0].src === FIRST)) >= 0 ? chosen.indexOf(groups.findIndex((g) => g[0].src === FIRST)) : undefined,
            swap: traded.every((i) => i >= 0) ? [traded[0], traded[1]] : undefined,
          },
        );
        // A slight preference for showing more pictures.
        const cost = got.cost - 0.02 * chosen.length;
        if (cost < pick.cost) pick = { cost, chosen, rects: got.rects };
      }
      // The layout by hand, if every picture it names is among the frames; otherwise the best fit found above.
      const at = (src: string) => groups.findIndex((g) => g[0].src === src);
      const named = [ARRANGEMENT.span, ...ARRANGEMENT.columns.flat()];
      let made = pick.rects.map((r, k) => ({ ...r, slides: groups[pick.chosen[k]] }));
      if (named.every((src) => at(src) >= 0)) {
        const rects = stacked(
          groups.map((g, i) => ARRANGEMENT.shapes[g[0].src] ?? shapes[i]),
          W,
          H,
          ARRANGEMENT.columns.map((c) => c.map(at)),
          at(ARRANGEMENT.span),
          { widths: ARRANGEMENT.widths, spanScale: ARRANGEMENT.spanScale },
        );
        made = named.map((src) => ({ ...rects[at(src)], slides: groups[at(src)] }));
      }
      // It pops in first as well: the first picture leads the order the frames appear in.
      for (const [a, b] of TRADE_FRAMES) {
        const x = made.find((f) => f.slides[0].src === a);
        const y = made.find((f) => f.slides[0].src === b);
        if (x && y) [x.slides, y.slides] = [y.slides, x.slides];
      }
      setFill([...made.filter((f) => f.slides[0].src === FIRST), ...made.filter((f) => f.slides[0].src !== FIRST)]);
    })();
    return () => {
      live = false;
    };
    // The pictures are fixed once it is won.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);
  const again = useRef<HTMLButtonElement>(null);

  const move = (m: Move) => {
    if (won || !canMove(pieces, m)) return;
    const after = applyMove(pieces, m);
    const count = moves + 1;
    setPieces(after);
    setMoves(count);
    setHint(null);
    if (isSolved(after) && (!best || count < best)) {
      setBest(count);
      try {
        localStorage.setItem(BEST, String(count));
      } catch {
        // Private browsing: the best score lasts for this visit only.
      }
    }
  };
  const reset = () => {
    // Every new round is a different puzzle, never solved in fewer than 5 moves.
    setPieces(randomStart(pieces));
    setPictures(shufflePictures(pieces, pictures));
    setMoves(0);
    setHint(null);
    setSkipped(false);
  };

  useEffect(() => {
    if (won && board.current?.contains(document.activeElement)) again.current?.focus({ preventScroll: true });
  }, [won]);
  // The button that was pressed has gone: hand the focus to "Play again".
  useEffect(() => {
    if (skipped) again.current?.focus({ preventScroll: true });
  }, [skipped]);

  // The pieces pop up out of the board one at a time, once, when the board comes into view.
  const [drop, setDrop] = useState<"wait" | "run" | "done">("wait");
  useEffect(() => {
    if (drop !== "wait") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrop("done");
      return;
    }
    const t = window.setInterval(() => {
      const el = board.current;
      if (!el) return;
      // At home the section fades in as you scroll to it; wait until it has.
      let opacity = 1;
      for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement)
        opacity *= Number(getComputedStyle(n).opacity);
      const r = el.getBoundingClientRect();
      if (opacity > 0.95 && r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25) setDrop("run");
    }, 120);
    return () => window.clearInterval(t);
  }, [drop]);
  useLayoutEffect(() => {
    const el = board.current;
    if (drop !== "run" || !el) return;
    const tl = gsap.timeline({ onComplete: () => setDrop("done") });
    // Each piece pops up out of the board where it sits: it swells from a small point with a little
    // overshoot and settles. They come one after another, from the top left to the bottom right.
    const faces = [...el.querySelectorAll<HTMLElement>(".pb-face")]
      .map((face) => ({ face, r: face.getBoundingClientRect() }))
      .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
    faces.forEach(({ face }, i) => {
      const at = i * 0.13;
      tl.fromTo(
        face,
        { scale: 0.2, opacity: 0, transformOrigin: "50% 50%" },
        { scale: 1, duration: 0.6, ease: "back.out(2.4)" },
        at,
      ).to(face, { opacity: 1, duration: 0.18, ease: "power1.out" }, at);
    });
    return () => {
      tl.kill();
      gsap.set(el.querySelectorAll(".pb-face"), { clearProps: "transform,opacity" });
    };
  }, [drop]);

  // The frames that change by themselves take turns, one every TURN_MS: the first moves on, then the second,
  // and so on round again, so no two change together.
  const changing = fill.map((f, i) => (f.slides.length > 1 ? i : -1)).filter((i) => i >= 0);
  useEffect(() => {
    if (!won || changing.length === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setTick((n) => n + 1), TURN_MS);
    return () => window.clearInterval(t);
  }, [won, changing.length]);
  /** The picture a changing frame shows now: how many turns it has had so far, round its pictures. */
  const turns = (slides: Slide[], index: number) => {
    const k = changing.indexOf(index);
    if (k < 0 || slides.length < 2) return 0;
    const had = tick - 1 - k >= 0 ? Math.floor((tick - 1 - k) / changing.length) + 1 : 0;
    return had % slides.length;
  };

  // Winning: first the side buttons glide into "Play again" where it stands, then "Play again" widens out to the middle
  // (right to left). Pressing it plays that backwards. All positions are layout boxes (offsets), never mid-animation
  // ones, and anything still running is stopped first, so quick repeated presses never jump.
  const controls = useRef<HTMLDivElement>(null);
  const restBoxes = useRef<{ x: number; y: number; w: number; h: number }[]>([]);
  const againBox = useRef<{ l: number; t: number; w: number; h: number } | null>(null);
  const wasWon = useRef(won);
  const pill = useRef<{ pl: string; pr: string; gap: string; lw: number } | null>(null);
  useLayoutEffect(() => {
    const row = controls.current;
    const button = again.current;
    if (!row || !button) return;
    const before = againBox.current;
    const flipped = wasWon.current !== won;
    const label = button.querySelector<HTMLElement>(".pb-label");
    const playing = [...button.getAnimations(), ...(label?.getAnimations() ?? [])];
    // The width is animated, which moves the layout: measure only once nothing runs. A flip stops what is still
    // running first; any other render during an animation keeps the box measured when it started.
    if (flipped) playing.forEach((a) => a.cancel());
    const busy = !flipped && playing.some((a) => a.playState === "running" || a.pending);
    const now = busy && before ? before : { l: button.offsetLeft, t: button.offsetTop, w: button.offsetWidth, h: button.offsetHeight };
    if (won) row.dataset.played = "";
    const groups = Array.from(row.querySelectorAll<HTMLElement>(".pb-rest"));
    if (flipped && won) {
      // On a phone the groups are taken out of the flow: they stay exactly where they were while they glide in.
      groups.forEach((g, i) => {
        const b = restBoxes.current[i];
        if (!b) return;
        g.style.setProperty("--ox", `${b.x}px`);
        g.style.setProperty("--oy", `${b.y}px`);
        g.style.setProperty("--ow", `${b.w}px`);
        g.style.setProperty("--oh", `${b.h}px`);
      });
    }
    // The groups head for (or come back from) the button where it stands at its smaller size: its old box once won.
    const at = won && before ? before : now;
    if (flipped || !won) {
      for (const g of groups) {
        g.style.setProperty("--dx", `${at.l + at.w / 2 - g.offsetLeft - g.offsetWidth / 2}px`);
        g.style.setProperty("--dy", `${at.t + at.h / 2 - g.offsetTop - g.offsetHeight / 2}px`);
      }
    }
    if (flipped) {
      if (before && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // While its width is animated, the grid keeps the button aligned (centred once won, to the end before), so
        // its layout left moves with the width: start the slide from where the layout puts it at the old width.
        const align = getComputedStyle(button).justifySelf;
        const shift = align === "center" ? (now.w - before.w) / 2 : align === "end" ? now.w - before.w : 0;
        const dx = before.l - (now.l + shift);
        const dw = before.w - now.w;
        if (Math.abs(dx) > 1 || Math.abs(dw) > 1) {
          // The circle keeps its icon centred while it grows: padding, gap and the words all start at nothing.
          // Going back, the same thing plays in reverse: the words fold away as the pill shrinks to the circle.
          const cs = getComputedStyle(button);
          const timing = { duration: 650, delay: won ? 800 : 0, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "backwards" as const };
          if (won) {
            pill.current = { pl: cs.paddingLeft, pr: cs.paddingRight, gap: cs.columnGap, lw: label?.offsetWidth ?? 0 };
            button.animate(
              [
                { translate: `${dx}px 0`, width: `${before.w}px`, paddingLeft: "0px", paddingRight: "0px", columnGap: "0px", overflow: "hidden" },
                { translate: "0 0", width: `${now.w}px`, paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight, columnGap: cs.columnGap, overflow: "hidden" },
              ],
              timing,
            );
            if (label) {
              label.getAnimations().forEach((a) => a.cancel());
              label.animate([{ maxWidth: "0px", opacity: 0 }, { maxWidth: `${label.offsetWidth}px`, opacity: 0, offset: 0.6 }, { maxWidth: `${label.offsetWidth}px`, opacity: 1 }], timing);
            }
          } else {
            const p = pill.current;
            button.dataset.closing = "";
            const shrink = button.animate(
              [
                { translate: `${dx}px 0`, width: `${before.w}px`, paddingLeft: p?.pl ?? "0px", paddingRight: p?.pr ?? "0px", columnGap: p?.gap ?? "0px", overflow: "hidden" },
                { translate: "0 0", width: `${now.w}px`, paddingLeft: "0px", paddingRight: "0px", columnGap: "0px", overflow: "hidden" },
              ],
              timing,
            );
            if (label && p) {
              label.getAnimations().forEach((a) => a.cancel());
              label.animate([{ maxWidth: `${p.lw}px`, opacity: 1 }, { maxWidth: `${p.lw}px`, opacity: 0, offset: 0.4 }, { maxWidth: "0px", opacity: 0 }], timing);
            }
            const done = () => delete button.dataset.closing;
            shrink.onfinish = done;
            shrink.oncancel = done;
          }

        }
      }
    }
    wasWon.current = won;
    againBox.current = now;
    if (!won) restBoxes.current = groups.map((g) => ({ x: g.offsetLeft, y: g.offsetTop, w: g.offsetWidth, h: g.offsetHeight }));
  });

  // The instructions card sits level with the red block's row, over in the words' column.
  const note = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const card = note.current;
    const el = board.current;
    const vault = card?.parentElement;
    if (!card || !el || !vault) return;
    const level = () => {
      const b = el.getBoundingClientRect();
      const scale = b.height / el.offsetHeight || 1;
      const row = b.top + (b.height * (EXIT_ROW + 0.5)) / ROWS;
      card.style.top = `${(row - vault.getBoundingClientRect().top) / scale}px`;
    };
    level();
    const watch = new ResizeObserver(level);
    watch.observe(el);
    watch.observe(vault);
    window.addEventListener("resize", level);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", level);
    };
  }, [won, drop]);

  const hinted = hint && pieces.find((p) => p.id === hint.id);

  return (
    <div className="pb" data-reading={won ? "" : undefined}>
      <div className="pb-side">
        <p className="pb-eyebrow">
          <span>About me</span>
        </p>
        <h2 className="pb-heading">A little about me.</h2>
        <p className="pb-lead">{aboutMe.paragraphs[0]}</p>
        {/* The rest of the story is there from the start, blurred until the puzzle is solved or skipped. */}
        <div className="pb-vault">
          <div className="pb-story" aria-hidden={!won}>
            {[...aboutMe.paragraphs.slice(1), aboutMe.closing].map((t, i) => (
              <p key={t} style={{ "--i": i } as CSSProperties}>
                {t}
              </p>
            ))}
          </div>
          {/* How to unlock the blurred story, on a card in the middle of it. */}
          {!won && (
            <div ref={note} className="pb-note">
              <p>Move the pieces around and slide the arrow block out to make your way through my little world.</p>
            </div>
          )}
        </div>
      </div>

      <div className="pb-main">
          <div className="pb-stack">
            {/* On phones the score sits on the frame's top edge; the one beside the buttons is hidden there. */}
        <dl className="pb-stats pb-stats--top" aria-hidden="true">
          <div>
            <Icon d={ICON.moves} />
            <dt>Moves</dt>
            <dd>{moves}</dd>
          </div>
          <div>
            <Icon d={ICON.best} />
            <dt>Best</dt>
            <dd>{best ?? "—"}</dd>
          </div>
        </dl>
            <div className="pb-frame" data-near={near && !won ? "" : undefined} data-won={won ? "" : undefined} style={{ "--row": EXIT_ROW / ROWS } as CSSProperties}>
              <div
                ref={board}
                className="pb-board"
                data-drop={drop}
                data-won={won ? "" : undefined}
                data-skip={skipped ? "" : undefined}
                role="group"
                aria-label="Sliding puzzle of photos. Clear the way for the arrow block to leave through the gap on the right."
              >
                {/* The gap in the frame. It lives in the board, so it uses the same rows as the pieces and always matches the block's height. */}
                <span className="pb-exit" aria-hidden="true" style={{ "--row": EXIT_ROW / ROWS } as CSSProperties}>
                  <svg viewBox="0 28 40 30" strokeWidth="4" role="img" aria-label="Slide right to escape">
                    <path className="pb-point" d="M8 34l9 9-9 9M20 34l9 9-9 9" />
                  </svg>
                </span>
                {pieces.map((p) => (
                  <PhotoPiece
                    key={p.id}
                    piece={p}
                    pieces={pieces}
                    story={story(pictures[p.id] ?? p.id)}
                    hinted={hint?.id === p.id}
                    hintShift={hint?.id === p.id ? { x: `${(hint.dx / p.w) * 100}%`, y: `${(hint.dy / p.h) * 100}%` } : undefined}
                    out={won && p.id === TARGET}
                    locked={won || drop !== "done"}
                    onMove={move}
                  />
                ))}
                {fill.map((f, i) => (
                  <div
                    key={f.slides[0].src}
                    className="pb-fill"
                    data-open={openFill === i ? "" : undefined}
                    onClick={() => setOpenFill(openFill === i ? null : i)}
                    style={{ left: `${f.left}%`, top: `${f.top}%`, width: `${f.width}%`, height: `${f.height}%`, "--i": i } as CSSProperties}
                    aria-hidden="true"
                  >
                    <div className="pb-face" data-fade={f.slides.length > 1 ? "" : undefined}>
                      <FadeTile slides={f.slides} at={turns(f.slides, i)} />
                    </div>
                  </div>
                ))}
                {hinted && (
                  <span
                    className="pb-ghost"
                    data-dir={hint.dx > 0 ? "right" : hint.dx < 0 ? "left" : hint.dy > 0 ? "down" : "up"}
                    aria-hidden="true"
                    style={place(hinted, hint.dx, hint.dy)}
                  >
                    <b className="pb-tip">
                      {hint.dx > 0 ? "→" : hint.dx < 0 ? "←" : hint.dy > 0 ? "↓" : "↑"} {Math.abs(hint.dx + hint.dy)}
                    </b>
                  </span>
                )}
                {won && (
                  <div className="pb-win">
                    <div className="pb-spark" aria-hidden="true">
                      {Array.from({ length: 8 }, (_, i) => (
                        <i key={i} style={{ rotate: `${i * 45}deg` }}>
                          <b>★</b>
                        </i>
                      ))}
                    </div>
                    <h3>Little Secrets Unlocked</h3>
                    <p>Every picture has a little story behind it. Go ahead, explore them.</p>
                  </div>
                )}
              </div>
            </div>

            {/* "Play again" stays in the middle; Skip sits to its left, Hint and the score to its right. */}
            <div ref={controls} className="pb-controls" data-won={won ? "" : undefined}>
              <div className="pb-rest" data-at="left" inert={won}>
                <button type="button" className="pb-btn pb-skip" onClick={() => setSkipped(true)}>
                  Skip &amp; read more
                </button>
              </div>
              <button ref={again} type="button" className="pb-btn pb-again" aria-label="Play again" onClick={reset} disabled={!moves && !skipped}>
                <Icon d={ICON.reset} /> <span className="pb-label">Play again</span>
              </button>
              <div className="pb-rest" data-at="right" inert={won}>
                <button
                  type="button"
                  className="pb-btn"
                  aria-label="Hint"
                  onClick={() => setHint(solve(pieces)?.[0] ?? null)}
                  disabled={won || drop !== "done"}
                >
                  <Icon d={ICON.hint} /> <span className="pb-label">Hint</span>
                </button>
                <dl className="pb-stats">
                  <div>
                    <Icon d={ICON.moves} />
                    <dt>Moves</dt>
                    <dd data-stat="moves">{moves}</dd>
                  </div>
                  <div>
                    <Icon d={ICON.best} />
                    <dt>Best</dt>
                    <dd>{best ?? "—"}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {won
          ? "Little secrets unlocked."
          : hint
            ? `Hint: move ${story(pictures[hint.id] ?? hint.id)?.title ?? "the arrow block"} ${hint.dx > 0 ? "right" : hint.dx < 0 ? "left" : hint.dy > 0 ? "down" : "up"} by ${Math.abs(hint.dx + hint.dy)}.`
            : ""}
      </p>
    </div>
  );
}
