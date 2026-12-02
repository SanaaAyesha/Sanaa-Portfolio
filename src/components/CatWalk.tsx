import { useEffect, useRef } from 'react'
import catWalk from '../utils/cat_walk.mp4'

/**
 * A kitten that walks in from the left edge of the screen along the line above the footer, turns,
 * sits, and takes up a board: the whole clip, played once each time the footer comes into view.
 *
 * The clip is shot on a green screen. Each frame goes to the graphics card as a texture and a small
 * shader keys the green out, so playback stays as smooth as the video itself. While the kitten walks,
 * the picture is carried along the line in step with the clip's time; after that it stays put.
 */

/** The area of the 1920×1080 frame that holds the cat and the board (the cat's feet sit at the bottom). */
const CROP = { x: 0, y: 40, w: 1920, h: 970 }
/** Pixels drawn per source pixel (the picture is only shown at about half this size). */
const SCALE = 0.5
/** Seconds of the clip during which the kitten walks across (after that it turns and sits). */
const WALK = 1.45
/** From here the board is on its way in, and gets a lighter colour. */
const BOARD_FROM = 3.3
/** The cat spans this much of the frame's width while walking. */
const CAT_SPAN = 0.75
/** A small copy of each frame, to find where the board's left edge is. */
const PROBE = { w: 192, h: 97 }

const W = Math.round(CROP.w * SCALE)
const H = Math.round(CROP.h * SCALE)

const VERTEX = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `
precision mediump float;
uniform sampler2D tex;
uniform vec4 crop;       // x, y, w, h of the picture in the video, as shares of the frame
uniform vec2 step;       // one picture pixel, in video coordinates
uniform float boardLeft; // the board's left edge across the picture (above 1.0 means no board yet)
varying vec2 v;

vec2 at(vec2 q) { return vec2(crop.x + q.x * crop.z, crop.y + q.y * crop.w); }

// How much of a pixel is cat or board rather than green screen.
float opacity(vec3 c) {
  float green = c.g - max(c.r, c.b);
  return clamp((46.0 / 255.0 - green) / (38.0 / 255.0), 0.0, 1.0);
}

void main() {
  vec2 q = at(v);
  vec3 c = texture2D(tex, q).rgb;
  float m = max(c.r, c.b);
  float green = c.g - m;
  float a = opacity(c);

  // The board is a dull grey in the clip; lift it towards cream (the cat's white fur is brighter, so it is left alone).
  bool board = v.x >= boardLeft && green < 8.0 / 255.0 && m - min(c.r, min(c.g, c.b)) < 30.0 / 255.0 && m < 215.0 / 255.0 && m > 120.0 / 255.0;
  if (board) c = mix(c, vec3(243.0, 240.0, 232.0) / 255.0, 0.6);
  // Lose the green tint on edge pixels.
  if (green > 8.0 / 255.0) c.g = m;

  // The edge of the cut-out keeps a faint halo from video compression: thin it by a pixel.
  float n = min(min(opacity(texture2D(tex, q + vec2(step.x, 0.0)).rgb), opacity(texture2D(tex, q - vec2(step.x, 0.0)).rgb)),
                min(opacity(texture2D(tex, q + vec2(0.0, step.y)).rgb), opacity(texture2D(tex, q - vec2(0.0, step.y)).rgb)));
  if (a > 0.0 && n < 0.16) a *= 0.25;

  gl_FragColor = vec4(c * a, a);
}`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

export function CatWalk() {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    const gl = cv?.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
    const probe = document.createElement('canvas')
    probe.width = PROBE.w
    probe.height = PROBE.h
    const probeCtx = probe.getContext('2d', { willReadFrequently: true })
    if (!el || !cv || !gl || !probeCtx) return

    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const attr = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(attr)
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0)

    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const boardLeftAt = gl.getUniformLocation(program, 'boardLeft')
    const cropAt = gl.getUniformLocation(program, 'crop')
    const stepAt = gl.getUniformLocation(program, 'step')
    gl.uniform1i(gl.getUniformLocation(program, 'tex'), 0)
    gl.viewport(0, 0, W, H)

    const video = document.createElement('video')
    video.src = catWalk
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let frameCallback = 0
    let fresh = false
    let ready = false
    let wanted = false
    /** idle: not started (or scrolled well away); playing: under way, maybe paused; done: finished and showing the last frame. */
    let state: 'idle' | 'playing' | 'done' = 'idle'

    /** Sends the video's current frame through the shader onto the canvas. */
    const draw = () => {
      const vw = video.videoWidth
      const vh = video.videoHeight
      if (!vw || video.readyState < 2) return
      // The texture is flipped, so the picture's position is measured up from the bottom of the frame.
      gl.uniform4f(cropAt, CROP.x / vw, (vh - CROP.y - CROP.h) / vh, CROP.w / vw, CROP.h / vh)
      gl.uniform2f(stepAt, 1 / (W * (vw / CROP.w)), 1 / (H * (vh / CROP.h)))

      // Where the board's left edge is, from a row near the bottom (nothing is lifted before the board appears).
      let boardLeft = 2
      if (video.currentTime >= BOARD_FROM) {
        probeCtx.drawImage(video, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, PROBE.w, PROBE.h)
        const row = probeCtx.getImageData(0, Math.floor(PROBE.h * 0.88), PROBE.w, 1).data
        let run = 0
        for (let x = PROBE.w - 1; x >= 0; x--) {
          const [r, g, b] = [row[x * 4], row[x * 4 + 1], row[x * 4 + 2]]
          const m = Math.max(r, b)
          const board = g - m < 8 && m - Math.min(r, g, b) < 30 && m < 215 && m > 120
          if (board) run++
          else if (run >= 5) break
          else run = 0
          if (run >= 5) boardLeft = x / PROBE.w
        }
      }
      gl.uniform1f(boardLeftAt, boardLeft)

      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    /** Where the picture sits as the walk begins: far enough left that the cat is off the screen. */
    const origin = () => {
      const parent = el.offsetParent as HTMLElement | null
      const left = parent ? parent.getBoundingClientRect().left : 0
      return -left - el.offsetWidth * CAT_SPAN
    }

    const onFrame = () => {
      fresh = true
      frameCallback = video.requestVideoFrameCallback(onFrame)
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      // While it walks, the picture follows the clip's own time, so its feet keep pace with the ground.
      const t = Math.min(1, video.currentTime / WALK)
      el.style.transform = t >= 1 ? 'none' : `translate3d(${origin() * (1 - t)}px,0,0)`
      if (fresh) {
        fresh = false
        draw()
        el.style.opacity = '1'
      }
    }

    const begin = () => {
      state = 'playing'
      cancelAnimationFrame(raf)
      video.cancelVideoFrameCallback(frameCallback)
      delete el.dataset.done
      el.style.opacity = '0'
      if (reduce) {
        video.currentTime = Math.max(0, video.duration - 0.1)
        video.addEventListener('seeked', () => {
          el.style.transform = 'none'
          draw()
          el.style.opacity = '1'
          el.dataset.done = ''
          state = 'done'
        }, { once: true })
        return
      }
      if (video.currentTime !== 0) video.currentTime = 0
      el.style.transform = `translate3d(${origin()}px,0,0)`
      void video.play().catch(() => {})
      frameCallback = video.requestVideoFrameCallback(onFrame)
      raf = requestAnimationFrame(tick)
    }

    /** Starts from the beginning, or picks up where it paused; does nothing once it has finished. */
    const go = () => {
      if (!wanted || !ready) return
      if (state === 'idle') begin()
      else if (state === 'playing' && !raf) {
        void video.play().catch(() => {})
        frameCallback = video.requestVideoFrameCallback(onFrame)
        raf = requestAnimationFrame(tick)
      }
    }
    video.addEventListener('canplaythrough', () => {
      ready = true
      go()
    }, { once: true })

    const halt = () => {
      cancelAnimationFrame(raf)
      video.cancelVideoFrameCallback(frameCallback)
      raf = 0
      video.pause()
    }

    // When the clip ends its last frame stays on show, and the words appear on the board.
    video.addEventListener('ended', () => {
      halt()
      state = 'done'
      el.style.transform = 'none'
      draw()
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
    video.load()

    return () => {
      io.disconnect()
      halt()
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
      <p className="absolute top-[58%] left-[69%] w-[44%] -translate-x-1/2 -translate-y-1/2 text-center font-display text-[clamp(0.65rem,1.8vh,1.2rem)] leading-snug text-balance text-ink opacity-0 group-data-[done]:opacity-100 group-data-[done]:transition-opacity group-data-[done]:duration-700">
        Make Kitty Happy by Dropping a Review 💛
      </p>
    </div>
  )
}
