import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { leaveCaseStudy } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { layoutBoard, rectPath } from './piecePath'
import './about.css'

/**
 * Nine tiles, laid out in rows that fill the window (no scrolling) so that every picture keeps its
 * own proportions and the tiles fit one another. Hovering (or focusing, or touching) a tile opens a window onto its picture:
 * a layer of pictures sits behind the text, clipped to the tile that is active, so the
 * picture appears only inside that tile and the window glides to the next.
 * Each tile is one thing about the person.
 */
interface Tile {
  /** The tile's title. */
  text: string
  /** The line under it. */
  meta: string
  image: string
}

const TILES: Tile[] = [
  { text: 'Ice Cream Paglu 🍦', meta: '"All my bad moods have one-stop solution: ICE CREAM!"', image: '/about/icecream.png' },
  { text: 'Soft Spot for Little Paws 🐾', meta: '"Har gali ka kutta aur billi mujhe jaanta hai."', image: '/about/paws.jpg' },
  { text: 'Always Ready for\nGhumi Ghumi 🌍', meta: '"Bas destination batao, packing shuru!"', image: '/about/ghumi.jpg' },
  { text: 'Foodie Dil Se 🍰', meta: '"Feed me good food to unlock my happiest version."', image: '/about/foodie.jpg' },
  { text: 'Shuru Mein Shaant,\nBaad Mein Kaand! 🤭', meta: '"Ek baar comfortable ho gayi toh mute button dhoondte reh jaoge!"', image: '/about/shuru.jpg' },
  { text: 'Court Pe No Chill! 🏸', meta: '"Badminton is one of my favourite ways to switch off."', image: '/about/badminton.jpg' },
  { text: 'Chhoti Chhoti\nKhushiyan ✨', meta: '"Big plans are nice, but little things make me happiest."', image: '/about/khushiyan.jpg' },
  { text: 'Randomly\nObservant 👀', meta: '"Can\'t help noticing the tiniest things. Kuch bhi meri nazar se nahi bachta!"', image: '/about/observant.png' },
  { text: 'Memory Lane\nEnthusiast 📸', meta: '"Har moment ki photo chahiye. Baad mein nostalgia bhi toh karna hai!"', image: '/about/memory.png' },
]

// Tiles that sit lower on the board than their shape alone would put them (the two-line titles).
const LAST = new Set([2, 4, 8])

export default function AboutPage() {
  const page = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  // Each picture's own proportions (width ÷ height), read from the pictures once they load.
  const [aspects, setAspects] = useState<number[]>(() => TILES.map(() => 0.75))
  // The piece the window last showed.
  const [shape, setShape] = useState(0)
  // The first opening jumps to its tile; after that the window glides from tile to tile.
  const [warm, setWarm] = useState(false)

  useEffect(() => {
    const release = lockScroll()
    const html = document.documentElement
    const prev = html.style.overflow
    const title = document.title
    html.style.overflow = 'hidden'
    document.title = 'About · Sanaa Ayesha'
    page.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leaveCaseStudy()
    window.addEventListener('keydown', onKey)
    return () => {
      release()
      html.style.overflow = prev
      document.title = title
      window.removeEventListener('keydown', onKey)
    }
  }, [])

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
      TILES.map((_, i) => i).sort((a, b) => {
        const ga = Math.round(aspects[a] * 20)
        const gb = Math.round(aspects[b] * 20)
        return gb - ga || Number(LAST.has(a)) - Number(LAST.has(b)) || a - b
      }),
    [aspects],
  )
  const items = useMemo(() => order.map((i) => TILES[i]), [order])
  const board = useMemo(() => layoutBoard(order.map((i) => aspects[i]), box.w, box.h), [order, aspects, box])

  const open = (i: number) => {
    setShape(i)
    setActive(i)
    if (active === null) requestAnimationFrame(() => requestAnimationFrame(() => setWarm(true)))
  }
  const close = () => {
    setActive(null)
    setWarm(false)
  }

  const ready = board.rects.length === items.length
  const clip = ready ? `path('${rectPath(board.rects[shape])}')` : 'none'

  return (
    <div ref={page} className="ab" tabIndex={-1} role="document" aria-label="About" data-lenis-prevent>
      <header className="ab-top">
        <button type="button" className="ab-back" onClick={leaveCaseStudy}>
          <span aria-hidden>←</span> Back to projects
        </button>
        <p className="ab-top-title">About</p>
      </header>

      <div className="ab-body">
        <div ref={grid} className="ab-grid" data-active={active ?? undefined} onPointerLeave={close} onTouchEnd={close}>
          <div className="ab-layer" data-warm={warm || undefined} style={{ clipPath: clip, opacity: active === null ? 0 : 1 }} aria-hidden>
            {ready && items.map((t, i) => {
              const r = board.rects[i]
              return (
                <div key={t.text} className="ab-pic" style={{ zIndex: i === shape ? 2 : 1 }}>
                  {/* The picture, at its own proportions. */}
                  <span className="ab-img" style={{ left: r.x, top: r.y, width: r.w, height: r.h, backgroundImage: `url(${t.image})` } as CSSProperties} />
                </div>
              )
            })}
          </div>

          {/* The lines between the tiles. */}
          <svg className="ab-lines" width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden>
            {ready && items.map((t, i) => <path key={t.text} d={rectPath(board.rects[i])} />)}
          </svg>

          {ready && items.map((t, i) => {
            const r = board.rects[i]
            return (
              <div
                key={t.text}
                className="ab-tile"
                data-on={active === i ? '' : undefined}
                tabIndex={0}
                style={{ left: r.x, top: r.y, width: r.w, height: r.h }}
                onPointerEnter={() => open(i)}
                onFocus={() => open(i)}
                onBlur={close}
                onTouchStart={() => open(i)}
              >
                <h2 className="ab-text" style={{ ['--n' as string]: Math.max(...t.text.split('\n').map((l) => l.length)) }}>{t.text}</h2>
                <span className="ab-meta">{t.meta}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
