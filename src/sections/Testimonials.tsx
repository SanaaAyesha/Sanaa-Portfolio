import { RevealLines, SectionContent } from '../components/SectionContent'
import { testimonialsHeading } from '../data/content'
import { TestimonialSection } from '../testimonials/TestimonialSection'

export function TestimonialsBackdrop() {
  return <div className="absolute inset-0 bg-[var(--c-8fb1d1)]" />
}

export function Testimonials() {
  // The foot has extra room so the last row of circles stays clear of the puzzle tab.
  return (
    <SectionContent className="text-navy !pb-[clamp(5.5rem,13vh,8.5rem)]">
      <div data-tm-head>
        {/* Sized by width and height so it always stays on one line, like the Timeline's. */}
        <RevealLines
          lines={testimonialsHeading.title}
          className="font-display text-[clamp(1.2rem,min(4.6vw,6.5vh),4.6rem)] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap"
        />
      </div>
      <div data-reveal="fade" className="mt-[clamp(0.75rem,2.4vh,1.75rem)]">
        <TestimonialSection />
      </div>
    </SectionContent>
  )
}
