/**
 * Testimonials shown in the "Kind words" section.
 *
 * The first three reviews are real. The "Reviewer Four" and "Reviewer Five" entries are still
 * PLACEHOLDERS: replace each with a real review (with the reviewer's permission). `image` is optional; leave
 * it out and the reviewer's initials are shown in the portrait circle instead.
 * Photos go in /public/testimonials/, square, around 240px.
 */
export interface Testimonial {
  id: string
  name: string
  /** Job title, shown on the pill. */
  role: string
  /** Shown only inside the review card, after the job title. */
  company?: string
  /** Path under /public, e.g. "/testimonials/reviewer-01.webp". */
  image?: string
  quote: string
  /** The identity pill's colour. */
  accent?: string
}

export const testimonials: Testimonial[] = [
  {
    id: 'review-01',
    name: 'Deeksha Yadav',
    role: 'Lead Product Designer',
    company: 'Avizva',
    quote:
      'I watched Sanaa grow from a fresher into a confident professional, and I\u2019m glad I was part of it. She started on a key client engagement and went on to lead a product on her own, a clear sign of the trust she earned along the way. Sanaa is a quick learner who picks things up fast and adapts easily to new challenges, and she took real ownership of everything she was given. Two strengths stood out. Her communication was clear and dependable with both teammates and stakeholders. And she was a natural collaborator who brought a positive, generous attitude to the team and made working alongside her a joy. She was always open to feedback, willing to step out of her comfort zone, and acted on what she learned. She would be an asset to any team, and I\u2019d gladly work with her again.',
  },
  {
    id: 'review-02',
    name: 'Gayatri Andhale',
    role: 'Sr. Associate UI/UX Designer',
    company: 'Repos Energy',
    quote:
      'I’ve known Sanaa since college, and we’ve worked together on many projects since then. The one that stands out most is a 6-month AI-based skin analyser app we built together. Working with her on it showed me how strong she is as a teammate. She keeps everyone aligned, asks the hard questions early, and never lets an idea through without thinking it over properly. Her design systems knowledge kept our work consistent and scalable from day one. I learned so much from her, and I’d love to work with her again.',
  },
  {
    id: 'review-03',
    name: 'Bhumika Pawar',
    role: 'Product Designer',
    company: 'Avizva',
    quote:
      'It was lovely working with Sanaa! She has a strong understanding of design systems and a great ability to understand the domain, translate complex requirements into meaningful design solutions, and approach problems with clarity. She is thoughtful in her process, open to collaboration, and brings a great balance of creativity and structured thinking to her work. Working with her was a smooth and enriching experience, and I truly appreciated her collaborative spirit and attention to detail.',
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
