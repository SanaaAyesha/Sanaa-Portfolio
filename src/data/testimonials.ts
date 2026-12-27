/**
 * Testimonials shown in the "Kind words" section.
 *
 * All four reviews are real. `image` is optional; leave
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
  /** A shorter version for the phone carousel; the full quote is used where there is room. */
  quoteShort?: string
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
    name: 'Samarth S Naik',
    role: 'Product Head',
    company: 'GoYolo',
    quote:
      'I\u2019ve known Sanaa since childhood, and it has been wonderful to witness her creativity, dedication, and professional growth over the years. Having had the opportunity to work with her on building the brand identity of GoYolo, I can confidently say that she brings exceptional creative thinking and a remarkable eye for detail to everything she does. Sanaa\u2019s contribution went beyond creating a visual identity. She understood the vision behind the brand, translated ideas into meaningful design experiences, and consistently came up with innovative solutions to challenges that required thinking outside the box. Her ability to approach problems from unique creative perspectives helped us overcome challenges that conventional thinking alone couldn\u2019t solve. What truly distinguishes her is her ability to combine creativity with strategic thinking. She doesn\u2019t just focus on how something looks; she understands why it matters and how design can make a real difference. I\u2019m genuinely grateful for the impact she has made on GoYolo and would highly recommend her to anyone looking for someone with exceptional creative instincts, strong design capabilities, and a thoughtful approach to problem-solving. I look forward to seeing her talent shine even brighter and watching her achieve many more milestones in her creative journey. She has an incredible amount of potential, and I\u2019m excited to see all that she accomplishes ahead!',
    quoteShort:
      'I\u2019ve known Sanaa since childhood, and it has been wonderful to see her creativity and professional growth. I worked with her on the brand identity of GoYolo, and she brings exceptional creative thinking and a remarkable eye for detail. She went beyond a visual identity: she understood the vision behind the brand, turned ideas into meaningful design experiences, and found innovative solutions where conventional thinking fell short. What sets her apart is how she combines creativity with strategic thinking. She understands why design matters, not just how it looks. I\u2019d highly recommend her, and I\u2019m excited to see all that she accomplishes ahead!',
  },
]
