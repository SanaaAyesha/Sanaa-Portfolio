import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { layoutBoard, piecePath } from './piecePath'
import './about.css'

/**
 * Nine pictures as puzzle pieces. They start out floating about the box, each a bitten-out piece
 * drifting at its own tilt. Click, and every piece morphs into its tile and hops into place; the
 * tiles are rows that fill the box (no scrolling), each picture at its own proportions and never
 * cropped, with its title over the foot of the picture. Once they are home, hovering (or focusing,
 * or touching) a picture lifts it, shows its line and steps the others back.
 */
interface Tile {
  /** The tile's title (a line break in it is only a hint). */
  text: string
  /** The line under it. */
  meta: string
  image: string
}

const TILES: Tile[] = [
  { text: 'Ice Cream Paglu 🍦', meta: '"All my bad moods have one-stop solution: ICE CREAM!"', image: '/about/icecream.jpg' },
  { text: 'Soft Spot for Little Paws 🐾', meta: '"Har gali ka kutta aur billi mujhe jaanta hai."', image: '/about/paws.jpg' },
  { text: 'Always Ready for\nGhumi Ghumi 🌍', meta: '"Bas destination batao, packing shuru!"', image: '/about/ghumi.jpg' },
  { text: 'Foodie Dil Se 🍰', meta: '"Feed me good food to unlock my happiest version."', image: '/about/foodie.jpg' },
  { text: 'Shuru Mein Shaant,\nBaad Mein Kaand! 🤭', meta: '"Ek baar comfortable ho gayi toh mute button dhoondte reh jaoge!"', image: '/about/shuru.jpg' },
  { text: 'Court Pe No Chill! 🏸', meta: '"Badminton is one of my favourite ways to switch off."', image: '/about/badminton.jpg' },
  { text: 'Chhoti Chhoti\nKhushiyan ✨', meta: '"Big plans are nice, but little things make me happiest."', image: '/about/khushiyan.jpg' },
  { text: 'Randomly\nObservant 👀', meta: '"Can\'t help noticing the tiniest things. Kuch bhi meri nazar se nahi bachta!"', image: '/about/observant.jpg' },
  { text: 'Memory Lane\nEnthusiast 📸', meta: '"Har moment ki photo chahiye. Baad mein nostalgia bhi toh karna hai!"', image: '/about/memory.jpg' },
]

type Phase = 'float' | 'assembling' | 'done'

/** A steady pseudo-random number in [0, 1) for piece `i`, stream `k`. */
const rnd = (i: number, k: number) => (((Math.sin((i + 1) * 91.7 + k * 37.3) * 43758.5453) % 1) + 1) % 1

export function AboutBoard() {
  const grid = useRef<HTMLDivElement>(null)
  const tiles = useRef<(HTMLElement | null)[]>([])
  const hops = useRef<(HTMLElement | null)[]>([])
  const faces = useRef<(HTMLElement | null)[]>([])
  const [phase, setPhase] = useState<Phase>('float')
  const [active, setActive] = useState<number | null>(null)
  // The piece that is bouncing and asking to be clicked just now.
  const [nudge, setNudge] = useState<number | null>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  // Each picture's own proportions (width ÷ height), read from the pictures once they load.
  const [aspects, setAspects] = useState<number[]>(() => TILES.map(() => 0.75))

  useEffect(() => {
    let alive = true
    TILES.forEach((t, i) => {
      const img = new Image()
      img.onload = () => {
        if (!alive || !img.naturalHeight) return
        const a = img.naturalWidth / img.naturalHeight
        setAspects((prev) => {
          if (Math.abs(prev[i] - a) < 1e-4) return prev
          const next = prev.slice()
          next[i] = a
          return next
        })
      }
      img.src = t.image
    })
    return () => {
      alive = false
    }
  }, [])

  useLayoutEffect(() => {
    const g = grid.current
    if (!g) return
    const measure = () => setBox({ w: g.clientWidth, h: g.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(g)
    return () => ro.disconnect()
  }, [])

  // Pictures of one shape go side by side, the widest shape first, so the tiles in a row match in size.
  const order = useMemo(
    () =>
      TILES.map((_, i) => i).sort((a, b) => Math.round(aspects[b] * 20) - Math.round(aspects[a] * 20) || a - b),
    [aspects],
  )
  const items = useMemo(() => order.map((i) => TILES[i]), [order])
  const gap = box.w < 600 ? 3 : 5
  // The pictures keep a margin inside the frame.
  const inset = box.w < 600 ? 6 : 10
  const board = useMemo(() => {
    const b = layoutBoard(order.map((i) => aspects[i]), box.w - 2 * inset, box.h - 2 * inset, gap)
    return { rects: b.rects.map((r) => ({ ...r, x: r.x + inset, y: r.y + inset })) }
  }, [order, aspects, box, gap, inset])
  const ready = board.rects.length === items.length
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // How deep a floating piece's bites and tabs are (a plain tile has none).
  const bite = (i: number) => (phase === 'done' ? 0 : Math.min(board.rects[i].w, board.rects[i].h) * 0.16)
  // Room around a tile for its tabs to stick out into.
  const room = (i: number) => Math.ceil(Math.min(board.rects[i].w, board.rects[i].h) * 0.16 * 1.5) + 2

  // Floating: every piece is lifted off its tile, set down somewhere about the box at its own tilt,
  // and left to drift.
  useLayoutEffect(() => {
    if (!ready || phase !== 'float') return
    const cols = Math.ceil(Math.sqrt(items.length))
    const rows = Math.ceil(items.length / cols)
    // Each piece gets its own cell of the box (in a shuffled order), jittered within it.
    const cells = items.map((_, i) => i).sort((a, b) => rnd(a, 9) - rnd(b, 9))
    const drift: gsap.core.Tween[] = []
    let alive = true
    let queue: number[] = []
    // From time to time a piece sets off for another spot, anywhere in the box, tilting as it goes.
    // The spots keep clear of the edges so the whole piece stays in view.
    const wander = (i: number, s: number) => {
      if (!alive) return
      const r = board.rects[i]
      const hw = ((r.w * 0.94 + r.h * 0.34) / 2) * s + room(i) * s + 14
      const hh = ((r.w * 0.34 + r.h * 0.94) / 2) * s + room(i) * s + 14
      // The next region of the box comes off a shuffled list shared by all the pieces, so between them
      // they cover every part of it instead of bunching up.
      if (!queue.length) queue = Array.from({ length: cols * rows }, (_, n) => n).sort(() => Math.random() - 0.5)
      const cell = queue.pop()!
      const cx = Math.min(Math.max(((cell % cols) + 0.1 + 0.8 * Math.random()) * (box.w / cols), hw), Math.max(hw, box.w - hw))
      const cy = Math.min(Math.max((Math.floor(cell / cols) + 0.1 + 0.8 * Math.random()) * (box.h / rows), hh), Math.max(hh, box.h - hh))
      drift.push(
        gsap.to(tiles.current[i], {
          x: cx - (r.x + r.w / 2),
          y: cy - (r.y + r.h / 2),
          rotation: (Math.random() - 0.5) * 30,
          duration: 14 + Math.random() * 8,
          ease: 'sine.inOut',
          onComplete: () => wander(i, s),
        }),
      )
    }
    items.forEach((_, i) => {
      const r = board.rects[i]
      const cell = cells[i]
      const rot = (rnd(i, 3) - 0.5) * 36
      const s = 0.62 + 0.2 * rnd(i, 4)
      // Keep the whole tilted piece inside the box.
      const a = (Math.abs(rot) * Math.PI) / 180
      const hw = ((r.w * Math.cos(a) + r.h * Math.sin(a)) / 2) * s
      const hh = ((r.w * Math.sin(a) + r.h * Math.cos(a)) / 2) * s
      const cx = Math.min(Math.max(((cell % cols) + 0.2 + 0.6 * rnd(i, 1)) * (box.w / cols), hw + 52), box.w - hw - 52)
      const cy = Math.min(Math.max((Math.floor(cell / cols) + 0.2 + 0.6 * rnd(i, 2)) * (box.h / rows), hh + 52), box.h - hh - 52)
      gsap.set(tiles.current[i], { x: cx - (r.x + r.w / 2), y: cy - (r.y + r.h / 2), rotation: rot, scale: s })
      gsap.set(hops.current[i], { x: 0, y: 0, rotation: 0 })
      if (!reduced) {
        // A small bob of its own, on top of the wandering.
        drift.push(
          gsap.to(hops.current[i], {
            x: (rnd(i, 5) - 0.5) * 30,
            y: (rnd(i, 6) - 0.5) * 30,
            rotation: (rnd(i, 7) - 0.5) * 8,
            duration: 4.5 + 3 * rnd(i, 8),
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          }),
        )
        wander(i, s)
      }
    })
    return () => {
      alive = false
      drift.forEach((t) => t.kill())
    }
  }, [ready, phase, board, items, box, reduced])

  // While the pieces float, now and then one of them (picked at random) bounces, goes dark and says
  // "click me", then settles back.
  useEffect(() => {
    if (!ready || phase !== 'float') {
      setNudge(null)
      return
    }
    let last = -1
    let off = 0
    const show = () => {
      let i = Math.floor(Math.random() * items.length)
      if (i === last) i = (i + 1) % items.length
      last = i
      setNudge(i)
      window.clearTimeout(off)
      off = window.setTimeout(() => setNudge(null), 2400)
    }
    const first = window.setTimeout(show, 1200)
    const every = window.setInterval(show, 4200)
    return () => {
      window.clearTimeout(first)
      window.clearTimeout(off)
      window.clearInterval(every)
      setNudge(null)
    }
  }, [ready, phase, items.length])

  // Click: every piece morphs into its tile and hops home, one after another.
  const assemble = () => {
    if (!ready || phase !== 'float') return
    setPhase('assembling')
    const els = [...tiles.current, ...hops.current, ...faces.current].filter(Boolean)
    gsap.killTweensOf(els)
    if (reduced) {
      gsap.set(els, { clearProps: 'transform' })
      setPhase('done')
      return
    }
    const tl = gsap.timeline({ onComplete: () => setPhase('done') })
    items.forEach((_, i) => {
      const r = board.rects[i]
      const start = i * 0.09
      const jump = Math.max(46, r.h * 0.3)
      const o = { d: bite(i) }
      // Across, straightening up and growing to size.
      tl.to(tiles.current[i], { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.05, ease: 'power3.inOut' }, start)
      // Up, then down onto its place with a little bounce.
      tl.to(hops.current[i], { x: 0, rotation: 0, duration: 0.9, ease: 'power2.inOut' }, start)
      tl.to(hops.current[i], { y: -jump, duration: 0.42, ease: 'power2.out' }, start)
      tl.to(hops.current[i], { y: 0, duration: 0.7, ease: 'bounce.out' }, start + 0.42)
      // Its bites fill in, so the piece becomes the tile.
      tl.to(
        o,
        {
          d: 0,
          duration: 0.85,
          ease: 'power2.inOut',
          onUpdate: () => {
            const f = faces.current[i]
            if (f) f.style.clipPath = `path('${piecePath(r.w, r.h, o.d, i, room(i))}')`
          },
        },
        start + 0.3,
      )
      // The landing.
      tl.fromTo(faces.current[i], { scaleY: 0.95 }, { scaleY: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)', transformOrigin: '50% 100%' }, start + 0.95)
    })
  }

  const done = phase === 'done'
  return (
    <div
      ref={grid}
      className="ab-grid"
      data-phase={phase}
      data-active={active ?? undefined}
      onClick={assemble}
      onPointerLeave={() => setActive(null)}
      onTouchEnd={() => setActive(null)}
    >
      {ready && board.rects.length > 0 && (
        <div
          className="ab-frame"
          style={{
            left: Math.min(...board.rects.map((r) => r.x)) - gap,
            top: Math.min(...board.rects.map((r) => r.y)) - gap,
            width: Math.max(...board.rects.map((r) => r.x + r.w)) - Math.min(...board.rects.map((r) => r.x)) + 2 * gap,
            height: Math.max(...board.rects.map((r) => r.y + r.h)) - Math.min(...board.rects.map((r) => r.y)) + 2 * gap,
          }}
        />
      )}
      {ready && items.map((t, i) => {
        const r = board.rects[i]
        return (
          <figure
            key={t.text}
            ref={(el) => void (tiles.current[i] = el)}
            className="ab-tile"
            data-on={done && active === i ? '' : undefined}
            data-nudge={phase === 'float' && nudge === i ? '' : undefined}
            tabIndex={0}
            aria-label={phase === 'float' ? `${t.text.replace('\n', ' ')}. Click to piece the puzzle together.` : undefined}
            style={{ left: r.x, top: r.y, width: r.w, height: r.h, ['--pad' as string]: `${room(i)}px`, zIndex: phase === 'float' ? (nudge === i ? 9 : 1 + Math.floor(rnd(i, 10) * 5)) : undefined }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), assemble())}
            onPointerEnter={() => done && setActive(i)}
            onFocus={() => done && setActive(i)}
            onBlur={() => setActive(null)}
            onTouchStart={() => done && setActive(i)}
          >
            <div ref={(el) => void (hops.current[i] = el)} className="ab-hop">
              <div
                ref={(el) => void (faces.current[i] = el)}
                className="ab-face"
                style={{
                  // The picture sits at its exact size in the middle; a stretched copy underneath
                  // fills any tab that sticks out past it.
                  backgroundImage: `url(${t.image}), url(${t.image})`,
                  backgroundSize: `${r.w}px ${r.h}px, 100% 100%`,
                  backgroundPosition: `${room(i)}px ${room(i)}px, 0 0`,
                  clipPath: `path('${piecePath(r.w, r.h, bite(i), i, room(i))}')`,
                }}
              >
                <span className="ab-nudge" aria-hidden>
                  <span>
                    click
                    <br />
                    me
                  </span>
                </span>
                <figcaption className="ab-cap">
                  <h2 className="ab-text">{t.text.replace('\n', ' ')}</h2>
                  <span className="ab-meta">{t.meta}</span>
                </figcaption>
              </div>
            </div>
          </figure>
        )
      })}
    </div>
  )
}
