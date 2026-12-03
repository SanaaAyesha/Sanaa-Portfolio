/**
 * Vault by Landeed — case study content.
 *
 * Wording is taken from the Figma case study (Vault_Sanaa Ayesha_pdf frames); the short
 * transition lines between chapters are editorial links only, not research findings.
 * Pictures live in /public/work/vault and are cut from the same frames.
 */

const img = (name: string) => `/work/vault/${name}.png`
const ff = (name: string) => `/work/vault/ff/${name}.png`

export const vault = {
  slug: 'vault',
  path: '/work/vault',
  brand: 'Vault',
  brandBy: 'by Landeed',
  title: 'Your Property Records, Always in Check',
  headline: 'From storing property documents to knowing when something needs attention.',
  intro:
    'Vault is not just a digital document locker — it is an automated companion and municipal watchdog that continuously monitors government records and gives the owner an instant In Check status.',
  meta: [
    { label: 'Project', value: 'Vault by Landeed' },
    { label: 'Domain', value: 'Property Technology' },
    { label: 'Type', value: 'Product Design' },
    { label: 'Focus', value: 'UX & UI Design · Mobile' },
  ],
  hero: { src: img('hero'), w: 740, h: 488, alt: 'Three Vault screens: the home dashboard, a failure state and a success state' },

  overview: {
    paragraphs: [
      'Vault is designed for property owners who hold more than one property — often in different cities, each with its own documents and government records.',
      'Rather than asking owners to file and search documents themselves, Vault keeps a watch on their records and brings something to their attention only when it needs it.',
      'The design shifts the experience from managing documents to reassurance: everything is in check, and when it is not, there is a clear next step.',
    ],
  },

  insights: {
    lead: 'What I took away from the brief',
    items: [
      { quote: 'The user owns multiple properties', body: 'The properties may be in different cities, with different documents and records.' },
      { quote: "They don't want to manage paperwork", body: "They are comfortable with apps, but don't want to learn another complicated system." },
      { quote: "The real concern isn't finding a document", body: "It's knowing whether something needs attention." },
      { quote: 'Reassurance comes first', body: 'I want to know everything is in check without having to keep checking myself.' },
    ],
    persona: {
      src: img('persona'),
      w: 482,
      h: 728,
      alt: 'Persona: Ramesh, 52 — owns multiple properties across cities; comfortable with WhatsApp, Swiggy, PhonePe and netbanking; overwhelmed by legal jargon; goal: "Tell me if something changes. Otherwise, let me know everything is in check."',
    },
  },

  mentalModel: {
    lead: 'Exploring how users think',
    body: 'I explored different ways to structure the experience to understand what feels most apt and user-friendly for a property owner like Ramesh.',
    image: { src: img('mental-model'), w: 1310, h: 450, alt: 'Three structures compared: Document First, Property First, and Proactive Vault (the chosen direction)' },
    // The three option cards, exactly as in the Figma file (Frame 48097266 / 73 / 70).
    options: [
      {
        n: '01',
        name: 'Document First',
        desc: ['Starts like a generic Digi locker', 'having Documents & Folders'],
        flow: [
          { label: 'Documents', icon: '/work/vault/mm/document.svg' },
          { label: 'Folder', icon: '/work/vault/mm/folder.svg' },
          { label: 'Search', icon: '/work/vault/mm/search.svg' },
          { label: 'Open Detail', icon: '/work/vault/mm/edit.svg' },
        ],
        verdict: 'Rejected',
        note: ['This was jarring and making the user do the task. It was more like storing and history or finding of the documents not like a property focused flow.'],
        verdictIcon: '/work/vault/mm/info.svg',
        tone: 'rejected',
        divider: false,
      },
      {
        n: '02',
        name: 'Property First',
        desc: ['Starts like a generic Digi locker', 'having Documents & Folders'],
        flow: [
          { label: 'Home', icon: '/work/vault/mm/home.svg' },
          { label: 'Status', icon: '/work/vault/mm/check-all.svg' },
          { label: 'Records', icon: '/work/vault/mm/document.svg' },
          { label: 'Action', icon: '/work/vault/mm/correct.svg' },
        ],
        verdict: 'Thought Process was on direction',
        note: ['This flow was a bit happy and how would user feel or thinks about ownership.', 'It has context but still user had a bit of manual work to do the task.'],
        verdictIcon: '/work/vault/mm/wavy-check.svg',
        tone: 'close',
        divider: true,
      },
      {
        n: '03',
        name: 'Proactive Vault',
        desc: ['Keep a track on the records brings the user only when needed'],
        flow: [
          { label: 'Documents', icon: '/work/vault/mm/v-document.svg' },
          { label: 'Folder', icon: '/work/vault/mm/v-folder.svg' },
          { label: 'Search', icon: '/work/vault/mm/v-search.svg' },
          { label: 'Open Detail', icon: '/work/vault/mm/v-edit.svg' },
        ],
        verdict: 'This became my chosen Direction',
        note: ['It shifts te focus from managing the documents to reassuring and making clear steps when something goes wrong or needs any attention.'],
        verdictIcon: '/work/vault/mm/shield-check.svg',
        tone: 'chosen',
        divider: true,
      },
    ],
    takeaway: { title: 'Reassurance comes first', from: 'Where is my document?', to: 'Is everything okay with my property?' },
  },

  sketches: {
    lead: 'I started with the simplest question: what should I see first when I open Vault?',
    images: [
      { src: img('sketch-1'), w: 408, h: 308, alt: 'Early pencil sketch of the home screen: greeting, total properties, action required' },
      { src: img('sketch-2'), w: 140, h: 309, alt: 'Annotated sketch of the home dashboard: greeting and status, quick search, summary cards, action required, property list, bottom navigation' },
      { src: img('sketch-3'), w: 462, h: 308, alt: 'Screen sketches: home, property list, property details, add document, success confirmation, failure state, empty state and bottom navigation' },
    ],
  },

  wireframes: {
    lead: 'From the idea to a usable flow',
    body: 'Keeping the structure simple:',
    path: ['Home', 'Property', 'Issue Detected', 'Resolve'],
    image: { src: img('lofi'), w: 1262, h: 390, alt: 'Low-fidelity wireframes: Home, Properties List, Property Detail, Property Detail (needs review), Missing Document Detail, Add Document, Success State' },
    screens: ['Home', 'Properties List', 'Property Detail', 'Property Detail (Needs Review)', 'Missing Document', 'Add Document', 'Success State'],
  },

  highFidelity: {
    body: "I focused on bringing the core journey to life rather than designing every possible screen. Each screen, component and placement was intentional — tied back to the user's need for clarity, reassurance and an easy next step.",
    screens: [
      {
        key: 'home',
        label: 'Home',
        src: img('hifi-home'),
        w: 432,
        h: 840,
        notes: [
          { title: 'Personalised greeting', body: 'Personalised Greetings and reassuring message.', box: { x: -0.056, y: 0.097, w: 1.103, h: 0.058 }, side: 'left' },
          { title: 'Global search', body: 'Global Search, with voice assistant making vault user friendly.', box: { x: -0.056, y: 0.168, w: 1.103, h: 0.085 }, side: 'right' },
          { title: 'Status chips', body: 'All the chips on the screen to keep the user updated in a flash and to not to panic the affirmation info bar below.', box: { x: -0.056, y: 0.283, w: 1.103, h: 0.213 }, side: 'left' },
          { title: 'Property cards', body: 'All the property chips with alert badges and to keep him updated on the home page itself.', box: { x: -0.062, y: 0.538, w: 1.103, h: 0.351 }, side: 'right' },
        ],
      },
      {
        key: 'failure',
        label: 'Failure state',
        src: img('hifi-failure'),
        w: 447,
        h: 846,
        notes: [{ title: 'Something went wrong', body: 'Something went wrong - Failure Screen with a positive message to the user to be sure of vault.', box: { x: -0.079, y: 0.166, w: 1.136, h: 0.656 }, side: 'down' }],
      },
      {
        key: 'success',
        label: 'Success state',
        src: img('hifi-success'),
        w: 447,
        h: 846,
        notes: [{ title: 'Sale Deed added', body: 'Success Screen with proper communication and moving ahead steps', box: { x: -0.072, y: 0.181, w: 1.136, h: 0.656 }, side: 'down' }],
      },
    ],
  },

  flow: {
    body: 'The flow covers the complete journey from Home to Issue, Failure and finally Success — without losing reassurance.',
    path: ['Home', 'Issue', 'Failure', 'Success'],
    principles: ['Clear back navigation', 'Confirmation for key actions', 'Simple success & failure states', 'Keeps the user informed without creating panic'],
    // Each step shows its screens as exported from the Figma frame, captioned with Figma's labels.
    // The Figma flow's markings: a red dashed box on the part of a screen the user acts on
    // (fractions of the 390 × 844 screen, from Rectangles 8–20), and a labelled line from that
    // box to the screen it leads to. exit: which side of the box the line leaves from.
    marks: {
      search: { screen: 'home', x: -0.056, y: 0.1635, w: 1.103, h: 0.0853 },
      viewAll: { screen: 'home', x: 0.7256, y: 0.4976, w: 0.3205, h: 0.0533 },
      row: { screen: 'properties', x: 0.7077, y: 0.1789, w: 0.3205, h: 0.0533 },
      alert: { screen: 'needs-review', x: 0.3256, y: 0.431, w: 0.3205, h: 0.0533 },
      addDeed: { screen: 'missing', x: 0.1256, y: 0.7002, w: 0.7538, h: 0.0664 },
      files: { screen: 'add-document', x: 0.0103, y: 0.5344, w: 0.9897, h: 0.0972 },
    },
    links: [
      { from: 'search', to: 'search', label: 'Search flow', exit: 'right' },
      { from: 'viewAll', to: 'properties', label: 'View All Properties', exit: 'right' },
      { from: 'row', to: 'in-check', label: 'In Check', exit: 'right' },
      { from: 'row', to: 'needs-review', label: 'Need a Review', exit: 'top' },
      { from: 'alert', to: 'missing', label: 'Need a Review', exit: 'right' },
      { from: 'addDeed', to: 'add-document', label: 'Add Documents', exit: 'right' },
      { from: 'files', to: 'failure', label: 'Failure', exit: 'bottom' },
      { from: 'files', to: 'success', label: 'Success', exit: 'bottom' },
    ] as { from: string; to: string; label: string; exit: 'right' | 'top' | 'up' | 'bottom' }[],
    steps: [
      {
        title: 'Home and search',
        body: 'From Home, the user can search by typing or speaking a question, or view all properties.',
        screens: [
          { src: ff('home'), label: 'Home' },
          { src: ff('search'), label: 'Search flow' },
        ],
      },
      {
        title: 'Properties and status',
        body: 'The property list leads to a property that is In Check, or to one that needs a review.',
        screens: [
          { src: ff('properties'), label: 'View All Properties' },
          { src: ff('in-check'), label: 'In Check' },
          { src: ff('needs-review'), label: 'Need a Review' },
        ],
      },
      {
        title: 'Issue detected',
        body: 'Vault flags a suspected issue — the Sale Deed is missing — explains why it matters, and offers to add the document.',
        screens: [
          { src: ff('missing'), label: 'Vault Suspected' },
          { src: ff('add-document'), label: 'Add Documents' },
        ],
      },
      {
        title: 'Failure or success',
        body: 'Adding the document ends in either a clear failure state with next steps, or a success state confirming it is stored.',
        screens: [
          { src: ff('failure'), label: 'Failure' },
          { src: ff('success'), label: 'Success' },
        ],
      },
    ],
  },

  philosophy: {
    lead: 'How I wanted Vault to feel and work',
    statement: 'Vault shouldn’t make property ownership feel like work.',
    body: 'Vault should give me confidence without making me keep checking. It keeps things simple, surfaces what matters, and helps me take action when I need to.',
    pillars: [
      { title: 'Reassure', body: 'Everything is in check', icon: '/work/vault/ph/reassure.svg' },
      { title: 'Inform', body: 'Brings attention when needed', icon: '/work/vault/ph/inform.svg' },
      { title: 'Resolve', body: 'Helps take action', icon: '/work/vault/ph/resolve.svg' },
    ],
    image: { src: img('thanks'), w: 640, h: 450, alt: 'Illustration of Ramesh relaxing in an armchair, checking his phone' },
  },
}

export type VaultCaseStudy = typeof vault
