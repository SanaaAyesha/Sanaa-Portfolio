/** GOYOLO Partner App case study: copy and pictures, taken from the "Building the Partner Experience" deck. */

const img = (name: string, ext = 'png') => `/work/goyolo/${name}.${ext}`

export interface Shot {
  src: string
  w: number
  h: number
  label: string
}

const shot = (name: string, w: number, h: number, label: string): Shot => ({ src: img(name), w, h, label })

export const goyolo = {
  brand: 'GOYOLO',
  brandBy: 'Partner App',
  kicker: 'Case Study',
  headline: 'Designing the experience behind the marketplace.',
  intro:
    'GOYOLO connects households with neighbourhood service providers. I built the end-to-end Partner App: provider onboarding, verification, work discovery and earnings, so providers can run their day with ease.',
  meta: [
    { label: 'Role', value: 'Freelance Product Designer' },
    { label: 'Audience', value: 'Service providers' },
    { label: 'Product', value: 'Partner App' },
    { label: 'Timeline', value: '8-week launch window' },
  ],
  hero: { src: img('hero', 'jpg'), w: 2450, h: 1800 },
  logo: { src: img('logo'), w: 464, h: 184 },

  overview: {
    title: 'Designing the other side of the marketplace.',
    lead: 'One marketplace. Two very different experiences.',
    body: [
      'GOYOLO connects households with local service providers. The consumer experience helps people discover and book services; the Partner App has a different job — helping providers join the platform, get ready for work and manage the requests that come their way.',
      'I joined as a freelance Product Designer when the Partner App had a minimal foundation, but several important journeys, use cases and UX considerations still needed to be worked through.',
    ],
    illus: { src: img('hero-illus'), w: 1256, h: 1200, alt: 'GOYOLO illustration: service providers outside a neighbourhood doorway' },
    challengeTitle: 'The challenge was bigger than the screens.',
    challengeBody:
      'The task was to shape the missing partner journeys while keeping the experience simple, practical and ready for development within a 60-day launch window.',
    challenges: [
      { title: 'A minimal foundation', body: 'The product had a starting point, but important partner journeys and use cases still needed to be defined.' },
      { title: 'Beyond the happy path', body: 'Onboarding, verification, availability, incoming requests, messages and earnings needed clear states and behaviours.' },
      { title: 'A tight delivery window', body: 'Design decisions had to balance partner needs, founder alignment and development feasibility against a 30-day target.' },
    ],
  },

  brandSystem: {
    title: 'One brand, two distinct experiences.',
    body: 'The Partner App needed to feel recognisably GOYOLO without simply repeating the Consumer App’s visual treatment.',
    apps: [
      {
        by: 'Consumer App · by the design agency',
        name: 'Consumer App',
        body: 'Helps customers explore services, create requests, book providers and manage their service experience.',
        question: 'How does a household find and book help?',
      },
      {
        by: 'Partner App · my scope',
        name: 'Partner App',
        body: 'Supports service providers through registration, verification, work opportunities, incoming requests, communication and earnings.',
        question: 'How does a provider get ready for and manage work?',
      },
    ],
    foundationsTitle: 'One brand. Two products that do different jobs.',
    foundationsBody:
      'A design agency set GOYOLO’s visual identity: the typefaces, the colour palette, the neighbourhood illustrations and the service-provider characters. I didn’t create any of that. I used it as the reference for the Partner App and gave the app its own treatment, so it stays recognisably GOYOLO without copying the Consumer App’s screens.',
    colours: [
      { name: 'Blue', hex: '#1E7FE4', group: 'Primary' },
      { name: 'Pink', hex: '#EC7BC3', group: 'Primary' },
      { name: 'Orange', hex: '#F97443', group: 'Secondary' },
      { name: 'Yellow', hex: '#F7E06B', group: 'Secondary' },
      { name: 'Beige', hex: '#F7F5ED', group: 'Neutral' },
      { name: 'Grey 800', hex: '#3B3B3B', group: 'Neutral' },
    ],
    scale: [40, 32, 24, 18, 16],
    illus: { src: img('illus'), w: 2464, h: 988, alt: 'GOYOLO’s illustration language: cook, house help, nanny, trainer and driver characters, and neighbourhood compositions' },
    note: 'I wasn’t recreating the Consumer App. I wanted the Partner App to feel like part of the same GOYOLO brand, while giving service providers a distinct experience built around their own tasks and workflows.',
  },

  onboarding: {
    title: 'Onboarding had to capture more than a phone number.',
    body: 'The Partner App needed a structured way for service providers to introduce themselves, choose the work they could take on, define where they could work and share the information needed to complete their profile.',
    lead: 'A sequence of small decisions, not one long form.',
    leadBody:
      'A provider has to share a lot before GOYOLO can send them into someone’s home: contact details, services, where they work, identity, safety checks and a profile. I split it into six stages so each screen asks for one thing.',
    steps: [
      { id: 'contact', title: 'Verify contact details', body: 'Start with a mobile number, then confirm ownership through a one-time password.', shot: shot('ob-1', 674, 734, 'Mobile number · Mobile OTP') },
      { id: 'services', title: 'Choose services', body: 'Partners select the services they can provide, with an expanded state for reviewing available categories.', shot: shot('ob-2', 666, 734, 'Service selection · Expanded') },
      { id: 'locality', title: 'Define work locality', body: 'Capture where the partner wants to work, supported by helper text and a locality-selection state.', shot: shot('ob-3', 674, 734, 'Locality with helper text · Locality selection') },
      { id: 'identity', title: 'Verify identity', body: 'Collect Aadhaar details and guide the partner through the Aadhaar OTP verification step.', shot: shot('ob-4', 676, 734, 'Aadhaar number · Aadhaar OTP') },
      { id: 'safety', title: 'Complete safety checks', body: 'The police-verification path, the uploaded-document state and the selfie-verification step.', shot: shot('ob-5', 724, 516, 'Police verification · Document uploaded · Selfie') },
      { id: 'profile', title: 'Complete the profile', body: 'Gather the remaining profile details, then present the information for review before submission.', shot: shot('ob-6', 612, 876, 'Profile details · Review and submit') },
    ],
    note: 'I worked through what information a service provider needed to share to join the platform, including additional onboarding details and safety-related requirements. Where journeys were missing, I pitched and established the workflows with the founders.',
  },

  home: {
    title: 'Getting ready: one screen that answers “is there work for me today?”',
    body: 'Home brings earnings, nearby work and Instant Help into one place. Language and text size are close at hand, so partners can set the app up to read comfortably.',
    shots: [
      shot('home-1', 412, 880, 'Home with Instant Help: earnings and live requests in one view.'),
      shot('home-2', 412, 880, 'Home with Regular Help, the scheduled work.'),
      shot('home-3', 412, 880, 'Profile: partners mark themselves Online or Offline.'),
      shot('home-4', 412, 880, 'Language picker, opened from the home screen.'),
      shot('home-5', 412, 880, 'Text size control for easier reading.'),
    ],
    principlesTitle: 'Less text, more signal. Most screens lead with a number, a status or an action.',
    principles: [
      { title: 'Availability stays visible', body: 'Online and Offline sit in the profile, so partners control when they receive work.' },
      { title: 'Readable for everyone', body: 'Language and text size open from the home screen instead of a buried settings page.' },
      { title: 'Earnings up front', body: 'The first thing on home is what the partner has earned.' },
    ],
    hubTitle: 'A daily hub for partner activity.',
    hubBody:
      'The home screen brings profile and service-category information together with earnings, ratings, incoming requests, active services and shortcuts to the rest of the app.',
    hub: {
      regular: { ...shot('hub-regular', 396, 1110, 'The Regular Help view surfaces service requests and the partner’s current service activity.') },
      instant: { ...shot('hub-instant', 396, 1110, 'Switching to Instant Help changes the request list to show instant opportunities.') },
    },
  },

  request: {
    title: 'A request that can be reviewed before it is accepted.',
    body: 'The incoming request starts compact, then expands to reveal more context. The partner can review the pay, service type, distance, location, service time and service details before choosing to ignore or accept.',
    steps: [
      shot('req-1', 510, 1114, 'The request arrives over home, with a countdown: “Request expires in 00:27”.'),
      shot('req-3', 510, 1114, 'Expanded, with the details needed to decide.'),
      shot('req-2', 510, 1114, 'After accepting: “You are one step closer!”'),
      shot('req-4', 510, 1200, 'Card view of the same request.'),
    ],
    tabs: ['Arrives', 'Expands', 'Accepted', 'Card view'],
    note: { title: 'Keep the decision informed and time-aware.', body: 'The request card surfaces estimated pay, service type, distance and an expiry countdown. Expanding the card gives the partner more detail before they choose Accept or Ignore.' },
  },

  service: {
    title: 'From accepted to done, with both sides in agreement.',
    body: 'Once accepted, the partner sees the booking, travels, and starts the service by entering the customer’s OTP. The same check closes the job, so both sides agree on when the work began and ended.',
    steps: [
      shot('job-1', 412, 1218, 'Accepted: booking details and START SERVICE.'),
      shot('job-2', 412, 1218, 'Arrived early: “Yay! Before time. Start service”.'),
      shot('job-3', 412, 880, 'Enter the customer’s OTP to start.'),
      shot('job-4', 412, 880, 'In progress, with END SERVICE.'),
      shot('job-5', 412, 880, 'OTP again to end the service.'),
    ],
    stages: ['On the way', 'Arrived', 'OTP to start', 'On duty', 'OTP to end'],
  },

  payout: {
    title: 'A payout flow with clear method choices.',
    body: 'A withdrawal journey: review total and ready-to-withdraw amounts, enter an amount, choose a payout method and select existing or add new UPI or bank details.',
    shots: [
      shot('pay-1', 412, 876, 'Earnings: total and ready to withdraw.'),
      shot('pay-2', 412, 880, 'Withdraw: the limits are stated before the partner enters anything.'),
      shot('pay-3', 412, 876, 'Confirm withdrawal.'),
      shot('pay-4', 412, 876, 'Withdrawal initiated.'),
      shot('pay-5', 412, 900, 'Messages: conversation detail.'),
    ],
    principlesTitle: 'Keep the partner informed at every decision point.',
    principles: [
      { title: 'Visibility', body: 'Show service activity, request context and status where the partner needs them.' },
      { title: 'Informed action', body: 'Reveal enough detail before a time-sensitive accept/ignore decision.' },
      { title: 'Clear confirmation', body: 'Use explicit start/end OTP steps, task checks and payout choices to communicate progress.' },
    ],
  },

  account: {
    title: 'The account: everything a partner might need to check or change later.',
    body: 'Profile, documents, service areas and service history live in the account, alongside Refer and Earn and a Help Center.',
    shots: [
      shot('acc-1', 412, 878, 'Profile, expanded'),
      shot('acc-2', 412, 878, 'Service documents'),
      shot('acc-3', 412, 878, 'Service areas'),
      shot('acc-4', 412, 878, 'Service history'),
      shot('acc-5', 412, 878, 'Refer and Earn, with a referral code'),
    ],
  },

  handoff: {
    title: 'The work didn’t stop at the handoff.',
    body: 'I stayed involved as the designs moved into development: clarifying interaction details, working through implementation challenges with the developer and checking the experience in the iOS TestFlight build.',
    cards: [
      { title: 'Prepare the handoff', body: 'Share the intended screen behaviour, interactions, alternate states and edge cases with the developer.' },
      { title: 'Discuss implementation', body: 'Work directly with the developer to understand constraints and clarify the expected experience and trade-offs.' },
      { title: 'Resolve issues together', body: 'Communicate discrepancies, understand the implementation challenge and work towards a fix.' },
      { title: 'Validate in TestFlight', body: 'Review the developed iOS experience against the Figma designs and expected behaviour.' },
    ],
    happyTitle: 'Designing beyond the happy path.',
    happyBody: 'The flows include multiple states and decision points that needed to be clear to development, not just the default screen.',
    happy: [
      { title: 'Request states', body: 'Compact and expanded request views, Accept and Ignore actions, and the request-expiry countdown.' },
      { title: 'Service lifecycle', body: 'Accepted request, arrival status, start-service OTP, task checklist, image attachments and end-service OTP.' },
      { title: 'Alternate paths', body: 'Verification choices, alternate profile states and different payout method paths for UPI and bank details.' },
    ],
    statement: 'Designing the screens was half the job. The other half was agreeing on them and making sure they were built the way they were designed.',
    process: [
      { title: 'Review', body: 'I went through the existing Partner App foundation and listed the journeys and use cases it was missing.' },
      { title: 'Pitch', body: 'I proposed the missing workflows, including onboarding and safety requirements, and settled them with the founders.' },
      { title: 'Design', body: 'Partner-facing screens and flows, with trade-offs discussed with the founders as we went.' },
      { title: 'Hand off', body: 'Interaction details, alternate states and edge cases prepared for the developer.' },
      { title: 'Build together', body: 'I worked directly with the developer to understand implementation problems and get issues fixed.' },
      { title: 'TestFlight', body: 'I tested the iOS build for visual match with Figma, interactions and navigation, edge cases, and bugs or usability issues.' },
    ],
  },

  field: {
    title: 'Taking the brand into the real world.',
    body: 'Alongside the Partner App, I supported the marketing and event experience with physical brand touchpoints, extending GOYOLO’s visual language into event backdrops, canopy branding and partner apparel.',
    backdrop: { src: img('backdrop', 'jpg'), w: 660, h: 660, title: 'Event backdrop', body: 'A registration-focused backdrop with a QR code, bilingual message, neighbourhood illustration and contact information.' },
    canopy: { src: img('canopy'), w: 658, h: 636, title: 'Canopy branding', body: 'GOYOLO logo placements across the canopy panels, with a branded strip along the front edge.' },
    fascia: { src: img('fascia', 'jpg'), w: 2392, h: 232, title: 'Canopy fascia', body: 'The hanging fabric strip around the canopy perimeter.' },
    apparel: { src: img('apparel', 'jpg'), w: 2392, h: 1026, title: 'Partner polo and cap, in light and dark colourways', body: 'Consistent logo placement carried the brand across partner-facing apparel.' },
    flyersTitle: 'Stand flyers and table flashes.',
    flyersBody: 'Three stand-flyer designs and two table-flash print layouts extend the same GOYOLO identity into the campaign setup.',
    flyers: [
      { src: img('flyer-1', 'jpg'), w: 672, h: 1342, title: 'Work on your terms', body: 'Flexible hours, service choices and partner independence.' },
      { src: img('flyer-2', 'jpg'), w: 672, h: 1342, title: 'Work close to home', body: 'Neighbourhood-based work, less travel and more time with family.' },
      { src: img('flyer-3', 'jpg'), w: 672, h: 1342, title: 'Register today, get ₹100', body: 'The registration incentive, QR code and app messaging.' },
    ],
    tables: [
      { src: img('table-1', 'jpg'), w: 1080, h: 540, label: 'Table fascia 01' },
      { src: img('table-2', 'jpg'), w: 1080, h: 540, label: 'Table fascia 02' },
    ],
    photosTitle: 'From design files to the real campaign setup.',
    photos: [
      { src: img('photo-2', 'jpg'), w: 1100, h: 1080, title: 'The full stall', body: 'Canopy, stand flyers and the counter display, set up together.' },
      { src: img('photo-1', 'jpg'), w: 970, h: 1094, title: 'Campaign setup', body: 'The branded stall at the activation.' },
      { src: img('photo-3', 'jpg'), w: 1632, h: 824, title: 'On-site interaction', body: 'People engaging with the campaign team at the activation.' },
    ],
  },

  closing: {
    title: 'Designing the experience meant thinking beyond the interface.',
    lessons: [
      { title: 'Start with the real workflow', body: 'A minimal product foundation is only a starting point. The important work is understanding what a partner needs to do, know and complete.' },
      { title: 'Keep it simple, not incomplete', body: 'A clear interface still needs the right information, alternate states and operational details behind it.' },
      { title: 'Stay close to implementation', body: 'Design intent becomes real through conversations, trade-offs, testing and issue resolution with developers.' },
    ],
    summary:
      'A freelance product design engagement focused on making the partner side of a neighbourhood services marketplace clearer, more complete and more actionable.',
    thanks: 'Thank you',
  },
}
