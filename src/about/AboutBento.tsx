import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './about.css'
import './bento.css'

/**
 * The About gallery: an asymmetrical bento of nine stories. Stories with more than one picture are
 * carousels (arrows, dots, swipe or drag, and a slow autoplay that stops while you interact).
 */
interface Slide {
  src: string
  /** Where the picture sits when the tile crops it, as a CSS object-position. */
  at?: string
  /** The shape its tile takes while it is on show (width over height); defaults to the picture's own. */
  shape?: number
  /** A caption for this picture when it differs from its story's. */
  title?: string
  quote?: string
}
interface Story {
  id: string
  title: string
  quote: string
  slides: Slide[]
}

const STORIES: Story[] = [
  { id: 'a', title: 'Shuru Mein Shaant, Baad Mein Kaand! 🤭', quote: '"Ek baar comfortable ho gayi toh mute button dhoondte reh jaoge!"', slides: [{ src: '/about/shuru.jpg', at: '50% 30%' }] },
  {
    id: 'b',
    title: 'Soft Spot for Little Paws 🐾',
    quote: '"Har gali ka kutta aur billi mujhe jaanta hai."',
    slides: [
      { src: '/about/paws.jpg', at: '62% 62%' },
      { src: '/about/cat.jpg', at: '50% 50%' },
    ],
  },
  {
    id: 'c',
    title: 'Always Ready for Ghumi Ghumi 🌍',
    quote: '"Bas destination batao, packing shuru!"',
    slides: [
      { src: '/about/ghumi.jpg', at: '50% 60%' },
      { src: '/about/memory.jpg', at: '50% 55%', shape: 0.62, title: 'Memory Lane Enthusiast 📸', quote: '"Har moment ki photo chahiye. Baad mein nostalgia bhi toh karna hai!"' },
      { src: '/about/khushiyan.jpg', at: '50% 40%' },
    ],
  },
  {
    id: 'd',
    title: 'Foodie Dil Se 🍰',
    quote: '"Feed me good food to unlock my happiest version."',
    slides: [
      { src: '/about/foodie.jpg', at: '50% 40%' },
      { src: '/about/food.jpg', at: '50% 70%', shape: 1 },
    ],
  },
  {
    id: 'e',
    title: 'Ice Cream Paglu 🍦',
    quote: '"All my bad moods have one-stop solution: ICE CREAM!"',
    slides: [
      { src: '/about/icecream.jpg', at: '50% 62%' },
      { src: '/about/icecream2.jpg', at: '50% 60%', shape: 0.62 },
    ],
  },
  { id: 'f', title: 'Court Pe No Chill! 🏸', quote: '"Badminton is one of my favourite ways to switch off."', slides: [{ src: '/about/badminton.jpg', at: '50% 45%' }] },
  {
    id: 'g',
    title: 'Work & Wins 💼',
    quote: '"Good people, good work and the odd bouquet."',
    slides: [
      { src: '/about/work.jpg', at: '50% 45%' },
      { src: '/about/avizva.jpg', at: '50% 30%', shape: 1, title: 'Avizva, a milestone 🎉' },
    ],
  },
  {
    id: 'h',
    title: 'Chhoti Chhoti Khushiyan ✨',
    quote: '"Big plans are nice, but little things make me happiest."',
    slides: [
      { src: '/about/shells.jpg', at: '50% 55%' },
      { src: '/about/fern.jpg', at: '50% 55%', shape: 0.6 },
    ],
  },
  { id: 'i', title: 'Randomly Observant 👀', quote: '"Can\'t help noticing the tiniest things. Kuch bhi meri nazar se nahi bachta!"', slides: [{ src: '/about/observant.jpg', at: '50% 100%' }] },
]

function Card({ story, index, grow, onRatio }: { story: Story; index: number; grow: number; onRatio: (id: string, r: number) => void }) {
  const { slides } = story
  const many = slides.length > 1
  const [at, setAt] = useState(0)
  // The picture the layout follows. It only moves when the Next button is pressed, so dots, arrow keys
  // and swipes change the picture without the board shifting.
  const [shape, setShape] = useState(0)
  const [drag, setDrag] = useState(0)
  const view = useRef<HTMLDivElement>(null)
  const [ratios, setRatios] = useState<number[]>([])
  const start = useRef<{ x: number; id: number } | null>(null)
  const moved = useRef(false)

  // Each picture's own proportions. The tile's height follows the picture on show, and the tiles
  // above and below it in its column give way as it changes.
  useEffect(() => {
    let live = true
    slides.forEach(({ src }, i) => {
      const img = new Image()
      img.onload = () =>
        live &&
        setRatios((r) => {
          const next = [...r]
          next[i] = img.naturalWidth / img.naturalHeight
          return next
        })
      img.src = src
    })
    return () => {
      live = false
    }
  }, [slides])
  const ratio = Math.min(Math.max(slides[shape].shape ?? ratios[shape] ?? 0.75, 0.5), 1.6)
  // Tell the board which proportions are on show, so the columns can widen and narrow with them.
  useEffect(() => onRatio(story.id, ratio), [onRatio, story.id, ratio])

  const go = useCallback((to: number) => setAt((to + slides.length) % slides.length), [slides.length])

  const slide = slides[at]
  const title = slide.title ?? story.title
  const quote = slide.quote ?? story.quote

  const down = (e: React.PointerEvent) => {
    if (!many || (e.pointerType === 'mouse' && e.button !== 0)) return
    start.current = { x: e.clientX, id: e.pointerId }
    moved.current = false
  }
  const move = (e: React.PointerEvent) => {
    const s = start.current
    if (!s) return
    const dx = e.clientX - s.x
    if (!moved.current && Math.abs(dx) > 6) {
      moved.current = true
      view.current?.setPointerCapture(s.id)
    }
    if (moved.current) setDrag(dx)
  }
  const up = () => {
    const s = start.current
    start.current = null
    if (!s) return
    const w = view.current?.clientWidth ?? 300
    if (moved.current && Math.abs(drag) > Math.min(60, w * 0.18)) go(at + (drag < 0 ? 1 : -1))
    setDrag(0)
  }

  const key = (e: React.KeyboardEvent) => {
    if (!many) return
    if (e.key === 'ArrowRight') go(at + 1)
    if (e.key === 'ArrowLeft') go(at - 1)
  }

  return (
    <section
      className="bn-card"
      style={{ flexGrow: grow, ['--i' as string]: index }}
      aria-roledescription={many ? 'carousel' : undefined}
      aria-label={story.title}
      tabIndex={many ? 0 : undefined}
      onKeyDown={key}
    >
      <div
        ref={view}
        className="bn-view"
        data-drag={drag !== 0 ? '' : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {slides.map((s, i) => (
          <img
            key={s.src}
            className="bn-pic"
            data-on={i === at ? '' : undefined}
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
          <button type="button" className="bn-arrow bn-prev" aria-label="Previous photo" onClick={() => go(at - 1)}>
            ‹
          </button>
          <button type="button" className="bn-arrow bn-next" aria-label="Next photo" onClick={() => {
              go(at + 1)
              setShape((at + 1) % slides.length)
            }}>
            ›
          </button>
          <div className="bn-dots" role="tablist" aria-label={`${story.title} photos`}>
            {slides.map((s, i) => (
              <button key={s.src} type="button" role="tab" aria-selected={i === at} aria-label={`Photo ${i + 1}`} data-on={i === at ? '' : undefined} onClick={() => go(i)} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

/**
 * The board is a row of columns, each a stack of tiles. A picture shown whole at its own proportions
 * makes a column of a certain width for the board's height, so how the stories are split into
 * columns decides how well the board's shape suits the pictures. The split whose natural shape is
 * closest to the box's is used, which keeps every picture's crop small. Within a stack, tiles
 * alternate a little taller and shorter, so the rows don't line up from column to column.
 */
const ORDER = STORIES.map((s) => s.id)

function split(ratios: Record<string, number>, boxRatio: number, gap = 0.004): number[] {
  const n = ORDER.length
  let best: number[] = [n]
  let bestScore = Infinity
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const groups: number[] = []
    let run = 1
    for (let i = 0; i < n - 1; i++) {
      if (mask & (1 << i)) {
        groups.push(run)
        run = 1
      } else run++
    }
    groups.push(run)
    let at = 0
    let wide = 0 // the board's width over its height, if every picture is shown whole
    let small = Infinity // the smallest and largest tile, for a board height of one
    let large = 0
    for (const g of groups) {
      const ids = ORDER.slice(at, at + g)
      const inv = ids.reduce((t, id) => t + 1 / (ratios[id] ?? 0.75), 0)
      wide += 1 / inv
      ids.forEach((id) => {
        const area = (1 / inv) ** 2 / (ratios[id] ?? 0.75)
        small = Math.min(small, area)
        large = Math.max(large, area)
      })
      at += g
    }
    wide += (groups.length - 1) * gap
    // Closest to the box's shape; a little for unevenness, and against crowded columns.
    const distinct = new Set(groups).size
    // No tile should dwarf another, or be too small to read.
    const score = 1.4 * Math.abs(Math.log(wide / boxRatio)) + 0.3 * Math.log(large / small) - 0.03 * Math.min(distinct, 3)
    if (score < bestScore) {
      bestScore = score
      best = groups
    }
  }
  return best
}

export function AboutBento() {
  const root = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [natural, setNatural] = useState<Record<string, number>>({})
  const [shown, setShown] = useState<Record<string, number>>({})
  const onRatio = useCallback((id: string, r: number) => setShown((m) => (m[id] === r ? m : { ...m, [id]: r })), [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The first picture of each story, as the board starts out.
  useEffect(() => {
    let live = true
    STORIES.forEach((s) => {
      const img = new Image()
      img.onload = () => live && setNatural((r) => ({ ...r, [s.id]: img.naturalWidth / img.naturalHeight }))
      img.src = s.slides[0].src
    })
    return () => {
      live = false
    }
  }, [])

  const ready = box.w > 0 && ORDER.every((id) => natural[id])
  // Chosen from the opening pictures only, so the columns don't reshuffle as carousels turn.
  const groups = useMemo(() => (ready ? split(natural, box.w / box.h) : []), [ready, natural, box.w, box.h])

  const ratio = (id: string) => Math.min(Math.max(shown[id] ?? natural[id] ?? 0.75, 0.5), 1.6)
  const byId = (id: string) => STORIES.findIndex((s) => s.id === id)

  let at = 0
  const columns = groups.map((g, c) => {
    const ids = ORDER.slice(at, at + g)
    at += g
    // Tiles in a stack take height from their pictures, a little taller and shorter in turn.
    const tall = ids.map((_, j) => (g < 2 ? 1 : (c + j) % 2 === 0 ? 1.08 : 0.93))
    const heights = ids.map((id, j) => tall[j] / ratio(id))
    const sum = heights.reduce((t, x) => t + x, 0)
    return { ids, heights, sum, wide: 1 / sum }
  })
  const wideTotal = columns.reduce((t, c) => t + c.wide, 0)

  return (
    <div ref={root} className="bn-grid">
      {columns.map((col, c) => (
        <div className="bn-node bn-col" key={c} style={{ flexGrow: col.wide / wideTotal }}>
          {col.ids.map((id, j) => (
            <Card key={id} story={STORIES[byId(id)]} index={byId(id)} grow={col.heights[j] / col.sum} onRatio={onRatio} />
          ))}
        </div>
      ))}
    </div>
  )
}
