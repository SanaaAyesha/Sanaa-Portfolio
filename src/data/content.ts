/**
 * All placeholder copy lives here. Replace freely — the layout adapts.
 * For project images, set `image` to a URL (e.g. '/work/aurora.jpg' in /public).
 * Without an image, a generated gradient artwork is shown instead.
 */

export const hero = {
  lines: ['Every great product starts', 'with connecting the', 'right pieces'],
  subtitle: 'Product Designer with 4 years of experience transforming complex workflows into intuitive digital experiences. I connect user needs, business goals, and scalable design systems to create products that feel effortless to use.',
  cta: 'Explore Work',
}

export const about = {
  eyebrow: 'About us',
  lines: ['We combine design,', 'technology and motion', 'to create digital', 'experiences that feel alive.'],
  body: 'A small senior team of designers, engineers and motion artists. We work in tight loops — prototype early, refine obsessively, ship with care.',
  stats: [
    { value: '120+', label: 'Products shipped' },
    { value: '14', label: 'Industry awards' },
    { value: '9', label: 'Years in practice' },
  ],
}

export const services = {
  eyebrow: 'What we do',
  title: ['Four disciplines,', 'one team.'],
  items: [
    { n: '01', name: 'Product Design', text: 'Research, UX architecture and interface systems built to scale.' },
    { n: '02', name: 'Web Development', text: 'Fast, accessible front-ends and headless platforms.' },
    { n: '03', name: '3D Experiences', text: 'Real-time WebGL scenes, product configurators and worlds.' },
    { n: '04', name: 'Interactive Experiences', text: 'Installations, campaigns and motion-led storytelling.' },
  ],
}

export interface WorkCategory {
  id: string
  label: string
  title: string
  tags: string[]
  description: string
  cta?: string
  note?: string
}

export const projects = {
  eyebrow: '02 / Selected work',
  title: 'Selected Work',
  description: "A collection of work I've contributed to, ideas I've explored, and experiences I've designed.",
  items: [
    {
      id: 'personal',
      label: 'Personal project',
      title: 'My Skin',
      tags: ['Research', 'Design System', 'UI Design'],
      description: 'A skincare coach that helps users understand, care for, and build a routine that works for them.',
      cta: 'View Case Study',
    },
    {
      id: 'confidential',
      label: 'Confidential work',
      title: 'Enterprise Projects',
      tags: ['Healthcare', 'Insurance', 'SaaS'],
      description:
        'Selected enterprise projects focused on simplifying complex workflows and designing scalable digital experiences.',
      cta: 'View My Contributions',
      note: 'Certain project details and visuals have been omitted or modified.',
    },
    {
      id: 'b2c',
      label: 'B2C projects',
      title: 'GOYOLO · Ctrl Alt Heal',
      tags: ['Consumer Apps', 'Service Experiences'],
      description: 'Consumer products for everyday services and personal wellbeing.',
    },
  ] satisfies WorkCategory[],
  b2c: [
    { title: 'GOYOLO', text: 'Consumer service marketplace experience.', tone: 'peach' },
    { title: 'Ctrl Alt Heal', text: 'Wellness and healthcare experience.', tone: 'lavender' },
  ] as const,
}

export const contact = {
  eyebrow: 'Contact',
  lines: ["Let's build", 'something', 'extraordinary.'],
  email: 'sanaa.ayesha.design@gmail.com',
  body: 'Tell us about your product, your timeline and what success looks like. We reply within two working days.',
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'Behance', href: '#' },
  ],
}
