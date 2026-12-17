import gsap from 'gsap'
import { useCallback, useEffect, useRef, type RefObject } from 'react'

interface Box {
  x: number
  y: number
  w: number
  h: number
}
interface Unit {
  el: HTMLElement
  from: Box
  to: Box
  d: number
  rad: string
}
/** One reviewer's own animation state: any number of them can be open at once. */
interface Slot {
  phase: 'closed' | 'opening' | 'open' | 'closing'
  tl: gsap.core.Timeline | null
  /** The circles this reviewer's panel is made of, with where each sits and the tile it grows into. */
  units: Unit[]
  /** The neck between pill and panel: grows from a blob under the pill. */
  bridge: { from: Box; to: Box } | null
  /** Top-left of this reviewer's (small) goo layer, in board pixels. */
  org: { x: number; y: number }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Everything happens inside the edge-to-edge circle grid. Each inactive circle is a unit of space. Joining a
 * reviewer's pill to their portrait fuses the two; then every circle in that reviewer's block (the row under
 * the pill, the panel rows) grows into its own grid tile, so together they become one clean panel that follows
 * the grid. The review is written there. Tapping the open pill plays it backwards.
 *
 * The layout planner guarantees the blocks never overlap, so every reviewer can be open together.
 * State lives in refs (mirrored to `data-state` on the root), so animation never re-renders React.
 */
/** How much faster than first drawn a card opens and closes. Timelines are sped up; the tile tweens that start from them use `quick`. */
const SPEED = 1.7
const quick = (seconds: number) => seconds / SPEED

export function useTestimonialAnimation(root: RefObject<HTMLElement | null>) {
  const slots = useRef<Slot[]>([])
  const slot = (n: number) => (slots.current[n] ??= { phase: 'closed', tl: null, units: [], bridge: null, org: { x: 0, y: 0 } })

  const q = <T extends Element>(sel: string) => root.current?.querySelector<T>(sel) ?? null
  const qa = <T extends Element>(sel: string) => Array.from(root.current?.querySelectorAll<T>(sel) ?? [])
  const part = (row: Element | null, name: string) => row?.querySelector<HTMLElement>(`[data-tm-${name}]`) ?? null
  const rowOf = (n: number) => q<HTMLElement>(`[data-tm-row="${n}"]`)
  const panelOf = (n: number) => q<HTMLElement>(`[data-tm-panel="${n}"]`)
  const tilesOf = (n: number) => q<HTMLElement>(`[data-tm-tiles="${n}"]`)
  const inPanel = (n: number, sel: string) => Array.from(panelOf(n)?.querySelectorAll<HTMLElement>(sel) ?? [])

  const syncState = () => {
    const all = slots.current.filter(Boolean)
    const busy = all.some((s) => s.phase === 'opening' || s.phase === 'closing')
    const open = all.some((s) => s.phase === 'open')
    if (root.current) root.current.dataset.state = busy ? 'busy' : open ? 'complete' : 'idle'
  }

  /** A rect in board pixels. Layout offsets, so a section mid-transition (scaled) can't skew it. */
  const boxOf = (el: HTMLElement): Box => {
    const board = q<HTMLElement>('[data-tm-stage]')!
    let x = 0
    let y = 0
    let n: HTMLElement | null = el
    while (n && n !== board) {
      x += n.offsetLeft
      y += n.offsetTop
      n = n.offsetParent as HTMLElement | null
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight }
  }

  /** Lays reviewer `n`'s panel under their pill and works out each circle's tile. */
  const measure = (n: number) => {
    const row = rowOf(n)
    const panel = panelOf(n)
    const grid = q<HTMLElement>('.tm-grid')
    if (!row || !panel || !grid) return false
    const s = slot(n)
    const r = Number(row.dataset.r)
    const R = Number(row.dataset.rows) || 2
    const pr = Number(row.dataset.pr) || 1
    const rb = boxOf(row)
    const cell = qa<HTMLElement>('.tm-grid > .tm-dot')[0]?.offsetHeight || rb.h
    const cs = getComputedStyle(grid)
    const vgap = parseFloat(cs.rowGap) || 0
    const hgap = parseFloat(cs.columnGap) || vgap
    const c0 = Number(row.dataset.c0)
    const c1 = Number(row.dataset.c1)
    const below = qa<HTMLElement>('.tm-grid > .tm-dot').filter((d) => {
      const dr = Number(d.dataset.r)
      const dc = Number(d.dataset.c)
      return dr >= r + pr && dr < r + pr + R && dc >= c0 && dc <= c1
    })
    if (below.length < R * (c1 - c0 + 1)) return false
    const bx = below.map(boxOf)
    const left = Math.min(...bx.map((b) => b.x))
    const right = Math.max(...bx.map((b) => b.x + b.w))
    const topY = Math.min(...bx.map((b) => b.y))
    panel.style.left = `${left}px`
    panel.style.width = `${right - left}px`
    panel.style.top = `${topY}px`
    // On wider screens the card hugs its text; on phones it fills its whole rows of circles.
    const fill = window.matchMedia('(max-width: 719px)').matches ? Math.max(...bx.map((b) => b.y + b.h)) - topY : 0
    panel.style.minHeight = `${fill}px`
    // Every circle is either wholly under the card or left showing. A card that would stop partway down a row
    // of circles takes in the whole row, and spends the extra height on line spacing rather than padding.
    const text = panel.querySelector('p')!
    text.style.lineHeight = ''
    let h = Math.max(fill || cell, panel.offsetHeight)
    const columnDots = qa<HTMLElement>('.tm-grid > .tm-dot').filter(
      (d) => Number(d.dataset.r) >= r + pr && Number(d.dataset.c) >= c0 && Number(d.dataset.c) <= c1,
    )
    const column = columnDots.map(boxOf)
    const cut = () => column.find((b) => b.y < topY + h - 1 && b.y + b.h > topY + h + 1)
    if (!fill && cut()) {
      const natural = panel.offsetHeight
      for (let row = cut(); row; row = cut()) h = row.y + row.h - topY
      const { lineHeight, fontSize } = getComputedStyle(text)
      const line = parseFloat(lineHeight)
      const lines = Math.max(1, Math.round(text.offsetHeight / line))
      text.style.lineHeight = `${Math.min(line + Math.max(0, h - natural) / lines, parseFloat(fontSize) * 2.1)}px`
      panel.style.minHeight = `${h}px`
    }
    const covered = columnDots.filter((el) => boxOf(el).y < topY + h - 1)
    const lastRow = Math.max(...covered.map((el) => Number(el.dataset.r)))
    const P: Box = { x: left, y: topY, w: right - left, h }
    // Corners that stick out past the pill are rounded; flush ones run straight into it.
    const extL = left < rb.x - 1
    const extR = right > rb.x + rb.w + 1
    const rad = `${cell * 0.5}px`
    const bgEl = panel.querySelector<HTMLElement>('[data-tm-panel-bg]')
    if (bgEl) bgEl.style.borderRadius = `${extL ? rad : '0'} ${extR ? rad : '0'} ${rad} ${rad}`
    row.dataset.ext = `${extL ? 'l' : ''}${extR ? 'r' : ''}`

    const pill = { x: rb.x + rb.w / 2, y: rb.y + rb.h / 2 }
    const neckTop = rb.y + rb.h / 2
    const blob = cell * 0.4
    s.bridge = {
      from: { x: rb.x + rb.w / 2 - blob / 2, y: rb.y + rb.h - blob / 2, w: blob, h: blob },
      to: { x: rb.x, y: neckTop, w: rb.w, h: topY - neckTop + 2 },
    }
    s.units = covered
      .map((el) => {
        const from = boxOf(el)
        const dr = Number(el.dataset.r)
        const dc = Number(el.dataset.c)
        const x0 = dc === c0 ? P.x : from.x - hgap / 2
        const x1 = dc === c1 ? P.x + P.w : from.x + from.w + hgap / 2 + 1
        const y0 = dr === r + pr ? P.y : from.y - vgap / 2
        const y1 = dr === lastRow ? P.y + P.h : from.y + from.h + vgap / 2 + 1
        const d = Math.hypot(from.x + from.w / 2 - pill.x, from.y + from.h / 2 - pill.y)
        const top = dr === r + pr
        const bot = dr === lastRow
        const rr = [top && dc === c0 && extL, top && dc === c1 && extR, bot && dc === c1, bot && dc === c0].map((x) => `${x ? cell * 0.5 : 0}px`).join(' ')
        const end = Math.min(y1, P.y + P.h)
        return { el, from, to: { x: x0, y: Math.min(y0, end), w: x1 - x0, h: Math.max(0, end - y0) }, d, rad: rr }
      })
      .sort((a, b) => a.d - b.d)
    return true
  }

  /** A circle's colour as plain rgb(): a mixed colour comes back as color(srgb ...), which GSAP cannot blend (it goes muddy). */
  const dotColour = (el: Element) => {
    const c = getComputedStyle(el).backgroundColor
    const m = c.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
    return m ? `rgb(${[m[1], m[2], m[3]].map((v) => Math.round(Number(v) * 255)).join(', ')})` : c
  }
  /** A theme's lead colour for the squares sweeping out as a card opens (--tm-wave); empty if it has none. */
  const waveColour = () => getComputedStyle(root.current!).getPropertyValue('--tm-wave').trim()
  /** Tints a tile on its way: straight to `to`, or, with a lead colour, through it first, so the wave runs ahead in that colour. */
  const tint = (tile: Element, to: string, duration: number, delay: number) => {
    const lead = waveColour()
    if (!lead) return gsap.to(tile, { backgroundColor: to, duration, delay, ease: 'power3.inOut' })
    return gsap.to(tile, {
      keyframes: [
        { backgroundColor: lead, duration: duration * 0.4, ease: 'power1.out' },
        { backgroundColor: to, duration: duration * 0.6, ease: 'power1.in' },
      ],
      delay,
    })
  }
  /** Tiles drawn over the circles while they grow; removed once the panel takes over. */
  const makeTiles = (n: number, grown: boolean) => {
    const s = slot(n)
    const layer = tilesOf(n)
    if (!layer || !s.bridge) return []
    layer.replaceChildren()
    // Keep the goo-filtered layer as small as this panel: filtering the whole board every frame made it lag.
    const rects = [...s.units.flatMap((u) => [u.from, u.to]), s.bridge.from, s.bridge.to]
    const pad = 40
    const L = Math.min(...rects.map((b) => b.x)) - pad
    const T = Math.min(...rects.map((b) => b.y)) - pad
    const Rr = Math.max(...rects.map((b) => b.x + b.w)) + pad
    const Bb = Math.max(...rects.map((b) => b.y + b.h)) + pad
    s.org = { x: L, y: T }
    layer.style.cssText = `inset:auto;left:${L}px;top:${T}px;width:${Rr - L}px;height:${Bb - T}px`
    const list = s.units.map((u) => {
      const t = document.createElement('span')
      t.className = 'tm-tile'
      const b = grown ? u.to : u.from
      t.style.cssText = `left:${b.x - L}px;top:${b.y - T}px;width:${b.w}px;height:${b.h}px;border-radius:${grown ? u.rad : `${b.h / 2}px`};background:${
        grown ? 'var(--tm-panel)' : dotColour(u.el)
      }`
      layer.append(t)
      return t
    })
    const bt = document.createElement('span')
    bt.className = 'tm-tile'
    const bb = s.bridge[grown ? 'to' : 'from']
    bt.style.cssText = `left:${bb.x - L}px;top:${bb.y - T}px;width:${bb.w}px;height:${bb.h}px;border-radius:${grown ? '0' : `${bb.h / 2}px`};background:var(--tm-panel)`
    layer.append(bt)
    list.push(bt)
    return list
  }
  const setBridge = (n: number, on: boolean) => {
    const r = rowOf(n)
    if (on) r?.setAttribute('data-bridge', '')
    else r?.removeAttribute('data-bridge')
  }
  const gooTiles = (n: number, on: boolean) => {
    const l = tilesOf(n)
    if (l) l.style.filter = on ? 'url(#tm-goo)' : ''
  }
  const clearTiles = (n: number) => {
    gooTiles(n, false)
    const l = tilesOf(n)
    l?.replaceChildren()
    l?.removeAttribute('style')
  }
  const panelColour = () => getComputedStyle(root.current!).getPropertyValue('--tm-panel').trim() || '#1f6e62'

  /** Reviewer `n`'s review, finished, with nothing mid-animation. */
  const settle = (n: number) => {
    const s = slot(n)
    s.tl?.kill()
    s.tl = null
    if (!measure(n)) return
    const row = rowOf(n)
    row?.setAttribute('data-joined', '')
    row?.setAttribute('data-bridge', '')
    panelOf(n)?.setAttribute('data-open', '')
    clearTiles(n)
    gsap.set(inPanel(n, '[data-tm-chunk], [data-tm-fade]'), { clearProps: 'transform,opacity,zIndex' })
    gsap.set(part(row, 'pill'), { clearProps: 'transform,opacity,zIndex' })
    gsap.set(part(row, 'photo'), { clearProps: 'transform,opacity,zIndex' })
    gsap.set(part(row, 'join'), { clipPath: 'inset(0% 0% 0% 0% round 999px)' })
    gsap.set(panelOf(n)?.querySelector('[data-tm-panel-bg]') ?? [], { opacity: 1 })
    gsap.set(s.units.map((u) => u.el), { opacity: 0 })
    s.phase = 'open'
    syncState()
  }

  /** Back to a plain pill and portrait, circles restored. */
  const reset = (n: number) => {
    const s = slot(n)
    const row = rowOf(n)
    s.tl?.kill()
    s.tl = null
    row?.removeAttribute('data-joined')
    row?.removeAttribute('data-bridge')
    panelOf(n)?.removeAttribute('data-open')
    clearTiles(n)
    gsap.set(panelOf(n)?.querySelector('[data-tm-panel-bg]') ?? [], { opacity: 0 })
    gsap.set(part(row, 'join'), { clearProps: 'clipPath' })
    gsap.set([part(row, 'photo'), part(row, 'pill')], { clearProps: 'transform' })
    gsap.set(s.units.map((u) => u.el), { clearProps: 'opacity' })
    s.phase = 'closed'
    syncState()
  }

  const assemble = (n: number) => {
    const s = slot(n)
    if (!measure(n)) return
    if (reducedMotion()) return settle(n)
    const row = rowOf(n)!
    const panel = panelOf(n)!
    const pill = part(row, 'pill')
    const photo = part(row, 'photo')
    const joinEl = part(row, 'join')
    const glow = part(row, 'glow')
    const bg = panel.querySelector<HTMLElement>('[data-tm-panel-bg]')
    const chunks = inPanel(n, '[data-tm-chunk]')
    const fades = inPanel(n, '[data-tm-fade]')
    const cut = (((photo?.offsetWidth ?? 0) + 4) / row.offsetWidth) * 100
    panel.setAttribute('data-open', '')
    gsap.set(bg, { opacity: 0 })
    gsap.set(chunks, { opacity: 0, y: 10 })
    gsap.set(fades, { opacity: 0 })
    gsap.set(joinEl, { clipPath: `inset(0% 0% 0% ${cut}% round 999px)` })
    s.phase = 'opening'
    syncState()
    const t = gsap.timeline({ onComplete: () => settle(n) }).timeScale(SPEED)
    s.tl = t

    // The pill presses into the portrait and they fuse into one pill.
    const slide = ((photo?.offsetWidth ?? 40) * 0.5 + 12) * 0.5
    // A piece that was swiped in is already tucked into the other: it stays there and eases home after.
    const pillSwiped = Number(gsap.getProperty(pill, 'x')) < -1
    const photoSwiped = Number(gsap.getProperty(photo, 'x')) > 1
    const reach = (photo?.offsetWidth ?? 40) * 0.5 + 12
    if (pillSwiped) t.to(pill, { x: -reach, duration: 0.2, ease: 'power2.out' }, 0)
    else if (photoSwiped) t.to(photo, { x: reach, duration: 0.2, ease: 'power2.out' }, 0)
    else {
      t.to(photo, { x: slide, duration: 0.35, ease: 'power3.inOut' }, 0)
      t.to(pill, { x: -slide, duration: 0.35, ease: 'power3.inOut' }, 0)
    }
    t.to(joinEl, { clipPath: 'inset(0% 0% 0% 0% round 999px)', duration: 0.35, ease: 'power3.out' }, 0.34)
    t.call(() => row.setAttribute('data-joined', ''), [], 0.38)
    if (pillSwiped || photoSwiped) {
      t.to(pillSwiped ? pill : photo, { x: 0, duration: 0.5, ease: 'power2.inOut' }, 0.2)
    } else {
      t.to(photo, { scale: 1, x: 0, duration: 0.4, ease: 'back.out(2)' }, 0.4)
      t.to(pill, { x: 0, duration: 0.3 }, 0.44)
    }
    t.fromTo(glow, { opacity: 0.9, scale: 0.97 }, { opacity: 0, scale: 1.06, duration: 0.5, ease: 'power2.out' }, 0.38)

    // Each circle in the block grows into its grid tile, nearest the pill first.
    const grow = 0.75
    const count = s.units.length
    // Big panels have many circles: keep the whole wave to about the same time.
    const step = Math.min(0.035, 0.7 / Math.max(1, count))
    t.call(
      () => {
        const tiles = makeTiles(n, false)
        gooTiles(n, true)
        gsap.set(s.units.map((u) => u.el), { opacity: 0 })
        const bb = s.bridge!.to
        gsap.to(tiles[count], { left: bb.x - s.org.x, top: bb.y - s.org.y, width: bb.w, height: bb.h, borderRadius: 0, duration: quick(0.7), delay: quick(0.05), ease: 'power3.inOut' })
        s.units.forEach((u, i) =>
          gsap.to(tiles[i], {
            left: u.to.x - s.org.x,
            top: u.to.y - s.org.y,
            width: u.to.w,
            height: u.to.h,
            borderRadius: u.rad,
            duration: quick(0.75),
            delay: quick(i * step),
            ease: 'power3.inOut',
          }),
        )
        s.units.forEach((_, i) => tint(tiles[i], panelColour(), quick(0.75), quick(i * step)))
      },
      [],
      grow,
    )
    const whole = grow + 0.75 + count * step
    // The tiles are one panel now: round its outer corners.
    t.call(() => { gooTiles(n, false); setBridge(n, true) }, [], whole - 0.05)
    t.to(bg, { opacity: 1, duration: 0.2 }, whole)
    t.call(() => clearTiles(n), [], whole + 0.2)
    t.to(fades, { opacity: 1, duration: 0.4, ease: 'power1.out' }, whole)
    t.to(chunks, { opacity: 1, y: 0, duration: 0.45, stagger: 0.012, ease: 'power2.out' }, whole + 0.05)
  }

  /** Take it apart: text out, panel back into tiles, tiles back into circles, pill splits. */
  const close = (n: number) => {
    const s = slot(n)
    if (!measure(n) && !s.units.length) return reset(n)
    if (reducedMotion()) return reset(n)
    const row = rowOf(n)
    const photo = part(row, 'photo')
    const joinEl = part(row, 'join')
    const cut = (((photo?.offsetWidth ?? 0) + 4) / (row?.offsetWidth || 1)) * 100
    s.tl?.kill()
    s.phase = 'closing'
    syncState()
    const t = gsap.timeline({ onComplete: () => reset(n) }).timeScale(SPEED)
    s.tl = t
    const count = s.units.length
    const step = Math.min(0.012, 0.3 / Math.max(1, count))
    t.to(inPanel(n, '[data-tm-chunk]'), { opacity: 0, y: -8, duration: 0.18, stagger: 0.003, ease: 'power1.in' }, 0)
    t.to(inPanel(n, '[data-tm-fade]'), { opacity: 0, duration: 0.2 }, 0)
    t.call(
      () => {
        setBridge(n, false)
        const tiles = makeTiles(n, true)
        gooTiles(n, true)
        const bf = s.bridge!.from
        gsap.to(tiles[count], { left: bf.x - s.org.x, top: bf.y - s.org.y, width: bf.w, height: bf.h, borderRadius: bf.h / 2, opacity: 0, duration: quick(0.36), ease: 'power3.inOut' })
        gsap.set(panelOf(n)?.querySelector('[data-tm-panel-bg]') ?? [], { opacity: 0 })
        s.units.forEach((u, i) =>
          gsap.to(tiles[i], {
            left: u.from.x - s.org.x,
            top: u.from.y - s.org.y,
            width: u.from.w,
            height: u.from.h,
            borderRadius: u.from.h / 2,
            duration: quick(0.32),
            delay: quick((count - 1 - i) * step),
            ease: 'power3.inOut',
          }),
        )
        s.units.forEach((u, i) => gsap.to(tiles[i], { backgroundColor: dotColour(u.el), duration: quick(0.32), delay: quick((count - 1 - i) * step), ease: 'power2.inOut' }))
      },
      [],
      0.12,
    )
    const back = 0.12 + 0.32 + count * step
    t.set(s.units.map((u) => u.el), { opacity: 1 }, back)
    t.call(() => row?.removeAttribute('data-joined'), [], back)
    t.to(joinEl, { clipPath: `inset(0% 0% 0% ${cut}% round 999px)`, duration: 0.3, ease: 'power2.in' }, back)
    t.to(photo, { scale: 1, x: 0, duration: 0.3 }, back)
  }

  /** Opens reviewer `n`, or closes them if already open. Returns false when ignored (mid-animation). */
  const toggle = useCallback((n: number) => {
    const s = slot(n)
    if (s.phase === 'opening' || s.phase === 'closing') return false
    if (s.phase === 'open') close(n)
    else assemble(n)
    return true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** The grid changed (resize or a new plan): put every open panel back where it belongs, with nothing mid-animation. */
  const refit = useCallback(() => {
    gsap.set(qa('.tm-grid > .tm-dot'), { clearProps: 'opacity' })
    slots.current.forEach((s, n) => {
      if (!s) return
      if (s.phase === 'closing') reset(n)
      else if (s.phase === 'opening' || s.phase === 'open') settle(n)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => () => slots.current.forEach((s) => s?.tl?.kill()), [])

  return { toggle, refit }
}
