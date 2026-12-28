import gsap from 'gsap'

/**
 * GOYOLO's card: when "View Case Study" is pressed, the phones in the cover fly straight up along
 * their tilt and out of the picture, then the case study opens (where they fly back in the same way).
 *
 * The cover is one flat picture, so each phone is cut out of that same picture and moved, which
 * means the first frame is the picture exactly, with nothing jumping. Behind them the picture,
 * with the phones' outlines punched out, melts into a plain wash while they leave; the logo stays.
 */

/** The cover picture's own size, and the phones in it: their frames, measured from the picture. */
const IMG_W = 1024
const IMG_H = 576
const TILT = 30
/** A phone frame's full length and corner radius, in picture pixels. */
const PHONE_H = 500
const RADIUS = 30
/**
 * Each phone in the tilted frame (u runs along the phones' width, v along their length):
 * its width span, and the one end of its length the picture shows (the rest is cut off).
 */
const PHONES: { u: [number, number]; top?: number; bottom?: number }[] = [
  { u: [217, 450], bottom: 575 },
  { u: [470, 709], bottom: 653 },
  { u: [729, 966], bottom: 780 },
  { u: [215, 452], top: 596 },
  { u: [474, 705], top: 678 },
]
/** The cover artwork's frame (it is drawn into the card with "slice"). */
const ART_W = 1600
const ART_H = 900
const SRC = '/work/goyolo.jpg'

export function flyGoyoloCover(picture: HTMLElement): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve()
  const { width: w, height: h } = picture.getBoundingClientRect()
  const k = Math.max(w / ART_W, h / ART_H)
  const aw = ART_W * k
  const ah = ART_H * k
  /** Picture pixels to on-screen pixels. */
  const px = aw / IMG_W

  const t = (TILT * Math.PI) / 180
  const cos = Math.cos(t)
  const sin = Math.sin(t)
  const rects = PHONES.map((p) => {
    const v0 = p.top ?? p.bottom! - PHONE_H
    const uc = (p.u[0] + p.u[1]) / 2
    const vc = v0 + PHONE_H / 2
    return {
      // Back from the tilted frame to the picture's own x / y.
      x: uc * cos + vc * sin,
      y: -uc * sin + vc * cos,
      w: p.u[1] - p.u[0],
      h: PHONE_H,
    }
  })

  const layer = (extra: Partial<CSSStyleDeclaration> = {}) => {
    const d = document.createElement('div')
    Object.assign(d.style, { position: 'absolute', inset: '0', pointerEvents: 'none' }, extra)
    return d
  }
  const picBg = `url(${SRC}) 0 0 / ${aw}px ${ah}px no-repeat`

  const art = layer({
    inset: 'auto',
    left: `${(w - aw) / 2}px`,
    top: `${(h - ah) / 2}px`,
    width: `${aw}px`,
    height: `${ah}px`,
    // What is left once the phones and the picture have gone: the cover's wash.
    background: 'linear-gradient(112deg, #f7f7f6 0%, #f6f5f0 30%, #f6efc9 46%, #f2c6c6 60%, #e8a0cf 70%, #8ea8f2 84%, #9b4fd6 100%)',
  })

  // The picture with the phones' outlines punched out.
  const holes = rects
    .map(
      (r) =>
        `<rect x="${r.x - r.w / 2}" y="${r.y - r.h / 2}" width="${r.w}" height="${r.h}" rx="${RADIUS}" transform="rotate(${-TILT} ${r.x} ${r.y})"/>`,
    )
    .join('')
  const mask = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${IMG_W} ${IMG_H}" preserveAspectRatio="none"><mask id="m"><rect width="${IMG_W}" height="${IMG_H}" fill="#fff"/><g fill="#000">${holes}</g></mask><rect width="${IMG_W}" height="${IMG_H}" mask="url(#m)"/></svg>`,
  )}")`
  const rest = layer({ background: picBg })
  rest.style.setProperty('-webkit-mask', `${mask} 0 0 / 100% 100% no-repeat`)
  rest.style.setProperty('mask', `${mask} 0 0 / 100% 100% no-repeat`)
  art.appendChild(rest)

  // The logo stays put: the same pixels, feathered so they melt into the wash.
  const feather = 'linear-gradient(90deg, #000 80%, transparent), linear-gradient(transparent, #000 25%, #000 75%, transparent)'
  const logo = layer({ inset: 'auto', left: '0', top: '32%', width: '36.5%', height: '34%', background: `url(${SRC}) 0 ${-0.32 * ah}px / ${aw}px ${ah}px no-repeat` })
  logo.style.setProperty('-webkit-mask-image', feather)
  logo.style.setProperty('mask-image', feather)
  logo.style.setProperty('-webkit-mask-composite', 'source-in')
  logo.style.setProperty('mask-composite', 'intersect')
  art.appendChild(logo)

  // Each phone, cut from the picture: a tilted, rounded window onto the picture, turned back
  // inside by the same angle so the pixels line up exactly.
  const phones = rects.map((r) => {
    const f = layer({
      inset: 'auto',
      left: `${(r.x - r.w / 2) * px}px`,
      top: `${(r.y - r.h / 2) * px}px`,
      width: `${r.w * px}px`,
      height: `${r.h * px}px`,
      borderRadius: `${RADIUS * px}px`,
      overflow: 'hidden',
      rotate: `${-TILT}deg`,
      willChange: 'transform',
    })
    const inner = layer({
      inset: 'auto',
      left: `${-(r.x - r.w / 2) * px}px`,
      top: `${-(r.y - r.h / 2) * px}px`,
      width: `${aw}px`,
      height: `${ah}px`,
      background: picBg,
      transformOrigin: `${r.x * px}px ${r.y * px}px`,
      rotate: `${TILT}deg`,
    })
    f.appendChild(inner)
    art.appendChild(f)
    return f
  })
  picture.appendChild(art)

  return new Promise((resolve) => {
    const tl = gsap.timeline({ onComplete: () => resolve() })
    // Straight up along the tilt: the phones' "up" points up and to the left on screen.
    const d = PHONE_H * px * 1.5
    phones.forEach((f, i) => {
      tl.to(f, { x: -d * sin, y: -d * cos, duration: 0.6, ease: 'power3.in', force3D: true }, i * 0.05)
      // The picture cuts some phones off at its bottom or right edge, and that straight edge would show as they
      // rise, so those fade out straight away; the rest fade as they leave.
      const cut = PHONES[i].top !== undefined || PHONES[i].u[1] * cos > IMG_W * 0.8
      tl.to(f, { opacity: 0, duration: cut ? 0.32 : 0.3, ease: cut ? 'power1.out' : 'power1.in' }, i * 0.05 + (cut ? 0 : 0.25))
    })
    tl.to(rest, { opacity: 0, duration: 0.45, ease: 'power1.inOut' }, 0.1)
    // Leave the copy in place under the opening page; the card closes once the page covers it.
    window.addEventListener('case-study-covered', () => art.remove(), { once: true })
    window.setTimeout(() => art.remove(), 5000)
  })
}
