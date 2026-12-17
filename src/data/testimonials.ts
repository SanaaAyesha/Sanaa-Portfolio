/**
 * Testimonials shown in the "Kind words" section.
 *
 * The first review is real. The "Reviewer Two" to "Reviewer Five" entries are still
 * PLACEHOLDERS: replace each with a real review (with the reviewer's permission). `image` is optional; leave
 * it out and the reviewer's initials are shown in the portrait circle instead.
 * Photos go in /public/testimonials/, square, around 240px.
 */
export interface Testimonial {
  id: string
  name: string
  role: string
  /** Path under /public, e.g. "/testimonials/reviewer-01.webp". */
  image?: string
  quote: string
  /** The identity pill's colour. */
  accent?: string
}

export const testimonials: Testimonial[] = [
  {
    id: 'review-01',
    name: 'Gayatri',
    role: 'Sr. Associate UI/UX Designer at Repos Energy',
    quote:
      'I’ve known Sanaa since college, and we’ve worked together on many projects since then. The one that stands out most is a 6-month AI-based skin analyser app we built together. Working with her on it showed me how strong she is as a teammate. She keeps everyone aligned, asks the hard questions early, and never lets an idea through without thinking it over properly. Her design systems knowledge kept our work consistent and scalable from day one. I learned so much from her, and I’d love to work with her again.',
  },
  {
    id: 'review-02',
    name: 'Reviewer Two',
    role: 'Creative Director',
    quote:
      'Placeholder review. A second real testimonial goes here, ideally from a different kind of collaborator, such as a lead, a client or a fellow designer.',
  },
  {
    id: 'review-03',
    name: 'Reviewer Three',
    role: 'Engineering Lead',
    quote:
      'Placeholder review. A third real testimonial goes here: keep it to a few sentences, so it can be read in a few seconds.',
  },
  {
    id: 'review-04',
    name: 'Reviewer Four',
    role: 'Founder',
    quote:
      'Placeholder review. A fourth real testimonial goes here, perhaps from a client who hired Sanaa for a whole project and saw it through to launch.',
  },
  {
    id: 'review-05',
    name: 'Reviewer Five',
    role: 'Design Lead',
    quote:
      'Placeholder review. A fifth real testimonial goes here: a line or two on what Sanaa is like to collaborate with day to day, and what stayed with you afterwards.',
  },
]
