import type { Block, Field } from 'payload'

/** Links a footer can show. */
export const socialPlatforms = [
  { label: 'Email', value: 'Email' },
  { label: 'X / Twitter', value: 'Twitter' },
  { label: 'LinkedIn', value: 'LinkedIn' },
  { label: 'Substack', value: 'Substack' },
  { label: 'Threads', value: 'Threads' },
]

const sizeFields: Field = {
  type: 'row',
  admin: { position: 'sidebar' },
  fields: [
    {
      name: 'columns',
      label: 'Width',
      type: 'select',
      defaultValue: '6',
      options: [
        { label: '1 col', value: '1' },
        { label: '2 cols', value: '2' },
        { label: '3 cols', value: '3' },
        { label: '4 cols', value: '4' },
        { label: '5 cols', value: '5' },
        { label: '6 cols', value: '6' },
      ],
    },
    {
      name: 'rows',
      label: 'Height',
      type: 'select',
      defaultValue: 'auto',
      options: [
        { label: 'Auto', value: 'auto' },
        { label: '1 row', value: '1' },
        { label: '2 rows', value: '2' },
        { label: '3 rows', value: '3' },
        { label: '4 rows', value: '4' },
        { label: '5 rows', value: '5' },
        { label: '6 rows', value: '6' },
        { label: '7 rows', value: '7' },
        { label: '8 rows', value: '8' },
        { label: '9 rows', value: '9' },
        { label: '10 rows', value: '10' },
      ],
    },
  ],
}

const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    sizeFields,
    {
      name: 'heading',
      type: 'textarea',
      required: true,
      admin: { description: 'Add a line break where you want the desktop headline to wrap.' },
    },
    {
      name: 'slides',
      type: 'array',
      label: 'Slideshow',
      labels: { singular: 'Slide', plural: 'Slides' },
      maxRows: 20,
      admin: {
        description: 'Choose the projects in the homepage hero. Their display order shuffles on each visit. Leave overrides blank to use project content.',
        initCollapsed: true,
      },
      fields: [
        {
          name: 'project',
          type: 'relationship',
          relationTo: 'projects',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Hero media',
          admin: { description: 'Optional image or video. Falls back to the project featured media.' },
        },
        {
          name: 'title',
          type: 'text',
          label: 'Project title override',
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Project description override',
        },
        {
          name: 'pills',
          type: 'text',
          hasMany: true,
          label: 'Pills',
          admin: {
            description: 'Only these pills appear below the description. Select suggestions, or type a label and press Enter. Click a pill to rename it; drag to reorder. Leave empty to hide all pills.',
            placeholder: 'Add a pill',
            components: {
              Field: './components/admin/HeroSlidePillsField#HeroSlidePillsField',
            },
          },
        },
        {
          name: 'gradientColor',
          type: 'text',
          label: 'Mobile gradient color',
          validate: (value: unknown) => (
            !value || (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value))
              ? true
              : 'Use a six-digit hex color, such as #29170e.'
          ),
          admin: {
            description: 'Optional. Used behind the mobile caption; otherwise it is sampled from the image.',
          },
        },
        {
          name: 'testimonialQuote',
          type: 'textarea',
          label: 'Testimonial quote override',
          admin: { hidden: true },
        },
        {
          name: 'testimonialName',
          type: 'text',
          label: 'Testimonial name override',
          admin: { hidden: true },
        },
      ],
    },
    // The hero is always full width; the column stays in the database.
    { name: 'fullWidth', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
  ],
}

const HScrollBlock: Block = {
  slug: 'hScroll',
  labels: { singular: 'Horizontal Scroll', plural: 'Horizontal Scrolls' },
  fields: [
    sizeFields,
    { name: 'title', type: 'text' },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'featuredProjects',
      options: [
        { label: 'Projects', value: 'featuredProjects' },
        // Home stopped showing testimonials; the value stays in the database.
        { label: 'Testimonials (not shown)', value: 'featuredTestimonials' },
      ],
      admin: { hidden: true },
    },
    { name: 'projects', type: 'relationship', relationTo: 'projects', hasMany: true },
    { name: 'testimonials', type: 'relationship', relationTo: 'people', hasMany: true, admin: { hidden: true } },
    { name: 'fullWidth', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}

const AboutBlock: Block = {
  slug: 'aboutSection',
  labels: { singular: 'Info', plural: 'Info Sections' },
  fields: [
    sizeFields,
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Portrait (Light Mode)' },
    { name: 'imageDark', type: 'upload', relationTo: 'media', label: 'Portrait (Dark Mode)', admin: { description: 'Leave empty to use the light portrait.' } },
    // Info has no heading of its own now; the column stays in the database.
    { name: 'heading', type: 'text', admin: { hidden: true } },
    { name: 'text', type: 'richText', admin: { description: 'The logos of Clients that have one, then Approach, show below this.' } },
  ],
}

const PillGridBlock: Block = {
  slug: 'pillGrid',
  labels: { singular: 'Pill Grid', plural: 'Pill Grids' },
  fields: [
    sizeFields,
    { name: 'title', type: 'text', defaultValue: 'Capabilities' },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'featuredServices',
      options: [
        { label: 'Featured Services', value: 'featuredServices' },
      ],
    },
  ],
}

const NumberedGridBlock: Block = {
  slug: 'numberedGrid',
  labels: { singular: 'Approach', plural: 'Approaches' },
  fields: [
    sizeFields,
    { name: 'title', type: 'text', defaultValue: 'Approach', admin: { description: 'Approach shows inside Info, below the client logos.' } },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'richText', required: true },
      ],
    },
  ],
}

const MarqueeBlock: Block = {
  slug: 'marqueeSection',
  labels: { singular: 'Work', plural: 'Work Sections' },
  fields: [
    sizeFields,
    { name: 'title', type: 'text', defaultValue: 'Work', admin: { description: 'Displays work automatically, ranked by visitor likes. The title is not shown; screen readers announce it.' } },
    {
      name: 'clients',
      type: 'relationship',
      relationTo: 'clients',
      hasMany: true,
      admin: { hidden: true },
    },
    { name: 'linkUrl', type: 'text', defaultValue: '/work', admin: { hidden: true } },
    { name: 'linkText', type: 'text', defaultValue: 'See all', admin: { hidden: true } },
    { name: 'speed', type: 'number', defaultValue: 60, admin: { hidden: true } },
    { name: 'fontSize', type: 'number', defaultValue: 48, admin: { hidden: true } },
    { name: 'gap', type: 'number', defaultValue: 60, admin: { hidden: true } },
    { name: 'opacity', type: 'number', defaultValue: 30, admin: { hidden: true } },
  ],
}

const CalloutBlock: Block = {
  slug: 'callout',
  labels: { singular: 'Callout', plural: 'Callouts' },
  fields: [
    sizeFields,
    { name: 'heading', type: 'text' },
    { name: 'text', type: 'richText' },
    { name: 'availability', type: 'text', admin: { description: 'e.g. "Available for new projects"' } },
  ],
}

const SocialLinksBlock: Block = {
  slug: 'socialLinks',
  labels: { singular: 'Contact', plural: 'Contact Sections' },
  fields: [
    sizeFields,
    { name: 'title', label: 'Heading', type: 'text', defaultValue: "Building something new? Let's talk." },
    {
      name: 'links',
      type: 'array',
      label: 'Email and footer links',
      admin: { description: 'The contact form shows the email. The valdivia.works footer shows every link as an icon. gabrielvaldivia.com has its own links, on its Home.' },
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: socialPlatforms,
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
  ],
}

/** Sections the valdivia.works Home can use. */
export const studioHomeBlocks: Block[] = [HeroBlock, HScrollBlock, AboutBlock, PillGridBlock, NumberedGridBlock, MarqueeBlock, CalloutBlock, SocialLinksBlock]
