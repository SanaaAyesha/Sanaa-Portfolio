import gsap from 'gsap'
import { useCallback, useEffect, useRef, useState } from 'react'
import { testimonials as all } from '../data/testimonials'
import './testimonialCarousel.css'

/** On a phone the GoYolo review comes second: it is the one that tells the visitor the most, soonest. */
const testimonials = (() => {
  const list = all.filter((t) => t.id !== 'review-04')
  const goyolo = all.find((t) => t.id === 'review-04')
  if (goyolo) list.splice(1, 0, goyolo)
  return list
})()

const COLS = 12
/** How much faster than first drawn the card opens and closes, as on the website. */
const SPEED = 1.7
const quick = (seconds: number) => seconds / SPEED
const PORTRAIT = 48
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

interface Box {
  x: number
  y: number
  w: number
  h: number
}
interface Unit {
  el: HTMLElement
  from: Box
  to: Box
  d: number
  rad: string
}

/**
 * Phones: a row of reviewers to swipe through over the same field of circles as the website. Tapping a
 * reviewer plays the website's animation: the portrait and pill fuse, the circles under them swell into tiles
 * that merge into the review card, and the words rise into it. Tapping again plays it backwards.
 */
export function TestimonialCarousel() {
  const board = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLUListElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const tiles = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState(() => rowsFor())

  const state = useRef({
    phase: 'closed' as 'closed' | 'opening' | 'open' | 'closing',
    tl: null as gsap.core.Timeline | null,
    units: [] as Unit[],
    bridge: null as { from: Box; to: Box } | null,
    org: { x: 0, y: 0 },
    active: 0,
  })
  state.current.active = active

  /** How many rows of circles fit under the heading and the row of reviewers. */
  function rowsFor() {
    const cell = (Math.min(window.innerWidth, 480) - 16 - 11 * 4) / COLS
    return Math.max(7, Math.min(18, Math.floor((window.innerHeight - 270) / (cell + 4))))
  }

  const slot = () => row.current!.children[state.current.active] as HTMLElement
  const part = (name: string) => slot().querySelector<HTMLElement>(`[data-tmc-${name}]`)
  const dots = () => Array.from(grid.current!.querySelectorAll<HTMLElement>('.tmc-dot'))
  const inPanel = (sel: string) => Array.from(panel.current!.querySelectorAll<HTMLElement>(sel))

  /** A rect in board pixels (read from the screen, as a swiped row has moved its items). */
  const boxOf = (el: Element): Box => {
    const b = board.current!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }
  }

  /** Lays the card under the pill and works out the tile each circle in it grows into. */
  const measure = () => {
    const s = state.current
    const p = panel.current!
    const all = dots()
    const first = boxOf(all[0])
    const next = boxOf(all[COLS])
    const across = boxOf(all[1])
    const cell = first.h
    const vgap = next.y - first.y - cell
    const hgap = across.x - first.x - cell
    const pitch = cell + vgap
    const W = board.current!.clientWidth
    // As on the website, the card starts right under the joined capsule, closing the gap the pager dots leave.
    const cap = boxOf(slot().querySelector('.tmc-item')!)
    const top = Math.min(first.y, cap.y + cap.h + vgap)
    const extra = first.y - top
    p.style.left = '0px'
    p.style.width = `${W}px`
    p.style.top = `${top}px`
    p.style.height = 'auto'
    const natural = p.querySelector<HTMLElement>('.tmc-panel-in')!.scrollHeight
    const R = Math.max(3, Math.min(rows, Math.ceil((natural - extra + vgap) / pitch)))
    const h = R * pitch - vgap + extra
    p.style.height = `${h}px`
    const rad = cell * 0.5
    const bg = p.querySelector<HTMLElement>('[data-tmc-bg]')!
    bg.style.borderRadius = `${rad}px`

    const rb = cap
    const neck = bg.querySelector<HTMLElement>('[data-tmc-neck]')!
    const reach = top - (rb.y + rb.h / 2)
    // The neck is the whole capsule's width, with curved fillets where the card sticks out either side.
    neck.style.cssText = `left:${rb.x}px;width:${rb.w}px;top:${-reach}px;height:${reach + 2}px;--f:${cell * 0.8}px`
    const pill = { x: rb.x + rb.w / 2, y: rb.y + rb.h / 2 }
    const neckTop = rb.y + rb.h / 2
    const blob = cell * 0.4
    s.bridge = {
      from: { x: rb.x + rb.w / 2 - blob / 2, y: rb.y + rb.h - blob / 2, w: blob, h: blob },
      to: { x: rb.x, y: neckTop, w: rb.w, h: top - neckTop + 2 },
    }
    s.units = all
      .filter((el) => Number(el.dataset.r) < R)
      .map((el) => {
        const from = boxOf(el)
        const r = Number(el.dataset.r)
        const c = Number(el.dataset.c)
        const x0 = c === 0 ? 0 : from.x - hgap / 2
        const x1 = c === COLS - 1 ? W : from.x + from.w + hgap / 2 + 1
        const y0 = r === 0 ? top : from.y - vgap / 2
        const y1 = r === R - 1 ? top + h : from.y + from.h + vgap / 2 + 1
        const d = Math.hypot(from.x + from.w / 2 - pill.x, from.y + from.h / 2 - pill.y)
        const corner = [r === 0 && c === 0, r === 0 && c === COLS - 1, r === R - 1 && c === COLS - 1, r === R - 1 && c === 0]
        const end = Math.min(y1, top + h)
        return {
          el,
          from,
          to: { x: x0, y: Math.min(y0, end), w: x1 - x0, h: Math.max(0, end - y0) },
          d,
          rad: corner.map((x) => `${x ? rad : 0}px`).join(' '),
        }
      })
      .sort((a, b) => a.d - b.d)
    return true
  }

  /** A circle's colour as plain rgb(), which GSAP can blend. */
  const dotColour = (el: Element) => {
    const c = getComputedStyle(el).backgroundColor
    const m = c.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
    return m ? `rgb(${[m[1], m[2], m[3]].map((v) => Math.round(Number(v) * 255)).join(', ')})` : c
  }
  const waveColour = () => getComputedStyle(board.current!).getPropertyValue('--tm-wave').trim()
  const panelColour = () => getComputedStyle(board.current!).getPropertyValue('--tm-panel').trim() || '#fcf2b8'
  /** Tints a tile on its way: through the theme's lead colour first, so the wave runs ahead in that colour. */
  const tint = (tile: Element, to: string, duration: number, delay: number) => {
    const lead = waveColour()
    if (!lead) return gsap.to(tile, { backgroundColor: to, duration, delay, ease: 'power3.inOut' })
    return gsap.to(tile, {
      keyframes: [
        { backgroundColor: lead, duration: duration * 0.4, ease: 'power1.out' },
        { backgroundColor: to, duration: duration * 0.6, ease: 'power1.in' },
      ],
      delay,
    })
  }

  /** Tiles drawn over the circles while they grow; removed once the card takes over. */
  const makeTiles = (grown: boolean) => {
    const s = state.current
    const layer = tiles.current!
    layer.replaceChildren()
    const rects = [...s.units.flatMap((u) => [u.from, u.to]), s.bridge!.from, s.bridge!.to]
    const pad = 40
    const L = Math.min(...rects.map((b) => b.x)) - pad
    const T = Math.min(...rects.map((b) => b.y)) - pad
    const Rr = Math.max(...rects.map((b) => b.x + b.w)) + pad
    const Bb = Math.max(...rects.map((b) => b.y + b.h)) + pad
    s.org = { x: L, y: T }
    layer.style.cssText = `left:${L}px;top:${T}px;width:${Rr - L}px;height:${Bb - T}px`
    const list = s.units.map((u) => {
      const t = document.createElement('span')
      t.className = 'tmc-tile'
      const b = grown ? u.to : u.from
      t.style.cssText = `left:${b.x - L}px;top:${b.y - T}px;width:${b.w}px;height:${b.h}px;border-radius:${grown ? u.rad : `${b.h / 2}px`};background:${grown ? 'var(--tm-panel)' : dotColour(u.el)}`
      layer.append(t)
      return t
    })
    const bt = document.createElement('span')
    bt.className = 'tmc-tile'
    const bb = s.bridge![grown ? 'to' : 'from']
    bt.style.cssText = `left:${bb.x - L}px;top:${bb.y - T}px;width:${bb.w}px;height:${bb.h}px;border-radius:${grown ? '0' : `${bb.h / 2}px`};background:var(--tm-panel)`
    layer.append(bt)
    list.push(bt)
    return list
  }
  const goo = (on: boolean) => {
    tiles.current!.style.filter = on ? 'url(#tmc-goo)' : ''
  }
  const clearTiles = () => {
    goo(false)
    tiles.current!.replaceChildren()
    tiles.current!.removeAttribute('style')
  }
  const bridge = (on: boolean) => {
    if (on) slot().setAttribute('data-bridge', '')
    else slot().removeAttribute('data-bridge')
  }

  /** The review, finished, with nothing mid-animation. */
  const settle = () => {
    const s = state.current
    s.tl?.kill()
    s.tl = null
    if (!measure()) return
    slot().setAttribute('data-joined', '')
    bridge(true)
    panel.current!.setAttribute('data-open', '')
    clearTiles()
    gsap.set(inPanel('[data-tmc-chunk], [data-tmc-fade]'), { clearProps: 'transform,opacity' })
    gsap.set([part('pill'), part('photo')], { clearProps: 'transform' })
    gsap.set(part('join'), { clipPath: 'inset(0px 0px 0px 0px round 999px)' })
    gsap.set(panel.current!.querySelector('[data-tmc-bg]'), { opacity: 1 })
    gsap.set(s.units.map((u) => u.el), { opacity: 0 })
    s.phase = 'open'
  }

  /** Back to a plain pill and portrait, circles restored. */
  const reset = () => {
    const s = state.current
    s.tl?.kill()
    s.tl = null
    const el = row.current?.children[s.active] as HTMLElement | undefined
    el?.removeAttribute('data-joined')
    el?.removeAttribute('data-bridge')
    panel.current?.removeAttribute('data-open')
    if (tiles.current) clearTiles()
    gsap.set(panel.current?.querySelector('[data-tmc-bg]') ?? [], { opacity: 0 })
    gsap.set(el?.querySelector('[data-tmc-join]') ?? [], { clearProps: 'clipPath' })
    gsap.set(el ? Array.from(el.querySelectorAll('[data-tmc-photo], [data-tmc-pill]')) : [], { clearProps: 'transform' })
    gsap.set(dots(), { clearProps: 'opacity' })
    s.phase = 'closed'
  }

  const assemble = () => {
    const s = state.current
    if (!measure()) return
    if (reducedMotion()) return settle()
    const el = slot()
    const pill = part('pill')
    const photo = part('photo')
    const joinEl = part('join')
    const glow = part('glow')
    const bg = panel.current!.querySelector<HTMLElement>('[data-tmc-bg]')
    const chunks = inPanel('[data-tmc-chunk]')
    const fades = inPanel('[data-tmc-fade]')
    panel.current!.setAttribute('data-open', '')
    gsap.set(bg, { opacity: 0 })
    gsap.set(chunks, { opacity: 0, y: 10 })
    gsap.set(fades, { opacity: 0 })
    gsap.set(joinEl, { clipPath: `inset(0px 0px 0px ${PORTRAIT + 4}px round 999px)` })
    s.phase = 'opening'
    const t = gsap.timeline({ onComplete: settle }).timeScale(SPEED)
    s.tl = t

    // The pill presses into the portrait and they fuse into one pill.
    const slide = (PORTRAIT * 0.5 + 12) * 0.5
    t.to(photo, { x: slide, duration: 0.35, ease: 'power3.inOut' }, 0)
    t.to(pill, { x: -slide, duration: 0.35, ease: 'power3.inOut' }, 0)
    t.to(joinEl, { clipPath: 'inset(0px 0px 0px 0px round 999px)', duration: 0.35, ease: 'power3.out' }, 0.34)
    t.call(() => el.setAttribute('data-joined', ''), [], 0.38)
    t.to(photo, { scale: 1, x: 0, duration: 0.4, ease: 'back.out(2)' }, 0.4)
    t.to(pill, { x: 0, duration: 0.3 }, 0.44)
    t.fromTo(glow, { opacity: 0.9, scale: 0.97 }, { opacity: 0, scale: 1.06, duration: 0.5, ease: 'power2.out' }, 0.38)

    // Each circle under the pill grows into its tile, nearest the pill first.
    const grow = 0.75
    const count = s.units.length
    const step = Math.min(0.035, 0.7 / Math.max(1, count))
    t.call(
      () => {
        const made = makeTiles(false)
        goo(true)
        gsap.set(s.units.map((u) => u.el), { opacity: 0 })
        const bb = s.bridge!.to
        gsap.to(made[count], { left: bb.x - s.org.x, top: bb.y - s.org.y, width: bb.w, height: bb.h, borderRadius: 0, duration: quick(0.7), delay: quick(0.05), ease: 'power3.inOut' })
        s.units.forEach((u, i) =>
          gsap.to(made[i], {
            left: u.to.x - s.org.x,
            top: u.to.y - s.org.y,
            width: u.to.w,
            height: u.to.h,
            borderRadius: u.rad,
            duration: quick(0.75),
            delay: quick(i * step),
            ease: 'power3.inOut',
          }),
        )
        s.units.forEach((_, i) => tint(made[i], panelColour(), quick(0.75), quick(i * step)))
      },
      [],
      grow,
    )
    const whole = grow + 0.75 + count * step
    // The tiles are one card now: round its outer corners and write the review.
    t.call(() => { goo(false); bridge(true) }, [], whole - 0.05)
    t.to(bg, { opacity: 1, duration: 0.2 }, whole)
    t.call(clearTiles, [], whole + 0.2)
    t.to(fades, { opacity: 1, duration: 0.4, ease: 'power1.out' }, whole)
    t.to(chunks, { opacity: 1, y: 0, duration: 0.45, stagger: 0.012, ease: 'power2.out' }, whole + 0.05)
  }

  /** Take it apart: text out, card back into tiles, tiles back into circles, pill splits. */
  const close = (after?: () => void) => {
    const s = state.current
    const done = () => {
      reset()
      after?.()
    }
    if (!measure() && !s.units.length) return done()
    if (reducedMotion()) return done()
    const el = slot()
    const photo = part('photo')
    const joinEl = part('join')
    s.tl?.kill()
    s.phase = 'closing'
    const t = gsap.timeline({ onComplete: done }).timeScale(SPEED)
    s.tl = t
    const count = s.units.length
    const step = Math.min(0.012, 0.3 / Math.max(1, count))
    t.to(inPanel('[data-tmc-chunk]'), { opacity: 0, y: -8, duration: 0.18, stagger: 0.003, ease: 'power1.in' }, 0)
    t.to(inPanel('[data-tmc-fade]'), { opacity: 0, duration: 0.2 }, 0)
    t.call(
      () => {
        bridge(false)
        const made = makeTiles(true)
        goo(true)
        const bf = s.bridge!.from
        gsap.to(made[count], { left: bf.x - s.org.x, top: bf.y - s.org.y, width: bf.w, height: bf.h, borderRadius: bf.h / 2, opacity: 0, duration: quick(0.36), ease: 'power3.inOut' })
        gsap.set(panel.current!.querySelector('[data-tmc-bg]'), { opacity: 0 })
        s.units.forEach((u, i) => {
          const delay = quick((count - 1 - i) * step)
          gsap.to(made[i], { left: u.from.x - s.org.x, top: u.from.y - s.org.y, width: u.from.w, height: u.from.h, borderRadius: u.from.h / 2, duration: quick(0.32), delay, ease: 'power3.inOut' })
          gsap.to(made[i], { backgroundColor: dotColour(u.el), duration: quick(0.32), delay, ease: 'power2.inOut' })
        })
      },
      [],
      0.12,
    )
    const back = 0.12 + 0.32 + count * step
    t.set(s.units.map((u) => u.el), { opacity: 1 }, back)
    t.call(() => el.removeAttribute('data-joined'), [], back)
    t.to(joinEl, { clipPath: `inset(0px 0px 0px ${PORTRAIT + 4}px round 999px)`, duration: 0.3, ease: 'power2.in' }, back)
    t.to(photo, { scale: 1, x: 0, duration: 0.3 }, back)
  }

  const slideTo = (i: number) => {
    const el = row.current!
    const c = el.children[i] as HTMLElement
    el.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2, behavior: 'smooth' })
    setActive(i)
  }

  const toggle = () => {
    const phase = state.current.phase
    if (phase === 'opening' || phase === 'closing') return
    if (phase === 'open') {
      setOpen(false)
      // Once it has folded away, the row glides on to the next reviewer (back to the first after the last).
      close(() => slideTo((state.current.active + 1) % testimonials.length))
    } else {
      setOpen(true)
      assemble()
    }
  }

  /** The reviewer nearest the middle of the row. */
  const nearest = useCallback(() => {
    const el = row.current
    if (!el) return 0
    const middle = el.scrollLeft + el.clientWidth / 2
    let best = 0
    let gap = Infinity
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - middle)
      if (d < gap) [best, gap] = [i, d]
    })
    return best
  }, [])

  useEffect(() => {
    const el = row.current!
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (state.current.phase === 'closed') setActive(nearest())
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [nearest])

  useEffect(() => {
    let frame = 0
    const onResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const next = rowsFor()
        setRows(next)
        if (state.current.phase === 'open') requestAnimationFrame(settle)
      })
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(frame)
      state.current.tl?.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const choose = (i: number) => {
    const phase = state.current.phase
    if (phase === 'opening' || phase === 'closing') return
    if (i === active) return toggle()
    const go = () => slideTo(i)
    // Tapping another reviewer while a review is open closes it, then glides across to them.
    if (phase === 'open') {
      setOpen(false)
      return close(go)
    }
    go()
  }

  const person = testimonials[active]
  const cells = Array.from({ length: rows * COLS }, (_, i) => {
    const r = Math.floor(i / COLS)
    const c = i % COLS
    return { r, c, tone: (r * 7 + c * 3) % 5 < 2 ? 'a' : 'b' }
  })

  return (
    <div className="tm tmc" data-open={open || undefined}>
      <div ref={board} className="tmc-board">
        <ul ref={row} className="tmc-row" aria-label="Reviewers" data-swipe-x>
          {testimonials.map((p, i) => (
            <li key={p.id} className="tmc-slot" data-active={i === active || undefined}>
              <button
                type="button"
                className="tmc-item"
                aria-expanded={i === active && open}
                aria-label={`${i === active && open ? 'Close' : 'Read'} the review from ${p.name}, ${p.role}`}
                onClick={() => choose(i)}
              >
                <span className="tmc-join" data-tmc-join aria-hidden="true" />
                <span className="tmc-glow" data-tmc-glow aria-hidden="true" />
                <span className="tmc-portrait" data-tmc-photo>
                  {p.image ? <img src={p.image} alt="" /> : <span aria-hidden="true">{initials(p.name)}</span>}
                </span>
                <span className="tmc-pill" data-tmc-pill>
                  <strong>{p.name}</strong>
                  <span>
                    {p.role}
                    {p.company && ` at ${p.company}`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="tmc-dots" aria-hidden="true">
          {testimonials.map((p, i) => (
            <span key={p.id} data-on={i === active || undefined} />
          ))}
        </div>

        <div ref={grid} className="tmc-grid" aria-hidden="true">
          {cells.map(({ r, c, tone }) => (
            <span key={`${r}-${c}`} data-r={r} data-c={c} className={`tmc-dot tmc-dot--${tone}`} />
          ))}
        </div>
        <div ref={tiles} className="tmc-tiles" aria-hidden="true" />

        <div ref={panel} className="tmc-panel" aria-live="polite">
          <span className="tmc-panel-bg" data-tmc-bg aria-hidden="true">
            <span className="tmc-neck" data-tmc-neck>
              <span className="tmc-fillet tmc-fillet--l" />
              <span className="tmc-fillet tmc-fillet--r" />
            </span>
          </span>
          <blockquote key={person.id} className="tmc-panel-in" aria-label={`Review from ${person.name}`} data-lenis-prevent>
            <span data-tmc-fade className="tmc-mark" aria-hidden="true">“</span>
            <p>
              {(person.quoteShort ?? person.quote).split(/\s+/).map((w, i) => (
                <span key={i} data-tmc-chunk>
                  {w}{' '}
                </span>
              ))}
            </p>
            <span data-tmc-fade className="tmc-mark tmc-mark-end" aria-hidden="true">”</span>
          </blockquote>
        </div>

        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <defs>
            <filter id="tmc-goo" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
              <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
            </filter>
          </defs>
        </svg>
      </div>

    </div>
  )
}
