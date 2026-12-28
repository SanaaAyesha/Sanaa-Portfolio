import { AssemblyHint } from '../components/AssemblyHint'
import { PuzzlePortrait } from '../components/PuzzlePortrait'
import { RevealLines, SectionContent } from '../components/SectionContent'
import { hero } from '../data/content'
import type { SectionProps } from './types'

export function HeroBackdrop() {
  return (
    <>
      <div className="absolute inset-0 bg-ice" />
      <PuzzlePortrait />
    </>
  )
}

export function Hero({ goTo }: SectionProps) {
  return (
    <SectionContent align="end">
      {/* Where the scattered jigsaw pieces assemble into the portrait (see PuzzlePortrait). */}
      <div
        data-reveal="fade"
        data-puzzle-target
        role="img"
        aria-label="Portrait of the designer, smiling with arms crossed"
        className="hero-portrait pointer-events-none aspect-[1094/1437]"
      >
        {/* Takes over from the canvas pieces once they have snapped together. */}
        <img data-puzzle-final src="/portrait.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0" />
        <AssemblyHint />
      </div>

      <p
        data-reveal="fade"
        data-puzzle-avoid
        className="hero-lead mb-[clamp(0.5rem,1.6vh,1rem)] font-display text-[clamp(1.15rem,min(2.7vw,5.4vh),2.6rem)] leading-tight font-medium tracking-[-0.01em] text-royal italic"
      >
        {/* The name is set apart so a theme can colour it. */}
        {hero.greeting.split('Sanaa.').flatMap((part, i) => (i ? [<span key={i} className="hero-name">Sanaa.</span>, part] : [part]))}
      </p>

      <RevealLines
        as="h1"
        lines={hero.lines.map((line, i) =>
          i === hero.lines.length - 1 ? (
            <span className="text-electric">{line}</span>
          ) : (
            line
          ),
        )}
        className="font-display hero-title hero-lead leading-[1.02] font-semibold tracking-[-0.02em]"
      />

      <div data-puzzle-avoid className="hero-copy mt-[clamp(1.25rem,4vh,2.5rem)] flex flex-col items-start gap-[clamp(1rem,3vh,1.75rem)]">
        <p
          data-reveal="fade"
          className="hero-text leading-relaxed text-ink/70"
        >
          {hero.subtitle}
        </p>

        <div data-reveal="fade" className="hero-cta flex items-center gap-6">
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault()
              goTo('projects')
            }}
            className="inline-flex items-center rounded-full bg-ink px-7 py-3.5 font-sans text-sm font-semibold tracking-wide text-ice uppercase"
          >
            {hero.cta}
          </a>
        </div>
      </div>
      <p data-puzzle-avoid className="hero-scroll" aria-hidden="true">
        <span />
        <span />
        <span />
      </p>
    </SectionContent>
  )
}
