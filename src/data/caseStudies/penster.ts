/**
 * Penster Reels — case study content.
 *
 * Wording is taken from the Figma case study (Sanaa_Ayesha_Penster frames). Pictures live in
 * /public/work/penster and are exported from the same frames.
 */

const img = (name: string) => `/work/penster/${name}.png`

export const penster = {
  slug: 'penster',
  path: '/work/penster',
  brand: 'Penster',
  brandBy: 'Reels',
  kicker: 'Case study · Healthcare Technology',
  title: 'From Expertise to Reels, Effortlessly',
  headline: 'Making professional video creation effortless for doctors.',
  intro:
    'Create a guided experience that reduces preparation and editing effort while allowing doctors to stay focused on their expertise.',
  meta: [
    { label: 'Project', value: 'Penster Reels' },
    { label: 'Domain', value: 'Healthcare Technology' },
    { label: 'Type', value: 'UI/UX Design' },
    { label: 'Focus', value: 'Components · Mobile' },
  ],
  logo: img('logo'),
  // The three hero phones exactly as in the Figma cover (Mokker layers 2584:94937–39): each image is
  // Figma's render of the layer with its rotation (±9.32° for the side phones), placed at the layer's
  // bounding box. Fractions of the shared box (821.3 × 705.8), stacked in Figma's layer order.
  hero: {
    ratio: '821.3 / 705.8',
    phones: [
      { src: img('phone-right'), w: 831, h: 1334, left: 49.44, top: 6.2, width: 50.56, side: 1, alt: 'Reels start screen: you film it, we finish it' },
      { src: img('phone-left'), w: 811, h: 1317, left: 0, top: 6.74, width: 49.33, side: -1, alt: 'Final details screen: your recording is ready, with reel title and publishing caption' },
      { src: img('phone-mid'), w: 688, h: 1370, left: 28.37, top: 0, width: 41.88, side: 0, alt: 'Recording setup sheet: a little setup, a better reel — light, frame, lens and steadiness tips' },
    ],
  },

  challenge: {
    title: 'The challenge',
    body: 'Doctors have valuable knowledge to share, but creating professional reels involves multiple steps preparing scripts, setting up recordings, editing footage and preparing content for publishing.',
    image: { src: img('challenge'), w: 700, h: 660, alt: 'Illustration of a doctor thinking about making a video' },
  },
  goal: {
    title: 'Design Goal',
    body: 'Let doctors focus on what they know best while Penster handles the content creation flow',
    image: { src: img('goal'), w: 1536, h: 1024, alt: 'Illustration of a doctor talking to a phone camera on a tripod' },
  },

  experience: {
    lead: 'One continuous journey. From script to finished reel.',
    stages: [
      {
        n: '01',
        name: 'Prepare',
        desc: 'Get your content ready before hitting record.',
        icon: 'doc',
        steps: [
          { title: 'Choose how to start', body: 'Get script guidance, use your existing script or record without one.' },
          { title: 'Build your script', body: 'Structure your opening, key talking points and closing.' },
        ],
        outcome: 'Ready-to-record script',
      },
      {
        n: '02',
        name: 'Record',
        desc: '',
        icon: 'video',
        steps: [
          { title: 'Set up your shot', body: 'Follow simple lighting, framing and eye-contact guidance.' },
          { title: 'Record naturally', body: 'Use an adjustable teleprompter while keeping your focus on the camera.' },
        ],
        outcome: 'Recording complete',
      },
      {
        n: '03',
        name: 'Review & Approve',
        desc: '',
        icon: 'film',
        steps: [
          { title: 'Review and refine', body: 'Choose your best take, arrange clips and edit your reel.' },
          { title: 'Finalise your reel', body: 'Add publishing details, review the final video and approve.' },
        ],
        outcome: 'Ready to share',
      },
    ],
  },

  handoff: {
    lead: 'Every design decision, component and implementation detail works towards making content creation easier for doctors.',
    root: 'Simple · Guided · Flexible',
    layers: [
      { n: '01', name: 'Design Decisions', desc: 'The thinking behind the experience', icon: 'diamond', items: ['Familiar patterns', 'Simplified flows', 'Contextual controls', 'User control'] },
      {
        n: '02',
        name: 'Reusable Components',
        desc: 'The building blocks.',
        icon: 'layers',
        items: ['Buttons and inputs.', 'Camera and framing guide.', 'Teleprompter.', 'Recording controls.', 'Video timeline.', 'Editing toolbar.', 'Contextual bottom sheets.'],
      },
      {
        n: '03',
        name: 'Engineering Handoff',
        desc: 'What implementation needs.',
        icon: 'clipboard',
        items: [
          'Personalised script sourcing.',
          'Camera and microphone permissions.',
          'Supported video editing operations.',
          'Subtitle synchronisation.',
          'Video generation and re-rendering.',
          'iOS/Android and multilingual support.',
        ],
      },
    ],
  },

  prototype: {
    // The screen recording of the Figma prototype.
    video: '/work/penster/prototype.mp4',
    screen: { src: img('prototype'), w: 384, h: 848, alt: 'Penster Reels start screen: You film it. We finish it. Record in the app, we edit and brand, you approve.' },
    link: 'https://www.figma.com/proto/JtCItZEoOYLXlJBZMBK0sO/Untitled?node-id=1-44&viewport=1141%2C1093%2C0.22&t=AFBiIfPMqCFT5Jb1-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=1%3A44',
    screens_link: 'https://www.figma.com/design/JtCItZEoOYLXlJBZMBK0sO/Assignment-Penster?node-id=0-1',
    // The steps shown on the prototype's start screen, with the second of the video each one starts at:
    // script and recording until Review takes, reviewing and editing until Final details, then approval.
    steps: [
      { n: '01', title: 'Record in the app', body: 'or pick a clip.', from: 0 },
      { n: '02', title: 'We edit, brand,', body: 'and polish it.', from: 59.4 },
      { n: '03', title: 'You approve.', body: 'We take it from there.', from: 89.3 },
    ],
    // Every screen in the recording, with the second it appears (from the video's cuts) and what it does.
    screens: [
      { from: 0, title: 'Reels', body: 'The entry point sets the promise — you film it, we finish it — and shows the three steps. Start a reel or upload a clip from the library.' },
      { from: 1.1, title: 'Script setup', body: 'Choose how to start: get script guidance, use your own script, or record without one. Pick a topic, language, reel length and tone.' },
      { from: 8.9, title: 'Your script', body: 'A simple structure to speak from — an opening, key talking points and a closing — ready to fill in.' },
      { from: 12.7, title: 'Script guidance', body: 'Back on setup, the doctor picks “Get script guidance” so Penster structures the script for them.' },
      { from: 15.1, title: 'Script ready', body: 'The opening, talking points and closing are filled in, in plain words. One tap to record the reel.' },
      { from: 25.7, title: 'A little setup', body: 'Four quick tips before recording — find your light, find your frame, look at the lens, keep it steady.' },
      { from: 29.4, title: 'Framing check', body: 'The live camera confirms the doctor is framed well, with a reassuring note. “I am ready” starts the shot.' },
      { from: 33.9, title: 'Teleprompter', body: 'The script sits at the top, by the lens, so the doctor can read while keeping eye contact. Tap to record.' },
      { from: 37.2, title: 'Keep your progress?', body: 'Leaving mid-way never loses work: keep recording, save the take and exit, or discard it.' },
      { from: 42.0, title: 'Make it easy to read', body: 'Teleprompter settings — language, text size, auto-scroll and scrolling pace — adjusted in place.' },
      { from: 47.9, title: 'Camera settings', body: 'Optional guides: an eye-level guide, a framing guide and setup tips, each a simple toggle.' },
      { from: 54.5, title: 'Recording', body: 'The script scrolls as the doctor speaks and the timer counts up. Tap the square to finish the take.' },
      { from: 59.4, title: 'Review takes', body: 'Watch the recording back, arrange or delete clips, retake, or go on to create the reel.' },
      { from: 63.8, title: 'Add another clip', body: 'Record another take or add a sample clip, without leaving the review.' },
      { from: 69.3, title: 'Creating your reel', body: 'Penster processes the recording, syncs the subtitles and prepares the reel, showing each step as it finishes.' },
      { from: 70.1, title: 'Edit your reel', body: 'The finished reel, with one toolbar for subtitles, intro and outro, B-roll, music and cover.' },
      { from: 72.0, title: 'Subtitles', body: 'Show or hide subtitles, and choose their style and text size.' },
      { from: 74.6, title: 'Intro / Outro', body: 'Pick an intro style and an outro — none, a branded signature, or a follow prompt.' },
      { from: 78.1, title: 'B-roll', body: 'Add a little context without interrupting the doctor: video clips, stock footage or a visual.' },
      { from: 81.2, title: 'Music', body: 'A quiet background that never covers the voice — choose a track and set its volume.' },
      { from: 83.8, title: 'Cover', body: 'Choose the reel’s first impression from frames of the video, and set the cover title.' },
      { from: 89.3, title: 'Final details', body: 'Review the reel title and the publishing caption, then approve the reel or save a draft.' },
      { from: 94.5, title: 'Reel approved', body: 'The reel is ready for the next publishing step — Penster takes it from there.' },
    ],
    speeds: [0.5, 1, 1.5, 2],
  },

  system: {
    palette: [
      { name: 'Forest', hex: '#214C38', token: 'brand / primary', usage: 'Primary actions & brand moments', ratio: '9.74:1', dark: true, wide: true },
      { name: 'Warm off-white', hex: '#F5F5F0', token: 'surface / canvas', usage: 'Page backgrounds', ratio: '14.00:1', dark: false },
      { name: 'Soft sage', hex: '#E9EEE2', token: 'surface / subtle', usage: 'Soft fills & gentle emphasis', ratio: '8.25:1', dark: false },
      { name: 'Charcoal', hex: '#20271F', token: 'text / primary', usage: 'Headings & essential text', ratio: '15.31:1', dark: true },
    ],
    type: [
      { family: 'Instrument Serif', role: 'Display · Regular 400', serif: true },
      { family: 'DM Sans', role: 'Headings & body', weights: '400 / 500 / 600', serif: false },
    ],
    sample: { kicker: 'Your next reel', display: 'You film it. We finish it.', heading: 'Your script is ready.', body: 'Get help structuring your opening, key talking points and closing.' },
  },

  components: {
    lead: 'Created few Components that are used for the prototyping and help maintain the design consistency.',
    image: { src: img('components'), w: 1250, h: 812, alt: 'Penster components: toggles, script-source radio options, script text cards, buttons, recording controls and progress bars' },
  },
}

export type PensterCaseStudy = typeof penster
