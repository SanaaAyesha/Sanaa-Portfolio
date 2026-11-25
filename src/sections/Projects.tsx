import { useState, type ReactNode } from 'react'
import { SectionContent } from '../components/SectionContent'
import { projects, type WorkCategory } from '../data/content'

const NAVY = '#192B3B'
const BLUE = '#91B2D2'

export function ProjectsBackdrop() {
  return <div className="absolute inset-0 bg-electric" />
}

/* -------------------------------------------------------------------------- */
/*  Visuals (drawn in code until real images are provided)                    */
/* -------------------------------------------------------------------------- */

function Thumb({ id }: { id: string }) {
  if (id === 'personal') {
    return (
      <div className="relative h-full w-full bg-[#EEF3F8]">
        <div className="absolute -top-3 -left-2 h-10 w-10 rounded-full bg-[#91B2D2]/70" />
        <div className="absolute right-1 bottom-1 h-7 w-7 rounded-full bg-[#F3E9DA]" />
        <div className="absolute top-1/2 left-1/2 h-6 w-3 -translate-x-1/2 -translate-y-1/2 rounded-[6px] bg-white shadow-sm" />
      </div>
    )
  }
  if (id === 'confidential') {
    return (
      <div className="relative h-full w-full bg-[#E4EAF0]">
        <div className="absolute inset-1.5 grid grid-cols-3 gap-1 blur-[1.5px]">
          <div className="col-span-3 rounded-sm bg-white/80" />
          <div className="rounded-sm bg-[#91B2D2]/60" />
          <div className="col-span-2 rounded-sm bg-white/70" />
        </div>
        <LockIcon className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-[#192B3B]/70" />
      </div>
    )
  }
  return (
    <div className="relative h-full w-full" style={{ background: 'linear-gradient(135deg,#F8DCC8,#DCD3EE)' }}>
      <div className="absolute top-2 left-2 h-5 w-5 rounded-full bg-[#F2B48C]/80" />
      <div className="absolute right-2 bottom-2 h-6 w-6 rounded-full bg-[#B9AEE0]/80" />
    </div>
  )
}

function LockIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
    </svg>
  )
}

/** A phone frame with a simplified My Skin screen. */
function Phone({ variant, className = '' }: { variant: 'home' | 'routine'; className?: string }) {
  return (
    <div
      className={`aspect-[9/19] rounded-[clamp(18px,2.4vh,30px)] bg-[#192B3B] p-[5px] shadow-[0_30px_60px_-25px_rgba(25,43,59,0.45)] ${className}`}
    >
      <div className="flex h-full w-full flex-col gap-[6%] overflow-hidden rounded-[clamp(14px,2vh,25px)] bg-[#FBFAF6] px-[9%] pt-[14%] pb-[8%]">
        <div className="mx-auto h-[1.4%] w-1/3 rounded-full bg-[#192B3B]/15" />
        {variant === 'home' ? (
          <>
            <div className="space-y-[4%]">
              <div className="h-[0.45em] w-1/3 rounded-full bg-[#192B3B]/25 text-[clamp(8px,1.2vh,12px)]" />
              <div className="font-[Parkinsans] text-[clamp(9px,1.6vh,15px)] leading-tight font-semibold text-[#192B3B]">
                Good morning,
                <br />
                your skin today
              </div>
            </div>
            <div className="relative grid aspect-square place-items-center rounded-full bg-[#E6EEF6]">
              <div className="absolute inset-[12%] rounded-full border-[3px] border-[#91B2D2] border-r-transparent border-b-transparent" />
              <span className="font-[Parkinsans] text-[clamp(12px,2.4vh,24px)] font-semibold text-[#192B3B]">82</span>
            </div>
            <div className="grid grid-cols-2 gap-[6%]">
              <div className="aspect-[4/3] rounded-xl bg-[#F3E9DA]" />
              <div className="aspect-[4/3] rounded-xl bg-[#DDE8F2]" />
            </div>
          </>
        ) : (
          <>
            <div className="font-[Parkinsans] text-[clamp(9px,1.6vh,15px)] font-semibold text-[#192B3B]">Morning routine</div>
            {['#91B2D2', '#F3E9DA', '#DDE8F2', '#E9E3F3'].map((c, i) => (
              <div key={c} className="flex items-center gap-[8%] rounded-xl bg-white p-[7%] shadow-[0_2px_8px_rgba(25,43,59,0.06)]">
                <div className="aspect-square w-[22%] shrink-0 rounded-lg" style={{ background: c }} />
                <div className="flex-1 space-y-[10%]">
                  <div className="h-[5px] w-4/5 rounded-full bg-[#192B3B]/30" />
                  <div className="h-[4px] w-1/2 rounded-full bg-[#192B3B]/15" />
                </div>
                <div
                  className={`aspect-square w-[12%] rounded-full border-2 ${i < 2 ? 'border-[#91B2D2] bg-[#91B2D2]' : 'border-[#192B3B]/20'}`}
                />
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

function SkinVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-[#EEF3F8]">
      <div className="absolute -top-[20%] -right-[10%] aspect-square w-[60%] rounded-full bg-[#91B2D2]/45" />
      <div className="absolute -bottom-[30%] -left-[8%] aspect-square w-[55%] rounded-full bg-[#F3E9DA]" />
      <div className="absolute top-[30%] left-[38%] aspect-square w-[18%] rounded-full bg-white/70" />
      <div className="absolute inset-0 flex items-center justify-center gap-[5%] py-[6%]">
        <Phone variant="home" className="h-[88%] -rotate-3" />
        <Phone variant="routine" className="h-[88%] translate-y-[5%] rotate-3" />
      </div>
    </div>
  )
}

function DashboardVisual() {
  const bars = [42, 68, 55, 80, 62, 90, 74]
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-[#E9EEF3] p-[4%]">
      <div className="flex h-full w-full gap-[3%] rounded-2xl bg-white/80 p-[3%] shadow-[0_20px_50px_-30px_rgba(25,43,59,0.4)]">
        <div className="hidden w-[16%] flex-col gap-[8%] rounded-xl bg-[#192B3B] p-[4%] sm:flex">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-[6px] rounded-full ${i === 1 ? 'w-full bg-[#91B2D2]' : 'w-3/4 bg-white/25'}`} />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[4%] blur-[1.2px]">
          <div className="grid grid-cols-3 gap-[3%]">
            {['#91B2D2', '#DDE8F2', '#F3E9DA'].map((c) => (
              <div key={c} className="aspect-[2.2/1] rounded-xl p-[8%]" style={{ background: c }}>
                <div className="h-[5px] w-1/2 rounded-full bg-[#192B3B]/25" />
              </div>
            ))}
          </div>
          <div className="flex min-h-0 flex-1 items-end gap-[3%] rounded-xl bg-[#F4F7FA] p-[4%]">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t-md" style={{ height: `${h}%`, background: i === 5 ? NAVY : BLUE, opacity: i === 5 ? 0.85 : 0.6 }} />
            ))}
          </div>
          <div className="space-y-[2%]">
            {[90, 70, 80].map((w, i) => (
              <div key={i} className="h-[6px] rounded-full bg-[#192B3B]/10" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
      <div className="absolute right-[6%] bottom-[8%] flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#192B3B]/70 uppercase shadow-sm">
        <LockIcon className="h-3.5 w-3.5" /> Confidential
      </div>
    </div>
  )
}

const TONES = {
  peach: { bg: 'linear-gradient(140deg,#FCE6D6,#F6C9A8)', a: '#EE8A4F', b: '#FFF4EA' },
  lavender: { bg: 'linear-gradient(140deg,#E7E3F5,#C9D6EC)', a: '#9B8FD0', b: '#F3F1FA' },
} as const

function B2CCards() {
  return (
    <div className="grid h-full grid-rows-2 gap-3 sm:grid-cols-2 sm:grid-rows-1 sm:gap-4">
      {projects.b2c.map((p) => {
        const t = TONES[p.tone]
        return (
          <a
            key={p.title}
            href="#contact"
            className="group/card flex min-h-0 flex-col overflow-hidden rounded-[20px] border border-[#192B3B]/10 bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#91B2D2] hover:shadow-[0_18px_40px_-24px_rgba(25,43,59,0.35)]"
          >
            <div className="relative min-h-0 flex-1 overflow-hidden" style={{ background: t.bg }}>
              <div
                className="absolute -right-[8%] -bottom-[30%] aspect-square w-[45%] rounded-full opacity-70 transition-transform duration-700 ease-out-expo group-hover/card:scale-110"
                style={{ background: t.a }}
              />
              <div className="absolute top-[18%] left-[10%] h-[64%] w-[32%] rounded-2xl shadow-lg" style={{ background: t.b }}>
                <div className="m-[12%] h-[18%] rounded-lg" style={{ background: t.a, opacity: 0.5 }} />
                <div className="mx-[12%] h-[5px] w-1/2 rounded-full bg-[#192B3B]/20" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <h4 className="truncate font-[Parkinsans] text-base font-semibold text-[#192B3B] sm:text-lg">{p.title}</h4>
                <p className="truncate text-[13px] text-[#192B3B]/60">{p.text}</p>
              </div>
              <span className="shrink-0 text-[13px] font-semibold text-[#192B3B] underline-offset-4 group-hover/card:underline">
                Quick View ↗
              </span>
            </div>
          </a>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Accordion                                                                  */
/* -------------------------------------------------------------------------- */

function Chevron({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all duration-300 sm:h-12 sm:w-12 ${
        open ? 'border-[#192B3B] bg-[#192B3B] text-[#F7F6F1]' : 'border-[#192B3B]/20 text-[#192B3B] group-hover:border-[#192B3B]/50'
      }`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`h-4 w-4 transition-transform duration-500 ${open ? 'rotate-180' : ''}`}>
        <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

function Cta({ children }: { children: ReactNode }) {
  return (
    <a
      href="#contact"
      className="inline-flex w-fit items-center gap-2 rounded-full bg-[#192B3B] px-5 py-2.5 text-[13px] font-semibold text-[#F7F6F1] transition-colors hover:bg-[#2B4257] sm:px-6 sm:py-3 sm:text-sm"
    >
      {children}
    </a>
  )
}

function Body({ item }: { item: WorkCategory }) {
  if (item.id === 'b2c') return <B2CCards />
  return (
    <div className="flex h-full flex-col gap-4 lg:flex-row lg:gap-10">
      <div className="flex shrink-0 flex-col justify-between gap-3 lg:w-[32%] lg:py-2">
        <p className="max-w-md text-[15px] leading-relaxed text-[#192B3B]/75 sm:text-[17px]">{item.description}</p>
        <div className="flex flex-col gap-3">
          {item.cta && <Cta>{item.cta} ↗</Cta>}
          {item.note && (
            <p className="flex items-start gap-2 text-[12px] leading-snug text-[#192B3B]/50">
              <LockIcon className="mt-px h-3.5 w-3.5 shrink-0" />
              {item.note}
            </p>
          )}
        </div>
      </div>
      <div className="min-h-0 flex-1">{item.id === 'personal' ? <SkinVisual /> : <DashboardVisual />}</div>
    </div>
  )
}

export function Projects() {
  const [open, setOpen] = useState(projects.items[0].id)

  return (
    <SectionContent align="between" className="h-full font-[Mulish] text-[#192B3B]">
      <header data-reveal="fade" className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#192B3B]/70 uppercase">{projects.eyebrow}</p>
          <h2 className="mt-2 font-[Parkinsans] text-[clamp(1.9rem,min(4.6vw,7vh),4.2rem)] leading-[1.05] font-semibold tracking-[-0.02em]">
            {projects.title}
          </h2>
        </div>
        <p className="max-w-md text-[14px] leading-relaxed text-[#192B3B]/80 sm:text-[16px] lg:text-right">{projects.description}</p>
      </header>

      <div data-reveal="fade" className="mt-[clamp(1rem,3vh,2rem)] flex min-h-0 flex-1 flex-col gap-2.5 sm:gap-3">
        {projects.items.map((item, i) => {
          const isOpen = open === item.id
          const panelId = `work-panel-${item.id}`
          return (
            <section
              key={item.id}
              data-open={isOpen}
              className={`work-item flex flex-col overflow-hidden rounded-[22px] border ${
                isOpen
                  ? 'border-[#192B3B]/12 bg-white shadow-[0_24px_60px_-36px_rgba(25,43,59,0.35)]'
                  : 'border-white/40 bg-[#F7F6F1]/70 hover:border-white hover:bg-[#F7F6F1]/90'
              }`}
            >
              <h3 className="m-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(item.id)}
                  className="group flex h-[var(--head)] w-full shrink-0 items-center gap-3 px-3 text-left sm:gap-5 sm:px-5"
                >
                  <span className="hidden w-6 font-[Parkinsans] text-sm text-[#192B3B]/40 tabular-nums md:block">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[14px] sm:h-14 sm:w-14">
                    <Thumb id={item.id} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold tracking-[0.2em] text-[#192B3B]/50 uppercase sm:text-[11px]">
                      {item.label}
                    </span>
                    <span className="block truncate font-[Parkinsans] text-[17px] font-semibold sm:text-2xl">{item.title}</span>
                  </span>
                  <span className="hidden flex-wrap justify-end gap-2 md:flex">
                    {item.tags.map((t) => (
                      <span key={t} className="rounded-full border border-[#192B3B]/12 px-3 py-1 text-[12px] text-[#192B3B]/70">
                        {t}
                      </span>
                    ))}
                  </span>
                  <Chevron open={isOpen} />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-hidden={!isOpen}
                inert={!isOpen}
                className="work-body min-h-0 flex-1 px-3 pb-3 sm:px-5 sm:pb-5"
              >
                <Body item={item} />
              </div>
            </section>
          )
        })}
      </div>
    </SectionContent>
  )
}
