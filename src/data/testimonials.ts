/**
 * Testimonials shown in the "Kind words" section.
 *
 * These are PLACEHOLDERS: replace each name, role and quote with a real review
 * (with the reviewer's permission) before publishing. `image` is optional; leave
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
    name: 'Reviewer One',
    role: 'Product Manager',
    quote:
      'Placeholder review. Replace this with a real testimonial from someone Sanaa has worked with: two or three sentences about what it was like to work together.',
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
      'Placeholder review, written longer on purpose to show the worst case. A third real testimonial goes here. A long quote like this makes its panel take more circles sideways until it fits, so it grows wider rather than taller. Aim for a few sentences; people read these in seconds.',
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
