import gsap from 'gsap'
import { useLayoutEffect, type RefObject } from 'react'

/** Whether the form has assembled since the page loaded. Remounts don't replay it. */
let assembled = false

/** How much of the contact section must be on screen before the pieces set off. */
const IN_VIEW = 0.8

/**
 * The contact form's entrance, played once, the first time its section is in
 * view: the empty spaces for name and email draw themselves and their pieces
 * swing in from either side to fill them; then the message's space appears, and
 * its piece rises from under the screen, levels out above it and seats itself.
 * Skipped for reduced motion, and cut straight to the finished form if a field
 * is focused before it has ended.
 *
 * Pieces are found by `data-assemble`, their empty spaces by `data-slot`; both
 * are named "name", "email", "subject" or "message".
 */
export function useContactAssembly(form: RefObject<HTMLFormElement | null>) {
  useLayoutEffect(() => {
    const root = form.current
    if (!root) return

    /** Tells the rest of the page (the kitten waits for this) that the form is in place. */
    const mark = () => {
      root.dataset.assembled = ''
      window.dispatchEvent(new Event('contact-assembled'))
    }
    if (assembled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mark()
      return
    }

    const part = (name: string) => root.querySelector<HTMLElement>(`[data-assemble="${name}"]`)!
    const name = part('name')
    const email = part('email')
    const subject = part('subject')
    const message = part('message')
    const inside = (el: Element, selector: string) => el.querySelector(selector)!

    const slots = ['name', 'email', 'subject', 'message'].map((n) => root.querySelector<HTMLElement>(`[data-slot="${n}"]`)!)
    const lines = slots.map((el) => inside(el, '[data-slot-line]'))
    const depths = slots.map((el) => inside(el, '[data-slot-depth]'))
    const shadows = [name, email, subject, message].map((el) => inside(el, '[data-piece-shadow]'))
    const glints = [name, email, subject, message].map((el) => inside(el, '[data-piece-glint]'))
    const [nameShadow, emailShadow, subjectShadow, messageShadow] = shadows
    const sides = [name, email, subject, message].map((el) => inside(el, '[data-piece-side]'))

    /** Leaves everything exactly as the stylesheet lays it out. */
    const clear = () => {
      gsap.set([name, email, subject, message, ...shadows], { clearProps: 'transform,transformOrigin,opacity,willChange' })
      gsap.set([...depths, ...sides, ...glints], { clearProps: 'opacity' })
      gsap.set(lines, { clearProps: 'opacity,strokeDashoffset' })
    }

    // Everything waits out of sight. Opacity only: the fields stay focusable.
    gsap.set([name, email, subject, message], { opacity: 0 })
    gsap.set(depths, { opacity: 0 })
    gsap.set(lines, { opacity: 0, strokeDashoffset: 1 })

    let timeline: gsap.core.Timeline | undefined

    const build = () => {
      /** Narrow screens get shorter travel and gentler turns. */
      const k = window.innerWidth < 768 ? 0.6 : 1
      const tl = gsap.timeline({
        delay: 0.1,
        onComplete: () => {
          clear()
          mark()
        },
      })

      /** Draws the outlines of empty spaces, then lets them sink in. */
      const open = (from: number, to: number, at: number) => {
        tl.set(lines.slice(from, to), { opacity: 1 }, at)
        tl.to(lines.slice(from, to), { strokeDashoffset: 0, duration: 0.75, ease: 'power2.inOut' }, at)
        tl.to(depths.slice(from, to), { opacity: 1, duration: 0.5, ease: 'sine.inOut' }, at + 0.25)
      }

      /* ---- Name and email: their spaces, then in from either side ---- */
      open(0, 3, 0)
      const enter = 0.6
      const click = enter + 0.98
      const halves = [
        { el: name, shade: nameShadow, side: -1, at: enter },
        { el: email, shade: emailShadow, side: 1, at: enter + 0.1 },
        { el: subject, shade: subjectShadow, side: -1, at: enter + 0.2 },
      ]
      // Thickness shows only in flight: it is gone by the time a piece is home.
      tl.set(sides, { opacity: 1 }, 0)
      tl.to(sides.slice(0, 3), { opacity: 0, duration: 0.2, ease: 'power3.in' }, click)
      for (const { el, shade, side, at } of halves) {
        tl.fromTo(
          el,
          {
            x: side * 130 * k,
            y: 14,
            rotationY: side * -38 * k,
            rotationZ: side * 4 * k,
            scale: 1.05,
            transformPerspective: 900,
            willChange: 'transform',
          },
          // Hovers just off its space…
          { x: side * 11, y: -9, rotationY: side * -5 * k, rotationZ: side * 0.5, scale: 1.02, duration: 0.85, ease: 'power3.out' },
          at,
        )
        tl.to(el, { opacity: 1, duration: 0.35, ease: 'sine.out' }, at)
        tl.fromTo(shade, { y: 24, opacity: 0.3 }, { y: 16, opacity: 0.24, duration: 0.85, ease: 'power3.out' }, at)
        // …then drops in, gives a hair, and settles.
        tl.to(el, { x: side * -1.5, y: 1.5, rotationY: 0, rotationZ: 0, scale: 1, duration: 0.2, ease: 'power3.in' }, click)
        tl.to(el, { x: 0, y: 0, duration: 0.3, ease: 'power2.out' }, click + 0.2)
        tl.to(shade, { y: 0, opacity: 0, duration: 0.2, ease: 'power3.in' }, click)
      }
      tl.to(glints.slice(0, 3), { opacity: 0.9, duration: 0.07 }, click + 0.18)
      tl.to(glints.slice(0, 3), { opacity: 0, duration: 0.55, ease: 'power2.out' }, click + 0.27)

      /* ---- The message's space ---- */
      open(3, 4, click + 0.3)

      /* ---- The message piece ---- */
      const rise = click + 1.05
      /** Far enough down that it starts under the bottom of the screen. */
      const below = window.innerHeight - slots[3].getBoundingClientRect().top + 60

      // Up from below, tipped back and turned a little, slowing as it nears.
      tl.fromTo(
        message,
        {
          x: 56 * k,
          y: below,
          rotationX: 54 * k,
          rotationY: -16 * k,
          rotationZ: -7 * k,
          scale: 1.07,
          transformPerspective: 1000,
          transformOrigin: '50% 50%',
          willChange: 'transform',
        },
        { x: 10 * k, y: 26, rotationX: 21 * k, rotationY: -6 * k, rotationZ: -2.2 * k, scale: 1.055, duration: 1.15, ease: 'power2.out' },
        rise,
      )
      tl.to(message, { opacity: 1, duration: 0.25, ease: 'sine.out' }, rise)
      tl.fromTo(messageShadow, { y: 52, opacity: 0.12 }, { y: 34, opacity: 0.3, duration: 1.15, ease: 'power2.out' }, rise)

      // Levels out and lines its tabs up, hovering just past the slot.
      tl.to(
        message,
        { x: 0, y: -10, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1.035, duration: 0.6, ease: 'sine.inOut' },
        rise + 1.1,
      )
      tl.to(messageShadow, { y: 24, opacity: 0.28, duration: 0.6, ease: 'sine.inOut' }, rise + 1.1)

      // Drops in, presses a fraction too far, and comes to rest.
      const fit = rise + 1.78
      tl.to(message, { y: 2, scale: 0.992, duration: 0.2, ease: 'power3.in' }, fit)
      tl.to(messageShadow, { y: 0, opacity: 0, duration: 0.2, ease: 'power3.in' }, fit)
      tl.to(sides[3], { opacity: 0, duration: 0.2, ease: 'power3.in' }, fit)
      const landed = fit + 0.2
      tl.to(message, { y: 0, scale: 1, duration: 0.45, ease: 'power2.out' }, landed)
      // The pieces above feel it arrive.
      tl.to([name, email, subject], { y: -2.5, duration: 0.1, ease: 'power2.out' }, landed - 0.03)
      tl.to([name, email, subject], { y: 0, duration: 0.35, ease: 'power2.inOut' }, landed + 0.07)
      tl.to(glints[3], { opacity: 1, duration: 0.07 }, landed - 0.04)
      tl.to(glints[3], { opacity: 0, duration: 0.8, ease: 'power2.out' }, landed + 0.05)
      return tl
    }

    const section = root.closest('[data-puzzle-section]') ?? root
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A section taller than the window never reaches the ratio: filling the window counts too.
        if (timeline || (entry.intersectionRatio < IN_VIEW && !(entry.rootBounds != null && entry.intersectionRect.height >= entry.rootBounds.height * 0.7))) return
        assembled = true
        observer.disconnect()
        timeline = build()
      },
      { threshold: [IN_VIEW, 0.2, 0.4, 0.6, 0.8] },
    )
    observer.observe(section)

    // Someone who wants to type now should not have to wait for the show.
    const finish = () => {
      assembled = true
      observer.disconnect()
      timeline?.kill()
      clear()
      mark()
    }
    root.addEventListener('focusin', finish)

    return () => {
      root.removeEventListener('focusin', finish)
      observer.disconnect()
      timeline?.kill()
      clear()
    }
  }, [form])
}
