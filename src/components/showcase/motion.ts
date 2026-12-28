import gsap from 'gsap'
import { PICTURE_RADIUS, resample, roundedRect, type BoardLayout, type Pt } from '../../utils/workBoard'

const CARD_RADIUS = 28
/** The theme's card colour, read when the card opens: the tween needs a real colour, not a variable. */
const cardColour = () => getComputedStyle(document.documentElement).getPropertyValue('--c-fbfaf6').trim() || '#FBFAF6'
/** Seconds the whole reverse transformation takes. */
export const CLOSE_SECONDS = 0.82

const MORPH = { start: 0.08, duration: 0.78 }
/** Points used to stretch a piece's outline into the card's. */
const SAMPLES = 720

export interface MorphElements {
  root: HTMLElement
  /** The board in the section, which the card grows out of. */
  board: HTMLElement
  card: HTMLElement
  /** Final 16:9 place of the picture inside the card (never transformed). */
  slot: HTMLElement | null
  /** Moves and scales from the board card into the slot. */
  picture: HTMLElement | null
}

const cardOutline = (r: DOMRect) => roundedRect(r.left, r.top, r.width, r.height, CARD_RADIUS)

function setClip(el: HTMLElement, points: readonly Pt[]) {
  const clip = `path('M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z')`
  el.style.clipPath = clip
  el.style.setProperty('-webkit-clip-path', clip)
}

/** Rotate `target`'s point order to the start that moves each point of `source` least. */
function align(source: readonly Pt[], target: readonly Pt[]) {
  // Compare shapes, not positions: each is centred and scaled to a unit box first.
  const unit = (points: readonly Pt[]) => {
    const xs = points.map((p) => p[0])
    const ys = points.map((p) => p[1])
    const [x0, y0] = [Math.min(...xs), Math.min(...ys)]
    const [w, h] = [Math.max(...xs) - x0 || 1, Math.max(...ys) - y0 || 1]
    return points.map(([x, y]) => [(x - x0) / w, (y - y0) / h] as const)
  }
  const a = unit(source)
  const b = unit(target)
  const n = a.length
  let best = 0
  let least = Infinity
  for (let shift = 0; shift < n; shift++) {
    let sum = 0
    for (let i = 0; i < n; i++) {
      const q = b[(i + shift) % n]
      sum += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2
    }
    if (sum < least) [least, best] = [sum, shift]
  }
  return target.map((_, i) => target[(i + best) % n])
}

/**
 * One paused timeline, board card (0) → overview (end). The card's own shape
 * stretches into the large rectangle while its picture travels to the hero
 * position. Closing is the same timeline played backwards.
 */
export function buildMorph(
  { root, board, card, slot, picture }: MorphElements,
  layout: BoardLayout,
  index: number,
  item: number,
  tint: string,
) {
  const q = gsap.utils.selector(root)
  const frame = board.getBoundingClientRect()
  const to = card.getBoundingClientRect()
  const piece = layout.slots[index]
  const art = piece.items[item].art
  const unit = frame.width / layout.width
  const from = resample(
    piece.outline.map(([x, y]): Pt => [frame.left + x * unit, frame.top + y * unit]),
    SAMPLES,
  )
  const target = align(from, resample(cardOutline(to), SAMPLES))
  const [surface] = q('.xp-surface') as HTMLElement[]
  const [shadow] = q('.xp-shadow') as HTMLElement[]
  const [ghost] = q('.xp-ghost') as HTMLElement[]

  // A copy of the board card's text sits exactly over the original, then dissolves.
  gsap.set(ghost, { left: frame.left, top: frame.top, width: frame.width, height: frame.height })
  gsap.set(shadow, { left: to.left, top: to.top, width: to.width, height: to.height, transformOrigin: '0 0' })

  const mix = gsap.utils.interpolate
  // The picture is cut to the same moving outline, so its square corners never poke out of the piece.
  const heroBox = slot?.getBoundingClientRect()
  const shapeAt = (p: number) => {
    // The exact outlines at either end; blended points only on the way.
    if (p >= 1) {
      setClip(surface, cardOutline(to))
      if (slot) slot.style.clipPath = ''
      ghost.style.clipPath = ''
      return
    }
    const shape = from.map(([x, y], i): Pt => [mix(x, target[i][0], p), mix(y, target[i][1], p)])
    setClip(surface, shape)
    if (slot && heroBox) setClip(slot, shape.map(([x, y]): Pt => [x - heroBox.left, y - heroBox.top]))
    // The board card's copy is cut the same way, so its square corners don't show either.
    setClip(ghost, shape.map(([x, y]): Pt => [x - frame.left, y - frame.top]))
  }
  const progress = { p: 0 }
  shapeAt(0)

  const tl = gsap.timeline({ paused: true })
  const morph = { duration: MORPH.duration, ease: 'power3.inOut' }

  tl.fromTo(q('.xp-backdrop'), { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'power1.inOut' }, 0)
  tl.fromTo(ghost, { opacity: 1 }, { opacity: 0, duration: 0.26, ease: 'power1.in' }, 0)
  tl.fromTo(surface, { backgroundColor: tint }, { backgroundColor: cardColour(), ...morph }, MORPH.start)
  tl.to(progress, { p: 1, ...morph, onUpdate: () => shapeAt(progress.p) }, MORPH.start)
  tl.fromTo(shadow, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power1.in' }, MORPH.start + MORPH.duration - 0.4)

  if (slot && picture && art) {
    const hero = slot.getBoundingClientRect()
    tl.fromTo(
      picture,
      {
        x: frame.left + art.x * unit - hero.left,
        y: frame.top + art.y * unit - hero.top,
        scale: (art.w * unit) / hero.width,
        transformOrigin: '0 0',
      },
      { x: 0, y: 0, scale: 1, ...morph },
      MORPH.start,
    )
    // It leaves a rounded tile, and arrives with the card's tighter corners.
    tl.fromTo(picture, { borderRadius: (PICTURE_RADIUS * hero.width) / art.w }, { borderRadius: 16, ...morph }, MORPH.start)
    // A slight turn in depth on the way, level again on arrival.
    tl.to(
      picture,
      { keyframes: { rotationY: [0, -12, 0], easeEach: 'sine.inOut' }, transformPerspective: 1200, duration: MORPH.duration, ease: 'none' },
      MORPH.start,
    )
  }

  /* Details, in reading order; the case study tab comes last. */
  const reveal = MORPH.start + MORPH.duration - 0.26
  tl.fromTo(q('.xp-back'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' }, reveal)
  tl.fromTo(
    q('[data-xp-item]'),
    { opacity: 0, y: 22 },
    { opacity: 1, y: 0, duration: 0.44, ease: 'power3.out', stagger: { amount: 0.3 } },
    reveal,
  )
  tl.fromTo(q('.xp-tab'), { yPercent: 105 }, { yPercent: 0, duration: 0.45, ease: 'power3.out' }, reveal + 0.3)

  return tl
}

/** Reduced motion: a short cross-fade, no travel. */
export function buildFade(root: HTMLElement) {
  const q = gsap.utils.selector(root)
  const card = root.querySelector<HTMLElement>('.xp-card')
  const [surface] = q('.xp-surface') as HTMLElement[]
  const [shadow] = q('.xp-shadow') as HTMLElement[]
  gsap.set(q('.xp-ghost'), { display: 'none' })
  gsap.set(q('.xp-backdrop'), { opacity: 1 })
  if (card) {
    const r = card.getBoundingClientRect()
    setClip(surface, cardOutline(r))
    gsap.set(shadow, { left: r.left, top: r.top, width: r.width, height: r.height })
  }
  return gsap.timeline({ paused: true }).fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'none' })
}
