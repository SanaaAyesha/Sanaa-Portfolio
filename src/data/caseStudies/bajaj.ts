/**
 * Bajaj Finance — bill payments case study content.
 *
 * Wording is taken from the Figma case study (the "BajajFinance_ProductDesigner" frames); the short
 * transition lines between chapters and the one-line notes on each final screen only describe what
 * the design shows. Pictures live in /public/work/bajaj and are exported from the same frames.
 */

const img = (name: string) => `/work/bajaj/${name}.png`
const ff = (name: string) => `/work/bajaj/ff/${name}.png`

export const bajaj = {
  slug: 'bajaj-finserv',
  path: '/work/bajaj-finserv',
  brand: 'Bajaj',
  brandBy: 'Finance',
  logo: { src: img('logo'), w: 274, h: 113, alt: 'Bajaj Finance' },
  kicker: 'Case study · Fintech',
  title: 'From one payment to a habit.',
  headline: 'From one payment to a habit.',
  sub: 'You have enough to remember. Let’s make bills hassle free.',
  tagline: 'Designing for everyday payment habits',
  opportunity:
    'Making everyday bill payments and recharges easier to remember, simpler to manage, and more consistent through timely reminders and habit-building experiences within the existing Bajaj Finance app.',
  meta: [
    { label: 'Project', value: 'Bajaj Finance app' },
    { label: 'Domain', value: 'Fintech' },
    { label: 'Type', value: 'Product Design' },
    { label: 'Focus', value: 'UX & UI Design · Mobile' },
  ],
  phones: {
    back: { src: img('phone-left'), w: 362, h: 734 },
    front: { src: img('phone-right'), w: 362, h: 734 },
    alt: 'Two Bajaj Finance app screens: a payment success screen that offers to save the bill, and My Bills showing the bill that needs attention, the one still waiting, and the one paid recently',
  },

  problem: {
    title: 'The bill is remembered. The app isn’t.',
    problem: {
      label: 'Problem',
      body: [
        'People pay a bill, get it done, and move on. When the next bill is due, they often use whichever app comes to mind first. There’s little reason for them to return to the same app.',
        'I can change this by making My Bills smarter, helping users easily find their saved billers and continue payments from the same familiar entry point.',
      ],
      emphasis: 'My Bills',
      art: { src: img('ill-problem'), w: 298, h: 187, alt: 'A bill with a tick' },
    },
    hmw: {
      label: 'How might we?',
      body: 'Make it easy for users to find their saved billers, check which bills are due, and pay again without having to start over.',
      art: { src: img('ill-hmw'), w: 271, h: 136, alt: 'A magnifying glass with an alert' },
    },
    insight: {
      label: 'Insights and Hypothesis',
      body: [
        'Paying bills is a regular task, and users don’t usually think much about which app they use. They remember which bill needs to be paid, but may forget which app they used last time.',
        'When users can easily find their previously paid billers and see their latest payment status, they have a better reason to return to the app for their next payment.',
      ],
      art: { src: img('ill-insight'), w: 303, h: 161, alt: 'A green tick' },
    },
    solutions: {
      label: 'Directed Solutions',
      steps: [
        { title: 'Remember', note: 'Save the biller' },
        { title: 'Reassure', note: 'Show its status' },
        { title: 'Return', note: '' },
        { title: 'Pay next', note: 'Make the next payment easy' },
      ],
    },
  },

  research: {
    title: 'What happens between two bills?',
    review: {
      label: 'Research',
      body: 'I conducted an exploratory review of the live app to study its existing interface, navigation and bill payment journey. Key screens were documented through screenshots to understand the current user experience. No actual transactions were made.',
      shots: [
        { src: img('research-1'), w: 146, h: 289, alt: 'Live app screenshot: the home screen with bills and recharges' },
        { src: img('research-2'), w: 147, h: 289, alt: 'Live app screenshot: the home screen further down, with offers and a credit report' },
      ],
    },
    competitors: {
      label: 'Competitor Research',
      question: 'What makes users come back to the same payment app?',
      body: 'Looking at how Google Pay, PhonePe and Amazon Pay help users find saved billers, check upcoming bills and resolve payment issues.',
      lenses: ['Find it again', 'Know it’s ready', 'When things go wrong'] as const,
      cards: [
        {
          name: 'Google Pay',
          logo: { src: img('gpay'), w: 405, h: 70 },
          tone: 'gpay',
          findings: [
            'Link a biller once; eligible bill details can be fetched again.',
            'Current or upcoming bill details; reminders and suggestions.',
            'Transaction status, history and a route to raise a bill-payment issue.',
          ],
        },
        {
          name: 'PhonePe',
          logo: { src: img('phonepe'), w: 405, h: 70 },
          tone: 'phonepe',
          findings: [
            'Bill-pay categories use a customer ID to fetch the right account.',
            'Due amount and bill details can be fetched; reminder facility is supported.',
            'Pending status is explained; transaction history links to support.',
          ],
        },
        {
          name: 'Amazon Pay',
          logo: { src: img('amazon'), w: 405, h: 70 },
          tone: 'amazon',
          findings: [
            'Linked utility accounts can be accessed again through bill management.',
            'Bill Planner information describes bill details and due-date notifications.',
            'Transaction details and support are available; the reviewed India sources do not establish the exact utility-bill failure screen.',
          ],
        },
      ],
    },
  },

  architecture: {
    title: 'Information Architecture',
    body: 'Keep the existing My Bills entry point, and help users quickly find a saved biller, check pending bills, and make their next payment.',
    trail: ['Home', 'Bills & Recharges', 'My Bills'],
    states: [
      { title: 'Needs attention', points: ['Bill ready', 'Review bill'] },
      { title: 'Waiting for bill', points: ['Not generated', 'Check again'] },
      { title: 'Paid recently', points: ['Bill Confirmed', 'View history'] },
    ],
    lifecycle: ['First payment', 'Save (optional)', 'My Bills', 'Next cycle', 'Ready / Waiting', 'Review & Pay'],
  },

  lowFi: {
    title: 'Ideation & Low-Fidelity',
    body: 'Translating user research, behavioural insights and competitor analysis into design opportunities. Exploring layouts, user flows and low-fidelity wireframes to create a smooth and intuitive payment journey, helping users easily find billers, track upcoming bills and complete repeat payments within the existing Bajaj Finance app.',
    image: { src: img('lofi'), w: 1244, h: 540, alt: 'Low-fidelity wireframes: My Bills overview, Payment success, Biller saved, Payment failure and Amount debited in progress' },
    screens: ['My Bills (Overview)', 'Payment Success', 'Biller Saved', 'Payment Failure', 'Amount Debited (Progress)'],
  },

  final: {
    title: 'Final Screens Designs',
    body: 'Using user research and behavioural insights to understand how people manage everyday bill payments and recharges, and identifying ways to make them easier to track, remember and repeat through timely reminders and a smoother experience within the existing Bajaj Finance app.',
    // The Figma flow's markings: a red dashed box on the part of a screen the user acts on
    // (fractions of each screen, from its Rectangles), and a line from that box to the screen it
    // leads to. exit: which side of the box the line leaves from.
    marks: {
      save: { screen: 'save', x: -0.024, y: 0.68, w: 1.048, h: 0.09 },
      saveBack: { screen: 'save', x: 0.285, y: 0.799, w: 0.349, h: 0.047 },
      savedTop: { screen: 'saved', x: -0.048, y: 0.09, w: 1.088, h: 0.465 },
      savedBack: { screen: 'saved', x: 0.301, y: 0.781, w: 0.349, h: 0.047 },
      attention: { screen: 'my-bills', x: -0.024, y: 0.183, w: 1.048, h: 0.307 },
      checkAgain: { screen: 'my-bills', x: 0.651, y: 0.691, w: 0.349, h: 0.047 },
      notGenerated: { screen: 'not-generated', x: 0.546, y: 0.514, w: 0.438, h: 0.056 },
    },
    links: [
      { from: 'save', to: 'saved', exit: 'right' },
      { from: 'savedTop', to: 'my-bills', exit: 'right' },
      { from: 'saveBack', to: 'my-bills', exit: 'bottom' },
      { from: 'savedBack', to: 'my-bills', exit: 'bottom' },
      { from: 'checkAgain', to: 'not-generated', exit: 'up', toMark: 'notGenerated' },
    ] as { from: string; to: string; label?: string; exit: 'right' | 'top' | 'up' | 'bottom'; toMark?: string }[],
    steps: [
      {
        title: 'Save the biller',
        body: 'After a payment goes through, the success screen offers to keep the bill handy. Saving it confirms the biller is in My Bills, with a way straight back.',
        screens: [
          { src: ff('save'), id: 'save', label: 'Payment successful', w: 249, h: 557 },
          { src: ff('saved'), id: 'saved', label: 'Biller saved', w: 249, h: 557 },
        ],
      },
      {
        title: 'Find it again in My Bills',
        body: 'My Bills brings saved billers together by state: the bill that needs attention, the one still waiting for its next bill, and the one paid recently.',
        screens: [
          { src: ff('my-bills'), id: 'my-bills', label: 'My Bills', w: 249, h: 557 },
          { src: ff('not-generated'), id: 'not-generated', label: 'Bill not generated yet', w: 249, h: 557 },
        ],
      },
    ],
    edge: {
      title: 'Payment edge cases',
      body: 'When a payment is still being checked, is waiting on the biller, or has failed, the screen says plainly what happened to the money and what to do next.',
      screens: [
        { src: ff('checking'), id: 'checking', label: 'We’re checking your payment', w: 244, h: 558 },
        { src: ff('progress'), id: 'progress', label: 'Payment confirmation pending', w: 242, h: 729 },
        { src: ff('failure'), id: 'failure', label: 'Payment unsuccessful', w: 284, h: 636 },
      ],
    },
  },

  closing: {
    thanks: 'Thank you',
    statement: 'From one payment to a habit.',
    summary:
      'From an exploratory review of the live app and three competitors, through the My Bills structure and low-fidelity flows, to final screens covering saving a biller, finding it again, and every payment edge case.',
  },
}

export type BajajCaseStudy = typeof bajaj
