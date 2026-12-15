export const DEFAULT_WORKING_TOGETHER = {
  title: 'Working together',
  introduction: 'Two engagement models, each shaped for a different kind of 0–1 challenge. Here’s what you get with each.',
}

export const DEFAULT_ENGAGEMENTS = [
  {
    number: '01',
    slug: 'design-partner',
    name: 'Design Partner',
    availability: '1 available',
    summary: 'Product direction, brand, and user experience, shaped in close collaboration with your team from day one.',
    description:
      'Years of 0–1 product experience applied to your product, its brand, and its user experience from the ground up. Best for early-stage teams facing consequential decisions who want a close, ongoing creative partnership.',
    steps: [
      'Goals and deliverables defined with your team each week. No scope is too large.',
      'Design check-ins twice a week, typically Tuesdays and Thursdays. Heads-down design time the rest of the week, with async updates in Loom and Slack.',
      'Help hiring and onboarding your in-house design team once you reach product-market fit, typically after 9–12 months.',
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
    availability: '2 available',
    summary: 'Your design backlog carried through execution, with design direction and feedback included.',
    description:
      'Focused, independent delivery for work that’s already mostly defined. Your design backlog keeps moving through execution, held to a consistent quality bar.',
    steps: [
      'Design embedded with your team, in your Slack and at your weekly meetings.',
      'Design direction and feedback on the work throughout the week.',
      'Design reviews once or twice a week to share progress and align on the next priorities.',
    ],
    examples: [
      { slug: 'sensible', name: 'Sensible' },
      { slug: 'supper', name: 'Supper' },
      { slug: 'ora', name: 'ORA' },
    ],
  },
] as const

export const WORKING_TOGETHER_KEYS = ['designPartner', 'designerInResidence'] as const
