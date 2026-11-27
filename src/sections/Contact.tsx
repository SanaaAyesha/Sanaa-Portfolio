import { useRef, useState, type FormEvent } from 'react'
import { FishingCat } from '../components/FishingCat'
import { PuzzleField } from '../components/PuzzleField'
import { RevealLines, SectionContent } from '../components/SectionContent'
import { contact } from '../data/content'
import { useViewportWidth } from '../hooks/useViewportWidth'
import type { SectionProps } from './types'

export function ContactBackdrop() {
  return <div className="absolute inset-0 bg-electric" />
}

const field =
  'relative w-full bg-transparent px-5 py-[clamp(0.55rem,1.6vh,1.1rem)] md:px-6 [@media(max-height:720px)_and_(max-width:767px)]:py-[0.45rem] text-[15px] text-ink placeholder:text-ink/80 outline-none'

export function Contact(_: SectionProps) {
  const [sent, setSent] = useState(false)
  const message = useRef<HTMLDivElement>(null)
  /** Size of the puzzle tabs and the cutouts they fill. */
  const knob = useViewportWidth() >= 768 ? 58 : 36

  // No server: the message opens in the visitor's email app, addressed and filled in.
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const subject = `Hello from ${data.get('name')}`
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

        <div className="mt-[clamp(0.9rem,3vh,2rem)] grid gap-[clamp(0.9rem,2.5vh,2rem)] md:mt-[clamp(7rem,19vh,12rem)] md:grid-cols-12 md:gap-10">
          <p data-reveal="fade" className="text-[clamp(0.85rem,2vh,1rem)] leading-snug text-ice md:col-span-4 md:text-[clamp(1rem,1.5vw,1.3rem)] [@media(max-height:720px)_and_(max-width:767px)]:text-[12px] [@media(max-height:720px)_and_(max-width:767px)]:leading-[1.3]">
            {contact.body}
          </p>

          <form data-reveal="fade" onSubmit={send} className="relative isolate z-10 grid grid-cols-2 content-start gap-[var(--gap)] pt-[calc(var(--cat)*0.44)] [--gap:clamp(0.5rem,1.4vh,1rem)] [--cat:min(165px,21vh)] md:col-span-8 md:pt-0 md:[--cat:clamp(180px,30vh,260px)] [@media(max-height:720px)_and_(max-width:767px)]:[--cat:112px]">
            <label className="sr-only" htmlFor="contact-name">Name</label>
            <div className="relative">
              {/* Seated on the top edge of the name field. */}
              <FishingCat load={message} className="absolute top-[calc(var(--cat)*-0.575+3px)] left-[62%] z-40 w-[var(--cat)]" />
              <PuzzleField knob={knob} edge="cutout">
                <input id="contact-name" name="name" required autoComplete="name" placeholder="Name" className={field} />
              </PuzzleField>
            </div>
            <label className="sr-only" htmlFor="contact-email">Email</label>
            <PuzzleField knob={knob} edge="cutout">
              <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
            </PuzzleField>
            <label className="sr-only" htmlFor="contact-message">Message</label>
            <div className="col-span-2 mt-[calc(var(--gap)*-1)]">
              {/* The cat reels this up from below the screen. */}
              <div ref={message} className="relative z-30 flex">
                <PuzzleField knob={knob} edge="tabs">
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={2}
                    placeholder="Type your message here"
                    className={`${field} resize-none md:min-h-[clamp(6rem,14vh,8rem)]`}
                  />
                </PuzzleField>
              </div>
            </div>
            <div className="relative z-20 col-span-2 flex items-center gap-4">
              <button
                type="submit"
                className="rounded-full bg-ink px-7 py-[clamp(0.55rem,1.5vh,0.75rem)] text-sm font-medium text-ice transition-colors hover:bg-navy-2"
              >
                Send message
              </button>
              {sent && <p className="text-sm text-ink/80">Your email app should open with your message.</p>}
            </div>
          </form>
        </div>
      </div>

      <footer
        data-reveal="fade"
        className="mt-[clamp(0.9rem,6vh,5rem)] flex flex-col gap-2 border-t border-ice pt-[clamp(0.75rem,3vh,2.5rem)] text-[clamp(0.85rem,1.4vw,1.2rem)] md:gap-4 text-ice sm:flex-row sm:items-center sm:justify-between"
      >
        <ul className="flex flex-wrap gap-x-[clamp(1.5rem,4.5vw,3.6rem)] gap-y-2 uppercase">
          {contact.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} className="transition-opacity hover:opacity-70">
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
