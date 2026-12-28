import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ExternalArrow } from '../components/Chevron'
import gsap from 'gsap'
import { penster } from '../data/caseStudies/penster'
import { isLandingPage, leaveCaseStudy, takeMorphOrigin, type MorphOrigin } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { useActive, useProgress, useReveal } from './useCaseStudyMotion'
import './caseStudy.css'
import './penster.css'
import { SiteBrand } from '../components/SiteBrand'

/** In page order, numbered as the sections' own headings are. */
const CHAPTERS = [
  { id: 'overview', n: '00', label: 'Overview' },
  { id: 'experience', n: '01', label: 'Proposed Experience' },
  { id: 'handoff', n: '02', label: 'Decisions & Handoff' },
  { id: 'prototype', n: '03', label: 'Final Prototype' },
  { id: 'design-system', n: '04', label: 'Design System' },
  { id: 'components', n: '05', label: 'Components' },
]

/* ─────────────────────────── Small pieces ─────────────────────────── */

function Picture({ src, w, h, alt, className = '' }: { src: string; w: number; h: number; alt: string; className?: string }) {
  return <img src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" className={`cs-img ${className}`} style={{ aspectRatio: `${w} / ${h}` }} />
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

/** Line icons, drawn to match the ones in the Figma cards. */
function Icon({ name }: { name: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const paths: Record<string, ReactNode> = {
    doc: (
      <>
        <path {...p} d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path {...p} d="M14 3v5h5M9 13h6M9 17h6M9 9h2" />
      </>
    ),
    video: (
      <>
        <rect {...p} x="3" y="6" width="13" height="12" rx="2" />
        <path {...p} d="m16 10 5-3v10l-5-3" />
      </>
    ),
    film: (
      <>
        <rect {...p} x="3" y="3" width="18" height="18" rx="2" />
        <path {...p} d="M3 8h18M7 3l2 5M13 3l2 5M10 12v5l4-2.5z" />
      </>
    ),
    diamond: (
      <>
        <path {...p} d="M12 2.5 21.5 12 12 21.5 2.5 12z" />
        <path {...p} d="M9 12h6M12 9l3 3-3 3" />
      </>
    ),
    layers: (
      <>
        <path {...p} d="m12 3 9 5-9 5-9-5z" />
        <path {...p} d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    clipboard: (
      <>
        <rect {...p} x="5" y="4" width="14" height="17" rx="2" />
        <path {...p} d="M9 4V3h6v1M9 12.5l2 2 4-4" />
      </>
    ),
    check: <path {...p} d="m7.5 12.5 3 3 6-6.5" />,
    arrow: <path {...p} d="M5 12h14M13 6l6 6-6 6" />,
  }
  return (
    <svg className="pn-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden>
      {paths[name]}
    </svg>
  )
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
        <b>{penster.brand}</b> {penster.brandBy}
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

/**
 * The side phones start tucked behind the middle phone (which sits on top, solid) and slide out to
 * their Figma places. They are invisible while tucked away, so nothing shows through.
 */
function fanOut(q: (sel: string) => Element[], duration: number) {
  const sides = q('.pn-hero-slot.pn-side')
  // fromTo renders its start at once, so they are hidden from the first frame, not only when the slide starts.
  return gsap
    .timeline()
    .fromTo(sides, { opacity: 0 }, { opacity: 1, duration: 0.01, immediateRender: true }, 0)
    .fromTo(
      sides,
      { xPercent: (_: number, el: HTMLElement) => -Number(el.dataset.side) * 50, scale: 0.9 },
      { xPercent: 0, scale: 1, duration, ease: 'power3.out', stagger: 0.06, immediateRender: true, clearProps: 'transform,opacity' },
      0,
    )
}

function Hero({ origin }: { origin: MorphOrigin | null }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.dispatchEvent(new Event('case-study-covered'))
      return
    }
    const q = gsap.utils.selector(el)
    const page = el.closest<HTMLElement>('.cs')
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: origin ? 0 : 0.25 })
      const mockup = q('.cs-hero-mockup')[0] as HTMLElement
      if (origin && page) {
        // The card opens out into the page, and its cover flies into the header phones.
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
        // The side phones wait hidden behind the middle one, then slide out to their places.
        tl.add(fanOut(q, 0.85), 0.8)
      } else {
        // The middle phone rises in solid (never see-through); the side phones then come out from behind it.
        tl.from(q('.pn-hero-slot.pn-mid > img'), { y: 140, scale: 0.92, duration: 1.2, ease: 'expo.out', clearProps: 'transform' }, 0.25)
        tl.add(fanOut(q, 1), 0.85)
      }
      const t0 = origin ? 0.45 : 0
      tl.from(q('.cs-hero-wash'), { opacity: 0, scale: 0.94, duration: 1.2, ease: 'power2.out' }, t0)
        .from(q('.cs-hero-brand'), { opacity: 0, y: 14, duration: 0.7 }, t0 + 0.15)
        .from(q('.cs-hero-line > span'), { yPercent: 110, duration: 0.95, stagger: 0.1 }, t0 + 0.6)
        .from(q('.cs-hero-intro, .cs-meta, .cs-scroll'), { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, t0 + 1)
    }, el)
    return () => ctx.revert()
  }, [origin])

  const { hero } = penster
  return (
    <section ref={ref} className="cs-hero" aria-labelledby="cs-title">
      <div className="cs-hero-wash" aria-hidden />
      <div className="cs-hero-copy">
        <p className="cs-hero-brand">
          <span className="cs-kicker">{penster.kicker}</span>
          <span className="pn-wordmark">
            <img src={penster.logo} width={107} height={107} alt="" />
            {penster.brand}
          </span>
        </p>
        <h1 id="cs-title" className="cs-hero-title">
          <span className="cs-hero-line">
            <span>Making professional video creation</span>
          </span>
          <span className="cs-hero-line">
            <span>
              <em>effortless for doctors.</em>
            </span>
          </span>
        </h1>
        <p className="cs-hero-intro">{penster.intro}</p>
        <dl className="cs-meta">
          {penster.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="cs-hero-phones">
        <div className="cs-hero-mockup pn-hero-mockup" style={{ aspectRatio: hero.ratio }}>
          {hero.phones.map((ph, i) => (
            <span
              key={ph.src}
              className={`pn-hero-slot ${ph.side ? 'pn-side' : 'pn-mid'}`}
              style={{ left: `${ph.left}%`, top: `${ph.top}%`, width: `${ph.width}%`, zIndex: i + 1 }}
              data-side={ph.side}
            >
              <img className="pn-hero-phone" src={ph.src} width={ph.w} height={ph.h} alt={ph.alt} fetchPriority="high" />
            </span>
          ))}
        </div>
      </div>
      <p className="cs-scroll" aria-hidden>
        Scroll <span />
      </p>
    </section>
  )
}

function Overview() {
  const { challenge, goal } = penster
  return (
    <section id="overview" data-chapter className="cs-section pn-overview">
      <Chapter n="00" title="Overview" />
      <div className="pn-problem">
        <div className="pn-problem-copy">
          <p className="cs-lead" data-reveal="up">
            {challenge.title}
          </p>
          <p className="pn-problem-text" data-reveal="mask">
            <span>{challenge.body}</span>
          </p>
        </div>
        <figure className="pn-problem-figure is-think" data-reveal="rise">
          <Picture {...challenge.image} />
        </figure>
      </div>
      <div className="pn-problem is-goal">
        <figure className="pn-problem-figure is-talk" data-reveal="rise">
          <Picture {...goal.image} />
        </figure>
        <div className="pn-problem-copy">
          <p className="cs-lead" data-reveal="up">
            {goal.title}
          </p>
          <p className="pn-problem-text" data-reveal="mask">
            <span>{goal.body}</span>
          </p>
        </div>
      </div>
    </section>
  )
}

function Experience() {
  const { experience } = penster
  return (
    <section id="experience" data-chapter className="cs-section">
      <Chapter n="01" title="The Proposed Experience">
        <p className="cs-body pn-sub">{experience.lead}</p>
      </Chapter>
      <ol className="pn-stages">
        {experience.stages.map((s, i) => (
          <li key={s.n} className="pn-stage" data-reveal="rise" style={{ ['--d' as string]: `${i * 160}ms`, ['--i' as string]: i }}>
            <div className="pn-stage-head">
              <span className="pn-stage-n">{s.n}</span>
              <span className="pn-chip">
                <Icon name={s.icon} />
              </span>
            </div>
            <h3 className="pn-stage-name">{s.name}</h3>
            {s.desc && <p className="pn-stage-desc">{s.desc}</p>}
            <ol className="pn-substeps">
              {s.steps.map((st, j) => (
                <li key={st.title} style={{ ['--j' as string]: j }}>
                  <span className="pn-dot">0{j + 1}</span>
                  <div>
                    <h4>{st.title}</h4>
                    <p>{st.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="pn-outcome">
              <span className="pn-outcome-check">
                <Icon name="check" />
              </span>
              {s.outcome}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Handoff() {
  const { handoff } = penster
  return (
    <section id="handoff" data-chapter className="cs-section">
      <Chapter n="02" title="Design, Decision and Handoff">
        <p className="cs-body pn-sub">{handoff.lead}</p>
      </Chapter>
      <div className="pn-tree">
        <p className="pn-root" data-reveal="up">
          {handoff.root}
        </p>
        {/* The connector from the shared idea down to each of the three layers. */}
        <svg className="pn-branch" viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden data-reveal="draw">
          {/* Separate lines, so each draws fully: the stem, the bar, then a drop to the centre of each card. */}
          <path d="M500 0V36" pathLength={1} />
          <path d="M500 36H166.7" pathLength={1} />
          <path d="M500 36H833.3" pathLength={1} />
          <path d="M166.7 36V70" pathLength={1} />
          <path d="M500 36V70" pathLength={1} />
          <path d="M833.3 36V70" pathLength={1} />
        </svg>
        <ol className="pn-layers">
          {handoff.layers.map((l, i) => (
            <li key={l.n} className="pn-stage pn-layer" data-reveal="up" style={{ ['--d' as string]: `${300 + i * 140}ms` }}>
              <div className="pn-stage-head">
                <span className="pn-stage-n">{l.n}</span>
                <span className="pn-chip">
                  <Icon name={l.icon} />
                </span>
              </div>
              <h3 className="pn-stage-name">{l.name}</h3>
              <p className="pn-stage-desc">{l.desc}</p>
              <ul className="pn-bullets">
                {l.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Which entry of a time-ordered list (each with a start second) the video is in at time t. */
function indexAt(list: readonly { from: number }[], t: number) {
  let i = 0
  while (i < list.length - 1 && t >= list[i + 1].from) i++
  return i
}

function Prototype() {
  const { prototype: p } = penster
  const video = useRef<HTMLVideoElement>(null)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  // Set when the visitor pauses, so scrolling back into view doesn't start it again.
  const held = useRef(false)

  // Read the playback time every frame while playing, so the steps, screen and timeline follow it.
  useEffect(() => {
    const v = video.current
    if (!v) return
    let raf = 0
    const tick = () => {
      setTime(v.currentTime)
      raf = v.paused ? 0 : requestAnimationFrame(tick)
    }
    const onPlay = () => {
      setPlaying(true)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }
    const onPause = () => {
      setPlaying(false)
      setTime(v.currentTime)
    }
    const onSeek = () => setTime(v.currentTime)
    const onMeta = () => setDuration(v.duration || 0)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    v.addEventListener('seeked', onSeek)
    v.addEventListener('loadedmetadata', onMeta)
    if (v.readyState >= 1) onMeta()
    // Plays only while on screen (unless the visitor paused it).
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!held.current) void v.play().catch(() => {})
      } else v.pause()
    })
    io.observe(v)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
      v.removeEventListener('seeked', onSeek)
      v.removeEventListener('loadedmetadata', onMeta)
    }
  }, [])

  useEffect(() => {
    if (video.current) video.current.playbackRate = speed
  }, [speed])

  const step = indexAt(p.steps, time)
  const screen = indexAt(p.screens, time)
  const end = duration || p.screens[p.screens.length - 1].from + 4
  const span = (list: readonly { from: number }[], i: number) => [list[i].from, i < list.length - 1 ? list[i + 1].from : end] as const
  const fill = (list: readonly { from: number }[], i: number, at: number) => {
    const [from, to] = span(list, i)
    return i < at ? 1 : i > at ? 0 : Math.min(1, Math.max(0, (time - from) / (to - from)))
  }

  /** Jumps to a second, keeping the video playing or paused as it was. */
  const seek = (t: number) => {
    const v = video.current
    if (!v) return
    v.currentTime = t + 0.05
    setTime(t + 0.05)
  }
  const goScreen = (i: number) => seek(p.screens[(i + p.screens.length) % p.screens.length].from)
  // Back goes to the start of this screen first, like a music player, then to the one before.
  const back = () => goScreen(time - p.screens[screen].from > 1.5 ? screen : screen - 1)
  const next = () => goScreen(screen + 1)
  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      held.current = false
      void v.play().catch(() => {})
    } else {
      held.current = true
      v.pause()
    }
  }
  const current = p.screens[screen]

  return (
    <section id="prototype" data-chapter className="cs-section">
      <Chapter n="03" title="Final Prototype" />
      <div className="pn-proto">
        <ol className="pn-proto-steps">
          {p.steps.map((s, i) => (
            <li key={s.n} aria-current={i === step ? 'step' : undefined} data-reveal="left" style={{ ['--d' as string]: `${i * 120}ms` }}>
              <button type="button" onClick={() => seek(s.from)} aria-label={`Go to: ${s.title} ${s.body}`}>
                <span className="pn-proto-n">{s.n}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </button>
              <span className="pn-proto-bar" aria-hidden>
                <span style={{ transform: `scaleX(${fill(p.steps, i, step)})` }} />
              </span>
            </li>
          ))}
        </ol>
        <figure className="pn-proto-phone" data-reveal="rise">
          <div className="pn-device">
            {/* The prototype recording; its first frame is the start screen. */}
            <video ref={video} src={p.video} poster={p.screen.src} width={p.screen.w} height={p.screen.h} aria-label={p.screen.alt} muted loop playsInline preload="metadata" />
          </div>
        </figure>
        <div className="pn-player" data-reveal="right">
          <p className="pn-player-count">
            Screen {String(screen + 1).padStart(2, '0')} <span>/ {String(p.screens.length).padStart(2, '0')}</span>
          </p>
          {/* Keyed by screen so each new description slides in. */}
          <div key={screen} className="pn-player-copy" aria-live="polite">
            <h3 className="pn-player-title">{current.title}</h3>
            <p className="pn-player-body">{current.body}</p>
          </div>
          <div className="pn-controls">
            <button type="button" className="pn-ctl" onClick={back} aria-label="Previous screen">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className="pn-ctl is-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? (
                <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5v14M15 5v14" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden className="is-fill"><path d="M8 5.5v13l11-6.5z" /></svg>
              )}
            </button>
            <button type="button" className="pn-ctl" onClick={next} aria-label="Next screen">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
            </button>
            <div className="pn-speed" role="group" aria-label="Playback speed">
              {p.speeds.map((x) => (
                <button key={x} type="button" aria-pressed={x === speed} onClick={() => setSpeed(x)}>
                  {x}×
                </button>
              ))}
            </div>
          </div>
          {/* One segment per screen, each as wide as its share of the video. Click to jump there. */}
          <ol className="pn-timeline" aria-label="Screens in the prototype">
            {p.screens.map((sc, i) => {
              const [from, to] = span(p.screens, i)
              return (
                <li key={sc.from} style={{ flexGrow: to - from }}>
                  <button type="button" aria-current={i === screen ? 'true' : undefined} onClick={() => goScreen(i)} aria-label={`Screen ${i + 1}: ${sc.title}`} title={sc.title}>
                    <span style={{ transform: `scaleX(${fill(p.screens, i, screen)})` }} />
                  </button>
                </li>
              )
            })}
          </ol>
          <a className="pn-player-link" href={p.screens_link} target="_blank" rel="noopener noreferrer">
            Figma screens <ExternalArrow />
          </a>
        </div>
      </div>
    </section>
  )
}

function DesignSystem() {
  const { system } = penster
  return (
    <section id="design-system" data-chapter className="cs-section">
      <Chapter n="04" title="Design System" />
      <h3 className="pn-h3" data-reveal="up">
        Colour palette
      </h3>
      <ol className="pn-palette">
        {system.palette.map((c, i) => (
          <li key={c.name} className={c.wide ? 'is-wide' : ''} data-reveal="up" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <div className={`pn-swatch${c.dark ? ' is-dark' : ''}`} style={{ background: c.hex }}>
              <span className="pn-hex">{c.hex}</span>
              <span className="pn-ratio">{c.ratio} · AAA</span>
            </div>
            <h4>{c.name}</h4>
            <p className="pn-token">{c.token}</p>
            <p className="pn-usage">{c.usage}</p>
          </li>
        ))}
      </ol>
      <div className="pn-type">
        <div>
          <h3 className="pn-h3" data-reveal="up">
            Typography
          </h3>
          {system.type.map((t, i) => (
            <div key={t.family} className="pn-type-row" data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }}>
              <p className={t.serif ? 'pn-serif' : 'pn-sans'}>{t.family}</p>
              <p className="pn-usage">{t.role}</p>
              {t.weights && <p className="pn-usage">{t.weights}</p>}
            </div>
          ))}
        </div>
        <div data-reveal="right">
          <p className="pn-type-label">Typography in use :</p>
          <div className="pn-type-card">
            <p className="pn-type-kicker">{system.sample.kicker}</p>
            <p className="pn-serif pn-type-display">{system.sample.display}</p>
            <p className="pn-type-heading">{system.sample.heading}</p>
            <p className="pn-type-body">{system.sample.body}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Components() {
  const { components } = penster
  return (
    <section id="components" data-chapter className="cs-section">
      <Chapter n="05" title="Components">
        <p className="cs-body pn-sub">{components.lead}</p>
      </Chapter>
      <figure className="pn-components" data-reveal="clip">
        <Picture {...components.image} />
      </figure>
    </section>
  )
}

function Closing() {
  return (
    <section className="pn-closing">
      <p className="pn-thanks" data-reveal="mask">
        <span>Thank You</span>
      </p>
      <p className="cs-end-summary" data-reveal="up">
        From the challenge doctors face, through a three-step journey of prepare, record, review &amp; approve, to the decisions, components and design system behind it.
      </p>
      <div className="cs-end-actions" data-reveal="up">
        <button type="button" className="cs-button" onClick={leaveCaseStudy}>
          ← Back to Selected Work
        </button>
        <a className="cs-button is-ghost" href="/#contact" onClick={(e) => { e.preventDefault(); leaveCaseStudy() }}>
          Get in touch
        </a>
      </div>
    </section>
  )
}

/* ─────────────────────────── Page ─────────────────────────── */

/** The Penster case study, opened at /work/penster over the portfolio (like Vault's). */
export default function PensterCaseStudy() {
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
    document.title = 'Penster Reels — Case Study · Sanaa Ayesha'
    page.current?.scrollTo(0, 0)
    page.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leaveCaseStudy()
    window.addEventListener('keydown', onKey)
    // The specimen font for the design-system section.
    if (!document.getElementById('pn-font')) {
      const link = Object.assign(document.createElement('link'), { id: 'pn-font', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif&display=swap' })
      document.head.appendChild(link)
    }
    return () => {
      release()
      html.style.overflow = prev
      html.style.background = ''
      document.title = title
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={page} className="cs cs-penster" data-morph={origin ? '' : undefined} data-direct={direct ? '' : undefined} data-lenis-prevent tabIndex={-1} role="document" aria-label="Penster case study">
      <TopBar scroller={page} />
      <ChapterNav scroller={page} />
      <main className="cs-main">
        <Hero origin={origin} />
        <Overview />
        <Experience />
        <Handoff />
        <Prototype />
        <DesignSystem />
        <Components />
        <Closing />
      </main>
    </div>
  )
}
