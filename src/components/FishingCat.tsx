import gsap from 'gsap'
import type { AnimationItem } from 'lottie-web'
import { useEffect, useRef, type RefObject } from 'react'

/* The artwork is 1000 units square; its line and hook are the two layers named
   below, which can be lengthened to reach as far down as needed. */
const ART = 1000
/** How far the line stretches, and how far the hook travels, in the original file. */
const STRETCH = 2.7
const DROP = { from: 55, travel: 616 }
/** Where the cat sits, as shares of the artwork's width: the point it rocks on. */
const SEAT = { x: 0.46, y: 0.575 }
/** Marks the hook in the rendered artwork. */
const HOOK_CLASS = 'fishing-cat-hook'

type Art = { h: number; layers: any[] }

/** A copy of the artwork whose cast stretches the line `stretch` times, on a canvas `height` units tall. */
function withCast(art: Art, stretch: number, height = ART): Art {
  const copy: Art = structuredClone(art)
  const ratio = (stretch - 1) / (STRETCH - 1)
  copy.h = height
  const line = copy.layers.find((l) => l.nm === 'hook roshi')
  for (const key of line.shapes[0].it.find((it: any) => it.ty === 'tr').s.k) {
    if (key.s[1] > 100) key.s[1] = stretch * 100
  }
  const hook = copy.layers.find((l) => l.nm === 'hook')
  // The player puts this class on the hook's group, so it can be found on screen.
  hook.cl = HOOK_CLASS
  for (const key of hook.ks.p.k) key.s[1] = DROP.from + (key.s[1] - DROP.from) * ratio
  return copy
}

/**
 * The pieces snapping together shake the whole form. The cat is jolted, rocks
 * harder and harder, tips over backwards and drops away behind the fields.
 */
function knockOff(cat: HTMLElement, pieces: Element[]) {
  const size = cat.getBoundingClientRect().width
  /** Far enough down to be wholly off the screen. */
  const fall = window.innerHeight - cat.getBoundingClientRect().top + size
  gsap.set(cat, { transformOrigin: `${SEAT.x * size}px ${SEAT.y * size}px` })

  const tl = gsap.timeline()

  // The vibration: quick, and dying away.
  ;[-7, 7, -6, 5.5, -4.5, 3.5, -2.5, 1.5, -0.8, 0].forEach((x, i) => {
    tl.to(pieces, { x, y: -x * 0.35, rotation: x * 0.09, duration: 0.065, ease: 'sine.inOut' }, 0.05 + i * 0.065)
  })

  // Jolted off its seat, then fighting for balance.
  tl.to(cat, { y: -size * 0.09, duration: 0.14, ease: 'power2.out' }, 0.05)
  tl.to(cat, { y: 0, duration: 0.17, ease: 'power2.in' })
  ;[-9, 12, -15, 19, -13].forEach((rotation, i) => {
    tl.to(cat, { rotation, x: rotation * 0.35, duration: 0.17 - i * 0.008, ease: 'sine.inOut' })
  })
  // The last teeter, held for a moment.
  tl.to(cat, { rotation: -34, x: -size * 0.05, duration: 0.32, ease: 'power1.in' })
  // Over it goes: up just clear of the field, then behind it.
  tl.to(cat, { y: -size * 0.3, rotation: -62, x: -size * 0.1, duration: 0.24, ease: 'power2.out' })
  tl.set(cat, { zIndex: 0 })
  tl.to(cat, { y: fall, rotation: -205, x: -size * 0.24, duration: 1.05, ease: 'power2.in' })
  tl.set(cat, { visibility: 'hidden' })
  return tl
}

/** Whether the catch has been landed since the page loaded. */
let landed = false

/**
 * A cat that sits on the top edge of a field and fishes. The first time it is
 * seen, it casts to the bottom of the screen and reels `load` up into place; the
 * snap as it fits knocks the cat off its seat. Visitors who prefer reduced motion
 * see it sitting still.
 */
export function FishingCat({ load, className = '' }: { load: RefObject<HTMLElement | null>; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current!
    const cargo = load.current
    let cancelled = false
    let animation: AnimationItem | undefined
    let observer: IntersectionObserver | undefined
    let tumble: gsap.core.Timeline | undefined
    const pieces = Array.from(cargo?.closest('form')?.querySelectorAll('[data-piece]') ?? [])
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const release = () => {
      if (cargo) cargo.style.transform = ''
    }

    const run = async () => {
      const [{ default: lottie }, { default: art }] = await Promise.all([
        import('lottie-web/build/player/lottie_light'),
        import('../assets/fishing-cat.json'),
      ])
      if (cancelled) return

      const show = (data: Art) => {
        animation?.destroy()
        box.style.aspectRatio = `${ART} / ${data.h}`
        animation = lottie.loadAnimation({
          container: box,
          renderer: 'svg',
          loop: false,
          autoplay: false,
          animationData: data,
          rendererSettings: { preserveAspectRatio: 'xMidYMin meet' },
        })
        return animation
      }
      if (still || !cargo) {
        release()
        show(withCast(art as Art, STRETCH)).goToAndStop(0, true)
        return
      }
      // It has already fallen on this visit: nothing left to show.
      if (landed) {
        release()
        return
      }

      const slot = cargo.parentElement!
      const hookBox = () => box.querySelector(`.${HOOK_CLASS}`)!.getBoundingClientRect()
      /** Distance below its slot at which the cargo is wholly under the screen. */
      const below = () => window.innerHeight - slot.getBoundingClientRect().top + 24

      // Until then the cat sits still and the cargo waits under the screen.
      show(withCast(art as Art, STRETCH)).goToAndStop(0, true)
      cargo.style.transform = 'translateY(100vh)'

      const play = () => {
        // Try the original cast, see where the hook gets to, then lengthen the
        // line so that it reaches the bottom of the screen.
        show(withCast(art as Art, STRETCH)).goToAndStop(73, true)
        const unit = box.getBoundingClientRect().width / ART
        const short = window.innerHeight - 14 - hookBox().bottom
        const stretch = Math.max(1.3, STRETCH + (short / unit) * ((STRETCH - 1) / DROP.travel))
        const reach = (window.innerHeight - box.getBoundingClientRect().top) / unit
        const cast = show(withCast(art as Art, stretch, Math.ceil(Math.max(ART, reach + 120))))
        cast.goToAndStop(0, true)

        let caught = true
        const follow = () => {
          if (!caught) return
          const frame = cast.currentRawFrame
          const start = below()
          let y = start
          if (frame > 62) {
            // Where the cargo's top edge sits when it hangs from the hook.
            const onHook = hookBox().bottom - slot.getBoundingClientRect().top - 12
            const grab = Math.min(1, (frame - 62) / 9)
            y = start + (onHook - start) * grab * grab * (3 - 2 * grab)
          }
          if (frame > 73 && y <= 0) {
            caught = false
            release()
            // The tabs click home into their cutouts: a touch past, then settle.
            cargo.animate(
              [{ transform: 'translateY(-5px)' }, { transform: 'translateY(1.5px)', offset: 0.6 }, { transform: 'none' }],
              { duration: 320, easing: 'ease-out' },
            )
            tumble = knockOff(box, pieces)
            return
          }
          const swing = Math.sin(Math.min(1, Math.max(0, y / start)) * Math.PI * 2) * 2.2
          cargo.style.transform = `translateY(${y}px) rotate(${swing}deg)`
        }
        // Runs once each frame has been drawn, so the cargo never trails the hook.
        cast.addEventListener('drawnFrame', follow)
        cast.addEventListener('complete', release)
        follow()
        cast.play()
      }

      /** Starts once the section has stopped moving, so the line is measured where it will hang. */
      const whenSettled = () => {
        let last = NaN
        let quiet = 0
        const check = () => {
          if (cancelled) return
          const top = slot.getBoundingClientRect().top
          quiet = Math.abs(top - last) < 0.5 ? quiet + 1 : 0
          last = top
          if (quiet < 20) requestAnimationFrame(check)
          else play()
        }
        requestAnimationFrame(check)
      }

      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.intersectionRatio < 0.95) return
          landed = true
          observer?.disconnect()
          whenSettled()
        },
        { threshold: [0.95] },
      )
      observer.observe(slot)
    }

    // If the animation cannot load, the field must still be usable.
    run().catch((error) => {
      console.error('[FishingCat]', error)
      release()
    })

    return () => {
      cancelled = true
      observer?.disconnect()
      tumble?.kill()
      gsap.set([box, ...pieces], { clearProps: 'transform,transformOrigin,zIndex,visibility' })
      animation?.destroy()
      release()
    }
  }, [load])

  return <div ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />
}
