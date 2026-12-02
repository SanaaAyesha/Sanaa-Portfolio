import { useEffect, useRef } from 'react'
import catWalk from '../utils/cat_walk.mp4'

/**
 * A kitten that walks in from the left edge of the screen along the line above the footer, turns,
 * sits, and takes up a board: the whole clip, played once each time the footer comes into view.
 * It is shot on a green screen, so each frame is keyed to transparent on a canvas here. While it
 * walks, the picture is carried along the line in step with the clip; after that it stays put.
 */

/** The area of the 1920×1080 frame that holds the cat and the board (the cat's feet sit at the bottom). */
const CROP = { x: 0, y: 40, w: 1920, h: 970 }
/** Pixels drawn per source pixel; the canvas is shown smaller than this. */
const SCALE = 0.4
/** Seconds of the clip during which the kitten walks across (after that it turns and sits). */
const WALK = 1.45
/** From here the board is on its way in, and gets a lighter colour. */
const BOARD_FROM = 3.3
/** The cat spans this much of the frame's width while walking. */
const CAT_SPAN = 0.75

const W = Math.round(CROP.w * SCALE)
const H = Math.round(CROP.h * SCALE)

/** Draws the video's current frame onto a canvas with the green keyed out. */
function paint(video: HTMLVideoElement, ctx: CanvasRenderingContext2D) {
  if (video.readyState < 2) return
  ctx.drawImage(video, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, W, H)
  const frame = ctx.getImageData(0, 0, W, H)
  const d = frame.data
  // Where the board's left edge is, from a row near the bottom (nothing is lifted before the board appears).
  const boardLike = (i: number) => {
    const m = Math.max(d[i], d[i + 2])
    return d[i + 1] - m < 8 && m - Math.min(d[i], d[i + 1], d[i + 2]) < 30 && m < 215 && m > 120
  }
  let boardLeft = Infinity
  if (video.currentTime >= BOARD_FROM) {
    const row = Math.floor(H * 0.88) * W
    let run = 0
    for (let x = W - 1; x >= 0; x--) {
      if (boardLike((row + x) * 4)) run++
      else if (run >= 20) break
      else run = 0
      if (run >= 20) boardLeft = x
    }
  }
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]
    const g = d[i + 1]
    const b = d[i + 2]
    const m = r > b ? r : b
    const green = g - m
    // The board is a dull grey in the clip; lift it towards cream (the cat's white fur is brighter, so it's left alone).
    if ((i / 4) % W >= boardLeft && boardLike(i)) {
      d[i] = r + (243 - r) * 0.6
      d[i + 1] = g + (240 - g) * 0.6
      d[i + 2] = b + (232 - b) * 0.6
    }
    if (green <= 8) continue
    // Fully green is clear; in between is an edge, so lose the green tint and fade it out.
    d[i + 1] = m
    d[i + 3] = green >= 46 ? 0 : (d[i + 3] * (46 - green)) / 38
  }
  // The edge of the cut-out keeps a faint green halo from video compression: thin it by a pixel.
  const a = new Uint8Array(W * H)
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      if (a[i] && (a[i - 1] < 40 || a[i + 1] < 40 || a[i - W] < 40 || a[i + W] < 40)) d[i * 4 + 3] = a[i] * 0.25
    }
  }
  ctx.putImageData(frame, 0, 0)
}

export function CatWalk() {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d', { willReadFrequently: true })
    if (!el || !cv || !ctx) return

    const video = document.createElement('video')
    video.src = catWalk
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0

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
      el.style.transform = `translate3d(${origin() * (1 - t)}px,0,0)`
      paint(video, ctx)
      el.style.opacity = '1'
    }

    const start = () => {
      cancelAnimationFrame(raf)
      delete el.dataset.done
      el.style.opacity = '0'
      if (reduce) {
        video.currentTime = Math.max(0, video.duration - 0.1)
        video.addEventListener('seeked', () => {
          el.style.transform = 'none'
          paint(video, ctx)
          el.style.opacity = '1'
          el.dataset.done = ''
        }, { once: true })
        return
      }
      video.currentTime = 0
      el.style.transform = `translate3d(${origin()}px,0,0)`
      void video.play().catch(() => {})
      raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
      video.pause()
    }

    // When the clip ends its last frame stays on show, and the words appear on the board.
    video.addEventListener('ended', () => {
      stop()
      el.style.transform = 'none'
      paint(video, ctx)
      el.dataset.done = ''
    })

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start()
      else stop()
    })
    io.observe(el)
    video.load()

    return () => {
      io.disconnect()
      stop()
      video.removeAttribute('src')
      video.load()
    }
  }, [])

  return (
    <div
      ref={root}
      aria-hidden
      className="group pointer-events-none absolute bottom-full left-0 mb-[-8px] h-[clamp(130px,26vh,260px)] will-change-transform"
      style={{ aspectRatio: `${CROP.w} / ${CROP.h}`, opacity: 0 }}
    >
      <canvas ref={canvas} width={W} height={H} className="h-full w-full" />
      {/* Written on the board once the clip has finished. */}
      <p className="absolute top-[58%] left-[69%] w-[44%] -translate-x-1/2 -translate-y-1/2 text-center font-display text-[clamp(0.65rem,1.8vh,1.2rem)] leading-snug text-balance text-ink opacity-0 transition-opacity duration-700 group-data-[done]:opacity-100">
        Make Kitty Happy by Dropping a Review 💛
      </p>
    </div>
  )
}
