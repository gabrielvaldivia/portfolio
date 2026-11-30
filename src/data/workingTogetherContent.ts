export const DEFAULT_WORKING_TOGETHER = {
  title: 'Working together',
  introduction: 'Two engagement models, each shaped for a different kind of 0–1 challenge. The details below outline how each engagement is structured.',
  contactHeading: "Building something new? Let's talk.",
}

export const DEFAULT_ENGAGEMENTS = [
  {
    number: '01',
    slug: 'design-partner',
    name: 'Design Partner',
    price: '$10,000',
    cadence: '/ week',
    availability: '1 available',
    summary:
      'Work directly with me as a creative partner to shape your product, brand, and user experience, with close collaboration from day one.',
    description:
      'I become a thought partner to the founders, bringing years of 0–1 product experience into shaping the product, its brand, and its user experience. Best for early-stage teams facing consequential decisions who want a close, ongoing creative partnership.',
    terms: 'Billed every two weeks. Cash/equity negotiable.',
    steps: [
      'I embed with your team and we collaborate to define goals and deliverables each week. No scope is too large.',
      'Available for Zoom or in-person check-ins on Tuesdays and Thursdays. Heads-down design time the rest of the week.',
      'Once we reach product market fit (typically after 9–12 months) I help hire and onboard your in-house design team.',
    ],
    examples: [
      { slug: 'dex', name: 'Dex' },
      { slug: 'workmate', name: 'Workmate' },
      { slug: 'twinsi', name: 'Twinsi' },
    ],
  },
  {
    number: '02',
    slug: 'designer-in-residence',
    name: 'Designer in Residence',
    price: '$5,000',
    cadence: '/ week',
    availability: '2 available',
    summary:
      'A designer from my team embeds with yours to own execution, with design direction and hands-on guidance from me.',
    description:
      'A designer from my team takes ownership of a well-defined problem and carries it through execution. Every designer has been trained by me in the intricacies of 0–1 work and consistently meets my quality bar. There’s less back-and-forth in this model and more focused, independent delivery.',
    terms: 'Billed every two weeks. Three-month minimum.',
    steps: [
      'A Designer in Residence embeds with your team by joining your Slack and attending weekly meetings.',
      'I act as a design manager—providing direction, feedback, and coaching throughout the week.',
      'The Designer in Residence and I host weekly reviews to share progress and align on the next priorities.',
    ],
    examples: [
      { slug: 'sensible', name: 'Sensible' },
      { slug: 'supper', name: 'Supper' },
      { slug: 'ora', name: 'ORA' },
    ],
  },
] as const

export const WORKING_TOGETHER_KEYS = ['designPartner', 'designerInResidence'] as const
