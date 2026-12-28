import { useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from 'react'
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

/** The outlines of the three pieces, which depend on one another to fit. */
function usePieceEdges(form: RefObject<HTMLFormElement | null>) {
  const knobs = KNOBS[useViewportWidth() >= 768 ? 'wide' : 'narrow']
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

  // The joining tab must fit within the height of the top row.
  const join = { ...knobs.join, size: Math.min(knobs.join.size, box.row * 0.84) }
  // Mid-form, but kept clear of the name piece's right-hand corner.
  const at = Math.min(box.w / 2, box.w * NAME_SHARE - knobs.middle.size / 2 - 10)
  const middle = { ...knobs.middle, at }

  // The form's outer left and right sides are straight: pieces only interlock inside it.
  const name: Edges = { right: { kind: 'tab', ...join }, bottom: { kind: 'socket', ...middle } }
  const email: Edges = { left: { kind: 'socket', ...join } }
  // The subject sits in the name's socket and has one of its own for the message.
  const subject: Edges = { top: { kind: 'tab', ...middle }, bottom: { kind: 'socket', ...middle } }
  const message: Edges = { top: { kind: 'tab', ...middle } }
  return { name, email, subject, message }
}

export function Contact(_: SectionProps) {
  const [sent, setSent] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const edges = usePieceEdges(form)
  useContactAssembly(form)

  // No server: the message opens in the visitor's email app, addressed and filled in.
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const subject = String(data.get('subject') || '').trim() || `Hello from ${data.get('name')}`
    const body = `${data.get('message')}\n\n${data.get('name')} · ${data.get('email')}`
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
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
                className="rounded-full bg-ink px-7 py-[clamp(0.55rem,1.5vh,0.75rem)] text-sm font-medium text-ice transition-colors hover:bg-navy-2"
              >
                Send message
              </button>
              {sent && (
                <p role="status" className="text-sm text-ink/80">
                  Your email app should open with your message.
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
