import { Eyebrow, RevealLines, SectionContent } from '../components/SectionContent'
import { testimonialsHeading } from '../data/content'
import { TestimonialSection } from '../testimonials/TestimonialSection'

export function TestimonialsBackdrop() {
  return <div className="absolute inset-0 bg-[var(--c-8fb1d1)]" />
}

export function Testimonials() {
  return (
    <SectionContent className="text-navy">
      <div data-tm-head>
        <Eyebrow className="text-royal">{testimonialsHeading.eyebrow}</Eyebrow>
        {/* Sized by width and height so it always stays on one line, like the Timeline's. */}
        <RevealLines
          lines={testimonialsHeading.title}
          className="mt-2 font-display text-[clamp(1.5rem,min(8.2vw,6.5vh),4.6rem)] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap"
        />
      </div>
      <div data-reveal="fade" className="mt-[clamp(0.75rem,2.4vh,1.75rem)]">
        <TestimonialSection />
      </div>
    </SectionContent>
  )
}
