import { useEffect, useState, type RefObject } from 'react'

/**
 * Scroll motion for a case study, which scrolls inside its own full-page container.
 *
 * Anything marked `data-reveal` gets `data-in` once it scrolls into view; the stylesheet
 * turns that into the entrance (fade-up, mask, clip, line draw…). Marking is one-way, so
 * nothing replays or moves continuously. With reduced motion everything is shown at once.
 */
export function useReveal(scroller: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const items = root.querySelectorAll<HTMLElement>('[data-reveal]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => (el.dataset.in = ''))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          el.dataset.in = ''
          io.unobserve(el)
        }
      },
      { root, rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [scroller])
}

/**
 * Which of the given elements is nearest the middle of the scroller (for chapter and step
 * indicators). Measured on every scroll frame, so it is right whether scrolling down or up.
 */
export function useActive(scroller: RefObject<HTMLElement | null>, selector: string) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const items = [...root.querySelectorAll<HTMLElement>(selector)]
    if (!items.length) return
    let raf = 0
    const update = () => {
      raf = 0
      const box = root.getBoundingClientRect()
      const mid = box.top + box.height / 2
      let best = 0
      let bestDist = Infinity
      items.forEach((el, i) => {
        const r = el.getBoundingClientRect()
        // Inside the element counts as distance 0; otherwise distance to its nearest edge.
        const d = mid < r.top ? r.top - mid : mid > r.bottom ? mid - r.bottom : 0
        if (d < bestDist || (d === 0 && bestDist === 0 && Math.abs(r.top + r.height / 2 - mid) < Math.abs(items[best].getBoundingClientRect().top + items[best].getBoundingClientRect().height / 2 - mid))) {
          best = i
          bestDist = d
        }
      })
      setActive(best)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    root.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      root.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [scroller, selector])
  return active
}

/** 0 → 1 as the scroller moves from top to bottom. */
export function useProgress(scroller: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = root.scrollHeight - root.clientHeight
      setP(max > 0 ? root.scrollTop / max : 0)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    root.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      root.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [scroller])
  return p
}
