import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import gsap from 'gsap'
import { goyolo, type Shot } from '../data/caseStudies/goyolo'
import { isLandingPage, leaveCaseStudy, takeMorphOrigin, type MorphOrigin } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { useActive, useProgress, useReveal } from './useCaseStudyMotion'
import './caseStudy.css'
import './goyolo.css'
import { SiteBrand } from '../components/SiteBrand'

/** In page order, numbered as the sections' own headings are. */
const CHAPTERS = [
  { id: 'overview', n: '00', label: 'Overview' },
  { id: 'brand', n: '01', label: 'Brand' },
  { id: 'onboarding', n: '02', label: 'Onboarding' },
  { id: 'home', n: '03', label: 'Home' },
  { id: 'requests', n: '04', label: 'Requests' },
  { id: 'service', n: '05', label: 'Service' },
  { id: 'earnings', n: '06', label: 'Earnings & Account' },
  { id: 'handoff', n: '07', label: 'Handoff' },
  { id: 'field', n: '08', label: 'In the Field' },
  { id: 'thanks', n: '09', label: 'Thank You' },
]

/** The brand's four colours, used in turn for numbers, chips and dots. */
const TONES = ['blue', 'pink', 'orange', 'yellow'] as const
const tone = (i: number) => TONES[i % TONES.length]

/** A picture that keeps its space while it loads, so nothing shifts. */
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

function Bridge({ children }: { children: ReactNode }) {
  return (
    <p className="cs-bridge" data-reveal="mask">
      <span>{children}</span>
    </p>
  )
}

/** True once the element is on screen, and while it stays there. */
function useInView(ref: RefObject<HTMLElement | null>, threshold = 0.35) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return seen
}

/**
 * Steps through `count` states on its own while `running`, until the reader picks one;
 * from then on it stays where they put it.
 */
function useAutoStep(count: number, ms: number, running: boolean) {
  const [i, setI] = useState(0)
  const [held, setHeld] = useState(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!running || held || reduced) return
    const t = window.setInterval(() => setI((v) => (v + 1) % count), ms)
    return () => window.clearInterval(t)
  }, [running, held, reduced, count, ms])
  const pick = (v: number) => {
    setHeld(true)
    setI(v)
  }
  return [i, pick] as const
}

/** A row of app screens with their captions, revealed one after another. */
function ShotRow({ shots, className = '' }: { shots: Shot[]; className?: string }) {
  return (
    <div className={`gy-shots ${className}`}>
      {shots.map((s, i) => (
        <figure key={s.src} className="gy-shot" data-reveal="rise" style={{ ['--d' as string]: `${i * 90}ms` }}>
          <div className="gy-shot-frame">
            <Picture src={s.src} w={s.w} h={s.h} alt={s.label} />
          </div>
          <figcaption>{s.label}</figcaption>
        </figure>
      ))}
    </div>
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
        <b>{goyolo.brand}</b> {goyolo.brandBy}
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

/** The header's phones: bare screens, no frames, laid out in a tilted fan. x / y are the centre, as % of the picture.
 */
const HERO_PHONES = [
  { src: '/work/goyolo/home-1.png', x: 26.4, y: -4.2 },
  { src: '/work/goyolo/job-1.png', x: 57.9, y: 8.3 },
  { src: '/work/goyolo/home-2.png', x: 89.4, y: 40 },
  { src: '/work/goyolo/pay-1.png', x: 26.4, y: 82 },
  { src: '/work/goyolo/home-3.png', x: 57.9, y: 94.5 },
]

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
    let cancelled = false
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: origin ? 0 : 0.25 })
      const phones = q<HTMLElement>('.gy-ph')
      // Each phone flies in straight along its own tilt: up from below, along the line it leans on, into its place.
      // (The fan is rotated, so a phone's own y already runs along that angle.)
      const fly = (start: number) => {
        phones.forEach((ph, k) => {
          tl.fromTo(
            ph,
            { y: 1.6 * ph.offsetHeight, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.3,
              ease: 'power3.out',
              force3D: true,
              clearProps: 'transform,opacity',
            },
            start + k * 0.09,
          )
        })
      }
      if (origin && page) {
        // The page fades up over the portfolio while the phones fly in.
        tl.fromTo(
          page,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.35,
            ease: 'power1.out',
            clearProps: 'opacity',
            onComplete: () => window.dispatchEvent(new Event('case-study-covered')),
          },
          0,
        )
        fly(0.1)
      } else {
        fly(0.3)
      }
      const t0 = origin ? 0.5 : 0
      tl.from(q('.cs-hero-wash'), { opacity: 0, duration: 1, ease: 'power2.out' }, origin ? 0.75 : 0)
        .from(q('.cs-hero-brand'), { opacity: 0, y: 14, duration: 0.7 }, t0 + 0.15)
        .from(q('.cs-hero-line > span'), { yPercent: 110, duration: 0.95, stagger: 0.1 }, t0 + 0.5)
        .from(q('.cs-hero-intro, .cs-meta, .cs-scroll, .gy-stripe'), { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, t0 + 0.9)
      // Hold on the first frame until the picture is decoded, so it never pops in mid-morph.
      tl.pause()
      const img = q<HTMLImageElement>('.gy-ph img')[0]
      void Promise.race([img?.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 350))]).then(() => {
        if (!cancelled) tl.play()
      })
    }, el)
    return () => {
      cancelled = true
      ctx.revert()
    }
  }, [origin])

  return (
    <section ref={ref} className="cs-hero" aria-labelledby="cs-title">
      <div className="cs-hero-wash" aria-hidden />
      <div className="cs-hero-copy">
        <p className="cs-hero-brand">
          <span className="cs-kicker">{goyolo.kicker}</span>
          <img className="gy-logo" src={goyolo.logo.src} width={goyolo.logo.w} height={goyolo.logo.h} alt="GOYOLO — Connecting Neighbourhoods" />
        </p>
        <h1 id="cs-title" className="cs-hero-title">
          <span className="cs-hero-line">
            <span>Designing the experience</span>
          </span>
          <span className="cs-hero-line">
            <span>
              <em>behind the marketplace.</em>
            </span>
          </span>
        </h1>
        <div className="gy-stripe" aria-hidden>
          {TONES.map((t) => (
            <span key={t} data-tone={t} />
          ))}
        </div>
        <p className="cs-hero-intro">{goyolo.intro}</p>
        <dl className="cs-meta">
          {goyolo.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="cs-hero-phones">
        <div className="gy-hero-pic" role="img" aria-label="GOYOLO Partner App screens: home with Instant Help, an accepted booking on the map, earnings and the partner profile">
          <div className="gy-fan">
            {HERO_PHONES.map((p) => (
              <figure key={p.src} className="gy-ph" style={{ ['--x' as string]: `${p.x}%`, ['--y' as string]: `${p.y}%` }}>
                <img src={p.src} width={412} height={880} alt="" loading="eager" decoding="async" />
              </figure>
            ))}
          </div>
        </div>
      </div>
      <p className="cs-scroll" aria-hidden>
        Scroll <span />
      </p>
    </section>
  )
}

/* ─────────────────────────── 00 Overview ─────────────────────────── */

function Overview() {
  const o = goyolo.overview
  return (
    <section id="overview" data-chapter className="cs-section">
      <Chapter n="00" title={o.title} />
      <div className="gy-intro">
        <div data-reveal="up">
          <h3 className="gy-lead">{o.lead}</h3>
          {o.body.map((t, i) => (
            <p key={i} className="cs-body">
              {t}
            </p>
          ))}
        </div>
        <figure className="gy-intro-art" data-reveal="rise">
          <Picture src={o.illus.src} w={o.illus.w} h={o.illus.h} alt={o.illus.alt} />
        </figure>
      </div>
      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{o.challengeTitle}</h3>
        <p className="cs-body cs-narrow">{o.challengeBody}</p>
      </div>
      <ol className="gy-cards is-3">
        {o.challenges.map((c, i) => (
          <li key={c.title} className="gy-card" data-tone={tone(i)} data-reveal="up" style={{ ['--d' as string]: `${i * 100}ms` }}>
            <span className="gy-num">0{i + 1}</span>
            <h4>{c.title}</h4>
            <p>{c.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ─────────────────────────── 01 Brand ─────────────────────────── */

function Brand() {
  const b = goyolo.brandSystem
  const [hex, setHex] = useState<string | null>(null)
  return (
    <section id="brand" data-chapter className="cs-section">
      <Bridge>Before any screen, the Partner App needed its own place in the brand.</Bridge>
      <Chapter n="01" title={b.title}>
        <p className="cs-body cs-narrow">{b.body}</p>
      </Chapter>

      <div className="gy-apps">
        {b.apps.map((a, i) => (
          <article key={a.name} className={`gy-app ${i === 1 ? 'is-mine' : ''}`} data-reveal="rise" style={{ ['--d' as string]: `${i * 120}ms` }}>
            <p className="gy-app-by">{a.by}</p>
            <h3>{a.name}</h3>
            <p>{a.body}</p>
            <p className="gy-app-q">
              <span>Primary question</span>
              {a.question}
            </p>
          </article>
        ))}
        <span className="gy-apps-link" aria-hidden>
          one brand
        </span>
      </div>

      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{b.foundationsTitle}</h3>
        <p className="cs-body cs-narrow">{b.foundationsBody}</p>
      </div>

      <div className="gy-found">
        <div className="gy-panel" data-reveal="rise">
          <p className="gy-eyebrow">Typography system</p>
          <h4>Parkinsans × Mulish</h4>
          <p className="gy-panel-note">A display face for headings, with a clear, readable text face.</p>
          <ul className="gy-scale">
            {b.scale.map((px) => (
              <li key={px}>
                <span style={{ fontSize: `clamp(${px * 0.55}px, ${px / 24}vw, ${px}px)` }}>Work on your terms</span>
                <small>{px} px</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="gy-panel" data-reveal="rise" style={{ ['--d' as string]: '120ms' }}>
          <p className="gy-eyebrow">Colour system</p>
          <h4>Bright, warm and recognisable</h4>
          <div className="gy-gradient">
            <span>Brand gradient</span>
            <small>Blue → Pink</small>
          </div>
          <ul className="gy-swatches">
            {b.colours.map((c) => (
              <li key={c.name}>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(c.hex)
                    setHex(c.hex)
                    window.setTimeout(() => setHex((v) => (v === c.hex ? null : v)), 1400)
                  }}
                  aria-label={`${c.name} ${c.hex}, copy`}
                >
                  <span className="gy-chip" style={{ background: c.hex }} />
                  <span>
                    <b>{c.name}</b>
                    <small>{hex === c.hex ? 'Copied' : c.hex}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <figure className="gy-panel gy-illus" data-reveal="clip">
        <p className="gy-eyebrow">Visual assets · a friendly, neighbourhood-first illustration language</p>
        <Picture src={b.illus.src} w={b.illus.w} h={b.illus.h} alt={b.illus.alt} />
      </figure>

      <blockquote className="gy-quote" data-tone="yellow" data-reveal="up">
        {b.note}
        <small>The typography, colour palette and illustrations are GOYOLO’s existing brand foundations, not assets I created.</small>
      </blockquote>
    </section>
  )
}

/* ─────────────────────────── 02 Onboarding ─────────────────────────── */

function Onboarding({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const o = goyolo.onboarding
  const active = useActive(scroller, '[data-ob]')
  const go = (id: string) => scroller.current?.querySelector(`#ob-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  // When the tracker scrolls sideways (phones), keep the current stage in its middle as the steps go by.
  const tracker = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = tracker.current
    const li = el?.children[Math.max(0, active)] as HTMLElement | undefined
    if (!el || !li || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - el.clientWidth / 2, behavior: 'smooth' })
  }, [active])
  return (
    <section id="onboarding" data-chapter className="cs-section">
      <Bridge>Then came the first thing every partner sees.</Bridge>
      <Chapter n="02" title={o.title}>
        <p className="cs-body cs-narrow">{o.body}</p>
      </Chapter>
      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{o.lead}</h3>
        <p className="cs-body cs-narrow">{o.leadBody}</p>
      </div>

      {/* The six stages, which double as a progress tracker while the steps scroll by. */}
      <ol ref={tracker} className="gy-tracker" aria-label="Onboarding stages">
        {o.steps.map((s, i) => (
          <li key={s.id} data-tone={tone(i)} data-state={active > i ? 'done' : active === i ? 'now' : undefined}>
            <button type="button" onClick={() => go(s.id)}>
              <span className="gy-tracker-n">{i < active ? '✓' : `0${i + 1}`}</span>
              <span className="gy-tracker-t">{s.title}</span>
            </button>
          </li>
        ))}
        <span className="gy-tracker-bar" aria-hidden style={{ ['--p' as string]: `${Math.max(0, active) / (o.steps.length - 1)}` }} />
      </ol>

      <div className="gy-steps">
        {o.steps.map((s, i) => (
          <article key={s.id} id={`ob-${s.id}`} className="gy-step" data-ob data-tone={tone(i)} data-on={active === i || undefined}>
            <div className="gy-step-copy" data-reveal="up">
              <p className="gy-step-n">Step 0{i + 1}</p>
              <h3>{s.title}</h3>
              <p className="cs-body">{s.body}</p>
            </div>
            <figure className="gy-step-pic" data-reveal="rise">
              <Picture src={s.shot.src} w={s.shot.w} h={s.shot.h} alt={`${s.title}: ${s.shot.label}`} />
              <figcaption>{s.shot.label}</figcaption>
            </figure>
          </article>
        ))}
      </div>

      <blockquote className="gy-quote" data-tone="blue" data-reveal="up">
        {o.note}
        <small>The focus was to make the process clear and manageable, without turning it into a long, text-heavy form.</small>
      </blockquote>
    </section>
  )
}

/* ─────────────────────────── 03 Home ─────────────────────────── */

function Home() {
  const h = goyolo.home
  const hubRef = useRef<HTMLDivElement>(null)
  const seen = useInView(hubRef)
  const [mode, pick] = useAutoStep(2, 2800, seen)
  const views = [
    { key: 'regular', label: 'Regular Help', shot: h.hub.regular },
    { key: 'instant', label: 'Instant Help', shot: h.hub.instant },
  ]
  return (
    <section id="home" data-chapter className="cs-section">
      <Bridge>Once a partner is in, the app has one question to answer every morning.</Bridge>
      <Chapter n="03" title={h.title}>
        <p className="cs-body cs-narrow">{h.body}</p>
      </Chapter>
      <ShotRow shots={h.shots} />

      <p className="gy-statement" data-reveal="mask">
        <span>{h.principlesTitle}</span>
      </p>
      <ol className="gy-cards is-3">
        {h.principles.map((p, i) => (
          <li key={p.title} className="gy-card is-filled" data-tone={tone(i)} data-reveal="up" style={{ ['--d' as string]: `${i * 100}ms` }}>
            <h4>{p.title}</h4>
            <p>{p.body}</p>
          </li>
        ))}
      </ol>

      <div className="gy-hub" ref={hubRef}>
        <div className="gy-hub-copy" data-reveal="up">
          <h3 className="gy-sub">{h.hubTitle}</h3>
          <p className="cs-body">{h.hubBody}</p>
          <div className="gy-toggle" role="tablist" aria-label="Home view">
            {views.map((v, i) => (
              <button key={v.key} type="button" role="tab" aria-selected={mode === i} onClick={() => pick(i)}>
                {i === 1 ? '⚡ ' : ''}
                {v.label}
              </button>
            ))}
            <span className="gy-toggle-thumb" style={{ transform: `translateX(${mode * 100}%)` }} aria-hidden />
          </div>
          <p className="gy-hub-caption" aria-live="polite">
            {views[mode].shot.label}
          </p>
        </div>
        <div className="gy-phone" data-reveal="rise">
          {views.map((v, i) => (
            <img key={v.key} src={v.shot.src} width={v.shot.w} height={v.shot.h} alt={v.shot.label} loading="lazy" decoding="async" data-on={mode === i || undefined} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────── 04 Requests ─────────────────────────── */

/** The request's expiry, counting down from 27s and starting over: the pressure the design had to respect. */
function Countdown({ running }: { running: boolean }) {
  const [s, setS] = useState(27)
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => setS((v) => (v <= 0 ? 27 : v - 1)), 1000)
    return () => window.clearInterval(t)
  }, [running])
  return (
    <span className="gy-countdown" data-low={s <= 8 || undefined}>
      Request expires in 00:{String(s).padStart(2, '0')}
    </span>
  )
}

function Requests() {
  const r = goyolo.request
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box)
  const [at, pick] = useAutoStep(r.steps.length, 2600, seen)
  return (
    <section id="requests" data-chapter className="cs-section">
      <Bridge>When work arrives, it arrives fast.</Bridge>
      <Chapter n="04" title={r.title}>
        <p className="cs-body cs-narrow">{r.body}</p>
      </Chapter>
      <div className="gy-request" ref={box}>
        <div className="gy-request-copy" data-reveal="up">
          <Countdown running={seen} />
          <ol className="gy-tabs" role="tablist" aria-label="Request states">
            {r.tabs.map((t, i) => (
              <li key={t}>
                <button type="button" role="tab" aria-selected={at === i} data-tone={tone(i)} onClick={() => pick(i)}>
                  <span>0{i + 1}</span>
                  {t}
                </button>
              </li>
            ))}
          </ol>
          <p className="gy-hub-caption" aria-live="polite">
            {r.steps[at].label}
          </p>
          <div className="gy-note" data-tone="blue">
            <h4>{r.note.title}</h4>
            <p>{r.note.body}</p>
          </div>
        </div>
        <div className="gy-phone is-wide" data-reveal="rise">
          {r.steps.map((s, i) => (
            <img key={s.src} src={s.src} width={s.w} height={s.h} alt={s.label} loading="lazy" decoding="async" data-on={at === i || undefined} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────── 05 Service ─────────────────────────── */

function Service() {
  const s = goyolo.service
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, 0.25)
  const [at, pick] = useAutoStep(s.steps.length, 1900, seen)
  return (
    <section id="service" data-chapter className="cs-section">
      <Bridge>Accepting is the start of the job, not the end of the flow.</Bridge>
      <Chapter n="05" title={s.title}>
        <p className="cs-body cs-narrow">{s.body}</p>
      </Chapter>
      <div className="gy-journey" ref={box}>
        {/* The job's stages on one line; the line fills as the job moves on. */}
        <ol className="gy-rail" style={{ ['--p' as string]: `${at / (s.steps.length - 1)}` }}>
          {s.stages.map((t, i) => (
            <li key={t} data-state={i < at ? 'done' : i === at ? 'now' : undefined}>
              <button type="button" onClick={() => pick(i)}>
                <span className="gy-rail-dot" />
                {t}
              </button>
            </li>
          ))}
        </ol>
        <div className="gy-shots is-journey">
          {s.steps.map((sh, i) => (
            <figure key={sh.src} className="gy-shot" data-reveal="rise" data-on={at === i || undefined} style={{ ['--d' as string]: `${i * 90}ms` }} onMouseEnter={() => pick(i)}>
              <div className="gy-shot-frame">
                <Picture src={sh.src} w={sh.w} h={sh.h} alt={sh.label} />
              </div>
              <figcaption>{sh.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────── 06 Earnings & account ─────────────────────────── */

function Earnings() {
  const p = goyolo.payout
  const a = goyolo.account
  return (
    <section id="earnings" data-chapter className="cs-section">
      <Bridge>After the work, the money — and everything else a partner looks up later.</Bridge>
      <Chapter n="06" title={p.title}>
        <p className="cs-body cs-narrow">{p.body}</p>
      </Chapter>
      <ShotRow shots={p.shots} />
      <div className="gy-panel gy-principles" data-tone="pink" data-reveal="up">
        <h3 className="gy-sub">{p.principlesTitle}</h3>
        <ol>
          {p.principles.map((x, i) => (
            <li key={x.title} data-tone={tone(i)}>
              <h4>
                <span>0{i + 1}</span> {x.title}
              </h4>
              <p>{x.body}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{a.title}</h3>
        <p className="cs-body cs-narrow">{a.body}</p>
      </div>
      <ShotRow shots={a.shots} />
    </section>
  )
}

/* ─────────────────────────── 07 Handoff ─────────────────────────── */

function Handoff({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const h = goyolo.handoff
  const active = useActive(scroller, '[data-proc]')
  return (
    <section id="handoff" data-chapter className="cs-section">
      <Bridge>Then the screens had to survive being built.</Bridge>
      <Chapter n="07" title={h.title}>
        <p className="cs-body cs-narrow">{h.body}</p>
      </Chapter>
      <ol className="gy-cards is-4">
        {h.cards.map((c, i) => (
          <li key={c.title} className="gy-card is-filled" data-tone={tone(i)} data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }}>
            <span className="gy-num">0{i + 1}</span>
            <h4>{c.title}</h4>
            <p>{c.body}</p>
          </li>
        ))}
      </ol>
      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{h.happyTitle}</h3>
        <p className="cs-body cs-narrow">{h.happyBody}</p>
      </div>
      <ol className="gy-cards is-3">
        {h.happy.map((c, i) => (
          <li key={c.title} className="gy-card" data-tone={tone(i)} data-reveal="up" style={{ ['--d' as string]: `${i * 100}ms` }}>
            <span className="gy-num">0{i + 1}</span>
            <h4>{c.title}</h4>
            <p>{c.body}</p>
          </li>
        ))}
      </ol>

      <div className="gy-dark" data-reveal="rise">
        <p className="gy-eyebrow">Behind the screens · how the work got made</p>
        <p className="gy-dark-statement">{h.statement}</p>
        <ol className="gy-process">
          {h.process.map((p, i) => (
            <li key={p.title} data-proc data-on={active >= i || undefined}>
              <span className="gy-process-n">0{i + 1}</span>
              <h4>{p.title}</h4>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ─────────────────────────── 08 In the field ─────────────────────────── */

function Field() {
  const f = goyolo.field
  const [open, setOpen] = useState<{ src: string; w: number; h: number; title: string } | null>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(null)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open])
  const Zoom = ({ item, className = '' }: { item: { src: string; w: number; h: number; title: string }; className?: string }) => (
    <button type="button" className={`gy-zoom ${className}`} onClick={() => setOpen(item)} aria-label={`Enlarge: ${item.title}`}>
      <Picture src={item.src} w={item.w} h={item.h} alt={item.title} />
    </button>
  )
  return (
    <section id="field" data-chapter className="cs-section">
      <Bridge>Partners don’t only meet GOYOLO in the app.</Bridge>
      <Chapter n="08" title={f.title}>
        <p className="cs-body cs-narrow">{f.body}</p>
      </Chapter>

      <div className="gy-gallery is-2">
        {[f.backdrop, f.canopy].map((x, i) => (
          <figure key={x.title} className="gy-panel" data-reveal="rise" style={{ ['--d' as string]: `${i * 120}ms` }}>
            <Zoom item={x} className="is-contain" />
            <figcaption>
              <h4>{x.title}</h4>
              <p>{x.body}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      {[f.fascia, f.apparel].map((x) => (
        <figure key={x.title} className="gy-panel" data-reveal="rise">
          <Zoom item={x} />
          <figcaption>
            <h4>{x.title}</h4>
            <p>{x.body}</p>
          </figcaption>
        </figure>
      ))}

      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{f.flyersTitle}</h3>
        <p className="cs-body cs-narrow">{f.flyersBody}</p>
      </div>
      <div className="gy-gallery is-3">
        {f.flyers.map((x, i) => (
          <figure key={x.title} className="gy-panel gy-flyer" data-reveal="rise" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <figcaption>
              <h4>{x.title}</h4>
              <p>{x.body}</p>
            </figcaption>
            <Zoom item={x} />
          </figure>
        ))}
      </div>
      <div className="gy-gallery is-2">
        {f.tables.map((x, i) => (
          <figure key={x.label} className="gy-panel" data-reveal="rise" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <p className="gy-eyebrow">{x.label}</p>
            <Zoom item={{ ...x, title: x.label }} />
          </figure>
        ))}
      </div>

      <div className="gy-block" data-reveal="up">
        <h3 className="gy-sub">{f.photosTitle}</h3>
      </div>
      <div className="gy-photos">
        {f.photos.map((x, i) => (
          <figure key={x.title} className={`gy-panel is-photo is-${i + 1}`} data-reveal="rise" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <Zoom item={x} className="is-cover" />
            <figcaption>
              <h4>{x.title}</h4>
              <p>{x.body}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      {open && (
        <div className="gy-lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <img src={open.src} width={open.w} height={open.h} alt={open.title} />
          <p>{open.title}</p>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)}>
            ×
          </button>
        </div>
      )}
    </section>
  )
}

/* ─────────────────────────── 09 Closing ─────────────────────────── */

function Closing() {
  const c = goyolo.closing
  return (
    <section id="thanks" data-chapter className="cs-section cs-closing">
      <Chapter n="09" title={c.title} />
      <ol className="gy-cards is-3">
        {c.lessons.map((l, i) => (
          <li key={l.title} className="gy-card" data-tone={tone(i)} data-reveal="up" style={{ ['--d' as string]: `${i * 100}ms` }}>
            <span className="gy-num">0{i + 1}</span>
            <h4>{l.title}</h4>
            <p>{l.body}</p>
          </li>
        ))}
      </ol>
      <p className="cs-statement gy-thanks" data-reveal="mask">
        <span>{c.thanks}</span>
      </p>
      <div className="cs-end">
        <div className="cs-end-copy" data-reveal="up">
          <p className="cs-end-summary">{c.summary}</p>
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
      </div>
    </section>
  )
}

/* ─────────────────────────── Page ─────────────────────────── */

/**
 * The GOYOLO Partner App case study. It opens as its own page (/work/goyolo) laid over the
 * portfolio, which stays exactly where the visitor left it underneath.
 */
export default function GoyoloCaseStudy() {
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
    document.title = 'GOYOLO Partner App — Case Study · Sanaa Ayesha'
    page.current?.scrollTo(0, 0)
    page.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leaveCaseStudy()
    window.addEventListener('keydown', onKey)
    return () => {
      release()
      html.style.overflow = prev
      html.style.background = '' // set by index.html when the site was loaded on this page
      document.title = title
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={page} className="cs cs-goyolo" data-morph={origin ? '' : undefined} data-direct={direct ? '' : undefined} data-lenis-prevent tabIndex={-1} role="document" aria-label="GOYOLO Partner App case study">
      <TopBar scroller={page} />
      <ChapterNav scroller={page} />
      <main className="cs-main">
        <Hero origin={origin} />
        <Overview />
        <Brand />
        <Onboarding scroller={page} />
        <Home />
        <Requests />
        <Service />
        <Earnings />
        <Handoff scroller={page} />
        <Field />
        <Closing />
      </main>
    </div>
  )
}
