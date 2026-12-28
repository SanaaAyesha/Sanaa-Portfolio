import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import gsap from 'gsap'
import { bajaj } from '../data/caseStudies/bajaj'
import { isLandingPage, leaveCaseStudy, takeMorphOrigin, type MorphOrigin } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { FlowLines } from './FlowLines'
import { useActive, useProgress, useReveal } from './useCaseStudyMotion'
import './caseStudy.css'
import './bajaj.css'
import { SiteBrand } from '../components/SiteBrand'

/** In page order, numbered as the sections' own headings are. */
const CHAPTERS = [
  { id: 'overview', n: '00', label: 'Overview' },
  { id: 'problem', n: '01', label: 'Problem' },
  { id: 'research', n: '02', label: 'Research' },
  { id: 'architecture', n: '03', label: 'Architecture' },
  { id: 'low-fidelity', n: '04', label: 'Low Fidelity' },
  { id: 'final-screens', n: '05', label: 'Final Screens' },
  { id: 'thanks', n: '06', label: 'Thank You' },
]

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

/** The two phones of the cover, laid out as one piece so they can fly in together. */
function Phones({ className = '', eager }: { className?: string; eager?: boolean }) {
  const { phones } = bajaj
  return (
    <div className={`bj-mockup ${className}`} role="img" aria-label={phones.alt}>
      <img className="bj-phone is-back" src={phones.back.src} width={phones.back.w} height={phones.back.h} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <img className="bj-phone is-front" src={phones.front.src} width={phones.front.w} height={phones.front.h} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} />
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
        <b>{bajaj.brand}</b> {bajaj.brandBy}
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
      const mockup = q('.bj-mockup')[0] as HTMLElement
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
            duration: 1,
            ease: 'power3.inOut',
            clearProps: 'clipPath',
            // The card it grew out of can now close underneath.
            onComplete: () => window.dispatchEvent(new Event('case-study-covered')),
          },
          0,
        )
        const to = mockup.getBoundingClientRect()
        const i = origin.image
        // Where the two phones sit inside the card's cover (/work/bajaj-finserv.jpg, 16:9),
        // as fractions of the picture: they start exactly there, not at the picture's centre.
        const from = {
          left: i.left + i.width * 0.527,
          top: i.top + i.height * 0.092,
          width: i.width * (0.905 - 0.527),
          height: i.height * (0.906 - 0.092),
        }
        const s = (from.width / to.width + from.height / to.height) / 2
        // The mockup scales about 50% 80% (its transform-origin), so place its corner from there.
        const ox = to.left + to.width * 0.5
        const oy = to.top + to.height * 0.8
        tl.from(
          mockup,
          {
            x: from.left - (ox + (to.left - ox) * s),
            y: from.top - (oy + (to.top - oy) * s),
            scale: s,
            duration: 1,
            ease: 'power3.inOut',
            force3D: true,
            // Its own GPU layer while it moves, so the phones' shadows aren't repainted every frame.
            onStart: () => {
              mockup.style.willChange = 'transform'
            },
            onComplete: () => {
              mockup.style.willChange = ''
            },
            clearProps: 'transform',
          },
          0,
        )
      } else {
        tl.from(mockup, { opacity: 0, y: 120, rotateX: 14, scale: 0.94, duration: 1.4, clearProps: 'transform,opacity' }, 0.35)
      }
      const t0 = origin ? 0.45 : 0
      // The big blurred wash only fades (no scale) and waits until the morph has mostly settled.
      tl.from(q('.cs-hero-wash'), { opacity: 0, duration: 1, ease: 'power2.out' }, origin ? 0.75 : 0)
        .from(q('.cs-hero-brand'), { opacity: 0, y: 14, duration: 0.7 }, t0 + 0.15)
        .from(q('.cs-hero-line > span'), { yPercent: 110, duration: 0.95, stagger: 0.1 }, t0 + 0.6)
        .from(q('.cs-hero-intro, .cs-meta, .cs-scroll'), { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, t0 + 1)
      // Hold on the first frame (the page still sits inside the card) until both phones are
      // decoded, so they fly in together instead of popping in one at a time mid-morph.
      tl.pause()
      const imgs = q<HTMLImageElement>('.bj-mockup img')
      const ready = Promise.all(imgs.map((img) => img.decode().catch(() => undefined)))
      const timeout = new Promise((r) => setTimeout(r, 350))
      void Promise.race([ready, timeout]).then(() => {
        if (!cancelled) tl.play()
      })
    }, el)
    let cancelled = false
    return () => {
      cancelled = true
      ctx.revert()
    }
  }, [origin])

  const [first, second] = splitHeadline(bajaj.headline)
  return (
    <section ref={ref} className="cs-hero" aria-labelledby="cs-title">
      <div className="cs-hero-wash" aria-hidden />
      <div className="cs-hero-copy">
        <p className="cs-hero-brand">
          <span className="cs-kicker">{bajaj.kicker}</span>
          <img className="bj-logo" src={bajaj.logo.src} width={bajaj.logo.w} height={bajaj.logo.h} alt={bajaj.logo.alt} />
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
        <p className="cs-hero-intro">{bajaj.sub}</p>
        <dl className="cs-meta">
          {bajaj.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="cs-hero-phones">
        <Phones eager />
      </div>
      <p className="cs-scroll" aria-hidden>
        Scroll <span />
      </p>
    </section>
  )
}

/** Breaks the headline after "payment" so the second half can carry the accent. */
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
          <p className="cs-lead">The opportunity</p>
          <p className="cs-statement" data-reveal="mask">
            <span>{bajaj.tagline}.</span>
          </p>
          <p className="cs-body" data-reveal="up">
            {bajaj.opportunity}
          </p>
        </div>
        <figure className="cs-overview-figure bj-overview-figure" data-reveal="rise">
          <Picture src={bajaj.phones.front.src} w={bajaj.phones.front.w} h={bajaj.phones.front.h} alt="My Bills in the Bajaj Finance app" />
        </figure>
      </div>
    </section>
  )
}

/** The body text with its bold phrase picked out, as in the Figma file. */
function withEmphasis(text: string, phrase: string) {
  const at = text.indexOf(phrase)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <strong>{phrase}</strong>
      {text.slice(at + phrase.length)}
    </>
  )
}

function Problem() {
  const { problem: p } = bajaj
  return (
    <section id="problem" data-chapter className="cs-section">
      <Bridge>Understanding the problem came before designing the solution.</Bridge>
      <Chapter n="01" title={p.title}>
        <p className="cs-lead">Problem · How might we · Insights</p>
      </Chapter>

      <div className="bj-rows">
        <article className="bj-row">
          <div className="bj-row-text" data-reveal="up">
            <h3>{p.problem.label}</h3>
            {p.problem.body.map((t, i) => (
              <p key={i} className="cs-body">
                {withEmphasis(t, p.problem.emphasis)}
              </p>
            ))}
          </div>
          <figure className="bj-row-art" data-reveal="rise">
            <Picture {...p.problem.art} />
          </figure>
        </article>

        <article className="bj-row is-flip">
          <div className="bj-row-text" data-reveal="up">
            <h3>{p.hmw.label}</h3>
            <p className="cs-body">{p.hmw.body}</p>
          </div>
          <figure className="bj-row-art" data-reveal="rise">
            <Picture {...p.hmw.art} />
          </figure>
        </article>

        <article className="bj-row">
          <div className="bj-row-text" data-reveal="up">
            <h3>{p.insight.label}</h3>
            {p.insight.body.map((t, i) => (
              <p key={i} className="cs-body">
                {t}
              </p>
            ))}
          </div>
          <figure className="bj-row-art" data-reveal="rise">
            <Picture {...p.insight.art} />
          </figure>
        </article>
      </div>

      <div className="bj-solutions">
        <h3 className="cs-lead" data-reveal="up">
          {p.solutions.label}
        </h3>
        <ol className="bj-habit">
          {p.solutions.steps.map((s, i) => (
            <li key={s.title} data-reveal="up" style={{ ['--d' as string]: `${i * 110}ms` }}>
              <b>{s.title}</b>
              {s.note && <span>{s.note}</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* Small line icons for the competitor rows. */
const ICONS = [
  // find it again
  <svg key="find" viewBox="0 0 24 24" aria-hidden>
    <circle cx="10" cy="9" r="3.6" />
    <path d="M3.5 20c.6-3.4 3.2-5.4 6.5-5.4 1.4 0 2.6.3 3.6 1" />
    <circle cx="17.5" cy="17.5" r="3" />
    <path d="m19.8 19.8 2 2" />
  </svg>,
  // know it's ready
  <svg key="ready" viewBox="0 0 24 24" aria-hidden>
    <rect x="3.5" y="5" width="17" height="15" rx="2.6" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>,
  // when things go wrong
  <svg key="wrong" viewBox="0 0 24 24" aria-hidden>
    <path d="M12 3 4.5 6v5.6c0 4.4 3 7.9 7.5 9.4 4.5-1.5 7.5-5 7.5-9.4V6L12 3Z" />
    <path d="m8.8 12.2 2.3 2.3 4.2-4.6" />
  </svg>,
]

function Research() {
  const { research: r } = bajaj
  return (
    <section id="research" data-chapter className="cs-section">
      <Bridge>Then I looked at how the live app and other payment apps handle bills.</Bridge>
      <Chapter n="02" title={r.title}>
        <p className="cs-lead">{r.review.label}</p>
      </Chapter>

      <div className="bj-review">
        <p className="cs-body cs-narrow" data-reveal="up">
          {r.review.body}
        </p>
        <div className="bj-shots">
          {r.review.shots.map((s, i) => (
            <figure key={s.src} data-reveal="rise" style={{ ['--d' as string]: `${i * 120}ms` }}>
              <Picture {...s} />
            </figure>
          ))}
        </div>
      </div>

      <div className="bj-competitors">
        <header data-reveal="up">
          <p className="cs-lead">{r.competitors.label}</p>
          <h3 className="bj-question">{r.competitors.question}</h3>
          <p className="cs-body cs-narrow">{r.competitors.body}</p>
        </header>
        <ul className="bj-cards">
          {r.competitors.cards.map((c, i) => (
            <li key={c.name} className="bj-card" data-tone={c.tone} data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }}>
              <img className="bj-card-logo" src={c.logo.src} width={c.logo.w} height={c.logo.h} alt={c.name} loading="lazy" decoding="async" />
              <dl>
                {r.competitors.lenses.map((lens, j) => (
                  <div key={lens}>
                    <span className="bj-card-icon">{ICONS[j]}</span>
                    <div>
                      <dt>{lens}</dt>
                      <dd>{c.findings[j]}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// One icon per step of the trail: each starts as this icon and morphs into its box.
const TRAIL_ICONS = [
  // Home
  <svg key="home" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9v11h13V9" /><path d="M10 20v-5.5h4V20" /></svg>,
  // Bills & Recharges: cash
  <svg key="cash" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" /></svg>,
  // My Bills: a bill
  <svg key="bill" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-2.5-1.6L13 21l-2.5-1.6L8 21l-2-1.4z" /><path d="M9 8h6M9 11.5h6M9 15h3.5" /></svg>,
]

/** Plays the architecture build once, when the diagram comes into view. */
function useArchitectureBuild(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = root.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const q = gsap.utils.selector(el)
    const trail = q<HTMLElement>('.bj-ia-trail > li')
    const states = q<HTMLElement>('.bj-ia-states > li')
    const life = q<HTMLElement>('.bj-ia-life-title, .bj-ia-life li')
    let tl: gsap.core.Timeline | undefined

    const ctx = gsap.context(() => {
      gsap.set(trail, { '--ln': 0, '--out': 0 })
      gsap.set(q('.bj-ia-shell, .bj-ia-ico, .bj-ia-txt'), { opacity: 0 })
      gsap.set(states, { '--ln': 0, '--bar': 0, borderColor: 'transparent', backgroundColor: 'transparent' })
      gsap.set(q('.bj-ia-states > li > *'), { opacity: 0, y: 8 })
      gsap.set(life, { opacity: 0, y: 8 })
    }, el)

    const play = () => {
      ctx.add(() => {
        tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        trail.forEach((li, i) => {
          const shell = li.querySelector('.bj-ia-shell')
          const ico = li.querySelector('.bj-ia-ico')
          const txt = li.querySelector('.bj-ia-txt')
          const h = li.offsetHeight
          const w = li.offsetWidth
          // The line runs forward from the last box to where this one will be.
          if (i > 0) tl!.to(li, { '--ln': 1, duration: 0.45, ease: 'power2.inOut' })
          // The icon arrives in a circle...
          tl!.fromTo(shell, { opacity: 0, width: h, borderRadius: h / 2 }, { opacity: 1, duration: 0.2 })
          tl!.fromTo(ico, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.2)' }, '<')
          // ...then the circle opens into the box and the label takes over.
          tl!.to(shell, { width: w, borderRadius: 10, duration: 0.6, ease: 'power3.inOut' }, '+=0.15')
          tl!.to(ico, { opacity: 0, scale: 0.6, duration: 0.25 }, '<')
          tl!.to(txt, { opacity: 1, duration: 0.35 }, '<+0.25')
        })
        // Out of My Bills to the bar, then each state in turn.
        tl.to(trail[trail.length - 1], { '--out': 1, duration: 0.35, ease: 'power2.in' })
        states.forEach((li, i) => {
          const at = i === 0 ? '>' : '<+0.18'
          tl!.to(li, { '--bar': 1, duration: 0.3, ease: 'none' }, at)
          tl!.to(li, { '--ln': 1, duration: 0.3, ease: 'power2.out' }, '>-0.1')
          tl!.to(li, { borderColor: '#aebfd6', backgroundColor: '#ffffff', duration: 0.35 }, '>-0.05')
          tl!.to(li.children, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06 }, '<')
        })
        tl.to(life, { opacity: 1, y: 0, duration: 0.4, stagger: 0.09 }, '+=0.1')
        tl.timeScale(1.35)
        // Hand the finished diagram back to the stylesheet so it stays right on resize.
        tl.eventCallback('onComplete', () => {
          gsap.set([...trail, ...states, ...life, ...q('.bj-ia-shell, .bj-ia-ico, .bj-ia-txt, .bj-ia-states > li > *')], { clearProps: 'all' })
        })
      })
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect()
          play()
        }
      },
      // Starts once the diagram's top reaches the middle of the screen, so the build plays where you are looking.
      { threshold: 0, rootMargin: '0px 0px -50% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      tl?.kill()
      ctx.revert()
    }
  }, [root])
}

function Architecture() {
  const { architecture: a } = bajaj
  const ia = useRef<HTMLDivElement>(null)
  useArchitectureBuild(ia)
  return (
    <section id="architecture" data-chapter className="cs-section">
      <Bridge>The findings shaped how My Bills is organised.</Bridge>
      <Chapter n="03" title={a.title}>
        <p className="cs-lead">My Bills</p>
        <p className="cs-body cs-narrow">{a.body}</p>
      </Chapter>

      <div className="bj-ia" ref={ia}>
        <div className="bj-ia-map">
          <ol className="bj-ia-trail">
            {a.trail.map((t, i) => (
              <li key={t} className={i === a.trail.length - 1 ? 'is-current' : undefined}>
                <span className="bj-ia-shell" aria-hidden="true" />
                <span className="bj-ia-ico">{TRAIL_ICONS[i]}</span>
                <span className="bj-ia-txt">{t}</span>
              </li>
            ))}
          </ol>
          <ul className="bj-ia-states">
            {a.states.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <ul>
                  {s.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        <div className="bj-ia-life">
          <p className="bj-ia-life-title">Payment lifecycle</p>
          <ol>
            {a.lifecycle.map((s, i) => (
              <li key={s} style={{ ['--a' as string]: `${(i * 360) / a.lifecycle.length - 90}deg` }}>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function LowFidelity() {
  const { lowFi: l } = bajaj
  return (
    <section id="low-fidelity" data-chapter className="cs-section">
      <Bridge>The structure took shape in low-fidelity.</Bridge>
      <Chapter n="04" title={l.title}>
        <p className="cs-lead">Figma — Low Fidelity Explorations</p>
        <p className="cs-body cs-narrow">{l.body}</p>
      </Chapter>
      <figure className="cs-lofi" data-reveal="clip">
        <div className="cs-lofi-scroll" tabIndex={0} aria-label="Low-fidelity wireframes, scroll sideways on small screens">
          <Picture {...l.image} />
        </div>
        <figcaption>{l.screens.join('  ·  ')}</figcaption>
      </figure>
    </section>
  )
}

function FinalScreens({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { final: f } = bajaj
  const active = useActive(scroller, '[data-flow-step]')
  const steps = useRef<HTMLOListElement>(null)
  const count = f.steps.length + 1
  return (
    <section id="final-screens" data-chapter className="cs-section">
      <Bridge>Finally, the screens came together.</Bridge>
      <Chapter n="05" title={f.title}>
        <p className="cs-lead">Final flow</p>
        <p className="cs-body cs-narrow">{f.body}</p>
      </Chapter>
      <div className="cs-flow">
        <ol className="cs-flow-rail" aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <li key={i} data-on={i <= active ? '' : undefined}>
              {i + 1}
            </li>
          ))}
        </ol>
        <ol ref={steps} className="cs-flow-steps">
          <FlowLines container={steps} marks={f.marks} links={f.links} />
          {f.steps.map((s, i) => (
            <li key={s.title} data-flow-step className="cs-flow-step" aria-current={i === active ? 'step' : undefined}>
              <div className="cs-flow-text" data-reveal="up">
                <p className="cs-flow-n">Step {i + 1}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
              <div className="cs-flow-screens">
                {s.screens.map((sc) => (
                  <figure key={sc.id} className="cs-flow-screen" data-screen={sc.id}>
                    <figcaption>{sc.label}</figcaption>
                    <img src={sc.src} width={sc.w} height={sc.h} alt={`${sc.label} screen`} loading="lazy" decoding="async" />
                  </figure>
                ))}
              </div>
            </li>
          ))}
          <li data-flow-step className="cs-flow-step" aria-current={f.steps.length === active ? 'step' : undefined}>
            <div className="cs-flow-text" data-reveal="up">
              <p className="cs-flow-n">Step {count}</p>
              <h3>{f.edge.title}</h3>
              <p>{f.edge.body}</p>
            </div>
            <div className="cs-flow-screens bj-edge">
              {f.edge.screens.map((sc) => (
                <figure key={sc.id} className="cs-flow-screen" data-screen={sc.id}>
                  <figcaption>{sc.label}</figcaption>
                  <img src={sc.src} width={sc.w} height={sc.h} alt={`${sc.label} screen`} loading="lazy" decoding="async" />
                </figure>
              ))}
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}

function Closing() {
  const { closing: c } = bajaj
  return (
    <section id="thanks" data-chapter className="cs-section cs-closing">
      <Chapter n="06" title={c.thanks}>
        <p className="cs-lead">{bajaj.tagline}</p>
      </Chapter>
      <p className="cs-statement" data-reveal="mask">
        <span>{c.statement}</span>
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
        <figure className="cs-end-figure" data-reveal="rise">
          <Phones />
        </figure>
      </div>
    </section>
  )
}

/* ─────────────────────────── Page ─────────────────────────── */

/**
 * The Bajaj Finance case study. It opens as its own page (/work/bajaj-finserv) laid over the portfolio,
 * which stays exactly where the visitor left it underneath, so going back returns them to the same place.
 */
export default function BajajCaseStudy() {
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
    document.title = 'Bajaj Finance — Bill Payments Case Study · Sanaa Ayesha'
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
    <div ref={page} className="cs cs-bajaj" data-morph={origin ? '' : undefined} data-direct={direct ? '' : undefined} data-lenis-prevent tabIndex={-1} role="document" aria-label="Bajaj Finance case study">
      <TopBar scroller={page} />
      <ChapterNav scroller={page} />
      <main className="cs-main">
        <Hero origin={origin} />
        <Overview />
        <Problem />
        <Research />
        <Architecture />
        <LowFidelity />
        <FinalScreens scroller={page} />
        <Closing />
      </main>
    </div>
  )
}
