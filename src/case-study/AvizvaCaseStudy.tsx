import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Chevron } from '../components/Chevron'
import gsap from 'gsap'
import { avizva, type Stage } from '../data/caseStudies/avizva'
import { isLandingPage, leaveCaseStudy, takeMorphOrigin, type MorphOrigin } from '../utils/route'
import { lockScroll } from '../utils/scrollLock'
import { useActive, useProgress, useReveal } from './useCaseStudyMotion'
import './caseStudy.css'
import './avizva.css'
import { SiteBrand } from '../components/SiteBrand'

/** In page order, numbered as the sections' own headings are. */
const CHAPTERS = [
  { id: 'overview', n: '00', label: 'Overview' },
  { id: 'dashboard', n: '01', label: 'Provider Dashboard' },
  { id: 'notifications', n: '02', label: 'Notifications' },
  { id: 'system', n: '03', label: 'Components' },
  { id: 'thanks', n: '04', label: 'Thank You' },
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

function Meta({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="cs-meta av-meta" data-reveal="up">
      {items.map((m) => (
        <div key={m.label}>
          <dt>{m.label}</dt>
          <dd>{m.value}</dd>
        </div>
      ))}
    </dl>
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
        <b>{avizva.brand}</b> {avizva.brandBy}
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
      const mockup = q('.av-cards')[0] as HTMLElement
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

  const [first, second] = splitHeadline(avizva.headline)
  return (
    <section ref={ref} className="cs-hero" aria-labelledby="cs-title">
      <div className="cs-hero-wash" aria-hidden />
      <div className="cs-hero-copy">
        <p className="cs-hero-brand">
          <span className="cs-kicker">{avizva.kicker}</span>
          <span className="cs-wordmark">
            {avizva.brand} <small>{avizva.brandBy}</small>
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
        <p className="cs-hero-intro">{avizva.intro}</p>
        <Meta items={avizva.meta} />
      </div>
      <div className="cs-hero-phones">
        <div className="av-cards" role="img" aria-label="The provider dashboard, the notification preferences and the notification components, each shown on a laptop and a phone">
          {avizva.hero.map((h, i) => (
            <img key={h.src} className={`av-card is-${i + 1}`} src={h.src} width={h.w} height={h.h} alt="" loading="eager" decoding="async" fetchPriority={i === 0 ? 'high' : undefined} />
          ))}
        </div>
      </div>
      <p className="cs-scroll" aria-hidden>
        Scroll <span />
      </p>
    </section>
  )
}

/** Breaks the headline after "workflows" so the second half can carry the accent. */
function splitHeadline(text: string): [string, string] {
  const at = text.indexOf(' provider ')
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [text, '']
}

function Overview() {
  const { overview: o } = avizva
  return (
    <section id="overview" data-chapter className="cs-section cs-overview">
      <Chapter n="00" title="Overview" />
      <div className="av-overview">
        <div>
          <p className="cs-lead">Three pieces of one platform</p>
          <ol className="av-modules">
            {o.modules.map((m, i) => (
              <li key={m.n} data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }}>
                <span className="av-module-n">{m.n}</span>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <aside className="av-notice" data-reveal="rise" aria-label="Confidentiality">
          <p className="av-notice-title">Confidentiality</p>
          {o.confidentiality.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="av-notice-strong">{o.notice}</p>
        </aside>
      </div>
    </section>
  )
}

/** Dashed marking(s) from the deck lit up for the note being read. */
function Stage({ stage, scroller, flow }: { stage: Stage; scroller: RefObject<HTMLElement | null>; flow?: string }) {
  const active = useActive(scroller, `[data-stage="${stage.id}"]`)
  const { picture: p } = stage
  return (
    <div className="av-stage" id={`stage-${stage.id}`} data-flow={flow} data-count={stage.notes.length}>
      <div className="av-stage-pic">
        <div className="av-stage-frame" data-reveal="rise" style={{ aspectRatio: `${p.w} / ${p.h}` }}>
          <div className="av-zoom">
          <img src={p.src} width={p.w} height={p.h} alt={p.alt} loading="lazy" decoding="async" />
          {stage.notes.map((n, i) =>
            n.boxes.map((b, j) => (
              <span
                key={`${i}-${j}`}
                className="av-spot"
                data-on={i === active ? '' : undefined}
                style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                aria-hidden
              />
            )),
          )}
          </div>
        </div>
      </div>
      <ol className="av-notes">
        {stage.notes.map((n, i) => (
          <li key={n.title} data-stage={stage.id} className="av-note" aria-current={i === active ? 'step' : undefined}>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
            {n.points && (
              <ul>
                {n.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Pictures marked data-tilt lean toward the pointer; the hero covers drift with it. */
function usePointerEffects(page: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = page.current
    if (!root || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let last: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tilt]')
      if (last && last !== t) {
        last.style.removeProperty('--tx')
        last.style.removeProperty('--ty')
      }
      last = t
      if (t) {
        const r = t.getBoundingClientRect()
        t.style.setProperty('--tx', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
        t.style.setProperty('--ty', `${-((e.clientY - r.top) / r.height - 0.5) * 8}deg`)
      }
      const hero = root.querySelector<HTMLElement>('.av-cards')
      if (hero && root.scrollTop < window.innerHeight) {
        hero.style.setProperty('--px', `${(e.clientX / window.innerWidth - 0.5) * 2}`)
        hero.style.setProperty('--py', `${(e.clientY / window.innerHeight - 0.5) * 2}`)
      }
    }
    root.addEventListener('pointermove', onMove)
    return () => root.removeEventListener('pointermove', onMove)
  }, [page])
}

/* ─────────────────────────── Icons (the deck's line icons, redrawn) ─────────────────────────── */

const ICONS: Record<string, ReactNode> = {
  doc: (<><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4" /></>),
  ia: (<><rect x="3" y="3.5" width="6" height="5" rx="1" /><rect x="15" y="8" width="6" height="5" rx="1" /><rect x="15" y="15.5" width="6" height="5" rx="1" /><path d="M9 6h3v12.5h3M12 10.5h3" /></>),
  brush: (<><path d="M20 4 11.5 12.5" /><path d="M11.5 12.5c-2-.3-4 1-4.3 3.3-.2 1.6-1 2.5-2.7 2.9 2.4 1.5 6.3 1.3 7.7-1 .9-1.5.6-3.6-.7-5.2Z" /></>),
  cursor: (<path d="m6 3.5 12 7.2-5.3 1.4 3 5.7-2.3 1.2-3-5.7L6.5 17Z" />),
  puzzle: (<path d="M9 4.5a2 2 0 1 1 4 0V6h4.5v4.5H19a2 2 0 1 1 0 4h-1.5V19H13v-1.5a2 2 0 1 0-4 0V19H4.5v-4.5H6a2 2 0 1 0 0-4H4.5V6H9Z" />),
  team: (<><circle cx="12" cy="8" r="2.6" /><circle cx="5.5" cy="9.5" r="2" /><circle cx="18.5" cy="9.5" r="2" /><path d="M7.5 18.5c0-2.8 2-4.6 4.5-4.6s4.5 1.8 4.5 4.6M2.5 17.5c0-2 1.3-3.4 3-3.4M21.5 17.5c0-2-1.3-3.4-3-3.4" /></>),
  bell: (<><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15Z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>),
  target: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.6" /></>),
  eye: (<><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></>),
  bulb: (<><path d="M9 17.5h6M10 20.5h4M8.2 14.5a6 6 0 1 1 7.6 0c-.7.6-.8 1.4-.8 3h-6c0-1.6-.1-2.4-.8-3Z" /></>),
  tap: (<><path d="M9.5 11V5.5a1.5 1.5 0 0 1 3 0V11l4.5.8a2 2 0 0 1 1.6 2.3l-.8 4.4H9.8l-3.3-4.2a1.5 1.5 0 0 1 2.3-1.9L9.5 13" /></>),
  sliders: (<><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>),
  layout: (<><rect x="3.5" y="4" width="17" height="16" rx="2" /><path d="M3.5 9h17M10 9v11" /></>),
  zap: (<path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z" />),
  info: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8v.2" /></>),
  grow: (<><path d="M4 19.5h16" /><path d="M6 16V12M10.5 16V9M15 16V6M19.5 16V3.5" /></>),
}

function Icon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <svg className={`av-icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  )
}

/**
 * The steps of one flow as connected nodes: the line fills as the reader moves through its
 * screens, and each node jumps to its screen.
 */
function FlowRail({ flow, steps, scroller }: { flow: string; steps: { id: string; label: string; icon: string }[]; scroller: RefObject<HTMLElement | null> }) {
  const active = useActive(scroller, `[data-flow="${flow}"]`)
  const go = (id: string) => scroller.current?.querySelector(`#stage-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <nav className="av-rail" aria-label="Steps in this flow" style={{ ['--p' as string]: steps.length > 1 ? active / (steps.length - 1) : 1 }}>
      <span className="av-rail-line" aria-hidden>
        <span />
      </span>
      <ol>
        {steps.map((st, i) => (
          <li key={st.id}>
            <button type="button" onClick={() => go(st.id)} data-state={i < active ? 'done' : i === active ? 'on' : undefined} aria-current={i === active ? 'step' : undefined}>
              <span className="av-rail-dot">
                <Icon name={st.icon} />
              </span>
              <span className="av-rail-label">{st.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Contribution({ items, goal, icons }: { items: { title: string; body: string }[]; goal: string; icons: string[] }) {
  return (
    <div className="av-contrib">
      <h3 className="av-sub" data-reveal="up">
        My contribution
      </h3>
      <ul className="av-contrib-grid">
        {items.map((c, i) => (
          <li key={c.title} data-reveal="up" style={{ ['--d' as string]: `${(i % 3) * 110}ms` }}>
            <span className="av-contrib-icon">
              <Icon name={icons[i]} />
            </span>
            <span className="av-contrib-n">{String(i + 1).padStart(2, '0')}</span>
            <h4>{c.title}</h4>
            <p>{c.body}</p>
          </li>
        ))}
      </ul>
      <p className="av-goal" data-reveal="up">
        <Icon name="target" className="av-goal-icon" />
        <span>{goal}</span>
      </p>
    </div>
  )
}

function Dashboard({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { dashboard: d } = avizva
  return (
    <section id="dashboard" data-chapter className="cs-section">
      <Bridge>The first module is where a provider starts every day.</Bridge>
      <Chapter n="01" title={d.title}>
        <p className="cs-lead">Product Experience</p>
        <Meta items={d.meta} />
      </Chapter>
      <ul className="av-focus" aria-label="My focus">
        {d.focus.map((f, i) => (
          <li key={f.title} data-reveal="up" style={{ ['--d' as string]: `${i * 100}ms` }}>
            <Icon name={['layout', 'zap', 'info', 'grow'][i]} className="av-focus-icon" />
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </li>
        ))}
      </ul>
      <div className="av-needs">
        <div className="av-needs-copy" data-reveal="up">
          <h3 className="av-sub">{d.needs.lead}</h3>
          <p className="cs-body">{d.needs.body}</p>
        </div>
        <figure className="av-needs-fig" data-reveal="rise" data-tilt>
          <Picture {...d.needs.picture} />
        </figure>
      </div>
      <h3 className="av-sub av-sub-wide" data-reveal="up">
        Patient &amp; provider context, from information to action
      </h3>
      <div className="av-flowgroup">
        <FlowRail
          flow="dash"
          scroller={scroller}
          steps={[
            { id: 'context', label: 'Orient & check', icon: 'info' },
            { id: 'recent', label: 'Find', icon: 'team' },
            { id: 'action', label: 'Act & track', icon: 'zap' },
            { id: 'financial', label: 'Understand', icon: 'grow' },
          ]}
        />
        {d.stages.map((s) => (
          <Stage key={s.id} stage={s} scroller={scroller} flow="dash" />
        ))}
      </div>
      <Contribution items={d.contribution} goal={d.goal} icons={['doc', 'ia', 'brush', 'cursor', 'puzzle', 'team']} />
    </section>
  )
}

/** The three parts of the notification flow, connected: pointing at one lights its screens. */
function Ecosystem() {
  const { ecosystem: e } = avizva.notifications
  const [on, setOn] = useState(0)
  const go = (id: string) => document.querySelector(`#stage-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const targets = ['badge', 'detail', 'entry']
  return (
    <>
      <figure className="av-eco-fig" data-reveal="rise">
        <div className="av-eco-pic">
          <Picture {...e.picture} />
          {e.steps.map((s, i) => (
            <span key={s.n} className="av-eco-zone" data-on={i === on ? '' : undefined} style={{ left: `${i * 33.4}%` }} aria-hidden />
          ))}
        </div>
      </figure>
      <ol className="av-eco-steps" style={{ ['--on' as string]: on }}>
        {e.steps.map((s, i) => (
          <li key={s.n} data-reveal="up" data-on={i === on ? '' : undefined} style={{ ['--d' as string]: `${i * 120}ms` }} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>
            <span className="av-eco-n">{s.n}</span>
            <h4>{s.title}</h4>
            <p>{s.lead}</p>
            <ul>
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <button type="button" className="av-eco-go" onClick={() => go(targets[i])}>
              See the flow <Chevron />
            </button>
            {i < e.steps.length - 1 && <span className="av-eco-link" aria-hidden />}
          </li>
        ))}
      </ol>
    </>
  )
}

function Notifications({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { notifications: n } = avizva
  return (
    <section id="notifications" data-chapter className="cs-section">
      <Bridge>The second module is about what happens after something changes.</Bridge>
      <Chapter n="02" title={n.title}>
        <p className="cs-lead">Workflow</p>
        <Meta items={n.meta} />
      </Chapter>
      <ol className="av-pillars" aria-label="What a notification should do">
        {n.pillars.map((p, i) => (
          <li key={p} data-reveal="up" style={{ ['--d' as string]: `${i * 110}ms` }}>
            <span>
              <Icon name={['eye', 'bulb', 'tap', 'sliders'][i]} />
            </span>
            {p}
          </li>
        ))}
      </ol>

      <div className="av-eco">
        <div className="av-eco-copy" data-reveal="up">
          <h3 className="av-sub">{n.ecosystem.lead}</h3>
          <p className="cs-body">{n.ecosystem.body}</p>
        </div>
        <Ecosystem />
      </div>

      <h3 className="av-sub av-sub-wide" data-reveal="up">
        {n.journey.lead}
      </h3>
      <p className="cs-body av-sub-body" data-reveal="up">
        {n.journey.body}
      </p>
      <div className="av-flowgroup">
        <FlowRail
          flow="journey"
          scroller={scroller}
          steps={[
            { id: 'badge', label: 'Badge', icon: 'bell' },
            { id: 'dropdown', label: 'Dropdown', icon: 'eye' },
            { id: 'listing', label: 'Listing', icon: 'layout' },
            { id: 'detail', label: 'Detail', icon: 'tap' },
          ]}
        />
        {n.journey.stages.map((s) => (
          <Stage key={s.id} stage={s} scroller={scroller} flow="journey" />
        ))}
      </div>

      <h3 className="av-sub av-sub-wide" data-reveal="up">
        {n.control.lead}
      </h3>
      <p className="cs-body av-sub-body" data-reveal="up">
        {n.control.body}
      </p>
      <div className="av-flowgroup">
        <FlowRail
          flow="control"
          scroller={scroller}
          steps={[
            { id: 'entry', label: 'Settings', icon: 'sliders' },
            { id: 'delivery', label: 'Delivery', icon: 'doc' },
            { id: 'preferences', label: 'Preferences', icon: 'bell' },
          ]}
        />
        {n.control.stages.map((s) => (
          <Stage key={s.id} stage={s} scroller={scroller} flow="control" />
        ))}
      </div>
      <Contribution items={n.contribution} goal={n.goal} icons={['doc', 'ia', 'bell', 'cursor', 'puzzle', 'team']} />
    </section>
  )
}

function System() {
  const { system: s } = avizva
  return (
    <section id="system" data-chapter className="cs-section">
      <Bridge>Both modules lean on the same small set of building blocks.</Bridge>
      <Chapter n="03" title={s.title}>
        <p className="cs-body cs-narrow">{s.body}</p>
      </Chapter>
      <div className="av-system">
        <figure className="av-sys-card" data-reveal="rise" data-tilt>
          <Picture src={s.atom.src} w={s.atom.w} h={s.atom.h} alt={s.atom.alt} />
          <figcaption>{s.atom.label}</figcaption>
        </figure>
        <figure className="av-sys-card is-wide" data-reveal="rise" data-tilt>
          <Picture src={s.molecules.src} w={s.molecules.w} h={s.molecules.h} alt={s.molecules.alt} />
          <figcaption>{s.molecules.label}</figcaption>
        </figure>
      </div>
      <div className="av-nav">
        <div data-reveal="up">
          <h3 className="av-sub">{s.navigation.title}</h3>
          <p className="cs-body">{s.navigation.body}</p>
        </div>
        <figure className="av-sys-card" data-reveal="rise" data-tilt>
          <Picture src={s.navigation.src} w={s.navigation.w} h={s.navigation.h} alt={s.navigation.alt} />
        </figure>
      </div>
    </section>
  )
}

function Closing() {
  const { closing: c } = avizva
  return (
    <section id="thanks" data-chapter className="cs-section cs-closing">
      <Chapter n="04" title={c.thanks}>
        <p className="cs-lead">Connected Care</p>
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
      </div>
    </section>
  )
}

/* ─────────────────────────── Page ─────────────────────────── */

/**
 * The Connected Care (Avizva) case study. It opens as its own page (/work/connected-care) laid over the
 * portfolio, which stays exactly where the visitor left it underneath.
 */
export default function AvizvaCaseStudy() {
  // Set when opened from the card, so the page can grow out of it; not on back/forward.
  const [origin] = useState(() => takeMorphOrigin())
  // Loaded or reloaded straight onto this address: show the page at once, never the home page.
  const [direct] = useState(() => !origin && isLandingPage())
  const page = useRef<HTMLDivElement>(null)
  useReveal(page)
  usePointerEffects(page)

  useEffect(() => {
    const release = lockScroll()
    const html = document.documentElement
    const prev = html.style.overflow
    const title = document.title
    html.style.overflow = 'hidden'
    document.title = 'Connected Care — Case Study · Sanaa Ayesha'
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
    <div ref={page} className="cs cs-avizva" data-morph={origin ? '' : undefined} data-direct={direct ? '' : undefined} data-lenis-prevent tabIndex={-1} role="document" aria-label="Connected Care case study">
      <TopBar scroller={page} />
      <ChapterNav scroller={page} />
      <main className="cs-main">
        <Hero origin={origin} />
        <Overview />
        <Dashboard scroller={page} />
        <Notifications scroller={page} />
        <System />
        <Closing />
      </main>
    </div>
  )
}
