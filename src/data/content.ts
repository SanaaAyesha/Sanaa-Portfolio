/**
 * All placeholder copy lives here. Replace freely — the layout adapts.
 * For project images, set `cover` to a URL (e.g. '/work/my-skin.jpg' in /public).
 * Without one, the artwork drawn in components/showcase/ProjectArt.tsx is shown.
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

export interface Project {
  id: string
  title: string
  tags: string[]
  description?: string
  /** A second line under the description in the overview. */
  summary?: string
  /** Text on the tab at the bottom of the overview. */
  cta: string
  note?: string
  /** Case study link (e.g. Figma). Without one, the tab leads to Contact. */
  figma?: string
  /** Cover image URL (e.g. '/work/my-skin.jpg' in /public). Drawn artwork is used without one. */
  cover?: string
  /** Optional detail blocks in the overview; each is hidden until filled in. */
  role?: string
  highlights?: string[]
  tools?: string[]
}

/** One card on the board, holding one or more projects. */
export interface WorkGroup {
  id: string
  label: string
  /** Card heading, for groups that are named as a whole. */
  title?: string
  /** Colour of the card. */
  tint: string
  /** Shows a lock on the card. */
  locked?: boolean
  projects: Project[]
}

export const projects = {
  eyebrow: '02 / Selected work',
  title: 'Selected Work',
  description: "A collection of work I've contributed to, ideas I've explored, and experiences I've designed.",
  /** Optional picture shared by the blank sides of the board cards (e.g. '/work/board.jpg'). */
  boardImage: undefined as string | undefined,
  /**
   * In board order: each group has its own shape in utils/workBoard.ts, with a
   * place for every project it holds.
   */
  groups: [
    {
      id: 'personal',
      label: 'Personal project',
      tint: '#EEF3F8',
      projects: [
        {
          id: 'personal',
          title: 'My Skin',
          tags: ['Research', 'Design System', 'UI Design'],
          description: 'A skincare coach that helps users understand, care for, and build a routine that works for them.',
          cta: 'Dive into case study',
        },
      ],
    },
    {
      id: 'b2c',
      label: 'B2C · Freelance',
      tint: '#FCE9DC',
      projects: [
        {
          id: 'goyolo',
          title: 'GOYOLO',
          tags: ['Consumer Apps', 'Service Experiences'],
          description: 'Consumer service marketplace experience.',
          summary: 'Consumer products for everyday services and personal wellbeing.',
          cta: 'Quick View',
        },
        {
          id: 'ctrl-alt-heal',
          title: 'Ctrl Alt Heal',
          tags: ['Consumer Apps', 'Service Experiences'],
          description: 'Wellness and healthcare experience.',
          summary: 'Consumer products for everyday services and personal wellbeing.',
          cover: '/work/ctrl-alt-heal.jpg',
          cta: 'Quick View',
        },
      ],
    },
    {
      id: 'lab',
      label: 'Concept to Creation',
      title: 'Exploration Lab',
      tint: '#E9E5F6',
      projects: [
        { id: 'penstar', title: 'Penstar', tags: [], summary: 'Concept to Creation', cta: 'Dive into case study' },
        { id: 'bajaj-finserv', title: 'Bajaj Finserv', tags: [], summary: 'Concept to Creation', cta: 'Dive into case study' },
        { id: 'vault', title: 'Vault', tags: [], summary: 'Concept to Creation', cta: 'Dive into case study' },
      ],
    },
    {
      id: 'enterprise',
      label: 'Enterprise',
      tint: '#FFFFFF',
      locked: true,
      projects: [
        {
          id: 'confidential',
          title: 'AVIZVA',
          tags: ['Healthcare', 'Insurance', 'SaaS'],
          description:
            'Selected enterprise projects focused on simplifying complex workflows and designing scalable digital experiences.',
          cta: 'View My Contributions',
          note: 'Certain project details and visuals have been omitted or modified.',
        },
      ],
    },
  ] as WorkGroup[],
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
