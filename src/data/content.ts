/**
 * All placeholder copy lives here. Replace freely — the layout adapts.
 * For project images, set `cover` to a URL (e.g. '/work/my-skin.jpg' in /public).
 * Without one, the artwork drawn in components/showcase/ProjectArt.tsx is shown.
 */

export const hero = {
  greeting: 'Hey! I am Sanaa. I believe',
  lines: ['Every great product starts', 'with connecting the', 'right pieces'],
  subtitle: 'Product Designer with 4 years of experience transforming complex workflows into intuitive digital experiences. I connect user needs, business goals, and scalable design systems to create products that feel effortless to use.',
  cta: 'Explore Work',
}

/** The words beside the About gallery. */
export const aboutMe = {
  paragraphs: [
    'I am not made of just one piece. I am a little bit of everything, still coming together.',
    'I might seem quiet at first, but once I am comfortable, expect endless conversations, random thoughts and silly jokes! I love meeting people, hearing their stories and making everyone feel included.',
    'I find joy in the little things: pretty flowers, spontaneous plans, new places, collecting seashells, badminton, good food and, of course, ice cream. Honestly, little things make my day!',
    'Every person, place and experience adds a new piece to who we are. Some fit instantly, some take time, and some surprise us along the way.',
    'I may seem like a collection of scattered pieces, but each one holds a little meaning. Together, they make me.',
    'That’s why the puzzle feels so personal to me. I see life and design in much the same way. It’s the little details and thoughtful choices that bring everything together to create something meaningful.',
    'I am still discovering new pieces of myself, and my memory collage is always a work in progress.',
  ],
  closing: 'Because it’s not just about the finished picture. It’s all the little pieces that make it mine.',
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
  /** A case study page on this site (e.g. '/work/vault'); takes precedence over `figma`. */
  caseStudy?: string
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
  /** The section's number and name, above everything else. */
  heading: 'Projects',
  title: 'Selected Work',
  description: "A collection of work I've contributed to, ideas I've explored, and experiences I've designed.",
  /** Optional picture shared by the blank sides of the board cards (e.g. '/work/board.jpg'). */
  boardImage: undefined as string | undefined,
  /**
   * Opens the locked Enterprise card. This is only a courtesy gate: the text is in the
   * page's code, so do not reuse a real password here. CHANGE THIS before sharing.
   */
  password: 'sanaa',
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
          title: 'Your Skin Coach',
          tags: ['UX Research', 'UX Design', 'Design Process'],
          summary:
            'A more thoughtful approach to everyday skincare. Designing a personalised skincare experience through user research, intuitive journeys, and a calming visual language that helps users understand their skin and build routines with confidence.',
          cover: '/work/my-skin.jpg',
          cta: 'View Case Study',
          caseStudy: '/work/my-skin',
        },
      ],
    },
    {
      id: 'b2c',
      label: 'B2C (Freelance)',
      tint: '#FCE9DC',
      projects: [
        {
          id: 'goyolo',
          title: 'Simplifying the Partner Journey',
          tags: ['User Journey Design', 'Brand Marketing', 'Developer Collaboration'],
          summary:
            'Designed key partner app experiences for GOYOLO, including streamlined onboarding, opportunity discovery, homepage, and earnings workflows. Collaborated with founders and developers to shape missing user journeys, address edge cases, and support implementation. Also contributed to brand marketing through promotional banners, event backdrops, and on-ground event creatives.',
          cover: '/work/goyolo.jpg',
          cta: 'View Case Study',
          caseStudy: '/work/goyolo',
        },
        {
          id: 'ctrl-alt-heal',
          title: 'HomePage Reimagined',
          tags: ['UI Redesign', 'Wellness', 'Mobile Experience'],
          summary:
            'Ctrl Alt Heal is a wellness app focused on making everyday wellbeing more accessible. This project reimagines its existing home screen through improved content hierarchy, intuitive navigation, and thoughtfully structured wellness content. Combining calming visuals, accessible interactions, and clear calls to action, the redesign aims to create a more seamless, engaging, and personalised wellness experience.',
          cover: '/work/ctrl-alt-heal.jpg',
          cta: 'Quick View',
          figma: 'https://www.behance.net/gallery/203026805/CtrlAltHeal',
        },
      ],
    },
    {
      id: 'lab',
      label: 'Concept to Creation',
      title: 'Exploration Lab',
      tint: '#E9E5F6',
      projects: [
        {
          id: 'penster',
          title: 'From Expertise to Reels, Effortlessly',
          tags: ['Healthcare Technology', 'UI/UX Design', 'Components'],
          summary:
            'Helping doctors turn their expertise into professional video content without the complexity of traditional creation workflows. Designing a guided end-to-end experience that brings script preparation, video recording, and editing together into three simple steps, supported by intuitive interactions and a cohesive design system.',
          cover: '/work/penster.jpg',
          cta: 'View Case Study',
          caseStudy: '/work/penster',
        },
        {
          id: 'bajaj-finserv',
          title: 'Bill Payments – From One Payment to a Habit',
          tags: ['Product Design', 'Fintech', 'Mobile Experience'],
          summary:
            'Creating a more intuitive bill payment journey that turns one-time transactions into a repeat habit. The experience focuses on making saved bills easier to access, payment progress simpler to track, and timely actions more discoverable, helping users stay on top of recurring payments with less effort.',
          cover: '/work/bajaj-finserv.jpg',
          cta: 'View Case Study',
          caseStudy: '/work/bajaj-finserv',
        },
        {
          id: 'vault',
          title: 'Your Property Records, Always in Check',
          tags: ['Property Management', 'UX & UI Design', 'Mobile Experience'],
          summary:
            'Reimagining property ownership through a smarter, more reassuring digital experience. Designing a proactive property companion that brings document management, government record monitoring, and real-time status updates together, helping owners track their properties, identify missing documents, and stay informed with confidence.',
          cover: '/work/vault.jpg',
          cta: 'View Case Study',
          caseStudy: '/work/vault',
        },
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
          title: 'Connected Care – Simplifying Provider Workflows',
          tags: ['Product UI/UX', 'Web & Mobile Experience', 'Healthcare SaaS'],
          summary:
            'Designing connected healthcare experiences across two core modules: a provider dashboard that brings essential workflows and insights together, and a notification center that makes updates easier to discover, understand, and manage. Supported by scalable, reusable components that create consistency across web and mobile experiences.',
          cover: '/work/avizva.jpg',
          cta: 'View My Contributions',
          caseStudy: '/work/connected-care',
          note: 'Certain project details and visuals have been omitted or modified.',
        },
      ],
    },
  ] as WorkGroup[],
}

/** Testimonials section heading. */
export const testimonialsHeading = {
  title: ['Kind words from Collaborators'],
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
      logo: '/timeline/woxsen-mark.png',
      logoBg: '#ffffff',
      text: 'The beginning of building my foundation in design.',
    },
    {
      years: 'Feb–Aug 2022',
      place: 'AbhiBus',
      role: 'UI/UX Design Intern.',
      /** A logo shown beside the card. */
      logo: '/timeline/abhibus.png',
      text: 'First professional experience with research, usability testing, booking and cancellation journeys.',
    },
    {
      years: 'Aug 2022–Jul 2025',
      place: 'AVIZVA',
      role: 'Associate Product Designer.',
      logo: '/timeline/avizva.png',
      logoBg: '#ffffff',
      logoPad: true,
      text: 'Growing into end-to-end product design, owning Member Enrolment Portal UX and contributing to design systems.',
    },
    {
      years: 'Oct 2023',
      place: 'Design Registration',
      role: 'IP India Journal.',
      logo: '/timeline/ipindia.png',
      logoBg: '#ffffff',
      text: 'An important milestone along the journey.',
    },
    {
      years: 'Jul 2025–Aug 2026',
      place: 'AVIZVA',
      role: 'Product Designer.',
      logo: '/timeline/avizva.png',
      logoBg: '#ffffff',
      logoPad: true,
      text: 'Working across four enterprise portals, expanding ADS and designing AI powered conversational experiences with TalkX.',
    },
  ],
}

export const contact = {
  eyebrow: 'Contact',
  title: "Let's Put the Next Piece Together",
  body: "Thanks for exploring my journey. If you are looking for a designer who enjoys turning complex challenges into thoughtful, user-centred experiences, I'd love to connect and create something meaningful together.",
  email: 'sanaa.ayesha.design@gmail.com',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/sna_artz/' },
    { label: 'Linked In', href: 'https://www.linkedin.com/in/sanaa-ayesha28/' },
    { label: 'Behance', href: 'https://www.behance.net/sanaaayesha' },
  ],
}
