import gsap from "gsap";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { aboutMe } from "../data/content";
import { SlidingPuzzle } from "./puzzle/SlidingPuzzle";
import { useSlidingPuzzle } from "./puzzle/useSlidingPuzzle";
import { STORIES, type Story } from "./stories";
import "./about.css";
import "./bento.css";

/**
 * The About gallery: an asymmetrical bento of nine stories. Stories with more than one picture are
 * carousels (arrows, dots, swipe or drag, and a slow autoplay that stops while you interact).
 */
function Card({
  story,
  index,
  grow,
  onRatio,
}: {
  story: Story;
  index: number;
  grow: number;
  onRatio: (id: string, r: number) => void;
}) {
  const { slides } = story;
  const many = slides.length > 1;
  const [at, setAt] = useState(0);
  // The picture the layout follows. It only moves when the Next button is pressed, so dots, arrow keys
  // and swipes change the picture without the board shifting.
  const [shape, setShape] = useState(0);
  const [drag, setDrag] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const [ratios, setRatios] = useState<number[]>([]);
  const start = useRef<{ x: number; id: number } | null>(null);
  const moved = useRef(false);

  // Each picture's own proportions. The tile's height follows the picture on show, and the tiles
  // above and below it in its column give way as it changes.
  useEffect(() => {
    let live = true;
    slides.forEach(({ src }, i) => {
      const img = new Image();
      img.onload = () =>
        live &&
        setRatios((r) => {
          const next = [...r];
          next[i] = img.naturalWidth / img.naturalHeight;
          return next;
        });
      img.src = src;
    });
    return () => {
      live = false;
    };
  }, [slides]);
  const ratio = Math.min(
    Math.max(slides[shape].shape ?? ratios[shape] ?? 0.75, 0.5),
    1.6,
  );
  // Tell the board which proportions are on show, so the columns can widen and narrow with them.
  const known = slides[shape].shape ?? ratios[shape];
  useEffect(() => {
    if (known) onRatio(story.id, ratio);
  }, [onRatio, story.id, ratio, known]);

  const go = useCallback(
    (to: number) => setAt((to + slides.length) % slides.length),
    [slides.length],
  );

  const slide = slides[at];
  const title = slide.title ?? story.title;
  const quote = slide.quote ?? story.quote;

  const down = (e: React.PointerEvent) => {
    if (!many || (e.pointerType === "mouse" && e.button !== 0)) return;
    start.current = { x: e.clientX, id: e.pointerId };
    moved.current = false;
  };
  const move = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (!moved.current && Math.abs(dx) > 6) {
      moved.current = true;
      view.current?.setPointerCapture(s.id);
    }
    if (moved.current) setDrag(dx);
  };
  const up = () => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const w = view.current?.clientWidth ?? 300;
    if (moved.current && Math.abs(drag) > Math.min(60, w * 0.18))
      go(at + (drag < 0 ? 1 : -1));
    setDrag(0);
  };

  const key = (e: React.KeyboardEvent) => {
    if (!many) return;
    if (e.key === "ArrowRight") go(at + 1);
    if (e.key === "ArrowLeft") go(at - 1);
  };

  return (
    <section
      className="bn-card"
      style={{ flexGrow: grow, ["--i" as string]: index }}
      aria-roledescription={many ? "carousel" : undefined}
      aria-label={story.title}
      tabIndex={many ? 0 : undefined}
      onKeyDown={key}
    >
      <div
        ref={view}
        className="bn-view"
        data-drag={drag !== 0 ? "" : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {slides.map((s, i) => (
          <img
            key={s.src}
            className="bn-pic"
            data-on={i === at ? "" : undefined}
            src={s.src}
            alt={s.title ?? story.title}
            draggable={false}
            aria-hidden={i !== at}
            style={{ objectPosition: s.at }}
          />
        ))}
      </div>

      <div className="bn-cap">
        <span className="bn-title">{title}</span>
        <span className="bn-quote">{quote}</span>
      </div>

      {many && (
        <>
          <button
            type="button"
            className="bn-arrow bn-prev"
            aria-label="Previous photo"
            onClick={() => go(at - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="bn-arrow bn-next"
            aria-label="Next photo"
            onClick={() => {
              go(at + 1);
              setShape((at + 1) % slides.length);
            }}
          >
            ›
          </button>
          <div
            className="bn-dots"
            role="tablist"
            aria-label={`${story.title} photos`}
          >
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={i === at}
                aria-label={`Photo ${i + 1}`}
                data-on={i === at ? "" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/**
 * The board is a row of columns, each a stack of tiles. A picture shown whole at its own proportions
 * makes a column of a certain width for the board's height, so how the stories are split into
 * columns decides how well the board's shape suits the pictures. The split whose natural shape is
 * closest to the box's is used, which keeps every picture's crop small. Within a stack, tiles
 * alternate a little taller and shorter, so the rows don't line up from column to column.
 */
// Work & Wins sits under the words, so the board is split among the rest.
const SIDE = "g";
const ORDER = STORIES.map((s) => s.id).filter((id) => id !== SIDE);

function split(
  ratios: Record<string, number>,
  boxRatio: number,
  gap = 0.004,
): number[] {
  const n = ORDER.length;
  let best: number[] = [n];
  let bestScore = Infinity;
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const groups: number[] = [];
    let run = 1;
    for (let i = 0; i < n - 1; i++) {
      if (mask & (1 << i)) {
        groups.push(run);
        run = 1;
      } else run++;
    }
    groups.push(run);
    let at = 0;
    let wide = 0; // the board's width over its height, if every picture is shown whole
    let small = Infinity; // the smallest and largest tile, for a board height of one
    let large = 0;
    for (const g of groups) {
      const ids = ORDER.slice(at, at + g);
      const inv = ids.reduce((t, id) => t + 1 / (ratios[id] ?? 0.75), 0);
      wide += 1 / inv;
      ids.forEach((id) => {
        const area = (1 / inv) ** 2 / (ratios[id] ?? 0.75);
        small = Math.min(small, area);
        large = Math.max(large, area);
      });
      at += g;
    }
    wide += (groups.length - 1) * gap;
    // Closest to the box's shape; a little for unevenness, and against crowded columns.
    const distinct = new Set(groups).size;
    // No tile should dwarf another, or be too small to read.
    const score =
      1.4 * Math.abs(Math.log(wide / boxRatio)) +
      0.3 * Math.log(large / small) -
      0.03 * Math.min(distinct, 3);
    if (score < bestScore) {
      bestScore = score;
      best = groups;
    }
  }
  return best;
}

export function AboutBento() {
  const root = useRef<HTMLDivElement>(null);
  // Kept here so a game in progress survives the columns being dealt again on a resize.
  const game = useSlidingPuzzle();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [natural, setNatural] = useState<Record<string, number>>({});
  const [shown, setShown] = useState<Record<string, number>>({});
  const onRatio = useCallback(
    (id: string, r: number) =>
      setShown((m) => (m[id] === r ? m : { ...m, [id]: r })),
    [],
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The first picture of each story, as the board starts out.
  useEffect(() => {
    let live = true;
    STORIES.forEach((s) => {
      const img = new Image();
      img.onload = () =>
        live &&
        setNatural((r) => ({
          ...r,
          [s.id]: img.naturalWidth / img.naturalHeight,
        }));
      img.src = s.slides[0].src;
    });
    return () => {
      live = false;
    };
  }, []);

  const ready = box.w > 0 && ORDER.every((id) => natural[id]);
  // Chosen from the opening pictures only, so the columns don't reshuffle as carousels turn.
  const groups = useMemo(
    () => (ready ? split(natural, box.w / box.h) : []),
    [ready, natural, box.w, box.h],
  );

  // The tiles fall in like Tetris blocks and lock, bottom of each column first. Once, when the board
  // comes into view; a small button replays it.
  const [drop, setDrop] = useState<"wait" | "run" | "done">("wait");
  const play = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
    if (drop !== "wait" || groups.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrop("done");
      return;
    }
    // On the home page the section fades in as you scroll to it; wait until it has.
    const seen = () => {
      const el = root.current;
      if (!el) return false;
      let opacity = 1;
      for (
        let n: HTMLElement | null = el;
        n && n !== document.body;
        n = n.parentElement
      )
        opacity *= Number(getComputedStyle(n).opacity);
      const r = el.getBoundingClientRect();
      return (
        opacity > 0.95 &&
        r.top < window.innerHeight * 0.75 &&
        r.bottom > window.innerHeight * 0.25
      );
    };
    if (seen()) {
      setDrop("run");
      return;
    }
    const t = window.setInterval(
      () => seen() && (window.clearInterval(t), setDrop("run")),
      150,
    );
    return () => window.clearInterval(t);
  }, [drop, groups.length]);

  useLayoutEffect(() => {
    const el = root.current;
    if (drop !== "run" || !el) return;
    const tl = gsap.timeline({ onComplete: () => setDrop("done") });
    // One block at a time, the foot of every column first. Each drops from near the middle of the
    // of the page, in whole steps, sliding left or right along the way to its place, then locks.
    const blocks: { card: HTMLElement; k: number; r: number }[] = [];
    el.querySelectorAll<HTMLElement>(".bn-col").forEach((col) => {
      const cards = [...col.querySelectorAll<HTMLElement>(".bn-card")];
      cards.forEach((card, j) =>
        blocks.push({ card, k: cards.length - 1 - j, r: Math.random() }),
      );
    });
    blocks.sort((a, b) => a.k - b.k || a.r - b.r);
    blocks.forEach(({ card }, i) => {
      const r = card.getBoundingClientRect();
      // From above the top of the page, in the middle of it.
      const rise = Math.max(r.bottom, 0) + 24;
      const spawn = window.innerWidth / 2;
      const dx = spawn - (r.left + r.width / 2);
      const fall = Math.max(6, Math.round(rise / 60));
      const slide = Math.max(2, Math.round(Math.abs(dx) / 70));
      const at = i * 0.72;
      const drop = 0.4 + fall * 0.03;
      tl.set(card, { opacity: 1 }, at);
      tl.fromTo(
        card,
        { y: -rise },
        { y: 0, duration: drop, ease: `steps(${fall})` },
        at,
      );
      tl.fromTo(
        card,
        { x: dx },
        { x: 0, duration: drop * 0.75, ease: `steps(${slide})` },
        at + drop * 0.1,
      );
      tl.fromTo(
        card,
        { scaleY: 0.96, transformOrigin: "50% 100%" },
        {
          scaleY: 1,
          duration: 0.3,
          ease: "back.out(3)",
          clearProps: "transform",
        },
        at + drop,
      );
      tl.fromTo(
        card,
        { "--lock": 1 },
        { "--lock": 0, duration: 0.5, ease: "power1.out" },
        at + drop,
      );
    });
    play.current = tl;
    return () => {
      tl.kill();
      gsap.set(el.querySelectorAll(".bn-card"), {
        clearProps: "transform,opacity,--lock",
      });
    };
  }, [drop]);

  const ratio = (id: string) =>
    Math.min(Math.max(shown[id] ?? natural[id] ?? 0.75, 0.5), 1.6);
  const byId = (id: string) => STORIES.findIndex((s) => s.id === id);

  let at = 0;
  const columns = groups.map((g, c) => {
    const ids = ORDER.slice(at, at + g);
    at += g;
    // Tiles in a stack take height from their pictures, a little taller and shorter in turn.
    const tall = ids.map((_, j) =>
      g < 2 ? 1 : (c + j) % 2 === 0 ? 1.08 : 0.93,
    );
    const heights = ids.map((id, j) => tall[j] / ratio(id));
    const sum = heights.reduce((t, x) => t + x, 0);
    return { ids, heights, sum, wide: 1 / sum };
  });
  const wideTotal = columns.reduce((t, c) => t + c.wide, 0);

  return (
    <div className="bn-wrap">
      {/* The two columns on the left are for words. */}
      <aside className="bn-text" data-lenis-prevent>
        <div className="bn-copy">
          {aboutMe.paragraphs.map((t) => (
            <p className="bn-body" key={t}>
              {t}
            </p>
          ))}
          <p className="bn-closing">{aboutMe.closing}</p>
        </div>
        <div className="bn-side">
          <Card
            story={STORIES[byId(SIDE)]}
            index={byId(SIDE)}
            grow={1}
            onRatio={onRatio}
          />
        </div>
      </aside>
      <div ref={root} className="bn-grid" data-drop={drop}>
        {columns.map((col, c) => (
          <div
            className="bn-node bn-col"
            key={c}
            style={{ flexGrow: col.wide / wideTotal }}
          >
            {col.ids.map((id, j) => (
              <Fragment key={id}>
                <Card
                  story={STORIES[byId(id)]}
                  index={byId(id)}
                  grow={col.heights[j] / col.sum}
                  onRatio={onRatio}
                />
                {/* The game has the middle of the board, set apart by the same gap. */}
                {c === Math.floor((columns.length - 1) / 2) &&
                  j === Math.ceil(col.ids.length / 2) - 1 && (
                    <div className="bn-card bn-game">
                      <SlidingPuzzle game={game} />
                    </div>
                  )}
              </Fragment>
            ))}
          </div>
        ))}
        <button
          type="button"
          className="bn-replay"
          aria-label="Drop the pieces again"
          disabled={drop !== "done"}
          onClick={() => setDrop("run")}
        >
          ↻
        </button>
      </div>
    </div>
  );
}
