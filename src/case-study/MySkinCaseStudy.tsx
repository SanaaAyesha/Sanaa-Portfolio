import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import gsap from 'gsap'
import { mySkin } from '../data/caseStudies/mySkin'
import { isLandingPage, leaveCaseStudy, takeMorphOrigin, type MorphOrigin } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { useActive, useProgress, useReveal } from './useCaseStudyMotion'
import './caseStudy.css'
import './mySkin.css'
import { SiteBrand } from '../components/SiteBrand'

/** In page order, numbered as the sections' own headings are. */
const CHAPTERS = [
  { id: 'overview', n: '00', label: 'Overview' },
  { id: 'process', n: '01', label: 'Process' },
  { id: 'problem', n: '02', label: 'Problem' },
  { id: 'survey', n: '03', label: 'User Survey' },
  { id: 'insights', n: '04', label: 'Survey Insights' },
  { id: 'patterns', n: '05', label: 'Patterns' },
  { id: 'affinity', n: '06', label: 'Affinity Mapping' },
  { id: 'opportunities', n: '07', label: 'Opportunities' },
  { id: 'personas', n: '08', label: 'Personas' },
  { id: 'journey', n: '09', label: 'Journey Map' },
  { id: 'storyboard', n: '10', label: 'Storyboard & SWOT' },
  { id: 'competition', n: '11', label: 'Competition' },
  { id: 'brief', n: '12', label: 'Design Brief' },
]

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sets the words wrapped in **…** in bold. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  )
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

/** True once the element has scrolled into view (and stays true). */
function useSeen<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced()) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setSeen(true)
        io.disconnect()
      },
      { root: el.closest('.cs'), threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/* ─────────────────────────── Navigation ─────────────────────────── */

function TopBar({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const progress = useProgress(scroller)
  return (
    <div className="cs-top">
      <div className="site-brand-lead">
        <SiteBrand />
        <button type="button" className="cs-back" onClick={leaveCaseStudy}>
          <span aria-hidden>←</span> <span className="back-label">Back to projects</span>
        </button>
      </div>
      <p className="cs-top-title">
        <b>{mySkin.brand}</b> {mySkin.brandBy}
      </p>
      <div className="cs-top-progress" role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}

function ChapterNav({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const active = useActive(scroller, '[data-chapter]')
  const progress = useProgress(scroller)
  const shown = (scroller.current?.scrollTop ?? 0) > window.innerHeight * 0.7 || progress > 0.04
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

/* ─────────────────────────── Hero ─────────────────────────── */

function Hero({ origin }: { origin: MorphOrigin | null }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reduced()) {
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
        tl.from(mockup, { opacity: 0, x: 80, scale: 1.04, duration: 1.4, clearProps: 'transform,opacity' }, 0.2)
      }
      const t0 = origin ? 0.45 : 0
      tl.from(q('.cs-hero-brand'), { opacity: 0, y: 14, duration: 0.7 }, t0 + 0.15)
        .from(q('.cs-hero-line > span'), { yPercent: 110, duration: 0.95, stagger: 0.1 }, t0 + 0.45)
        .from(q('.cs-hero-intro, .cs-meta, .cs-scroll'), { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, t0 + 0.85)
    }, el)
    return () => ctx.revert()
  }, [origin])

  return (
    <section ref={ref} className="cs-hero ms-hero" aria-labelledby="cs-title">
      <div className="cs-hero-copy">
        <p className="cs-hero-brand">
          <span className="cs-kicker">UX Case Study · Personal project</span>
          <span className="cs-wordmark">
            {mySkin.brand} <small>{mySkin.brandBy}</small>
          </span>
        </p>
        <h1 id="cs-title" className="cs-hero-title">
          <span className="cs-hero-line">
            <span>From Confusion</span>
          </span>
          <span className="cs-hero-line">
            <span>
              <em>to Confidence.</em>
            </span>
          </span>
        </h1>
        <p className="cs-hero-intro">{mySkin.headline}</p>
        <dl className="cs-meta">
          {mySkin.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="ms-hero-art">
        <img className="cs-hero-mockup" src={mySkin.hero.src} width={mySkin.hero.w} height={mySkin.hero.h} alt={mySkin.hero.alt} fetchPriority="high" />
      </div>
      <p className="cs-scroll" aria-hidden>
        Scroll <span />
      </p>
    </section>
  )
}

/* ─────────────────────────── Sections ─────────────────────────── */

function Overview() {
  const { overview: o } = mySkin
  return (
    <section id="overview" data-chapter className="cs-section">
      <Chapter n="00" title="Project Overview" />
      <p className="ms-overview-body" data-reveal="up">
        {o.body[0]} <span className="ms-pill">{o.body[1]}</span> {o.body[2]}
      </p>
      <figure className="ms-product" data-reveal="clip">
        <Picture {...o.image} />
      </figure>
      <div className="ms-questions-head" data-reveal="up">
        <p className="ms-script">{o.questionsLead}</p>
        <p className="cs-body cs-narrow">{o.questionsBody}</p>
      </div>
      <ol className="ms-questions">
        {o.questions.map((q, i) => (
          <li key={q.q} data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }}>
            <span className="ms-questions-n">{String(i + 1).padStart(2, '0')}.</span>
            <h3>{q.q}</h3>
            <p>{q.a}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Process() {
  const { process: p } = mySkin
  return (
    <section id="process" data-chapter className="cs-section ms-wave-section">
      <Bridge>Four weeks, one question at a time.</Bridge>
      <Chapter n="01" title="Process Timeline">
        <p className="cs-body cs-narrow">{p.body}</p>
      </Chapter>
      <figure className="ms-timeline" data-reveal="clip">
        <Picture {...p.image} />
      </figure>
      {/* The same stages as text: read by screen readers, and shown where the drawing gets too small. */}
      <ol className="ms-phases">
        {p.phases.map((ph, i) => (
          <li key={ph.when} data-reveal="up" style={{ ['--d' as string]: `${i * 80}ms` }}>
            <p className="ms-phases-when">{ph.when}</p>
            <p className="ms-phases-phase">{ph.phase}</p>
            <p>{ph.did}</p>
            <p className="ms-phases-out">
              Output <b>{ph.output}</b>
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Problem() {
  const { problem: p } = mySkin
  return (
    <section id="problem" data-chapter className="cs-section">
      <Bridge>It started with a feeling many people share.</Bridge>
      <Chapter n="02" title="Problem Statement" />
      <div className="ms-problem">
        <div className="ms-problem-copy">
          {p.paragraphs.map((t, i) => (
            <p key={i} data-reveal="up" style={{ ['--d' as string]: `${i * 110}ms` }}>
              <Rich text={t} />
            </p>
          ))}
        </div>
        <figure className="ms-problem-phone" data-reveal="right">
          <Picture {...p.image} />
        </figure>
      </div>
    </section>
  )
}

function Survey() {
  const { survey: s } = mySkin
  const [ref, seen] = useSeen<HTMLOListElement>(0.6)
  return (
    <section id="survey" data-chapter className="cs-section">
      <Bridge>So we asked.</Bridge>
      <Chapter n="03" title="User Survey Questionnaire">
        <p className="cs-body cs-narrow">{s.body}</p>
      </Chapter>
      <ol ref={ref} className="ms-why" data-seen={seen || undefined} aria-label="What the survey set out to learn">
        {s.path.map((p, i) => (
          <li key={p} style={{ ['--i' as string]: i }}>
            {p}
          </li>
        ))}
      </ol>
      <ul className="ms-asked">
        {s.questions.map((q, i) => (
          <li key={q} data-reveal="up" style={{ ['--d' as string]: `${(i % 3) * 90}ms` }}>
            {q}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A 10 × 10 field of dots that fills to `value` once it is seen, counting up as it goes. */
function DotChart({ value, split, label, splitLabel }: { value: number; split?: number; label: string; splitLabel?: string }) {
  const [ref, seen] = useSeen<HTMLLIElement>(0.5)
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (reduced()) {
      setCount(value)
      return
    }
    const start = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1400)
      setCount(Math.round(value * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value])
  // Fills from the bottom row up, as the Figma charts read.
  const lit = (i: number) => {
    const fromBottom = (9 - Math.floor(i / 10)) * 10 + (i % 10)
    return fromBottom < value
  }
  return (
    <li ref={ref} className="ms-dots" data-seen={seen || undefined} data-split={split ? '' : undefined}>
      <div className="ms-dots-field" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} data-on={lit(i) ? '' : undefined} style={{ ['--i' as string]: 99 - i }} />
        ))}
      </div>
      <p className="ms-dots-n" aria-hidden>
        {count}%
      </p>
      <p className="ms-dots-label">
        {split ? (
          <>
            <span className="is-a">{label}</span> <span className="is-b">{splitLabel}</span>
          </>
        ) : (
          label
        )}
      </p>
    </li>
  )
}

function Insights() {
  const { insights: s } = mySkin
  return (
    <section id="insights" data-chapter className="cs-section">
      <Bridge>The answers came back honest, and a little messy.</Bridge>
      <Chapter n="04" title="Survey Insights">
        <p className="cs-body cs-narrow">{s.body}</p>
      </Chapter>
      <ul className="ms-pinned">
        {s.responses.map((r, i) => (
          <li key={r} data-reveal="up" style={{ ['--d' as string]: `${(i % 3) * 100}ms`, ['--r' as string]: `${((i * 37) % 5) - 2}deg` }}>
            <span className="ms-pin" aria-hidden />“{r}”
          </li>
        ))}
      </ul>
      <p className="ms-responses" data-reveal="mask">
        <span>
          <b>{s.total}</b> Responses
        </span>
      </p>
      <ol className="ms-dot-grid">
        {s.stats.map((st) => (
          <DotChart key={st.label} {...st} />
        ))}
      </ol>
    </section>
  )
}

/**
 * The takeaway, told in order once it scrolls into view: the old answer types out, "to"
 * appears, the new one types out, and only then the title shows.
 */
function Takeaway({ title, from, to }: { title: string; from: string; to: string }) {
  const ref = useRef<HTMLQuoteElement>(null)
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [step, setStep] = useState<'idle' | 'from' | 'to' | 'next' | 'done'>('idle')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced()) {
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
    <blockquote ref={ref} className="cs-takeaway" data-step={step} aria-label={`${title}: not ${from}, but ${to}`}>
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

/* The Figma's speech-bubble cards, exported one by one (px on the 2238 × 1933 frame at 2x) so
   each thought can pop in and shake on its own. The scribble stays still underneath. */
const PATTERN_W = 2238
const PATTERN_H = 1933
const PATTERN_PIECES = [
  { id: 'scribble', x: 726, y: 1248, w: 764 },
  { id: 'q1', x: 274, y: 106, w: 705 },
  { id: 'q2', x: 868, y: 0, w: 792 },
  { id: 'q4', x: 0, y: 604, w: 861 },
  { id: 'q5', x: 678, y: 630, w: 792 },
  { id: 'q3', x: 1224, y: 426, w: 896 },
  { id: 'q6', x: 31, y: 1092, w: 896 },
  { id: 'q7', x: 1222, y: 916, w: 1016 },
  { id: 'm1', x: 232, y: 572, w: 169 },
  { id: 'm2', x: 840, y: 550, w: 180 },
  { id: 'm3', x: 1608, y: 403, w: 103 },
  { id: 'm4', x: 660, y: 1076, w: 298 },
  { id: 'm5', x: 1902, y: 1040, w: 174 },
]

function Patterns() {
  const { patterns: p } = mySkin
  return (
    <section id="patterns" data-chapter className="cs-section ms-patterns-section">
      <div className="ms-pattern-band" aria-hidden />
      <Chapter n="05" title={p.title} />
      <figure className="ms-patterns">
        {PATTERN_PIECES.map((c, i) => (
          <img
            key={c.id}
            src={`/work/my-skin/patterns/${c.id}.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            className={`ms-piece is-${c.id[0]}`}
            data-reveal="pop"
            style={{
              left: `${(c.x / PATTERN_W) * 100}%`,
              top: `${(c.y / PATTERN_H) * 100}%`,
              width: `${(c.w / PATTERN_W) * 100}%`,
              ['--d' as string]: `${i * 160}ms`,
              ['--tilt' as string]: `${i % 2 ? -1 : 1}`,
            }}
          />
        ))}
        <figcaption className="ms-sr">
          <ul>
            {p.bubbles.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </figcaption>
      </figure>
      <Takeaway {...p.takeaway} />
    </section>
  )
}

function Affinity() {
  const { affinity: a } = mySkin
  return (
    <section id="affinity" data-chapter className="cs-section">
      <Bridge>Then we sorted every note into what it was really about.</Bridge>
      <Chapter n="06" title="Affinity Mapping & Key Findings">
        <p className="cs-body cs-narrow">{a.body}</p>
      </Chapter>
      <ul className="ms-folders">
        {a.groups.map((g, i) => (
          <li key={g.title} className={`ms-folder is-${g.tone}`} data-reveal="up" style={{ ['--d' as string]: `${(i % 3) * 120}ms` }}>
            <div className="ms-folder-tab">
              <h3>{g.title}</h3>
              <span className="ms-folder-count">+ {g.count}</span>
            </div>
            <ul className="ms-folder-notes">
              {g.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Opportunities({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { opportunities: o } = mySkin
  const active = useActive(scroller, '[data-pair]')
  return (
    <section id="opportunities" data-chapter className="cs-section">
      <Bridge>Every pain point pointed to something worth building.</Bridge>
      <Chapter n="07" title="Turning Insights into Opportunities">
        <p className="cs-body cs-narrow">{o.body}</p>
      </Chapter>
      <div className="ms-pairs-head" aria-hidden>
        <span className="is-pain">Pain Point</span>
        <span className="is-gain">Gain Point</span>
      </div>
      <ol className="ms-pairs">
        {o.pairs.map((p, i) => (
          <li key={p.pain.title} data-pair aria-current={i === active ? 'step' : undefined}>
            <div className="ms-pair-card is-pain">
              <h3>
                <span>{i + 1}.</span> {p.pain.title}
              </h3>
              <ul>
                {p.pain.points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <span className="ms-pair-arrow" aria-label="becomes" />
            <div className="ms-pair-card is-gain">
              <h3>
                <span>{i + 1}.</span> {p.gain.title}
              </h3>
              <ul>
                {p.gain.points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Personas() {
  const { personas: p } = mySkin
  return (
    <section id="personas" data-chapter className="cs-section">
      <Bridge>Behind every pattern was a real person.</Bridge>
      <Chapter n="08" title="Meet the users Behind the Problem…">
        <p className="cs-lead">{p.kicker}</p>
        <p className="cs-body cs-narrow">{p.body}</p>
      </Chapter>
      <ol className="ms-groups">
        {p.groups.map((g, i) => (
          <li key={g.name} className={i === 1 ? 'is-focus' : undefined} data-reveal="up" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <p className="ms-groups-ages">{g.ages}</p>
            <h3>{g.name}</h3>
            <p>{g.body}</p>
          </li>
        ))}
      </ol>
      <p className="ms-groups-note" data-reveal="up">
        Drawn out in full: two people from <b>The Overwhelmed Professional</b>
      </p>
      <div className="ms-people">
        {p.people.map((person, i) => (
          <article key={person.name} className="ms-person" data-reveal={i ? 'right' : 'left'}>
            <div className="ms-person-side">
              <div className="ms-person-id">
                <p className="ms-person-name">
                  {person.name} <span>({person.age} yrs)</span>
                </p>
                <p className="ms-person-role">{person.role}</p>
              </div>
              <Picture {...person.photo} />
            </div>
            <div className="ms-person-body">
              <p className="ms-person-bio">{person.bio}</p>
              <h4>
                <span aria-hidden>😤</span> Frustrations
              </h4>
              <ul>
                {person.frustrations.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <h4>
                <span aria-hidden>🎯</span> Needs
              </h4>
              <ul>
                {person.needs.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const MOOD_FACE = ['', '😠', '😟', '🙂', '😊', '😄']

/** The mood line under the journey: one point per stage, drawn left to right once seen. */
function MoodLine({ moods }: { moods: number[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.4)
  const W = 1000
  const H = 120
  const pts = moods.map((m, i) => ({ x: ((i + 0.5) / moods.length) * W, y: H - 16 - ((m - 1) / 4) * (H - 32) }))
  // A smooth curve through the points.
  let d = `M0 ${pts[0].y}`
  pts.forEach((p, i) => {
    const prev = i ? pts[i - 1] : { x: 0, y: p.y }
    const mx = (prev.x + p.x) / 2
    d += ` C${mx} ${prev.y} ${mx} ${p.y} ${p.x} ${p.y}`
  })
  d += ` C${(pts[pts.length - 1].x + W) / 2} ${pts[pts.length - 1].y} ${(pts[pts.length - 1].x + W) / 2} ${pts[pts.length - 1].y} ${W} ${pts[pts.length - 1].y}`
  return (
    <div ref={ref} className="ms-mood" data-seen={seen || undefined}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
        <path d={d} pathLength={1} />
      </svg>
      {pts.map((p, i) => (
        <span key={i} className="ms-mood-face" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, ['--i' as string]: i }}>
          {MOOD_FACE[moods[i]]}
        </span>
      ))}
    </div>
  )
}

function Journey() {
  const { journey: j } = mySkin
  return (
    <section id="journey" data-chapter className="cs-section">
      <Bridge>Then we followed one of them, step by step.</Bridge>
      <Chapter n="09" title="User Journey Mapping">
        <p className="cs-body cs-narrow">{j.body}</p>
      </Chapter>
      <div className="ms-journey-who" data-reveal="up">
        <h3>{j.persona}</h3>
        <p>{j.personaBody}</p>
      </div>
      <div className="ms-journey-scroll" aria-label="User journey map" data-reveal="clip">
        <table className="ms-journey">
          <thead>
            <tr>
              <th scope="col">User Steps</th>
              {j.steps.map((s) => (
                <th key={s.title} scope="col">
                  {s.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {j.rows.map((r) => (
              <tr key={r.key} className={`is-${r.key}`}>
                <th scope="row">
                  <b>{r.title}</b>
                  <span>{r.hint}</span>
                </th>
                {j.steps.map((s) => (
                  <td key={s.title}>
                    <ul>
                      {s[r.key].map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            ))}
            <tr className="is-mood">
              <th scope="row">
                <b>Mood</b>
              </th>
              <td colSpan={j.steps.length}>
                <MoodLine moods={j.steps.map((s) => s.mood)} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ol className="ms-journey-cards" aria-label="User journey, step by step">
        {j.steps.map((s, i) => (
          <li key={s.title}>
            <h3>
              <span>
                {i + 1}. {s.title}
              </span>
              <span>{MOOD_FACE[s.mood]}</span>
            </h3>
            {j.rows.map((r) => (
              <Fragment key={r.key}>
                <h4 className={`is-${r.key}`}>{r.title}</h4>
                <ul>
                  {s[r.key].map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </li>
        ))}
      </ol>
    </section>
  )
}

function Storyboard() {
  const { storyboard: s, swot } = mySkin
  return (
    <section id="storyboard" data-chapter className="cs-section">
      <Bridge>Seen as a story, the drop-off was easy to spot.</Bridge>
      <Chapter n="10" title="Story Board">
        <p className="cs-body cs-narrow">{s.body}</p>
      </Chapter>
      <figure className="ms-story" data-reveal="clip">
        {s.stages
          .filter((st) => st.side === 'top')
          .map((st) => (
            <span key={st.label} className="ms-story-label is-top" style={{ left: `${st.at * 100}%` }}>
              {st.label}
            </span>
          ))}
        <Picture {...s.image} className="ms-story-img" />
        {s.stages
          .filter((st) => st.side === 'bottom')
          .map((st) => (
            <span key={st.label} className="ms-story-label is-bottom" style={{ left: `${st.at * 100}%` }}>
              {st.label}
            </span>
          ))}
        <figcaption className="ms-sr">{s.stages.map((st) => st.label).join(' → ')}</figcaption>
      </figure>
      <h3 className="ms-sub" data-reveal="up">
        SWOT Analysis
      </h3>
      <ol className="ms-swot">
        {swot.map((q, i) => (
          <li key={q.letter} data-reveal="up" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <div className="ms-swot-head">
              <span className="ms-swot-letter" aria-hidden>
                {q.letter}
              </span>
              <p>
                <span>0{i + 1}.</span>
                {q.name}
              </p>
            </div>
            <ul>
              {q.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Competition() {
  const { competition: c } = mySkin
  const [ref, seen] = useSeen<HTMLTableElement>(0.25)
  return (
    <section id="competition" data-chapter className="cs-section">
      <Bridge>We looked at what already exists.</Bridge>
      <Chapter n="11" title="Competitive Analysis">
        <p className="cs-body cs-narrow">{c.body}</p>
      </Chapter>
      <div className="ms-compare-scroll" aria-label="Feature comparison">
        <table ref={ref} className="ms-compare" data-seen={seen || undefined}>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              {c.apps.map((a) => (
                <th key={a} scope="col" className={a === 'My Skin' ? 'is-ours' : undefined}>
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.features.map((f, r) => (
              <tr key={f.name}>
                <th scope="row">{f.name}</th>
                {f.has.map((h, k) => (
                  <td key={k} className={c.apps[k] === 'My Skin' ? 'is-ours' : undefined} style={{ ['--i' as string]: r * 4 + k }}>
                    <span className={h ? 'ms-yes' : 'ms-no'} role="img" aria-label={h ? 'Yes' : 'No'} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Brief() {
  const { brief: b, closing } = mySkin
  return (
    <section id="brief" data-chapter className="cs-section cs-closing">
      <Chapter n="12" title="Final Design Brief" />
      <p className="cs-statement" data-reveal="mask">
        <span>{b.statement}</span>
      </p>
      <ol className="ms-brief">
        {b.cards.map((card, i) => (
          <li key={card.src} data-reveal="rise" style={{ ['--d' as string]: `${i * 120}ms` }}>
            <img src={card.src} width={610} height={420} alt={card.alt} loading="lazy" decoding="async" />
            <p>
              <Rich text={card.text} />
            </p>
          </li>
        ))}
      </ol>
      <p className="ms-goal" data-reveal="up">
        {b.goal}
      </p>
      <div className="ms-end" data-reveal="up">
        <p className="ms-script">{closing.title}</p>
        <p className="cs-end-summary">{closing.body}</p>
        <p className="ms-team">
          The team behind the journey: <b>{closing.team.join(' & ')}</b>
        </p>
        <div className="cs-end-actions">
          <button type="button" className="cs-button" onClick={leaveCaseStudy}>
            ← Back to Selected Work
          </button>
          <a
            className="cs-button is-ghost"
            href="/#contact"
            onClick={(e) => {
              e.preventDefault()
              leaveCaseStudy()
            }}
          >
            Get in touch
          </a>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────── Page ─────────────────────────── */

/**
 * The My Skin case study. Like Vault, it opens as its own page (/work/my-skin) over the
 * portfolio, which stays where the visitor left it underneath.
 */
export default function MySkinCaseStudy() {
  const [origin] = useState(() => takeMorphOrigin())
  const [direct] = useState(() => !origin && isLandingPage())
  const page = useRef<HTMLDivElement>(null)
  useReveal(page)

  useEffect(() => {
    const release = lockScroll()
    const html = document.documentElement
    const prev = html.style.overflow
    const title = document.title
    html.style.overflow = 'hidden'
    document.title = 'My Skin — Case Study · Sanaa Ayesha'
    page.current?.scrollTo(0, 0)
    page.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leaveCaseStudy()
    window.addEventListener('keydown', onKey)
    return () => {
      release()
      html.style.overflow = prev
      html.style.background = ''
      document.title = title
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={page} className="cs cs-ms" data-morph={origin ? '' : undefined} data-direct={direct ? '' : undefined} data-lenis-prevent tabIndex={-1} role="document" aria-label="My Skin case study">
      <TopBar scroller={page} />
      <ChapterNav scroller={page} />
      <main className="cs-main">
        <Hero origin={origin} />
        <Overview />
        <Process />
        <Problem />
        <Survey />
        <Insights />
        <Patterns />
        <Affinity />
        <Opportunities scroller={page} />
        <Personas />
        <Journey />
        <Storyboard />
        <Competition />
        <Brief />
      </main>
    </div>
  )
}
