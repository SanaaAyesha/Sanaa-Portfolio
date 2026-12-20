import gsap from 'gsap'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { testimonials, type Testimonial } from '../data/testimonials'
import { fallbackPlan, planLayoutAsync, type Plan } from './layoutPlan'
import { useTestimonialAnimation } from './useTestimonialAnimation'
import './testimonials.css'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

/** Words: the quote rises word by word in a quick wave, never letter by letter. */
const words = (quote: string) => quote.split(/\s+/)

function Portrait({ person }: { person: Testimonial }) {
  return (
    <span className="tm-portrait">
      {person.image ? <img src={person.image} alt={`Portrait of ${person.name}`} /> : <span aria-hidden="true">{initials(person.name)}</span>}
    </span>
  )
}

/** One circle, or one reviewer (a pill row three circles wide). */
type Cell = { kind: 'dot'; tone: 'a' | 'b'; r: number; c: number } | { kind: 'row'; n: number; r: number; c0: number; c1: number; rows: number; pr: number; pc: number }

function buildGrid(plan: Plan): Cell[] {
  const out: Cell[] = []
  for (let r = 0; r < plan.rows; r++) {
    for (let c = 0; c < plan.cols; c++) {
      const slot = plan.slots.find((x) => x.r === r && x.s === c)
      if (slot) out.push({ kind: 'row', n: slot.n, r, c0: slot.c0, c1: slot.c1, rows: slot.rows, pr: slot.pr, pc: slot.pc })
      else if (plan.slots.some((x) => r >= x.r && r < x.r + x.pr && c >= x.s && c < x.s + x.pc)) continue
      else out.push({ kind: 'dot', tone: (r * 7 + c * 3) % 5 < 2 ? 'a' : 'b', r, c })
    }
  }
  return out
}

/** Height left for the board: the screen, less the section's padding and its heading. */
function roomBelowHeading(el: HTMLElement) {
  const host = el.closest<HTMLElement>('.section-pad')
  const cs = host ? getComputedStyle(host) : null
  const pad = cs ? parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) : window.innerHeight * 0.2
  const head = host?.querySelector<HTMLElement>('[data-tm-head]')
  const above = (head?.offsetHeight ?? 0) + window.innerHeight * 0.024 + 4
  return Math.max(240, window.innerHeight - pad - above)
}

const samePlan = (a: Plan, b: Plan) => JSON.stringify(a) === JSON.stringify(b)

const useNarrow = () => {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 719px)').matches)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 719px)')
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

export function TestimonialSection() {
  const root = useRef<HTMLDivElement>(null)
  const { toggle, refit } = useTestimonialAnimation(root)
  const join = toggle
  const narrow = useNarrow()
  const [plan, setPlan] = useState<Plan>(() => fallbackPlan(testimonials.length, window.matchMedia('(max-width: 719px)').matches))
  const grid = useMemo(() => buildGrid(plan), [plan])

  // Work out where every review goes so that all of them can be open at once without touching.
  const lastInputs = useRef('')
  const planned = useRef(false)
  const run = useRef(0)
  const recompute = useCallback(() => {
    const el = root.current
    const board = el?.querySelector<HTMLElement>('[data-tm-stage]')
    const inner = el?.querySelector<HTMLElement>('.tm-inner')
    if (!el || !board || !inner) return
    const panels = Array.from(el.querySelectorAll<HTMLElement>('[data-tm-panel]'))
    const phone = window.matchMedia('(max-width: 719px)').matches
    const labels = panels.map((_, n) =>
      Math.max(
        0,
        ...Array.from(el.querySelectorAll<HTMLElement>(`[data-tm-row="${n}"] .tm-label > *`), (line) => {
          line.style.width = 'max-content'
          const w = line.offsetWidth
          line.style.width = ''
          return w
        }),
      ),
    )
    // The same measurements as last time give the same plan: skip the (slow) planning.
    const loaded = document.fonts ? Array.from(document.fonts).filter((f) => f.status === 'loaded').length : 0
    const inputs = [board.clientWidth, roomBelowHeading(el), phone, loaded, ...labels].join('|')
    if (inputs === lastInputs.current) return
    lastInputs.current = inputs
    planned.current = true
    const mine = ++run.current // a newer request cancels this one
    void planLayoutAsync(
      { inner, panels, labels, width: board.clientWidth, height: roomBelowHeading(el), narrow: phone },
      () => run.current !== mine,
    ).then((next) => {
      if (!next) return
      setPlan((prev) => {
        if (samePlan(prev, next)) {
          requestAnimationFrame(refit)
          return prev
        }
        return next
      })
    })
  }, [refit])
  useEffect(() => () => void run.current++, [])
  // The reviews sit well below the first screen, so the first plan waits until the page has painted and
  // the browser is idle (measuring them is the slowest thing on the page). The placeholder plan covers the gap.
  useLayoutEffect(() => {
    if (planned.current) {
      recompute()
      return
    }
    // Safari has no requestIdleCallback.
    const win = window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    if (!win.requestIdleCallback) {
      const t = window.setTimeout(recompute, 200)
      return () => window.clearTimeout(t)
    }
    const id = win.requestIdleCallback(() => recompute(), { timeout: 1200 })
    return () => win.cancelIdleCallback?.(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow])
  useLayoutEffect(() => {
    refit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan])
  useEffect(() => {
    const board = root.current?.querySelector<HTMLElement>('[data-tm-stage]')
    if (!board) return
    let raf = 0
    const again = () => {
      // Before the first plan exists, leave it to the idle-time run above.
      if (!planned.current) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(recompute)
    }
    const ro = new ResizeObserver(again)
    ro.observe(board)
    window.addEventListener('resize', again)
    void document.fonts?.ready.then(again)
    // A web font that arrives later changes how tall each review is.
    document.fonts?.addEventListener('loadingdone', again)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', again)
      document.fonts?.removeEventListener('loadingdone', again)
      cancelAnimationFrame(raf)
    }
  }, [recompute])

  // Slide the pill towards the portrait (or the portrait towards the pill). Past halfway, or a quick flick, joins them.
  type Drag = {
    n: number
    el: HTMLElement
    dir: number
    x: number
    x0: number
    reach: number
    dx: number
    moved: boolean
    locked: boolean
    follow: (v: number) => void
    trail: { t: number; x: number }[]
  }
  const drag = useRef<Drag | null>(null)
  const reachOf = (el: HTMLElement) => {
    const photo = el.closest('.tm-row')?.querySelector<HTMLElement>('[data-tm-photo]')
    return (photo?.offsetWidth ?? 40) * 0.5 + 12
  }
  /** Past either end it gives a little, with resistance, instead of stopping dead. */
  const soft = (v: number, lo: number, hi: number) => (v < lo ? lo + Math.max(-14, (v - lo) * 0.25) : v > hi ? hi + Math.min(14, (v - hi) * 0.25) : v)
  const springBack = (el: HTMLElement) => {
    const from = Math.abs(Number(gsap.getProperty(el, 'x')) || 0)
    return gsap.to(el, { x: 0, duration: 0.3 + Math.min(0.15, from / 300), ease: 'power3.out', overwrite: true, clearProps: 'transform' })
  }
  const onDown = (n: number, dir: number) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || drag.current) return
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    // Pick up from wherever the element is (the hint may have it mid-nudge), so it never jumps under the finger.
    const x0 = Number(gsap.getProperty(el, 'x')) || 0
    gsap.killTweensOf(el)
    gsap.set(el, { x: x0 })
    drag.current = {
      n,
      el,
      dir,
      x: e.clientX,
      x0,
      reach: reachOf(el),
      dx: x0,
      moved: false,
      locked: !!el.closest('.tm-row')?.hasAttribute('data-joined'),
      // It follows the finger with a touch of smoothing, so uneven pointer events never show as jitter.
      follow: gsap.quickTo(el, 'x', { duration: 0.12, ease: 'power3.out' }),
      trail: [{ t: performance.now(), x: e.clientX }],
    }
    root.current?.setAttribute('data-dragging', '')
    seen()
  }
  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.el !== e.currentTarget) return
    if (!d.moved && Math.abs(e.clientX - d.x) < 4) return
    d.moved = true
    if (d.locked) return
    const now = performance.now()
    d.trail.push({ t: now, x: e.clientX })
    while (d.trail.length > 2 && now - d.trail[0].t > 100) d.trail.shift()
    const raw = d.x0 + e.clientX - d.x
    d.dx = d.dir < 0 ? soft(raw, -d.reach, 0) : soft(raw, 0, d.reach)
    d.follow(d.dx)
  }
  const onUp = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || (e.type !== 'lostpointercapture' && d.el !== e.currentTarget)) return
    drag.current = null
    root.current?.removeAttribute('data-dragging')
    // Stop following the finger and carry on from where the piece actually is.
    gsap.killTweensOf(d.el)
    const here = Number(gsap.getProperty(d.el, 'x')) || 0
    gsap.set(d.el, { x: here })
    if (e.type === 'pointercancel') return void springBack(d.el)
    // Speed towards the join over the last moment: a quick flick counts even when it is short.
    const a = d.trail[0]
    const b = d.trail[d.trail.length - 1]
    const towards = b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * d.dir : 0
    const far = Math.abs(d.dx) > d.reach * 0.45
    const flick = towards > 0.5 && Math.abs(d.dx) > 6
    const commit = d.locked ? !d.moved : !d.moved || (far && towards > -0.5) || flick
    // join() refuses while busy or when this reviewer is already open: never leave the piece stranded.
    if (commit && join(d.n)) return
    if (d.moved || here !== 0) springBack(d.el)
  }

  // First visit: a short demo nudge shows which way the pill slides.
  const hinted = useRef(false)
  const hintTl = useRef<gsap.core.Timeline | null>(null)
  const seen = () => {
    hinted.current = true
    if (hintTl.current) {
      const t = hintTl.current
      hintTl.current = null
      t.kill()
      gsap.set(root.current?.querySelectorAll('[data-tm-row="0"] [data-tm-pill]') ?? [], { x: 0 })
      delete root.current?.dataset.hint
    }
    try {
      localStorage.setItem('tm-hint-seen', '1')
    } catch {}
  }
  useEffect(() => {
    const el = root.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    try {
      if (localStorage.getItem('tm-hint-seen')) return
    } catch {}
    let timer = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || hinted.current) return
        io.disconnect()
        timer = window.setTimeout(() => {
          const pill = el.querySelector<HTMLElement>('[data-tm-row="0"] [data-tm-pill]')
          if (!pill || hinted.current || el.dataset.state !== 'idle') return
          const reach = reachOf(pill)
          el.dataset.hint = ''
          hintTl.current = gsap
            .timeline({ onComplete: () => { delete el.dataset.hint; seen() } })
            .to(pill, { x: -reach, duration: 0.55, ease: 'power2.inOut' })
            .to(pill, { x: 0, duration: 0.5, ease: 'power2.inOut' }, '+=0.25')
            .to(pill, { x: -reach, duration: 0.55, ease: 'power2.inOut' }, '+=0.35')
            .to(pill, { x: 0, duration: 0.5, ease: 'power2.inOut', clearProps: 'transform' }, '+=0.25')
        }, 1200)
      },
      { threshold: 0.7 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(timer)
    }
  }, [])

  return (
    <div ref={root} className="tm" data-state="idle">
      <div className="tm-board" data-tm-stage>
        <div className="tm-inner" style={{ ['--cols' as string]: plan.cols, ['--tm-scale' as string]: plan.scale }}>
          <div className="tm-grid">
            {grid.map((cell, i) => {
              if (cell.kind === 'dot') return <span key={i} data-r={cell.r} data-c={cell.c} className={`tm-dot tm-dot--${cell.tone}`} aria-hidden="true" />
              const p = testimonials[cell.n]
              if (!p) return null
              const n = cell.n
              return (
                <div key={p.id} className="tm-row" data-tm-row={n} data-r={cell.r} data-c0={cell.c0} data-c1={cell.c1} data-rows={cell.rows} data-pr={cell.pr} style={{ ['--pr' as string]: cell.pr, ['--pc' as string]: cell.pc }}>
                  <span className="tm-join" data-tm-join aria-hidden="true" style={p.accent ? { background: p.accent } : undefined} />
                  <span className="tm-glow" data-tm-glow aria-hidden="true" />
                  <span className="tm-fillet tm-fillet--l" aria-hidden="true" />
                  <span className="tm-fillet tm-fillet--r" aria-hidden="true" />
                  <span className="tm-row-photo" data-tm-photo onPointerDown={onDown(n, 1)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onLostPointerCapture={onUp}>
                    <Portrait person={p} />
                  </span>
                  <button
                    type="button"
                    className="tm-row-pill"
                    data-tm-pill
                    style={p.accent ? { background: p.accent } : undefined}
                    aria-label={`Read the review from ${p.name}, ${p.role}`}
                    onPointerDown={onDown(n, -1)}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    onPointerCancel={onUp} onLostPointerCapture={onUp}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        join(n)
                      }
                    }}
                  >
                    <i className="tm-cue" aria-hidden="true">‹</i>
                    <div className="tm-label">
                      <strong>{p.name}</strong>
                      <span>
                        {p.role}
                        {p.company && ` at ${p.company}`}
                      </span>
                    </div>
                  </button>
                </div>
              )
            })}
          </div>

          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
            <defs>
              <filter id="tm-goo" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
                <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
              </filter>
            </defs>
          </svg>
          {testimonials.map((p, n) => (
            <div key={`t-${p.id}`} className="tm-tiles" data-tm-tiles={n} aria-hidden="true" />
          ))}

          {testimonials.map((p, n) => (
            <blockquote key={`q-${p.id}`} className="tm-panel" data-tm-panel={n} aria-label={`Review from ${p.name}`} aria-live="polite">
              <span className="tm-panel-bg" data-tm-panel-bg aria-hidden="true" />
              <p>
                <span data-tm-fade className="tm-mark" aria-hidden="true">
                  “
                </span>
                {words(p.quote).map((w, i, all) => (
                  <span key={`${p.id}-${i}`} data-tm-chunk className="tm-chunk">
                    {w}
                    {i === all.length - 1 ? (
                      <span data-tm-fade className="tm-mark tm-mark-end" aria-hidden="true">
                        ”
                      </span>
                    ) : (
                      ' '
                    )}
                  </span>
                ))}
              </p>
            </blockquote>
          ))}
        </div>
      </div>

      <h2 className="sr-only">Kind words: reviews from people Sanaa has worked with</h2>
    </div>
  )
}
