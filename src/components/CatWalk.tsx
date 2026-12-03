import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { piecePath, type Edges } from '../utils/piecePath'

/**
 * A kitten that walks in from the left edge of the screen along the line above the footer, turns,
 * and sits down, and a puzzle piece appears beside it; played once each time the footer comes into view.
 *
 * The clip is a transparent video (the green screen was keyed out once, ahead of time, by
 * scripts/key-cat.mjs): WebM for Chrome and Firefox, HEVC for Safari. While the kitten walks,
 * the picture is carried along the line in step with the clip's time; after that it stays put.
 */

/** Width and height of the clip. */
const CLIP = { w: 960, h: 484 }
/** Seconds of the clip during which the kitten walks across (after that it turns and sits). */
const WALK = 1.45
/** The moment in the clip the kitten sits down, when it meows. */
const SIT = 2.4
/** Seconds the kitten holds back after the form has finished assembling. */
const AFTER_FORM = 1.2
/** The cat spans this much of the frame's width while walking. */
const CAT_SPAN = 0.75

/** Where the puzzle piece sits beside the seated kitten, as shares of the picture's size. */
const BOARD = { left: 0.6, top: 0.22, width: 0.585, height: 0.74 }

/** A puzzle piece with a tab on top and a socket on its right side. */
function BoardPiece({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current!
    const update = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { w, h } = size
  const knob = Math.min(w, h) * 0.26
  const edges: Edges = {
    top: { kind: 'tab', size: knob, depth: knob * 0.34, at: w * 0.66 },
    right: { kind: 'socket', size: knob, depth: knob * 0.34, at: h * 0.5 },
  }
  const d = w ? piecePath(w, h, edges, 14) : ''

  return (
    <div
      ref={ref}
      className="absolute opacity-0 group-data-[done]:opacity-100 group-data-[done]:transition-opacity group-data-[done]:duration-500"
      style={{ left: `${BOARD.left * 100}%`, top: `${BOARD.top * 100}%`, width: `${BOARD.width * 100}%`, height: `${BOARD.height * 100}%` }}
    >
      <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
        <path d={d} transform="translate(0 3)" fill="#000" opacity="0.14" />
        <path d={d} className="fill-linen stroke-electric stroke-[2.5]" strokeLinejoin="round" />
      </svg>
      <div className="relative flex h-full items-center justify-center">{children}</div>
    </div>
  )
}

export function CatWalk() {
  const root = useRef<HTMLDivElement>(null)
  const clip = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = root.current
    const video = clip.current
    if (!el || !video) return

    // Browsers only let a page make sound after the visitor has clicked or typed; until then it stays quiet.
    const meow = new Audio('/audio/meow.mp3')
    meow.preload = 'auto'
    meow.volume = 0.4
    let meowed = false

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let ready = false
    let wanted = false
    /** idle: not started (or scrolled well away); playing: under way, maybe paused; done: finished and showing the last frame. */
    let state: 'idle' | 'playing' | 'done' = 'idle'

    /** Where the picture sits as the walk begins: far enough left that the cat is off the screen. */
    const origin = () => {
      const parent = el.offsetParent as HTMLElement | null
      const left = parent ? parent.getBoundingClientRect().left : 0
      return -left - el.offsetWidth * CAT_SPAN
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      // While it walks, the picture follows the clip's own time, so its feet keep pace with the ground.
      const t = Math.min(1, video.currentTime / WALK)
      el.style.transform = t >= 1 ? 'none' : `translate3d(${origin() * (1 - t)}px,0,0)`
      if (video.currentTime > 0) el.style.opacity = '1'
      if (!meowed && video.currentTime >= SIT) {
        meowed = true
        void meow.play().catch(() => {})
      }
    }

    const begin = () => {
      state = 'playing'
      cancelAnimationFrame(raf)
      delete el.dataset.done
      el.style.opacity = '0'
      if (reduce) {
        video.currentTime = Math.max(0, video.duration - 0.1)
        video.addEventListener('seeked', () => {
          el.style.transform = 'none'
          el.style.opacity = '1'
          el.dataset.done = ''
          state = 'done'
        }, { once: true })
        return
      }
      meowed = false
      if (video.currentTime !== 0) video.currentTime = 0
      el.style.transform = `translate3d(${origin()}px,0,0)`
      void video.play().catch(() => {})
      raf = requestAnimationFrame(tick)
    }

    // The kitten waits until the contact form has put itself together, then a moment longer.
    const formDone = () => !!document.querySelector('form[data-assembled]')
    let settled = false
    let wait = 0
    const onAssembled = () => {
      if (settled || wait) return
      wait = window.setTimeout(() => {
        settled = true
        go()
      }, AFTER_FORM * 1000)
    }
    window.addEventListener('contact-assembled', onAssembled)
    if (formDone()) onAssembled()

    /** Starts from the beginning, or picks up where it paused; does nothing once it has finished. */
    const go = () => {
      if (!wanted || !ready || !settled) return
      if (state === 'idle') begin()
      else if (state === 'playing' && !raf) {
        void video.play().catch(() => {})
        raf = requestAnimationFrame(tick)
      }
    }
    video.addEventListener('canplaythrough', () => {
      ready = true
      go()
    }, { once: true })

    const halt = () => {
      cancelAnimationFrame(raf)
      raf = 0
      video.pause()
    }

    // When the clip ends its last frame stays on show, and the puzzle piece and its words appear.
    video.addEventListener('ended', () => {
      halt()
      state = 'done'
      el.style.transform = 'none'
      el.dataset.done = ''
    })

    // Watches the footer, which stays put (the picture itself starts off the screen).
    // Scrolling a little away only pauses; scrolling right away resets it to play again from the start.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio === 0) {
          wanted = false
          halt()
          state = 'idle'
          delete el.dataset.done
          el.style.opacity = '0'
        } else if (entry.intersectionRatio >= 0.5) {
          wanted = true
          go()
        } else if (state === 'playing') {
          wanted = false
          halt()
        }
      },
      { threshold: [0, 0.5] },
    )
    io.observe((el.offsetParent as HTMLElement | null) ?? el)
    return () => {
      window.removeEventListener('contact-assembled', onAssembled)
      window.clearTimeout(wait)
      io.disconnect()
      halt()
    }
  }, [])

  return (
    <div
      ref={root}
      aria-hidden
      className="group pointer-events-none absolute bottom-full left-0 mb-[-8px] h-[clamp(130px,26vh,260px)] will-change-transform"
      style={{ aspectRatio: `${CLIP.w} / ${CLIP.h}`, opacity: 0 }}
    >
      {/* The puzzle piece that appears beside the kitten once it has sat down. */}
      <BoardPiece>
        <p className="w-[72%] text-center font-display text-[clamp(0.65rem,1.8vh,1.2rem)] leading-snug text-balance text-ink">
          Make Kitty Happy by Dropping a Review 💛
        </p>
      </BoardPiece>
      <video ref={clip} muted playsInline preload="auto" className="relative h-full w-full">
        {/* Safari plays the HEVC file with its transparency; the others take the WebM. */}
        <source src="/cat/cat.mov" type='video/mp4; codecs="hvc1"' />
        <source src="/cat/cat.webm" type="video/webm" />
      </video>
    </div>
  )
}
