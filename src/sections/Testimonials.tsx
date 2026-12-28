import { RevealLines, SectionContent } from '../components/SectionContent'
import { testimonialsHeading } from '../data/content'
import { useViewportWidth } from '../hooks/useViewportWidth'
import { TestimonialCarousel } from '../testimonials/TestimonialCarousel'
import { TestimonialSection } from '../testimonials/TestimonialSection'

export function TestimonialsBackdrop() {
  return <div className="absolute inset-0 bg-[var(--sec-b)]" />
}

export function Testimonials() {
  // Phones get a swipeable row of reviewers; wider screens keep the board.
  const phone = useViewportWidth() < 720
  // The foot has extra room so the last row of circles stays clear of the puzzle tab.
  return (
    <SectionContent className="text-navy !pb-[clamp(5.5rem,13vh,8.5rem)]">
      <div data-tm-head>
        {/* Sized by width and height so it always stays on one line, like the Timeline's. */}
        <RevealLines
          lines={testimonialsHeading.title}
          className="font-display text-[clamp(1.2rem,min(4.6vw,6.5vh),4.6rem)] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap"
        />
        {/* Tells a visitor how to open a review: the pill is the way in. */}
        <p className="mt-2 text-[12px] leading-normal font-semibold tracking-[0.18em] text-navy/70 uppercase">
          {phone ? 'Swipe through the names, then tap one to read their review.' : 'Slide a name pill towards its photo, or just tap it, to open the review.'}
        </p>
      </div>
      <div data-reveal="fade" className="mt-[clamp(0.75rem,2.4vh,1.75rem)]">
        {phone ? <TestimonialCarousel /> : <TestimonialSection />}
      </div>
    </SectionContent>
  )
}
