/**
 * My Skin — Your Skin Coach. Case study content.
 *
 * Wording is taken from the Figma case study ("My skin final" and frames A4-16 to A4-27).
 * Survey answers and affinity notes are kept as respondents wrote them; only headings had
 * their spelling corrected. The short transition lines between chapters are editorial
 * links, not research findings. Pictures live in /public/work/my-skin, cut from the frames.
 */

const img = (name: string) => `/work/my-skin/${name}.jpg`

export const mySkin = {
  slug: 'my-skin',
  path: '/work/my-skin',
  brand: 'My Skin',
  brandBy: 'Your skin coach',
  tagline: 'From Confusion to Confidence',
  headline: 'Helping users understand their skin, build sustainable routines, and make confident skincare decisions.',
  intro:
    'Personalised guidance and holistic wellness tracking for people who are tired of guessing what works for their skin.',
  meta: [
    { label: 'Project', value: 'My Skin' },
    { label: 'Timeline', value: '4 Weeks' },
    { label: 'Responsibilities', value: 'UX Research · UX Design' },
    { label: 'Design Stack', value: 'Figma · Notion · Claude · Adobe Suite' },
  ],
  hero: { src: img('hero'), w: 1290, h: 1482, alt: 'The My Skin splash screen on an iPhone, set against a close-up of skin with water droplets' },

  overview: {
    // "AI-powered" is set apart as a pill in the Figma frame.
    body: [
      'My Skin is an',
      'AI-powered',
      'skincare coach designed to help users move from confusion to confidence. The product addresses the overwhelm caused by endless skincare options, conflicting advice, and trial-and-error routines by offering personalised, trustworthy guidance based on skin type, lifestyle, and environmental conditions.',
    ],
    image: { src: img('product'), w: 1800, h: 1002, alt: 'The My Skin app open on a phone on a bathroom counter, among My Skin serums, creams and a progress tracker card' },
    questionsLead: 'Before designing, we wanted to understand…',
    questionsBody: 'Rather than making assumptions about what users needed, we set out to uncover the real reasons behind inconsistent skincare habits.',
    questions: [
      { q: 'Can users confidently understand their own skin?', a: 'Many people struggle to identify their skin type, recognise their concerns, or know when professional guidance is needed.' },
      { q: 'What prevents people from staying consistent?', a: 'Users often start routines with motivation, but maintaining them becomes difficult because of busy lifestyles, unclear progress, and overwhelming complexity.' },
      { q: 'How do users decide which skincare products to trust?', a: 'With recommendations coming from influencers, social media, friends, dermatologists, and advertisements, I wanted to understand how people evaluate credibility before making purchase decisions.' },
    ],
  },

  process: {
    body: 'Each phase built upon the previous one, ensuring every design decision was grounded in user research rather than assumptions.',
    image: { src: img('timeline'), w: 2000, h: 929, alt: 'Process timeline drawn as a dashed path through five stages, ending in a paper plane' },
    phases: [
      { when: '0-2 Days', phase: 'Empathize', did: 'Survey, Interviews', output: 'Research Insights' },
      { when: 'Week 1', phase: 'Define', did: 'Affinity, Personas Journey', output: 'Problem Statement' },
      { when: 'Week 2', phase: 'Ideate', did: 'Card Sort, Features, IA', output: 'User Flow' },
      { when: 'Week 3', phase: 'Design', did: 'Wireframes, UI, Prototype', output: 'High-Fidelity Design' },
      { when: 'Week 4', phase: 'Refine', did: 'Design System, Review', output: 'Learnings & Future Scope' },
    ],
  },

  // **bold** marks the words the Figma frame sets in bold.
  problem: {
    paragraphs: [
      '**Skincare** today feels **overwhelming**. With **endless products, conflicting advice**, and constant influence from ads and beauty creators, many people are left guessing what truly **works for their skin**.',
      'Most solutions are **generic, overlooking** the very things that matter most skin **type, lifestyle, health, and environmental conditions**. As a result, **users spend time, money, and effort experimenting** with products, often with little improvement and sometimes even making their **skin worse**.',
      'What they need is a **trusted, personalised solution** that understands their skin and **guides** them with **clarity and confidence.**',
    ],
    image: { src: img('problem-phone'), w: 1152, h: 1086, alt: 'An iPhone home screen with the My Skin app icon among other apps' },
  },

  survey: {
    body: 'We started with a simple goal to understand how people actually experience skincare in their everyday lives. Through surveys and user responses, we explored their concerns, habits, sources of advice, product choices, and struggles with consistency.',
    path: ['Who', 'Why', 'Pain', 'Existing solutions', 'Validation'],
    questions: [
      'Do you know your skin type?',
      'Have you ever searched online for skincare advice or skin concerns?',
      'What are factors affects your skin most?',
      'What’s your age group?',
      'What’s your biggest skin concern right now?',
      'Roughly how much money do you think you’ve spent on skincare products that didn’t work.',
      'Have you used any skincare or skin-analysis apps before?',
      'What usually influences you to try a new skincare product?',
      'Anything else you’d like to share about your skincare journey?',
      'What convinces you to try new products?',
    ],
  },

  insights: {
    body: "Collected and analysed survey responses to understand users' skincare behaviours and decision-making. The insights laid the foundation for synthesis and problem framing.",
    responses: [
      'Users doesn’t know their skin types such as oily, dry, pigmentation, dark spots',
      'I travel lot, I need to take care of my skin. Skin problem in winter season.',
      'Nothing in particular but it’s so confusing to know which acids/serums to use and in what combination',
      'Acne , oily skin ,Pimple, acne spots or pimple spots Acnes and dark spots ,Dryness Dullness,',
      'Being consistent with skin care and skin prep pre and post make up is the key I believe.',
      'When I apply the cream, pimple will be in control but if I stops that then it will come back.',
      'With endless skincare products and overwhelming promotions by influencers on social media, it’s confusing to identify what truly works. I keep following different influencers, trying recommended products, and switching again when results don’t show.',
      'Not every product suits me. So after many trial and errors I think I know my basic products but trying mew things scares me',
      'How to know my skin type as successful skincare journey requires understanding specific skin type (oily, dry, combination, sensitive) to select appropriate products.',
      'Every month i get influenced by instagram ads , i buy it and regret it later',
      'Pimples and dark pots it spoils the skin,Drink water 4 to 5 liters and sleep more that’s make u skin glow.',
      'Even after consulting advertisements or doctors, they often fail to find the right solution .',
      'I want to follow a routine but cant do it .',
      'Factors affects your skin most - Stress ,Pollution ,Unhealthy food ,Poor Sleep ,Low Water Intake ,Hormonal Cycles .',
    ],
    total: '90+',
    // Each chart is a 10 × 10 field of dots; `value` of them light up. Female/male is split in two.
    stats: [
      { value: 54, split: 46, label: '54% Female', splitLabel: '46% Male' },
      { value: 60, label: '60% male feels it is tough to follow a routine.' },
      { value: 51, label: '51% Google Knowledge' },
      { value: 39, label: '39% Well Knowledge' },
      { value: 63, label: '63% of users have either no routine or an inconsistent one' },
      { value: 42, label: '42% users spent between ₹500 – ₹2,000 on skin care products which did not work for them.' },
      { value: 92, label: '92% have never used any skincare or skin-analysis app.' },
    ] as { value: number; split?: number; label: string; splitLabel?: string }[],
  },

  patterns: {
    title: 'Listening Closely, We Began to See the Patterns',
    bubbles: [
      'Skincare is more accessible than ever, but users still struggle to understand what works for their skin.',
      'The core issue wasn’t lack of options it was lack of confidence.',
      'Conflicting advice from influencers and doctors confuses me.',
      'Endless products and conflicting advice often lead to confusion, inconsistency, and expensive trial-and-error.',
      'This raised a central question: How might we help users make confident skincare decisions?',
      'Many users felt frustrated by expensive experimentation, conflicting advice, and skincare routines that rarely delivered lasting result',
      'People continue to feel confused about their skin type, uncertain about product selection, and inconsistent with routines.',
    ],
    takeaway: { title: 'The core issue', from: 'lack of options', to: 'lack of confidence' },
  },

  affinity: {
    body: 'After gathering research responses, to organise recurring patterns and understand the deeper problems users were facing. Instead of treating each response as a separate issue, we grouped similar thoughts, behaviours, and frustrations to uncover broader themes across the skincare journey and grouped responses into recurring themes, we uncovered the real barriers behind skincare habits: uncertainty, overload, inconsistency, poor product fit, and disappointment. These themes helped reveal that the core problem was not access to products it was a lack of confidence in making the right skincare decisions',
    groups: [
      {
        title: 'Lifestyle & environment triggers',
        count: 7,
        tone: 'peach',
        notes: ['Consistency with routines has helped when I managed it.', 'Hormonal cycles have a big impact on my skin', 'Pollution ruins my skin', 'Stress clearly shows up on my skin', 'I don’t drink enough water.', 'I believe glow comes from lifestyle and inner health.'],
      },
      {
        title: 'Decision Trigger',
        count: 10,
        tone: 'lemon',
        notes: ['Dermatologist advice feels trustworthy', 'Before/after photos push me to buy', 'Discounts under ₹500 tempt me to try new products.', 'Google search results guide many of my choices', 'Instagram reels strongly influence what I try.', 'Friend or colleague glow‑up convinces me', 'When I see small improvements, I feel hopeful and motivated'],
      },
      {
        title: 'Skin Concerns',
        count: 8,
        tone: 'lilac',
        notes: ['I notice ageing signs like wrinkles and collagen loss', 'Hormonal acne and period‑related breakouts are a problem.', 'I have oily skin that loses glow quickly.', 'Pimples, acne spots, acne marks', 'My skin feels dry and dull.', 'I worry about tanning and sun damage.'],
      },
      {
        title: 'Routine & Behaviour',
        count: 6,
        tone: 'mint',
        notes: ['After 25 your skin isn’t the same and you really need to take care of it… reels forced me into using sunscreen, now it’s a habit.', 'Being a man its tough to follow the routine', 'Most users don’t follow a fixed routine and admit skipping AM/PM, even if they care about their skin.', 'My PM routine is lighter or often skipped', 'I want a low‑effort routine with fewer steps', 'I enjoy skincare, but still miss days.', 'I am not consistently doing my skincare, but I need to regularise these for better results.', 'I don’t follow a fixed routine'],
      },
      {
        title: 'Trial & error, money waste & Feelings: frustration, fear, hope',
        count: 11,
        tone: 'rose',
        notes: ['I’ve spent ₹2,000–₹5,000 on failed skincare.', 'Endless products and promotions, confusing to know what works', 'I don’t know how to adjust my routine when my skin changes.', 'I want something I can trust, not just more ads', 'Conflicting advice from influencers and doctors confuses me.', 'Not every product suits me; I learned this the hard way'],
      },
      {
        title: 'Knowledge Gap',
        count: 8,
        tone: 'sky',
        notes: ['I want clear, simple guidance instead of random tips.', 'I am unsure which steps are actually essential', 'I am confused about which acids/serums to use', 'I don’t know how to adjust my routine when my skin changes.', 'I need help understanding my skin before buying products', 'I don’t know how to combine different actives safely', 'How to know my skin type as successful skincare journey requires understanding specific skin type (oily, dry, combination, sensitive) to select appropriate products.'],
      },
    ],
  },

  opportunities: {
    body: "Every response told a different story, but together they revealed a common challenge. By clustering recurring behaviours and frustrations, I discovered that users weren't looking for more skincare products they were looking for confidence in their decisions. This insight became the turning point of the project, shaping the product strategy and every design decision that followed.",
    // Each pain point beside the gain it turns into, as paired in the Figma file.
    pairs: [
      {
        pain: { title: 'Inconsistent Routine', points: ['No consistent AM/PM routine.', 'Routine breaks due to busy schedules or slow results.', 'Users stop when results take time.'] },
        gain: { title: 'Build Consistent Habits', points: ['Simple daily AM/PM routine.', 'Fewer, easy-to-follow steps.', 'Encourages long-term consistency.'] },
      },
      {
        pain: { title: 'Information Overload', points: ['Too many products and ingredients.', 'Conflicting advice from multiple sources.', 'Unsure what suits their skin.'] },
        gain: { title: 'Make Confident Decisions', points: ['Skincare feels time-consuming.', 'Long routines are hard to maintain.', 'Too many products create fatigue.'] },
      },
      {
        pain: { title: 'Trial & Error', points: ['Money wasted on ineffective products.', 'Fear of trying new skincare.', 'Frequent switching between products.'] },
        gain: { title: 'Spend Smarter', points: ['Smarter product choices.', 'Reduced unnecessary spending.', 'Better results with fewer products.'] },
      },
      {
        pain: { title: 'Lifestyle Disconnect', points: ['Skin changes caused by lifestyle are overlooked.', 'Unsure how habits affect skin.', 'Difficult to adjust routines accordingly.'] },
        gain: { title: 'Connect Lifestyle & Skin', points: ['Habit-based skincare guidance.', 'Lifestyle-aware recommendations.', 'Personalized daily tips'] },
      },
      {
        pain: { title: 'Lack of Trust', points: ['Influencers and ads feel unreliable.', 'Hard to identify trustworthy advice.', 'Product claims create confusion.'] },
        gain: { title: 'Build Trust Through Clarity', points: ['Evidence-backed recommendations.', 'Transparent explanations.', 'Greater confidence in decisions.'] },
      },
      {
        pain: { title: 'Unclear Progress', points: ['Difficult to measure improvement.', 'Users switch products too quickly.', 'Slow results reduce motivation.'] },
        gain: { title: 'Track Meaningful Progress', points: ['Visible progress tracking.', 'Clear before-and-after insights.', 'Motivation to stay consistent.'] },
      },
      {
        pain: { title: 'High Effort Routine', points: ['Skincare feels time-consuming.', 'Long routines are hard to maintain.', 'Too many products create fatigue.'] },
        gain: { title: 'Simplify Everyday Skincare', points: ['Low-effort daily routine.', 'Minimal products, maximum impact.', 'Fits seamlessly into busy lifestyles.'] },
      },
    ],
  },

  personas: {
    kicker: 'Three Skin Journeys, Three Different Needs',
    body: 'To capture meaningful differences without overcomplicating the research, We created three personas representing distinct skincare Frustrations, concerns, and motivations between different age groups.',
    groups: [
      {
        name: 'The Young Explorer',
        ages: '15 – 25',
        body: 'Often dealing with acne or pigmentation, they discover products through reels, influencers, and friends. Their routines are inconsistent, and lifestyle factors such as poor sleep and low water intake affect their skin.',
      },
      {
        name: 'The Overwhelmed Professional',
        ages: '25 – 40',
        body: 'Usually concerned with pigmentation and dullness, they understand basic skincare but struggle to find reliable, effective solutions. Busy schedules, stress, and wasted money make them seek clarity and proof before trying new products.',
      },
      {
        name: 'The Practical Caregiver',
        ages: '35 – 40+',
        body: 'Focused on dryness, dullness, or early signs of ageing, they believe lifestyle plays an important role in skin health. They prefer simple, trustworthy, and practical guidance over constantly changing trends.',
      },
    ],
    // The two personas drawn out in full, both from "The Overwhelmed Professional" group.
    people: [
      {
        name: 'Mrs. Ishitha Patel',
        age: 30,
        role: 'Working Parent',
        photo: { src: img('persona-ishitha'), w: 396, h: 520, alt: 'Portrait of Ishitha Patel, smiling, in a pink kurta' },
        bio: 'Multitasking professional mom juggling deadlines and daycare. She wants simple, reliable routines, worries about dullness and aging, and values trusted guidance that saves time, money, and mental load.',
        frustrations: ['No time or energy for 7‑step routines.', 'Overwhelmed by choices; doesn’t know what to prioritise.', 'Feels guilty spending on herself when family needs come first.'],
        needs: ['Time‑saving routine she can do between work and childcare.', 'Reliable products for dullness, early aging, and stress‑skin.', 'Confidence that she’s not harming her skin.'],
      },
      {
        name: 'Mr. Sourab Khanna',
        age: 25,
        role: 'Single - Working Professional',
        photo: { src: img('persona-sourab'), w: 374, h: 520, alt: 'Portrait of Sourab Khanna, smiling, in a light blue shirt' },
        bio: 'An ambitious young professional focused on career and social life. He wants clear, no-nonsense advice, minimal steps, and affordable products that keep acne, tanning, and oiliness under control without overcomplicating his day.',
        frustrations: ['Skincare feels confusing and “extra work.”', 'Trial‑and‑error products that don’t match his skin.', 'Advice online feels either too basic or too technical.'],
        needs: ['Minimal, clear routine to control acne, tanning, and oiliness.', 'Affordable, easy‑to-find products.', 'Simple instructions that fit morning and post‑work life.'],
      },
    ],
  },

  journey: {
    body: 'We mapped the end-to-end skincare journey to understand users actions, emotions, and pain points at each stage. This helped us identify key moments of frustration and uncertainty, revealing where the product could simplify decisions and support users better.',
    persona: 'The Young Explorer (15 – 25)',
    personaBody: 'Often dealing with acne or pigmentation, they discover products through reels, influencers, and friends. Their routines are inconsistent, and lifestyle factors such as poor sleep and low water intake affect their skin.',
    rows: [
      { key: 'goal', title: 'Goal', hint: 'What action does the user take during each step?' },
      { key: 'doing', title: 'Doing', hint: 'What user is trying to accomplish.' },
      { key: 'thinking', title: 'Thinking and Saying', hint: 'Use the emojis below to help' },
      { key: 'feeling', title: 'Feeling', hint: 'What’s not working well?' },
      { key: 'ideas', title: 'Opportunities & Ideas', hint: 'How might we address these pain points?' },
    ] as const,
    // mood: 1 (upset) to 5 (delighted), as the faces on the Figma mood line.
    steps: [
      {
        title: 'Discovering skin type/problem',
        mood: 1,
        goal: ['To understand their skin type and make user realise that its normal.', 'Quick solution to clam the panic .'],
        doing: ['Realised their acne shooting up overnight.', 'Constantly looking in the mirror.'],
        thinking: ['I just got over my periods ,why am i still getting pimples.', 'why suddenly my skin is getting this breakouts and becoming oily ?'],
        feeling: ['I am not able to understand weather this product is working.', 'Should I explore something new', 'I was not able to follow a routine'],
        ideas: ['To let them know these changes are normal (quick consultation- AI scaner)'],
      },
      {
        title: 'Research trying to get help from their own ways',
        mood: 3,
        goal: ['Understand their actual reasons to the concern.', 'Want to know their skin type.', 'Finding right product before spending money.', 'To maintain her healthy lifestyle - Sleep cycle, Hydration etc.'],
        doing: ['Browsing their concerns on internet.', 'Checking with friends what should be done.', 'Trying some quick home remedies', 'Wishes to take care of skin with more consciousness.', 'Seeing multiple products.'],
        thinking: ['Not able to understand the overwhelmed data found on the internet.', 'Whom should I ask for help first.', 'Why is it so evident.', 'For how long this acne I have to face now?'],
        feeling: ['Feeling very conscious.', 'Worried to face the crowd.', 'I wish for quick remedy to work on my skin.', 'Feeling confident after seeing the reviews (After/Before) Photos.'],
        ideas: ['Simple solution without intimidating the user.', 'Providing real time period of curing the concerns.'],
      },
      {
        title: 'Testing and getting new products',
        mood: 4,
        goal: ['Stay within the budget find a solution to the concern.', 'Trusting the product and suggestions.'],
        doing: ['Checking on the budget .', 'Ordered new products based on feedback, reviews and suitable product.', 'Checking constantly on delivery.', 'Making note of routine and lifestyle.'],
        thinking: ['Assuming good result after reading the reviews.', 'I will look good after applying products.', 'Thinking about duration till when it will be recovered.'],
        feeling: ['Feeling excited to receive the products.', 'Little bit of nervousness about the budget and product.', 'Feeling positive to see the results.'],
        ideas: ['Personalised experienced options so ,nervousness wouldn’t be a problem.'],
      },
      {
        title: 'Setting up a new routine',
        mood: 5,
        goal: ['To find the quick results from the product purchased or any remedies followed.', 'To follow the routine goals without skipping.'],
        doing: ['Followed routine with excitement for a week .', 'After few days could not able follow it on daily basis due to work and other activities.', 'Trying hard to balance remedies and maintaining lifestyle using the product as well.'],
        thinking: ['Thinking that is it working.', 'Sharing it with friends about the new product or new routine.'],
        feeling: ['Excited to use and follow a routine.', 'Feeling difficult to maintain everything.', 'Confused about the result and no change to be appeared.'],
        ideas: ['To complete the gap between the excitement from initial days to recovering period.'],
      },
      {
        title: 'Results',
        mood: 2,
        goal: ['To find the quick effective results', 'Maintain the routine daily'],
        doing: ['Some products worked but few didn’t do much effect to the skin.', 'Skipped few steps .', 'Results were slow.'],
        thinking: ['I am not able to understand weather this product is working.', 'Should I explore something new', 'I was not able to follow a routine'],
        feeling: ['Confused and wasted money on the product which didn’t work.', 'Clueless about following the routine.'],
        ideas: ['Tracking to improve progress .', 'Providing real time period for curing the concerns.'],
      },
    ],
  },

  storyboard: {
    body: "We visualised the user's experience from identifying a skin concern to maintaining a routine. This revealed where uncertainty and drop-offs occurred, helping us focus the design on the moments that mattered most.",
    image: { src: img('storyboard'), w: 2000, h: 861, alt: 'Five-panel storyboard of a young woman: noticing acne in the mirror, researching online, testing products in a store, setting up a routine with a checklist, and unhappy with the result' },
    // Where each label sits along the strip (0–1), and whether it is above or below it.
    stages: [
      { label: 'Discovery Phase', at: 0.1, side: 'top' },
      { label: 'Research (Online/ Friends)', at: 0.3, side: 'bottom' },
      { label: 'Trial & Testing', at: 0.5, side: 'top' },
      { label: 'Setting Up Routine', at: 0.7, side: 'bottom' },
      { label: 'Not Satisfied with Result', at: 0.9, side: 'top' },
    ] as { label: string; at: number; side: 'top' | 'bottom' }[],
  },

  swot: [
    {
      letter: 'S',
      name: 'Strengths',
      points: [
        'Combines skin concerns with lifestyle triggers (sleep, water, pollution), which most AI skincare tools and apps don’t connect well today',
        'Habit + skin in one place: Bridges a gap between habit trackers and skincare apps,',
        'User research backed: survey data clearly validates needs inconsistent routines, confusion, wasted spend, and desire for clarity .',
        'Targeting “simple, realistic routines” for busy or hesitant users differentiates from complex, product-heavy apps.',
      ],
    },
    {
      letter: 'W',
      name: 'Weaknesses',
      points: [
        'As with most AI skincare tools, the app can’t diagnose or replace dermatologists; if not messaged clearly, users may over-trust it or feel misled.',
        'Data & AI dependency, Good personalisation needs enough user data and well-trained models; early-stage versions risk being generic or inaccurate, especially across diverse skin tones and conditions.',
        'Habit apps often struggle with long-term retention, users may drop off once initial curiosity fades if the app doesn’t keep showing clear value.',
      ],
    },
    {
      letter: 'O',
      name: 'Opportunities',
      points: [
        'Skin care app and AI skin analysis markets are expanding, with strong demand for tailored routines and progress tracking.',
        'Gap for diverse skin: Many AI tools poorly address pigmentation and melanin-specific issues, our focus on acne, dark spots, and pigmentation is a strong niche.',
        'Users want to reduce ₹500–₹5,000 trial‑and‑error spend and see what actually works; an app that clearly links habits + products to results can become a trusted “skin coach.”',
        'Scope for working with derm clinics, D2C brands, and content creators who value data-backed recommendations over random sponsorships.',
      ],
    },
    {
      letter: 'T',
      name: 'Threats',
      points: [
        'Many AI skincare and skin-analysis apps already exist (brand-led tools, independent AI apps), making differentiation and visibility harder.',
        'AI limitations & criticism: If recommendations misread certain skin types/tones or conditions, risk of bad outcomes or reputation damage an existing criticism of current AI skincare tools.',
        'Handling sensitive skin + health + lifestyle data, stricter digital health and privacy regulations can create compliance burdens and user trust barriers.',
      ],
    },
  ],

  competition: {
    body: 'Looking beyond the surface, we analysed existing skincare apps to understand how they support users across the skincare journey. While many products offer skin analysis, dermatologist consultations, treatment plans, or routine tracking, most focus on one specific need. This revealed an opportunity for My Skin to connect these fragmented experiences.',
    apps: ['Cure Skin', 'Glowup', 'Skin Beauty Pal', 'My Skin'],
    // In the order of `apps`.
    features: [
      { name: 'AI Skin Analysis', has: [1, 0, 1, 1] },
      { name: 'Personalised Skin Report', has: [1, 0, 0, 1] },
      { name: 'Dermat Consultation', has: [1, 0, 1, 1] },
      { name: 'Personalised Routine', has: [1, 1, 0, 1] },
      { name: 'Daily Reminders', has: [1, 1, 1, 1] },
      { name: 'Progress Tracker', has: [1, 1, 0, 1] },
      { name: 'Environment Insights', has: [0, 0, 1, 1] },
      { name: 'Ingredient Analysis', has: [0, 0, 0, 1] },
      { name: 'Lifestyle Guidance', has: [1, 0, 0, 1] },
      { name: 'Holistic Skin Approach', has: [0, 0, 0, 1] },
    ],
  },

  brief: {
    statement: 'Design a simple, low effort digital product that helps people move from random, trial‑and‑error skincare to consistent, informed care.',
    cards: [
      { src: img('brief-1'), text: 'Understand users’ **core concerns** (acne, pigmentation, dark spots, dryness, dullness) and basic skin type.', alt: 'A dropper of serum against skin' },
      { src: img('brief-2'), text: 'Give clear, **personalised AM/PM** routines that feel realistic for inconsistent users, not just skincare enthusiasts.', alt: 'Skincare products and a cotton pouch on a blue surface' },
      { src: img('brief-3'), text: '**Connect daily habits** and environment (sleep, water, food, stress, hormones, pollution) to visible skin changes.', alt: 'A plastic bag caught in dry branches against a grey sky' },
      { src: img('brief-4'), text: 'Reduce money wasted on wrong products by offering **trustworthy, dermatologist‑aligned recommendations**', alt: 'Several hands stacked together' },
    ],
    goal: 'The overall goal is to turn confused, overwhelmed users into confident, guided users who can see proof of progress and feel in control of their skin journey.',
  },

  closing: {
    title: 'The journey isn’t over yet...',
    body: 'Thank you for your valuable time. The UX case study was just the beginning. Next, explore how the experience came to life through UI Design and evolved into a scalable Design System.',
    team: ['Sanaa', 'Gayatri'],
  },
}

export type MySkinCaseStudy = typeof mySkin
