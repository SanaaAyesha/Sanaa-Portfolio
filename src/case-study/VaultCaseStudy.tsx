import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import gsap from 'gsap'
import { vault } from '../data/caseStudies/vault'
import { isLandingPage, leaveCaseStudy, takeMorphOrigin, type MorphOrigin } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { useActive, useProgress, useReveal } from './useCaseStudyMotion'
import './caseStudy.css'

/** In page order, numbered as the sections' own headings are. */
const CHAPTERS = [
  { id: 'overview', n: '00', label: 'Overview' },
  { id: 'insights', n: '01', label: 'Key Insights' },
  { id: 'mental-model', n: '02', label: 'Mental Model' },
  { id: 'sketches', n: '03', label: 'Sketches' },
  { id: 'wireframes', n: '04', label: 'Wireframes' },
  { id: 'high-fidelity', n: '05', label: 'High Fidelity' },
  { id: 'final-flow', n: '06', label: 'Final Flow' },
  { id: 'philosophy', n: '07', label: 'Philosophy' },
]

const SCREENS = {
  home: '/work/vault/screen-home.png',
  failure: '/work/vault/screen-failure.png',
  success: '/work/vault/screen-success.png',
}

/** A picture that keeps its space while it loads, so nothing shifts. */
function Picture({ src, w, h, alt, eager, className = '' }: { src: string; w: number; h: number; alt: string; eager?: boolean; className?: string }) {
  return (
    <img
      src={src}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`cs-img ${className}`}
      style={{ aspectRatio: `${w} / ${h}` }}
    />
  )
}

/** A screen inside a phone outline. */
function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`cs-phone ${className}`}>
      <img src={src} width={390} height={844} alt={alt} decoding="async" />
    </div>
  )
}

function Chapter({ n, title, children }: { n: string; title: string; children?: ReactNode }) {
  return (
    <header className="cs-chapter" data-reveal="up">
      <p className="cs-chapter-n">{n}</p>
      <h2 className="cs-chapter-title">{title}</h2>
      {children}
    </header>
  )
}

function Bridge({ children }: { children: ReactNode }) {
  return (
    <p className="cs-bridge" data-reveal="mask">
      <span>{children}</span>
    </p>
  )
}

/* ─────────────────────────── Navigation ─────────────────────────── */

function TopBar({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const progress = useProgress(scroller)
  return (
    <div className="cs-top">
      <button type="button" className="cs-back" onClick={leaveCaseStudy}>
        <span aria-hidden>←</span> Back to projects
      </button>
      <p className="cs-top-title">
        <b>{vault.brand}</b> {vault.brandBy}
      </p>
      <div className="cs-top-progress" role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}

function ChapterNav({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const active = useActive(scroller, '[data-chapter]')
  // Stays out of the way of the opening; appears once the reader is past it.
  const progress = useProgress(scroller)
  const shown = (scroller.current?.scrollTop ?? 0) > window.innerHeight * 0.7 || progress > 0.06
  const go = (id: string) => scroller.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <nav className="cs-nav" aria-label="Case study chapters" data-shown={shown || undefined}>
      <ol>
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <button type="button" aria-current={i === active ? 'true' : undefined} onClick={() => go(c.id)}>
              <span className="cs-nav-n">{c.n}</span>
              <span className="cs-nav-label">{c.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ─────────────────────────── Sections ─────────────────────────── */

function Hero({ origin }: { origin: MorphOrigin | null }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // No morph: the page is already in place.
      window.dispatchEvent(new Event('case-study-covered'))
      return
    }
    const q = gsap.utils.selector(el)
    const page = el.closest<HTMLElement>('.cs')
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: origin ? 0 : 0.25 })
      const mockup = q('.cs-hero-mockup')[0] as HTMLElement
      if (origin && page) {
        // The card opens out into the page, and its cover flies into the header picture.
        const W = window.innerWidth
        const H = window.innerHeight
        const c = origin.card
        tl.fromTo(
          page,
          { clipPath: `inset(${c.top}px ${W - c.right}px ${H - c.bottom}px ${c.left}px round 28px)` },
          {
            clipPath: 'inset(0px 0px 0px 0px round 0px)',
            duration: 0.9,
            ease: 'expo.inOut',
            clearProps: 'clipPath',
            // The card it grew out of can now close underneath.
            onComplete: () => window.dispatchEvent(new Event('case-study-covered')),
          },
          0,
        )
        const to = mockup.getBoundingClientRect()
        const i = origin.image
        const s = Math.min(i.width / to.width, i.height / to.height)
        tl.from(
          mockup,
          {
            x: i.left + i.width / 2 - (to.left + to.width / 2),
            y: i.top + i.height / 2 - (to.top + to.height / 2),
            scale: s,
            duration: 1.1,
            ease: 'expo.inOut',
            clearProps: 'transform',
          },
          0,
        )
      } else {
        tl.from(mockup, { opacity: 0, y: 120, rotateX: 14, scale: 0.94, duration: 1.4, clearProps: 'transform,opacity' }, 0.35)
      }
      const t0 = origin ? 0.45 : 0
      tl.from(q('.cs-hero-wash'), { opacity: 0, scale: 0.94, duration: 1.2, ease: 'power2.out' }, t0)
        .from(q('.cs-hero-brand'), { opacity: 0, y: 14, duration: 0.7 }, t0 + 0.15)
        .from(q('.cs-hero-line > span'), { yPercent: 110, duration: 0.95, stagger: 0.1 }, t0 + 0.6)
        .from(q('.cs-hero-intro, .cs-meta, .cs-scroll'), { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, t0 + 1)
    }, el)
    return () => ctx.revert()
  }, [origin])

  const [first, second] = splitHeadline(vault.headline)
  return (
    <section ref={ref} className="cs-hero" aria-labelledby="cs-title">
      <div className="cs-hero-wash" aria-hidden />
      <div className="cs-hero-copy">
        <p className="cs-hero-brand">
          <span className="cs-kicker">Case study · Property Technology</span>
          <span className="cs-wordmark">
            {vault.brand} <small>{vault.brandBy}</small>
          </span>
        </p>
        <h1 id="cs-title" className="cs-hero-title">
          <span className="cs-hero-line">
            <span>{first}</span>
          </span>
          <span className="cs-hero-line">
            <span>
              <em>{second}</em>
            </span>
          </span>
        </h1>
        <p className="cs-hero-intro">{vault.intro}</p>
        <dl className="cs-meta">
          {vault.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="cs-hero-phones">
        <img
          className="cs-hero-mockup"
          src="/work/vault/hero-mockup.png"
          width={1536}
          height={1024}
          alt="Three Vault screens in iPhone mockups: Home at a glance, a failure state with clear next steps, and a success state for reassurance"
          fetchPriority="high"
        />
      </div>
      <p className="cs-scroll" aria-hidden>
        Scroll <span />
      </p>
    </section>
  )
}

/** Breaks the headline after "documents" so the second half can carry the accent. */
function splitHeadline(text: string): [string, string] {
  const at = text.indexOf(' to ')
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [text, '']
}

function Overview() {
  return (
    <section id="overview" data-chapter className="cs-section cs-overview">
      <Chapter n="00" title="Overview" />
      <div className="cs-overview-grid">
        <div>
          <p className="cs-statement" data-reveal="mask">
            <span>{vault.headline}</span>
          </p>
          {vault.overview.paragraphs.map((p, i) => (
            <p key={i} className="cs-body" data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }}>
              {p}
            </p>
          ))}
        </div>
        <figure className="cs-overview-figure" data-reveal="rise">
          <Phone src={SCREENS.home} alt="Vault home dashboard" />
        </figure>
      </div>
    </section>
  )
}

function Insights() {
  const { insights } = vault
  return (
    <section id="insights" data-chapter className="cs-section">
      <Bridge>Understanding the problem came before designing the solution.</Bridge>
      <Chapter n="01" title="Key Insights">
        <p className="cs-lead">{insights.lead}</p>
      </Chapter>
      <div className="cs-insights">
        <ol className="cs-insight-list">
          {insights.items.map((it, i) => (
            <li key={it.quote} className="cs-insight" data-reveal={i % 2 ? 'right' : 'left'}>
              <span className="cs-insight-n">{String(i + 1).padStart(2, '0')}</span>
              <p className="cs-insight-quote">“{it.quote}”</p>
              <p className="cs-insight-body">{it.body}</p>
            </li>
          ))}
        </ol>
        <figure className="cs-persona" data-reveal="rise">
          <Picture {...insights.persona} />
        </figure>
      </div>
    </section>
  )
}

function MentalModel() {
  const { mentalModel: m } = vault
  return (
    <section id="mental-model" data-chapter className="cs-section">
      <Bridge>The next step was understanding how users think.</Bridge>
      <Chapter n="02" title="Mental Model">
        <p className="cs-lead">{m.lead}</p>
        <p className="cs-body cs-narrow">{m.body}</p>
      </Chapter>
      <ol className="cs-models">
        {m.options.map((o, i) => (
          <li key={o.n} className={`cs-model is-${o.tone}`} data-reveal="up" style={{ ['--d' as string]: `${i * 140}ms` }}>
            {o.tone === 'chosen' && <span className="cs-model-badge">Chosen direction</span>}
            <div className="cs-model-head">
              <p className="cs-model-n">{o.n}</p>
              <h3 className="cs-model-name">{o.name}</h3>
              <p className="cs-model-desc">
                {o.desc.map((line, j) => (
                  <span key={j}>{line}</span>
                ))}
              </p>
            </div>
            <ol className="cs-model-flow" aria-label={`${o.name} flow`}>
              {o.flow.map((step) => (
                <li key={step.label}>
                  <span className="cs-model-icon">
                    <img src={step.icon} width={20} height={20} alt="" />
                  </span>
                  {step.label}
                </li>
              ))}
            </ol>
            <div className="cs-model-verdict">
              <p className="cs-model-verdict-title">{o.verdict}</p>
              <p className="cs-model-verdict-note">{o.note.join(' ')}</p>
            </div>
          </li>
        ))}
      </ol>
      <Takeaway title={m.takeaway.title} from={m.takeaway.from} to={m.takeaway.to} />
    </section>
  )
}

/**
 * The takeaway, told in order once it scrolls into view: the old question types out, "to"
 * appears, the new question types out, and only then the title shows. With reduced
 * motion everything is shown at once.
 */
function Takeaway({ title, from, to }: { title: string; from: string; to: string }) {
  const ref = useRef<HTMLQuoteElement>(null)
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [step, setStep] = useState<'idle' | 'from' | 'to' | 'next' | 'done'>('idle')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setA(from)
      setB(to)
      setStep('done')
      return
    }
    let timer = 0
    let stopped = false
    const wait = (ms: number) => new Promise<void>((r) => (timer = window.setTimeout(r, ms)))
    const type = async (text: string, set: (t: string) => void) => {
      for (let i = 1; i <= text.length && !stopped; i++) {
        set(text.slice(0, i))
        await wait(50 + Math.random() * 45)
      }
    }
    const run = async () => {
      setStep('from')
      await type(from, setA)
      await wait(500)
      if (stopped) return
      setStep('to')
      await wait(700)
      if (stopped) return
      setStep('next')
      await type(to, setB)
      await wait(400)
      if (!stopped) setStep('done')
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        void run()
      },
      { root: el.closest('.cs'), threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      stopped = true
      io.disconnect()
      clearTimeout(timer)
    }
  }, [from, to])

  const caret = <span className="cs-caret" />
  return (
    <blockquote ref={ref} className="cs-takeaway" data-step={step} aria-label={`${title}: from “${from}” to “${to}”`}>
      <p className="cs-takeaway-title" aria-hidden>
        {title}
      </p>
      <p className="cs-takeaway-shift" aria-hidden>
        <span className="is-from">
          {a && `“${a}`}
          {step === 'from' && caret}
          {step !== 'from' && a === from && '”'}
        </span>
        <span className="cs-takeaway-arrow">to</span>
        <span className="is-to">
          {b && `“${b}`}
          {step === 'next' && caret}
          {step === 'done' && '”'}
        </span>
      </p>
    </blockquote>
  )
}

function Sketches() {
  const { sketches } = vault
  return (
    <section id="sketches" data-chapter className="cs-section">
      <Bridge>Ideas started taking shape on paper.</Bridge>
      <Chapter n="03" title="Before the interface, there was an idea.">
        <p className="cs-lead">Screen Explorations — Sketches</p>
        <p className="cs-body cs-narrow">{sketches.lead}</p>
      </Chapter>
      <div className="cs-sketches">
        {sketches.images.map((s, i) => (
          <figure key={s.src} className={`cs-sketch is-${i + 1}`} data-reveal="clip" style={{ ['--d' as string]: `${i * 120}ms` }}>
            <Picture {...s} />
          </figure>
        ))}
      </div>
    </section>
  )
}

function Wireframes() {
  const { wireframes: w } = vault
  return (
    <section id="wireframes" data-chapter className="cs-section">
      <Bridge>The sketches evolved into structured wireframes.</Bridge>
      <Chapter n="04" title="Shaping the Experience.">
        <p className="cs-lead">Figma — Low Fidelity Explorations</p>
        <p className="cs-body cs-narrow">
          {w.lead}. {w.body}
        </p>
        <ol className="cs-path" aria-label="Core path">
          {w.path.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
      </Chapter>
      <figure className="cs-lofi" data-reveal="clip">
        <div className="cs-lofi-scroll" tabIndex={0} aria-label="Low-fidelity wireframes, scroll sideways on small screens">
          <Picture {...w.image} />
        </div>
        <figcaption>{w.screens.join('  ·  ')}</figcaption>
      </figure>
    </section>
  )
}

function HighFidelity({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { highFidelity: hf } = vault
  const notes = hf.screens.flatMap((s) => s.notes.map((n) => ({ ...n, screen: s.key as keyof typeof SCREENS, label: s.label })))
  const active = useActive(scroller, '[data-hf-note]')
  const current = notes[active] ?? notes[0]

  return (
    <section id="high-fidelity" data-chapter className="cs-section">
      <Bridge>The structure was translated into a complete visual experience.</Bridge>
      <Chapter n="05" title="From Structure to Experience.">
        <p className="cs-lead">Figma — High Fidelity</p>
        <p className="cs-body cs-narrow">{hf.body}</p>
      </Chapter>
      <div className="cs-hf">
        <div className="cs-hf-stage">
          <div className="cs-hf-phone" data-reveal="rise">
            <div className="cs-hf-screen">
              {(Object.keys(SCREENS) as (keyof typeof SCREENS)[]).map((k) => (
                <img key={k} src={SCREENS[k]} width={390} height={844} alt="" aria-hidden={k !== current.screen} data-show={k === current.screen ? '' : undefined} loading="lazy" />
              ))}
              {/* The marking from the Figma file: it morphs from one region to the next. */}
              <span
                className="cs-hf-focus"
                data-side={current.side}
                style={{
                  left: `${current.box.x * 100}%`,
                  top: `${current.box.y * 100}%`,
                  width: `${current.box.w * 100}%`,
                  height: `${current.box.h * 100}%`,
                }}
                aria-hidden
              />
            </div>
          </div>
          <p className="cs-hf-label" aria-live="polite">
            {current.label}
          </p>
        </div>
        <ol className="cs-hf-notes">
          {notes.map((n, i) => (
            <li key={n.title} data-hf-note className="cs-hf-note" aria-current={i === active ? 'step' : undefined}>
              <svg className="cs-hf-connector" viewBox="0 0 80 2" preserveAspectRatio="none" aria-hidden>
                <line x1="0" y1="1" x2="80" y2="1" pathLength={1} />
              </svg>
              <p className="cs-hf-note-screen">{n.label}</p>
              <h3>{n.title}</h3>
              <p>{n.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

type FlowMark = { screen: string; x: number; y: number; w: number; h: number }
type FlowLink = { from: string; to: string; label: string; exit: 'right' | 'top' | 'up' | 'bottom' }

/**
 * The Figma flow's markings over the screens: a red dashed box on what the user acts on, and
 * a labelled red line from that box to the screen it leads to. Drawn from where the screens
 * actually sit (measured, redrawn on resize); dashes move along each line in its direction.
 */
function FlowLines({ container, marks, links }: { container: RefObject<HTMLElement | null>; marks: Record<string, FlowMark>; links: FlowLink[] }) {
  type Box = { l: number; t: number; w: number; h: number }
  const [boxes, setBoxes] = useState<(Box & { key: string })[]>([])
  const [paths, setPaths] = useState<{ d: string; key: string; label: string; lx: number; ly: number; vertical?: boolean }[]>([])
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
          const y = Math.min(src.t, to.t) - 22
          d = `M${m.l + m.w} ${cy} H${x} V${y} H${tx} V${to.t - 6}`
          lx = (x + tx) / 2
          ly = y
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
      {paths.map((p) => (
        <span key={p.key} className="cs-flow-label" data-vertical={p.vertical || undefined} style={{ left: p.lx, top: p.ly }}>
          {p.label}
        </span>
      ))}
    </div>
  )
}

function FinalFlow({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { flow } = vault
  const active = useActive(scroller, '[data-flow-step]')
  const steps = useRef<HTMLOListElement>(null)
  return (
    <section id="final-flow" data-chapter className="cs-section">
      <Bridge>Finally, every screen came together into a connected product journey.</Bridge>
      <Chapter n="06" title="Bringing Everything Together.">
        <p className="cs-lead">Final Flow</p>
        <p className="cs-body cs-narrow">{flow.body}</p>
        <ol className="cs-path" aria-label="Journey">
          {flow.path.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        <ul className="cs-principles">
          {flow.principles.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Chapter>
      <div className="cs-flow">
        <ol className="cs-flow-rail" aria-hidden>
          {flow.steps.map((s, i) => (
            <li key={s.title} data-on={i <= active ? '' : undefined}>
              {i + 1}
            </li>
          ))}
        </ol>
        <ol ref={steps} className="cs-flow-steps">
          <FlowLines container={steps} marks={flow.marks} links={flow.links} />
          {flow.steps.map((s, i) => (
            <li key={s.title} data-flow-step className="cs-flow-step" aria-current={i === active ? 'step' : undefined}>
              <div className="cs-flow-text" data-reveal="up">
                <p className="cs-flow-n">Step {i + 1}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
              <div className="cs-flow-screens">
                {s.screens.map((sc) => (
                  <figure key={sc.src} className="cs-flow-screen" data-screen={sc.src.split('/').pop()!.replace('.png', '')}>
                    <img src={sc.src} width={390} height={844} alt={`${sc.label} screen`} loading="lazy" decoding="async" />
                  </figure>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Closing() {
  const { philosophy: p } = vault
  return (
    <section id="philosophy" data-chapter className="cs-section cs-closing">
      <Chapter n="07" title="Every screen has a reason. Every detail has a purpose.">
        <p className="cs-lead">Product Philosophy — {p.lead}</p>
      </Chapter>
      <p className="cs-statement" data-reveal="mask">
        <span>{p.statement}</span>
      </p>
      <p className="cs-body cs-narrow" data-reveal="up">
        {p.body}
      </p>
      <ol className="cs-pillars">
        {p.pillars.map((pl, i) => (
          <li key={pl.title} data-reveal="up" style={{ ['--d' as string]: `${i * 140}ms` }}>
            <img className="cs-pillar-icon" src={pl.icon} width={34} height={34} alt="" loading="lazy" />
            <h3>{pl.title}</h3>
            <p>{pl.body}</p>
          </li>
        ))}
      </ol>
      <div className="cs-end">
        <div className="cs-end-copy" data-reveal="up">
          <p className="cs-end-summary">
            From the brief and Ramesh’s needs, through three mental models, paper sketches and low-fidelity flows, to a high-fidelity journey covering home, issue, failure and success.
          </p>
          <div className="cs-end-actions">
            <button type="button" className="cs-button" onClick={leaveCaseStudy}>
              ← Back to Selected Work
            </button>
            <a className="cs-button is-ghost" href="/#contact" onClick={(e) => { e.preventDefault(); leaveCaseStudy(); }}>
              Get in touch
            </a>
          </div>
        </div>
        <figure className="cs-end-figure" data-reveal="rise">
          <Picture {...p.image} />
        </figure>
      </div>
    </section>
  )
}

/* ─────────────────────────── Page ─────────────────────────── */

/**
 * The Vault case study. It opens as its own page (/work/vault) laid over the portfolio, which stays
 * exactly where the visitor left it underneath, so going back returns them to the same place.
 */
export default function VaultCaseStudy() {
  // Set when opened from the card, so the page can grow out of it; not on back/forward.
  const [origin] = useState(() => takeMorphOrigin())
  // Loaded or reloaded straight onto this address: show the page at once, never the home page.
  const [direct] = useState(() => !origin && isLandingPage())
  const page = useRef<HTMLDivElement>(null)
  useReveal(page)

  useEffect(() => {
    const release = lockScroll()
    const html = document.documentElement
    const prev = html.style.overflow
    const title = document.title
    html.style.overflow = 'hidden'
    document.title = 'Vault by Landeed — Case Study · Sanaa Ayesha'
    page.current?.scrollTo(0, 0)
    page.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leaveCaseStudy()
    window.addEventListener('keydown', onKey)
    return () => {
      release()
      html.style.overflow = prev
      html.style.background = "" // set by index.html when the site was loaded on this page
      document.title = title
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={page} className="cs" data-morph={origin ? '' : undefined} data-direct={direct ? '' : undefined} data-lenis-prevent tabIndex={-1} role="document" aria-label="Vault case study">
      <TopBar scroller={page} />
      <ChapterNav scroller={page} />
      <main className="cs-main">
        <Hero origin={origin} />
        <Overview />
        <Insights />
        <MentalModel />
        <Sketches />
        <Wireframes />
        <HighFidelity scroller={page} />
        <FinalFlow scroller={page} />
        <Closing />
      </main>
    </div>
  )
}
