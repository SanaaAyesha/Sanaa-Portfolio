import { useEffect, useState, type RefObject } from 'react'

export type FlowMark = { screen: string; x: number; y: number; w: number; h: number }
export type FlowLink = {
  from: string
  to: string
  /** Written beside the line; leave out for a bare arrow. */
  label?: string
  exit: 'right' | 'top' | 'up' | 'bottom'
  /** Ends on this marked box (on the `to` screen) instead of on the screen itself. */
  toMark?: string
}

/**
 * The Figma flow's markings over the screens: a red dashed box on what the user acts on, and
 * a labelled red line from that box to the screen it leads to. Drawn from where the screens
 * actually sit (measured, redrawn on resize); dashes move along each line in its direction.
 */
export function FlowLines({ container, marks, links }: { container: RefObject<HTMLElement | null>; marks: Record<string, FlowMark>; links: FlowLink[] }) {
  type Box = { l: number; t: number; w: number; h: number }
  const [boxes, setBoxes] = useState<(Box & { key: string })[]>([])
  const [paths, setPaths] = useState<{ d: string; key: string; label?: string; lx: number; ly: number; vertical?: boolean }[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const root = container.current
    if (!root) return
    const measure = () => {
      const o = root.getBoundingClientRect()
      const screen = (id: string) => {
        const el = root.querySelector<HTMLElement>(`[data-screen="${id}"] img`)
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, w: r.width, h: r.height }
      }
      const markBox = (m: FlowMark) => {
        const s = screen(m.screen)
        return s && { l: s.l + m.x * s.w, t: s.t + m.y * s.h, w: m.w * s.w, h: m.h * s.h, s }
      }
      setBoxes(
        Object.entries(marks).flatMap(([key, m]) => {
          const b = markBox(m)
          return b ? [{ key, l: b.l, t: b.t, w: b.w, h: b.h }] : []
        }),
      )
      const out: typeof paths = []
      for (const k of links) {
        const m = markBox(marks[k.from])
        const to = screen(k.to)
        if (!m || !to) continue
        const src = m.s
        const cy = m.t + m.h / 2
        const tx = (to.l + to.r) / 2
        let d = ''
        let lx = 0
        let ly = 0
        let vertical = false
        if (k.exit === 'right' && to.t < src.b && to.l > src.r - 1) {
          // into the screen beside it, straight across
          d = `M${m.l + m.w} ${cy} H${to.l - 8}`
          lx = (src.r + to.l) / 2
          ly = cy
        } else if (k.exit === 'up') {
          // out to the gap beside its screen, up over the screens, across and down into the target
          const x = src.r + 18
          const box = k.toMark ? markBox(marks[k.toMark]) : null
          if (box) {
            // ...into a marked box on the target screen: over it, then down onto its top
            const y = box.t - 28
            const bx = box.l + box.w / 2
            d = `M${m.l + m.w} ${cy} H${x} V${y} H${bx} V${box.t - 6}`
            lx = (x + bx) / 2
            ly = y
          } else {
            const y = Math.min(src.t, to.t) - 22
            d = `M${m.l + m.w} ${cy} H${x} V${y} H${tx} V${to.t - 6}`
            lx = (x + tx) / 2
            ly = y
          }
        } else if (k.exit === 'top') {
          const y = Math.min(src.t, to.t) - 22
          const sx = m.l + m.w * 0.8
          d = `M${sx} ${m.t} V${y} H${tx} V${to.t - 6}`
          lx = (sx + tx) / 2
          ly = y
        } else if (k.exit === 'right') {
          // out to the side, down past the screen, across and into the next step's screen
          const x = src.r + 22
          const y = src.b + 28
          d = `M${m.l + m.w} ${cy} H${x} V${y} H${tx} V${to.t - 6}`
          lx = x
          ly = (cy + y) / 2
          vertical = true // reads along the line, as in Figma
        } else {
          const sx = m.l + m.w / 2
          const y = src.b + 28
          d = `M${sx} ${m.t + m.h} V${y} H${tx} V${to.t - 6}`
          lx = tx
          ly = (y + to.t) / 2
        }
        out.push({ d, key: `${k.from}-${k.to}`, label: k.label, lx, ly, vertical })
      }
      setPaths(out)
      setSize({ w: root.clientWidth, h: root.scrollHeight })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    const imgs = root.querySelectorAll('img')
    imgs.forEach((img) => img.addEventListener('load', measure))
    return () => {
      ro.disconnect()
      imgs.forEach((img) => img.removeEventListener('load', measure))
    }
  }, [container, marks, links])
  return (
    <div className="cs-flow-marks" aria-hidden>
      <svg className="cs-flow-lines" width={size.w} height={size.h}>
        <defs>
          <marker id="cs-flow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#ff0d0d" />
          </marker>
        </defs>
        {boxes.map((b) => (
          <rect key={b.key} className="cs-flow-box" x={b.l} y={b.t} width={b.w} height={b.h} rx={4} />
        ))}
        {paths.map((p) => (
          <g key={p.key}>
            <path className="cs-flow-line" d={p.d} markerEnd="url(#cs-flow-head)" />
            <path className="cs-flow-dash" d={p.d} />
          </g>
        ))}
      </svg>
      {paths.map((p) => p.label && (
        <span key={p.key} className="cs-flow-label" data-vertical={p.vertical || undefined} style={{ left: p.lx, top: p.ly }}>
          {p.label}
        </span>
      ))}
    </div>
  )
}

