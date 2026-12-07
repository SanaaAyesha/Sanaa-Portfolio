/**
 * Connected Care (Avizva) — case study content.
 *
 * Wording is taken from the Figma deck ("Design Testimonial"); the short transition lines between
 * chapters are editorial links only. Pictures live in /public/work/avizva and are cut from the same
 * slides. The deck asks not to be distributed beyond its intended evaluation context, so the page
 * carries its confidentiality note and shows only the simplified, anonymised screens from the deck.
 */

const img = (name: string) => `/work/avizva/${name}.png`

/** A region of a picture, as fractions of its width and height. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface Note {
  title: string
  body: string
  points?: string[]
  /** The dashed marking(s) in the picture that this note is about. */
  boxes: Box[]
}

export interface Stage {
  id: string
  picture: { src: string; w: number; h: number; alt: string }
  notes: Note[]
}

export const avizva = {
  slug: 'connected-care',
  path: '/work/connected-care',
  brand: 'Connected Care',
  brandBy: 'Avizva',
  kicker: 'Case study · Healthcare SaaS',
  headline: 'Simplifying provider workflows.',
  intro:
    'Two modules of one healthcare platform: a provider dashboard that brings everyday work and insight together, and a notification experience that makes updates easier to find, understand and manage. Both are supported by reusable components across web and mobile.',
  meta: [
    { label: 'Domain', value: 'Healthcare SaaS' },
    { label: 'Role', value: 'Product Designer' },
    { label: 'Platform', value: 'Web & Mobile' },
    { label: 'Focus', value: 'Product UX/UI · Systems' },
  ],
  hero: [
    { src: img('hero-1'), w: 372, h: 416, alt: 'The provider portal dashboard on a laptop and a phone' },
    { src: img('hero-2'), w: 372, h: 414, alt: 'The notification preferences on a laptop and a phone' },
    { src: img('hero-3'), w: 372, h: 416, alt: 'The notification component system on a laptop and a phone' },
  ],

  overview: {
    confidentiality: [
      'Most of the work here comes from products I worked on professionally. Because some of these projects involve internal and client-facing products, the details are intentionally high-level.',
      'Certain screens, product details, data, workflows and visual assets may have been simplified, recreated, anonymised or omitted to respect confidentiality and client agreements.',
    ],
    notice: 'Please do not distribute or reproduce this page outside the intended evaluation context.',
    modules: [
      { n: '01', title: 'Provider Portal Dashboard', body: 'A homepage that puts a provider’s everyday work in one place.' },
      { n: '02', title: 'Notification Experience', body: 'One flow from discovering an update to acting on it and controlling the next.' },
      { n: '03', title: 'Notification Component System', body: 'Cards, lists and navigation built once and reused across scenarios.' },
    ],
  },

  dashboard: {
    title: 'Provider Portal Dashboard',
    meta: [
      { label: 'Platform', value: 'Provider Portal' },
      { label: 'Role', value: 'Provider' },
      { label: 'Contribution', value: 'UX/UI · Information architecture · Components · Interaction design' },
    ],
    focus: [
      { title: 'Information hierarchy', body: 'What a provider sees first, and what can wait.' },
      { title: 'Quick actions', body: 'The most frequent tasks, a click away from the homepage.' },
      { title: 'Context', body: 'Always clear who is logged in and which facility is being viewed.' },
      { title: 'Scalability', body: 'Widgets that can grow as the portal does.' },
    ],
    needs: {
      lead: 'What should a provider see first?',
      body: 'Instead of presenting six widgets as unrelated pieces, group them around the provider’s everyday needs.',
      picture: { src: img('needs'), w: 1712, h: 1152, alt: 'Six needs: Orient (welcome banner), Check (patient eligibility), Find (recent patients), Act (ageing claims), Understand (claim financials), Track (provider activity)' },
    },
    stages: [
      {
        id: 'context',
        picture: { src: img('ctx-top'), w: 860, h: 680, alt: 'The welcome banner and patient eligibility search on web and mobile' },
        notes: [
          {
            title: '1. Welcome banner',
            body: 'Gives the provider immediate context about who they are logged in as and which TIN/facility they are viewing.',
            points: ['Personalised greeting', 'TIN', 'Facility', 'Last login details', 'TIN switching when multiple TINs exist'],
            boxes: [
              { x: 0.012, y: 0.037, w: 0.642, h: 0.065 },
              { x: 0.698, y: 0.394, w: 0.279, h: 0.103 },
            ],
          },
          {
            title: '2. Patient eligibility',
            body: 'Brings a frequently needed task directly onto the homepage.',
            points: ['Multiple search identifiers', 'Minimum search criteria', 'Patient/provider association', 'Search history', 'Direct access to patient details'],
            boxes: [
              { x: 0.012, y: 0.106, w: 0.642, h: 0.07 },
              { x: 0.698, y: 0.5, w: 0.279, h: 0.287 },
            ],
          },
        ],
      },
      {
        id: 'recent',
        picture: { src: img('ctx-recent'), w: 915, h: 480, alt: 'The recent patients table on web and the same list as cards on mobile' },
        notes: [
          {
            title: '3. Recent patients',
            body: 'Instead of searching for a patient again, providers can quickly access their recent patients and continue from where they left off.',
            boxes: [
              { x: 0.003, y: 0.47, w: 0.424, h: 0.5 },
              { x: 0.73, y: 0.24, w: 0.262, h: 0.68 },
            ],
          },
        ],
      },
      {
        id: 'action',
        picture: { src: img('act'), w: 1150, h: 500, alt: 'The ageing claims chart on mobile and web, and the provider activity timeline on web and mobile' },
        notes: [
          {
            title: '4. Ageing claims',
            body: 'Claims that remain unresolved can become harder to manage over time. The widget gives providers a quick visual view of claims by age so they can identify where attention may be needed.',
            boxes: [
              { x: 0.0, y: 0.376, w: 0.209, h: 0.5 },
              { x: 0.257, y: 0.22, w: 0.173, h: 0.256 },
            ],
          },
          {
            title: '5. Provider activity timeline',
            body: 'Instead of searching across screens, providers see claims, prior authorisations and appeals as one running timeline and continue from where they left off.',
            boxes: [
              { x: 0.588, y: 0.22, w: 0.146, h: 0.73 },
              { x: 0.783, y: 0.244, w: 0.209, h: 0.65 },
            ],
          },
        ],
      },
      {
        id: 'financial',
        picture: { src: img('fin'), w: 840, h: 500, alt: 'The financial overview donut chart on web and mobile' },
        notes: [
          {
            title: '6. Financial overview',
            body: 'Providers need to understand where an amount comes from.',
            points: ['The amount breaks down', 'Allows the provider to change the time period — graph filter'],
            boxes: [
              { x: 0.243, y: 0.234, w: 0.23, h: 0.26 },
              { x: 0.698, y: 0.266, w: 0.285, h: 0.594 },
            ],
          },
        ],
      },
    ] as Stage[],
    contribution: [
      { title: 'Understanding requirements', body: 'Breaking down business rules and user needs.' },
      { title: 'Information architecture', body: 'Deciding how different types of information fit together.' },
      { title: 'Recent patients', body: 'Designing the individual experiences and interactions.' },
      { title: 'Interaction design', body: 'Designing interaction, states and behaviour, including error states, empty states and loaders.' },
      { title: 'Design system', body: 'Deciding how different types of information fit together.' },
      { title: 'Collaboration', body: 'Working with product, dev and QA teams throughout the process.' },
    ],
    goal: 'The goal was to make a complex provider portal feel more structured and actionable without hiding the depth of information providers need.',
  },

  notifications: {
    title: 'Notification Experience',
    meta: [
      { label: 'Platform', value: 'VIZcare' },
      { label: 'Role', value: 'Employer' },
      { label: 'Contribution', value: 'UX/UI · Notification flows · Information architecture · Components' },
    ],
    pillars: ['Notice', 'Understand', 'Act', 'Control'],
    ecosystem: {
      lead: 'A connected notification ecosystem',
      body: 'One connected flow from discovering an update to understanding it, acting on it and managing future notifications.',
      picture: { src: img('eco'), w: 1300, h: 260, alt: 'Notification center, detail and preferences, each on web and mobile' },
      steps: [
        { n: '01', title: 'Notification Center', lead: 'Helps users identify a quick snapshot of the notifications and find what matters.', points: ['Notification badge', 'Drop down', 'List view', 'Quick actions'] },
        { n: '02', title: 'Notification Detail', lead: 'Provides the right context and enables users to take action.', points: ['Full context', 'Linked information', 'View more/less action', 'Acknowledge & history'] },
        { n: '03', title: 'Notification Preferences', lead: 'Helps users identify a quick snapshot of how they are notified.', points: ['Categories', 'Channels', 'Scenario-level preference'] },
      ],
    },
    journey: {
      lead: 'From a notification to the complete journey',
      body: 'A progressive experience takes users from a quick alert to the complete context and next actions.',
      stages: [
        {
          id: 'badge',
          picture: { src: img('n-badge'), w: 660, h: 415, alt: 'A notification bell with an unread count in the header and the navigation menu' },
          notes: [
            {
              title: '1. Notification badge',
              body: 'Keeps users aware of new or unread notifications without interrupting their current task.',
              points: ['Bell icon', 'Number of notification counts'],
              boxes: [
                { x: 0.55, y: 0.03, w: 0.045, h: 0.07 },
                { x: 0.773, y: 0.583, w: 0.129, h: 0.051 },
              ],
            },
          ],
        },
        {
          id: 'dropdown',
          picture: { src: img('n-drop'), w: 655, h: 330, alt: 'The notification drop-down on web and the notification list on mobile' },
          notes: [
            {
              title: '2. Notification dropdown',
              body: 'Gives users a glance at recent notifications and a direct path to explore further.',
              points: ['Pop-up for quick view'],
              boxes: [
                { x: 0.366, y: 0.07, w: 0.214, h: 0.648 },
                { x: 0.774, y: 0.136, w: 0.214, h: 0.727 },
              ],
            },
          ],
        },
        {
          id: 'listing',
          picture: { src: img('n-list'), w: 655, h: 400, alt: 'The notifications listing on web and mobile' },
          notes: [
            {
              title: '3. Notification listing',
              body: 'A centralised view helps users search, filter and identify notifications that need attention.',
              points: ['List', 'Quick actions'],
              boxes: [
                { x: 0.13, y: 0.105, w: 0.618, h: 0.7 },
                { x: 0.777, y: 0.33, w: 0.214, h: 0.6 },
              ],
            },
          ],
        },
        {
          id: 'detail',
          picture: { src: img('n-detail'), w: 655, h: 440, alt: 'The notification detail on web and mobile' },
          notes: [
            {
              title: '4. Notification detail',
              body: 'Provides the complete context, connected information and actions in one place.',
              points: ['View more/less', 'Quick actions'],
              boxes: [
                { x: 0.124, y: 0.086, w: 0.621, h: 0.307 },
                { x: 0.77, y: 0.38, w: 0.217, h: 0.45 },
              ],
            },
          ],
        },
      ] as Stage[],
    },
    control: {
      lead: 'From settings to notification control',
      body: 'Users can access notification settings from their profile, manage their delivery details, and control how they receive different notifications.',
      stages: [
        {
          id: 'entry',
          picture: { src: img('s-entry'), w: 645, h: 400, alt: 'The profile menu with Settings on web and mobile' },
          notes: [
            {
              title: '1. Notification settings',
              body: 'Provides a clear entry point for users to access and manage their notification settings.',
              points: ['Profile / Settings entry point', 'Notifications as a dedicated setting', 'Direct path to notification preferences'],
              boxes: [
                { x: 0.49, y: 0.243, w: 0.109, h: 0.135 },
                { x: 0.774, y: 0.608, w: 0.132, h: 0.05 },
              ],
            },
          ],
        },
        {
          id: 'delivery',
          picture: { src: img('s-deliver'), w: 650, h: 390, alt: 'Notification delivery details on web and mobile' },
          notes: [
            {
              title: '2. Notification delivery',
              body: 'Gives users visibility into the contact details used for receiving notifications.',
              points: ['Registered email address', 'Registered phone number', 'Delivery details in one place', 'Option to manage or update contact information'],
              boxes: [
                { x: 0.123, y: 0.046, w: 0.615, h: 0.77 },
                { x: 0.757, y: 0.359, w: 0.235, h: 0.615 },
              ],
            },
          ],
        },
        {
          id: 'preferences',
          picture: { src: img('s-prefs'), w: 668, h: 430, alt: 'Notification preferences on mobile and web' },
          notes: [
            {
              title: '3. Notification preferences',
              body: 'Gives users control over their notification delivery and the types of updates they receive.',
              points: ['Channels: portal, email and SMS', 'Notification categories: manage preferences by notification type', 'Category and scenario-level controls', 'Options to customise how different updates are received'],
              boxes: [
                { x: 0.006, y: 0.07, w: 0.219, h: 0.67 },
                { x: 0.392, y: 0.302, w: 0.599, h: 0.683 },
              ],
            },
          ],
        },
      ] as Stage[],
    },
    contribution: [
      { title: 'Understanding requirements', body: 'Breaking down notification needs, rules and user scenarios.' },
      { title: 'Information architecture', body: 'Structuring notifications, categories and preferences so they fit together.' },
      { title: 'Notification flows', body: 'Structuring notifications, categories and preferences so they fit together.' },
      { title: 'Interaction design', body: 'Designing interaction, states and behaviour, including error states, empty states and loaders.' },
      { title: 'Design system', body: 'Deciding how different types of information fit together.' },
      { title: 'Collaboration', body: 'Working with product, dev and QA teams throughout the process.' },
    ],
    goal: 'The goal was to make notifications easier to discover, understand and manage without adding unnecessary complexity.',
  },

  system: {
    title: 'Notification Component System',
    body: 'Built a scalable system from individual notification cards to functional listings and reusable widgets across scenarios.',
    atom: { label: 'Notification card — atom', src: img('atom'), w: 1004, h: 660, alt: 'The notification card on web in its states: default, with actions, selected and unread' },
    molecules: { label: 'Notification card — molecules', src: img('molecules'), w: 2054, h: 1670, alt: 'The notification widget on web and mobile: all, filtered by category, and empty states' },
    navigation: {
      title: 'Employer navigation',
      body: 'Built functional primary and secondary navigation at the entity level, with contextual data and responsive states.',
      src: img('nav'),
      w: 440,
      h: 230,
      alt: 'Primary navigation with each section active in turn',
    },
  },

  closing: {
    thanks: 'Thank you',
    statement: 'Happy to take you through the work, the thinking behind it, and the decisions I made along the way.',
    summary: 'From a provider homepage organised around everyday needs, through a notification flow that runs from alert to control, to the components that keep both consistent.',
  },
}

export type AvizvaCaseStudy = typeof avizva
