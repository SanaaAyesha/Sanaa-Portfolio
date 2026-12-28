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
  useSidewaysHints(scroller)
}

const CHEVRON = {
  left: '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
}

/** Gives one sideways scroller no scrollbar, chevron buttons, and faded edges where more is waiting. */
function addSidewaysHints(el: HTMLElement) {
  const parent = el.parentElement
  if (!parent) return () => undefined
  if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
  el.classList.add('hs-scroller')
  const make = (dir: 'left' | 'right') => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'hs-arrow'
    b.dataset.dir = dir
    b.tabIndex = -1
    b.setAttribute('aria-label', `Scroll ${dir}`)
    b.innerHTML = CHEVRON[dir]
    b.addEventListener('click', () => el.scrollBy({ left: (dir === 'left' ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' }))
    parent.appendChild(b)
    return b
  }
  const left = make('left')
  const right = make('right')
  // A strip of several frames always rests with one frame in the middle and its neighbours peeking in either side.
  // (A single wide picture just scrolls.)
  const centre = () => {
    const kids = [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement && getComputedStyle(c).position !== 'absolute' && getComputedStyle(c).display !== 'none')
    el.classList.toggle('hs-snap', kids.length > 1)
    if (kids.length < 2) return
    // Room either side so the first and last frame can also rest in the middle, with the next one peeking in.
    const first = kids[0]
    const last = kids[kids.length - 1]
    const w0 = first.offsetWidth
    const set = (l: number, r: number) => {
      el.style.setProperty('--hs-pl', `${Math.max(0, l)}px`)
      el.style.setProperty('--hs-pr', `${Math.max(0, r)}px`)
    }
    set(0, 0)
    const free = el.clientWidth
    set((free - first.offsetWidth) / 2, (free - last.offsetWidth) / 2)
    // Frames sized as a share of the strip would change size with the padding; then leave the edges as they were.
    if (Math.abs(first.offsetWidth - w0) > 1) set(0, 0)
  }
  const look = () => {
    const l = el.scrollLeft > 4
    const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    el.toggleAttribute('data-hs-l', l)
    el.toggleAttribute('data-hs-r', r)
    for (const [b, on] of [[left, l], [right, r]] as const) {
      b.toggleAttribute('data-show', on)
      b.tabIndex = on ? 0 : -1
    }
    const top = el.offsetTop + el.offsetHeight / 2
    left.style.top = right.style.top = `${top}px`
    left.style.left = `${el.offsetLeft + 8}px`
    right.style.right = `${parent.clientWidth - el.offsetLeft - el.offsetWidth + 8}px`
  }
  centre()
  look()
  el.addEventListener('scroll', look, { passive: true })
  const ro = new ResizeObserver(() => {
    centre()
    look()
  })
  ro.observe(el)
  if (el.firstElementChild) ro.observe(el.firstElementChild)
  return () => {
    el.removeEventListener('scroll', look)
    ro.disconnect()
    left.remove()
    right.remove()
    el.classList.remove('hs-scroller', 'hs-snap')
    el.style.removeProperty('--hs-pl')
    el.style.removeProperty('--hs-pr')
    el.removeAttribute('data-hs-l')
    el.removeAttribute('data-hs-r')
  }
}

/** Every sideways scroller in the page gets the hints above (found by its overflow, so new ones need nothing extra). */
function useSidewaysHints(scroller: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const done = new Map<HTMLElement, () => void>()
    const scan = () => {
      root.querySelectorAll<HTMLElement>('*').forEach((el) => {
        if (done.has(el) || el === root || el.closest('.cs-hf-stage')) return
        const ox = getComputedStyle(el).overflowX
        if (ox === 'auto' || ox === 'scroll') done.set(el, addSidewaysHints(el))
      })
    }
    scan()
    // Some scrollers only exist at certain widths (phones), so look again when the window changes.
    window.addEventListener('resize', scan)
    return () => {
      window.removeEventListener('resize', scan)
      done.forEach((off) => off())
    }
  }, [scroller])
}

/**
 * Which of the given elements is nearest the middle of the scroller (for chapter and step
 * indicators). Measured on every scroll frame, so it is right whether scrolling down or up.
 */
/** `line` gives the y (in viewport px) a note must cross to count as current; default is the middle of the scroller. */
export function useActive(scroller: RefObject<HTMLElement | null>, selector: string, line?: () => number) {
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
      const mid = line ? line() : box.top + box.height / 2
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
