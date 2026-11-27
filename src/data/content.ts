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

/** Career timeline — oldest first. */
export const timeline = {
  eyebrow: 'Timeline',
  title: ['The winding timeline'],
  /** Shown above the last footprint, after the road fades out. */
  continued: 'To be continued…',
  items: [
    {
      years: '2018–2022',
      place: 'Woxsen University',
      role: 'Bachelor of Design, Product Design.',
      text: 'The beginning — building a foundation in design.',
    },
    {
      years: 'Feb–Aug 2022',
      place: 'AbhiBus',
      role: 'UI/UX Design Intern.',
      text: 'First professional experience with research, usability testing, booking and cancellation journeys.',
    },
    {
      years: 'Aug 2022–Jul 2025',
      place: 'AVIZVA',
      role: 'Associate Product Designer.',
      text: 'Growing into end-to-end product design, owning Member Enrolment Portal UX and contributing to design systems.',
    },
    {
      years: 'Oct 2023',
      place: 'Design Registration',
      role: 'IP India Journal.',
      text: 'An important milestone along the journey.',
    },
    {
      years: 'Jul 2025–Aug 2026',
      place: 'AVIZVA',
      role: 'Product Designer.',
      text: 'Working across four enterprise portals, expanding ADS and designing AI-powered conversational experiences with TalkX.',
    },
  ],
}

export const contact = {
  eyebrow: 'Contact',
  title: "Let's Put the Next Piece Together",
  body: "Thanks for exploring my journey. If you are looking for a designer who enjoys turning complex challenges into thoughtful, user-centred experiences, I'd love to connect and create something meaningful together.",
  email: 'sanaa.ayesha.design@gmail.com',
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'Linked In', href: '#' },
    { label: 'Behance', href: '#' },
  ],
}
