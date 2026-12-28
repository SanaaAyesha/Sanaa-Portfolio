import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from 'react'
import { PuzzlePiece, PuzzleSlot } from '../components/PuzzlePiece'
import { RevealLines, SectionContent } from '../components/SectionContent'
import { contact } from '../data/content'
import { useContactAssembly } from '../hooks/useContactAssembly'
import { useViewportWidth } from '../hooks/useViewportWidth'
import type { Edges } from '../utils/piecePath'
import type { SectionProps } from './types'

export function ContactBackdrop() {
  return <div className="absolute inset-0 bg-[var(--sec-b)]" />
}

const field = 'w-full bg-transparent text-[16px] text-ink placeholder:text-ink/80 outline-none md:text-[0.9375rem]'
const line = `${field} h-[clamp(3.5rem,9.6vh,5.25rem)] pr-3 pl-6 md:pr-5 md:pl-8 [@media(max-height:720px)_and_(max-width:767px)]:h-[3.25rem]`

/** The name piece's share of the row; the email piece takes the rest. */
const NAME_SHARE = 0.45

/** Tab sizes: where name meets email, and where the message meets name. */
const KNOBS = {
  wide: { join: { size: 50, depth: 16 }, middle: { size: 66, depth: 20 } },
  narrow: { join: { size: 34, depth: 10 }, middle: { size: 44, depth: 13 } },
}

/**
 * A fresh arrangement of the joins on every visit: which piece holds the tab where name meets
 * email, how far down it sits, and where along each seam the other pieces interlock. Numbers
 * between 0 and 1 are placed within the room the form has once it is measured.
 */
function useRandomJoins() {
  const [r] = useState(() => {
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    return {
      emailHoldsTab: Math.random() < 0.5,
      joinY: rnd(0.3, 0.7),
      joinScale: rnd(0.9, 1.1),
      // The seam under the first row links to the name piece or to the email piece.
      upperOnEmail: Math.random() < 0.5,
      upperAt: rnd(0.15, 0.85),
      upperScale: rnd(0.85, 1.15),
      lowerAt: rnd(0.1, 0.9),
      lowerScale: rnd(0.85, 1.15),
    }
  })
  return r
}

/** The outlines of the three pieces, which depend on one another to fit. */
function usePieceEdges(form: RefObject<HTMLFormElement | null>) {
  const knobs = KNOBS[useViewportWidth() >= 768 ? 'wide' : 'narrow']
  const rand = useRandomJoins()
  const [box, setBox] = useState({ w: 0, row: 0 })

  useLayoutEffect(() => {
    const el = form.current!
    const first = el.querySelector<HTMLElement>('[data-assemble="name"]')!
    const update = () => setBox({ w: el.offsetWidth, row: first.offsetHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    observer.observe(first)
    return () => observer.disconnect()
  }, [form])

  // The joining tab must fit within the height of the top row, and stay clear of its corners.
  const joinSize = Math.min(knobs.join.size * rand.joinScale, box.row * 0.84)
  const join = { ...knobs.join, size: joinSize }
  const joinAt = Math.max(joinSize / 2 + 14, Math.min(box.row - joinSize / 2 - 14, box.row * rand.joinY))
  const x0 = box.w * NAME_SHARE // where name ends and email begins

  // Under the first row: one link, in the name's range or in the email's, clear of the join and the corners.
  const upper = {
    size: knobs.middle.size * rand.upperScale,
    depth: knobs.middle.depth * rand.upperScale,
  }
  const edge = upper.size / 2 + 26
  const [lo, hi] = rand.upperOnEmail ? [x0 + edge, box.w - edge] : [edge, x0 - edge]
  const upperX = lo + Math.max(0, hi - lo) * rand.upperAt
  // Between the subject and the message: anywhere across, but not straight under the other link.
  const lower = { size: knobs.middle.size * rand.lowerScale, depth: knobs.middle.depth * rand.lowerScale }
  const lowerEdge = lower.size / 2 + 18
  let lowerX = lowerEdge + Math.max(0, box.w - 2 * lowerEdge) * rand.lowerAt
  const clash = (upper.size + lower.size) / 2 + 24
  if (Math.abs(lowerX - upperX) < clash) lowerX = upperX < box.w / 2 ? upperX + clash : upperX - clash
  lowerX = Math.max(lowerEdge, Math.min(box.w - lowerEdge, lowerX))

  const joinKnobs = rand.emailHoldsTab
    ? { name: { kind: 'socket' as const, ...join, at: joinAt }, email: { kind: 'tab' as const, ...join, at: joinAt } }
    : { name: { kind: 'tab' as const, ...join, at: joinAt }, email: { kind: 'socket' as const, ...join, at: joinAt } }

  // The form's outer left and right sides are straight: pieces only interlock inside it.
  const name: Edges = { right: joinKnobs.name }
  const email: Edges = { left: joinKnobs.email }
  if (rand.upperOnEmail) email.bottom = { kind: 'socket', ...upper, at: upperX - x0 }
  else name.bottom = { kind: 'socket', ...upper, at: upperX }
  // The lower pieces' tabs reach up into the sockets above them.
  const subject: Edges = { top: { kind: 'tab', ...upper, at: upperX }, bottom: { kind: 'tab', ...lower, at: lowerX } }
  const message: Edges = { top: { kind: 'socket', ...lower, at: lowerX } }
  return { name, email, subject, message }
}

const DRAFT_KEY = 'contact-draft'
/** Web3Forms access key: public by design, it can only deliver to the inbox it was made for. */
const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) || 'fbf8f9e9-7d6b-4ddb-90ca-645a73e04745'

export function Contact(_: SectionProps) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback'>('idle')
  const form = useRef<HTMLFormElement>(null)
  const edges = usePieceEdges(form)
  useContactAssembly(form)

  // What the visitor has typed is kept in the browser, so a reload or a failed send never loses it.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') as Record<string, string>
      for (const el of Array.from(form.current?.elements ?? [])) {
        const f = el as HTMLInputElement
        if (f.name && saved[f.name] && !f.value) f.value = saved[f.name]
      }
    } catch {
      /* no saved draft */
    }
  }, [])
  const saveDraft = (e: FormEvent<HTMLFormElement>) => {
    const draft: Record<string, string> = {}
    for (const [k, v] of new FormData(e.currentTarget)) draft[k] = String(v)
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    } catch {
      /* storage unavailable */
    }
  }

  // Sent straight to the inbox through Web3Forms; if that fails, the email app opens instead.
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const formEl = e.currentTarget
    const data = new FormData(formEl)
    const subject = String(data.get('subject') || '').trim() || `Hello from ${data.get('name')}`
    setStatus('sending')
    const abort = new AbortController()
    const timer = window.setTimeout(() => abort.abort(), 12000)
    try {
      if (!WEB3FORMS_KEY) throw new Error('no access key')
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        signal: abort.signal,
        // A plain form post (no custom headers) is a simple request, so the browser skips the CORS preflight.
        body: (() => {
          const out = new FormData()
          out.set('access_key', WEB3FORMS_KEY)
          out.set('name', String(data.get('name') ?? ''))
          out.set('email', String(data.get('email') ?? ''))
          out.set('message', String(data.get('message') ?? ''))
          out.set('subject', subject)
          out.set('from_name', 'Portfolio Lead')
          out.set('replyto', String(data.get('email') ?? ''))
          return out
        })(),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || json.success !== true) throw new Error('send failed')
      setStatus('sent')
    } catch {
      const body = `${data.get('message')}\n\n${data.get('name')} · ${data.get('email')}`
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatus('fallback')
    } finally {
      window.clearTimeout(timer)
    }
  }

  return (
    <SectionContent align="between" className="text-ink">
      <div />
      <div>
        <RevealLines
          lines={[contact.title]}
          className="font-display text-[clamp(1.9rem,min(4.2vw,7vh),3.6rem)] leading-[1.1] font-medium tracking-[-0.01em]"
        />

        <div className="mt-[clamp(0.9rem,3vh,2rem)] grid gap-[clamp(0.9rem,2.5vh,2rem)] md:mt-[clamp(2.5rem,9vh,7rem)] md:grid-cols-12 md:gap-10">
          <p data-reveal="fade" className="text-[clamp(0.85rem,2vh,1rem)] leading-snug text-ice md:col-span-4 md:text-[clamp(1rem,1.5vw,1.3rem)] [@media(max-height:720px)_and_(max-width:767px)]:text-[12px] [@media(max-height:720px)_and_(max-width:767px)]:leading-[1.3]">
            {contact.body}
          </p>

          <form
            ref={form}
            onSubmit={send}
            onInput={saveDraft}
            className="relative isolate z-10 grid w-full content-start md:col-span-8 md:max-w-[45rem] md:justify-self-end"
            style={{
              gridTemplateColumns: `minmax(0, ${NAME_SHARE}fr) minmax(0, ${1 - NAME_SHARE}fr)`,
              '--piece-face': 'var(--color-ice)',
            } as CSSProperties}
          >
            {/* Each piece lies over the empty space it drops into. */}
            <div className="relative flex">
              <PuzzleSlot name="name" edges={edges.name} />
              <div data-assemble="name" className="relative z-10 flex min-w-0 flex-1 focus-within:z-40">
                <label className="sr-only" htmlFor="contact-name">Name</label>
                <PuzzlePiece edges={edges.name}>
                  <input id="contact-name" name="name" required autoComplete="name" placeholder="Name" className={line} />
                </PuzzlePiece>
              </div>
            </div>
            <div className="relative flex">
              <PuzzleSlot name="email" edges={edges.email} />
              <div data-assemble="email" className="relative z-10 flex min-w-0 flex-1 focus-within:z-40">
                <label className="sr-only" htmlFor="contact-email">Email</label>
                <PuzzlePiece edges={edges.email}>
                  <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={line} />
                </PuzzlePiece>
              </div>
            </div>
            <div className="relative col-span-2">
              <PuzzleSlot name="subject" edges={edges.subject} />
              <div data-assemble="subject" className="relative z-20 flex focus-within:z-40">
                <label className="sr-only" htmlFor="contact-subject">Subject</label>
                <PuzzlePiece edges={edges.subject}>
                  <input id="contact-subject" name="subject" required placeholder="Subject" className={line} />
                </PuzzlePiece>
              </div>
            </div>
            <div className="relative col-span-2">
              <PuzzleSlot name="message" edges={edges.message} />
              <div data-assemble="message" className="relative z-30 flex">
                <label className="sr-only" htmlFor="contact-message">Message</label>
                <PuzzlePiece edges={edges.message}>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    placeholder="Type your message here"
                    className={`${field} h-[clamp(4.75rem,12vh,9rem)] resize-none px-5 py-4 md:h-[clamp(9rem,24vh,14rem)] md:px-8 md:py-5 [@media(max-height:720px)_and_(max-width:767px)]:h-[4.5rem] [@media(max-height:720px)_and_(max-width:767px)]:py-3`}
                  />
                </PuzzlePiece>
              </div>
            </div>
            <div className="relative z-20 col-span-2 mt-[clamp(0.75rem,2vh,1.25rem)] flex items-center gap-4">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="rounded-full bg-ink px-7 py-[clamp(0.55rem,1.5vh,0.75rem)] text-sm font-medium text-ice transition-colors hover:bg-navy-2"
              >
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
              {(status === 'sent' || status === 'fallback') && (
                <p role="status" className="text-sm text-ink/80">
                  {status === 'sent' ? 'Thanks, your message is on its way.' : 'Couldn\u2019t send it directly, so your email app should open with your message.'}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>

      <footer
        data-reveal="fade"
        className="relative mt-[clamp(0.9rem,6vh,5rem)] flex flex-col gap-2 border-t border-ice pt-[clamp(0.75rem,3vh,2.5rem)] text-[clamp(0.85rem,1.4vw,1.2rem)] md:gap-4 text-ice sm:flex-row sm:items-center sm:justify-between"
      >
        <ul className="flex flex-wrap gap-x-[clamp(1.5rem,4.5vw,3.6rem)] gap-y-2 uppercase">
          {contact.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <span>© {new Date().getFullYear()} Sanaa Ayesha</span>
      </footer>
    </SectionContent>
  )
}
