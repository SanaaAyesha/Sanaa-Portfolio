import gsap from 'gsap'
import { useEffect, type RefObject } from 'react'
import type { Point } from '../utils/puzzleRail'

/** A card's poses, all for its transform origin: the base of its tab. */
export interface CardMotion {
  anchor: Point
  dock: { at: Point; rotate: number }
  rest: { at: Point; rotate: number }
  side: number
  out: Point
}

export interface JourneyRoad {
  total: number
  marks: number[]
  at: (s: number, side: number) => Point
}

export interface JourneyParts {
  container: RefObject<HTMLElement | null>
  pieces: RefObject<(SVGGElement | null)[][]>
  shine: RefObject<SVGPathElement | null>
  glows: RefObject<(SVGGElement | null)[]>
  cards: RefObject<(HTMLElement | null)[]>
  prints: RefObject<SVGGElement | null>
  continued: RefObject<HTMLElement | null>
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** A card's transform for its tab base at `at`, given the layout position `anchor`. */
function pose(anchor: Point, at: Point, rotate: number, scale = 1, tilt = 0) {
  const lean = tilt ? ` perspective(900px) rotateX(${tilt.toFixed(2)}deg)` : ''
  const size = scale === 1 ? '' : ` scale(${scale.toFixed(4)})`
  return `translate(${at[0] - anchor[0]}px, ${at[1] - anchor[1]}px)${lean} rotate(${rotate}deg)${size}`
}

/** Shadow for a card lifted `height` (0 resting, 1 fully raised). */
const shadow = (height: number) =>
  height < 0.01
    ? 'none'
    : `drop-shadow(0 ${(6 + height * 16).toFixed(1)}px ${(8 + height * 18).toFixed(1)}px rgba(27,39,51,${(0.08 + height * 0.16).toFixed(3)}))`

/**
 * The timeline's entrance: the road grows forward from the left. As it reaches
 * each stop, that stop's card is already seated in its notch; the road pauses
 * while the card detaches and settles beside it, then carries on. Plays the first time the map comes into view, then
 * stays finished, and is skipped for reduced motion.
 */
/** Whether the entrance has played since the page loaded. Shared, so remounts don't replay it. */
const played = { current: false }

export function useRoadJourney(parts: JourneyParts, road: JourneyRoad | null, motions: (CardMotion | null)[] | null) {

  useEffect(() => {
    const container = parts.container.current
    const shine = parts.shine.current
    if (!road || !motions || !container || !shine) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cards = (parts.cards.current ?? []).filter(Boolean) as HTMLElement[]
    const glows = (parts.glows.current ?? []) as (SVGGElement | null)[]
    const prints = parts.prints.current ? Array.from(parts.prints.current.children) : []
    const continued = parts.continued.current
    const wide = motions.some(Boolean)

    const hide = () => {
      gsap.set(pieces.flat(), { opacity: 0 })
      gsap.set(shine, { attr: { 'stroke-dashoffset': 0.1  }})
      gsap.set(cards, { opacity: 0 })
      gsap.set(glows.filter(Boolean), { opacity: 0 })
      gsap.set(prints, { opacity: 0 })
      if (continued) gsap.set(continued, { opacity: 0, letterSpacing: '0.45em' })
    }

    const tl = gsap.timeline({ paused: true, delay: 0.25 })

    /** Road pieces, each as its [side edge, top face] layers. */
    const pieces = (parts.pieces.current ?? []).map((pair) => (pair ?? []).filter(Boolean) as SVGGElement[])
    /** Drops road piece i into place, sliding in along the road to lock onto the one before. */
    const place = (i: number, at: number) => {
      const layers = pieces[i]
      if (!layers?.length) return at
      const s = road.marks[i] ?? road.total
      const [ax, ay] = road.at(Math.max(0, s - 6), 0)
      const [bx, by] = road.at(Math.min(road.total, s + 6), 0)
      const len = Math.hypot(bx - ax, by - ay) || 1
      tl.fromTo(
        layers,
        { opacity: 0, x: ((bx - ax) / len) * 36, y: ((by - ay) / len) * 36 - 18, rotation: 4, transformOrigin: '50% 50%' },
        { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.6)' },
        at,
      )
      return at + 0.6
    }

    let cursor = 0
    if (wide) {
      motions.forEach((card, i) => {
        const el = cards[i]
        if (!card || !el) return
        const glow = glows[i]
        // This stop's road piece locks in, with the card sitting in its notch.
        cursor = place(i, cursor)
        tl.set(el, { transform: pose(card.anchor, card.dock.at, card.dock.rotate), filter: 'none' }, 0)
        tl.to(el, { opacity: 1, duration: 0.25, ease: 'sine.out' }, cursor - 0.2)

        // Anticipation: the seam lights up and the piece tenses.
        if (glow) {
          tl.to(glow, { opacity: 1, duration: 0.22, ease: 'power1.out' }, cursor)
          tl.to(glow, { opacity: 0, duration: 0.7, ease: 'sine.inOut' }, cursor + 0.55)
        }
        /** The last milestone is the current role: it gets a little more ceremony. */
        const last = i === motions.length - 1
        const height = last ? 20 : 12
        const tilt = last ? 15 : 11
        const tense = { k: 0 }
        tl.to(
          tense,
          {
            k: 1,
            duration: 0.24,
            ease: 'sine.inOut',
            onUpdate: () => {
              el.style.transform = pose(card.anchor, card.dock.at, card.dock.rotate, 1 - Math.sin(tense.k * Math.PI) * 0.02)
              el.style.filter = shadow(0.25 * tense.k)
            },
          },
          cursor,
        )
        cursor += 0.24

        // Detachment: lifts and tips out of the socket, leaving the notch bare.
        const lift = { k: 0 }
        const raised: Point = [card.dock.at[0] + card.out[0] * height, card.dock.at[1] + card.out[1] * height]
        tl.to(
          lift,
          {
            k: 1,
            duration: 0.34,
            ease: 'power2.out',
            onUpdate: () => {
              const at: Point = [lerp(card.dock.at[0], raised[0], lift.k), lerp(card.dock.at[1], raised[1], lift.k)]
              el.style.transform = pose(card.anchor, at, card.dock.rotate, 1 + 0.03 * lift.k, tilt * lift.k)
              el.style.filter = shadow(0.25 + 0.75 * lift.k)
            },
          },
          cursor,
        )
        cursor += 0.34

        // Settle: carried to its resting place with a small magnetic overshoot.
        const settle = { k: 0 }
        tl.to(
          settle,
          {
            k: 1,
            duration: 0.95,
            ease: last ? 'back.out(1.35)' : 'back.out(1.15)',
            onUpdate: () => {
              const k = settle.k
              const at: Point = [lerp(raised[0], card.rest.at[0], k), lerp(raised[1], card.rest.at[1], k)]
              const done = Math.min(1, k)
              el.style.transform = pose(card.anchor, at, lerp(card.dock.rotate, card.rest.rotate, k), 1 + 0.03 * (1 - done), tilt * (1 - done))
              el.style.filter = shadow(1 - done)
            },
            onComplete: () => {
              el.style.transform = pose(card.anchor, card.rest.at, card.rest.rotate)
              el.style.filter = ''
            },
          },
          cursor,
        )
        // The road moves on while the card is still settling.
        cursor += 0.35
      })
      cursor += 0.6
    } else {
      // Narrow screens: the road grows, and each card rises off its stretch in turn.
      pieces.forEach((_, i) => void (cursor = place(i, cursor) - 0.25))
      cursor += 0.3
      cards.forEach((el, i) => {
        const [rx, ry] = road.at(road.marks[i], 0)
        const box = el.getBoundingClientRect()
        const map = container.getBoundingClientRect()
        const dx = rx - (box.left - map.left + box.width / 2)
        const dy = ry - (box.top - map.top + box.height / 2)
        tl.fromTo(
          el,
          { opacity: 0, x: dx, y: dy, scale: 0.4 },
          { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.75, ease: 'back.out(1.3)', clearProps: 'transform' },
          cursor,
        )
        cursor += 0.42
      })
      cursor += 0.5
    }


    // Finale: light runs on towards the edge, the footsteps appear, the journey goes on.
    tl.fromTo(shine, { attr: { 'stroke-dashoffset': 0.1 } }, { attr: { 'stroke-dashoffset': -1 }, duration: 3, ease: 'sine.inOut' }, cursor - 0.6)
    // The footsteps only begin once the light has run off the end of the road.
    cursor += 2.4
    tl.to(prints, { opacity: (i) => 0.3 + (0.5 * (prints.length - i)) / prints.length, duration: 0.3, stagger: 0.16, ease: 'sine.out' }, cursor)
    if (continued) {
      tl.to(continued, { opacity: 1, letterSpacing: '0.1em', duration: 1.3, ease: 'power3.out' }, cursor + prints.length * 0.16)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Waits until the section has settled into view, so the road draws itself in front of the visitor.
        if (entry.intersectionRatio >= 0.9 || (entry.rootBounds != null && entry.intersectionRect.height >= entry.rootBounds.height * 0.7)) {
          // It only ever plays once per page load: afterwards the finished timeline just shows.
          if (played.current) tl.progress(1)
          else tl.restart()
          played.current = true
        }
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 0.9] },
    )
    if (!played.current) hide()
    observer.observe(container)

    return () => {
      observer.disconnect()
      tl.kill()
      // Leave everything in its finished state for whatever renders next.
      gsap.set(pieces.flat(), { clearProps: 'opacity,transform' })
      motions.forEach((card, i) => {
        if (card && cards[i]) cards[i].style.transform = pose(card.anchor, card.rest.at, card.rest.rotate)
      })
      if (!wide) gsap.set(cards, { clearProps: 'transform' })
      gsap.set([...cards, ...prints, ...glows.filter(Boolean)], { clearProps: 'opacity,filter' })
      if (continued) gsap.set(continued, { clearProps: 'opacity,letterSpacing' })
    }
  }, [parts, road, motions])
}
