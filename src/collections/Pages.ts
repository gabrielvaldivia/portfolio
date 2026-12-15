import type { Block, CollectionConfig, Field } from 'payload'
import { isCmsUser } from '../lib/cmsAccess'
import { SectionHeader } from '../blocks/SectionHeader/config'
import { FullWidthImage } from '../blocks/FullWidthImage/config'
import { FullWidthVideo } from '../blocks/FullWidthVideo/config'
import { DeviceMockup } from '../blocks/DeviceMockup/config'
import { TextBlock } from '../blocks/TextBlock/config'
import { TwoColumn } from '../blocks/TwoColumn/config'

const isType = (type: string) => (data: any) => data?.type === type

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

// ── Section Blocks (for Home page) ──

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
    { name: 'fullWidth', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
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
      options: [
        { label: 'Projects', value: 'featuredProjects' },
        { label: 'Archived testimonials (not displayed)', value: 'featuredTestimonials' },
      ],
    },
    {
      name: 'projects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      admin: {
        condition: (_: any, siblingData: any) => siblingData?.source === 'featuredProjects',
      },
    },
    {
      name: 'testimonials',
      type: 'relationship',
      relationTo: 'people',
      hasMany: true,
      admin: {
        condition: (_: any, siblingData: any) => siblingData?.source === 'featuredTestimonials',
      },
    },
    { name: 'fullWidth', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}

const AboutBlock: Block = {
  slug: 'aboutSection',
  labels: { singular: 'About', plural: 'About Sections' },
  fields: [
    sizeFields,
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Portrait (Light Mode)', admin: { description: 'The About page uses these only when its Bio has no portrait.' } },
    { name: 'imageDark', type: 'upload', relationTo: 'media', label: 'Portrait (Dark Mode)', admin: { description: 'Leave empty to use the light portrait.' } },
    { name: 'heading', type: 'text' },
    { name: 'text', type: 'richText' },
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
  labels: { singular: 'Numbered Grid', plural: 'Numbered Grids' },
  fields: [
    sizeFields,
    { name: 'title', type: 'text', defaultValue: 'Approach' },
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
    { name: 'title', type: 'text', defaultValue: 'Work', admin: { description: 'Displays work automatically, ranked by visitor likes.' } },
    {
      name: 'clients',
      type: 'relationship',
      relationTo: 'clients',
      hasMany: true,
      admin: { hidden: true },
    },
    { name: 'linkUrl', type: 'text', defaultValue: '/work' },
    { name: 'linkText', type: 'text', defaultValue: 'See all' },
    { name: 'speed', type: 'number', defaultValue: 60, admin: { hidden: true } },
    { name: 'fontSize', type: 'number', defaultValue: 48, admin: { hidden: true } },
    { name: 'gap', type: 'number', defaultValue: 60, admin: { hidden: true } },
    { name: 'opacity', type: 'number', defaultValue: 30, admin: { hidden: true } },
  ],
}

const AccordionBlock: Block = {
  slug: 'accordion',
  labels: { singular: 'Chat Knowledge', plural: 'Chat Knowledge' },
  admin: { group: 'Supporting content' },
  fields: [
    { ...sizeFields, admin: { hidden: true } },
    { name: 'fixedHeight', type: 'text', defaultValue: '80dvh', admin: { hidden: true } },
    { name: 'title', type: 'text', defaultValue: 'Ask me anything', admin: { hidden: true } },
    // Server code reads this through the local API; visitors must not see it.
    { name: 'systemPromptExtra', type: 'textarea', label: 'Extra Instructions', access: { read: isCmsUser }, admin: { description: 'Additional instructions appended to the system prompt' } },
    {
      name: 'items',
      type: 'array',
      label: 'Suggested Questions',
      admin: { description: 'Used on the Chat page. This block is not displayed on Home.' },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'richText', required: true },
      ],
    },
    {
      name: 'links',
      type: 'array',
      label: 'Quick Links',
      fields: [
        { name: 'platform', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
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

// ── gabrielvaldivia.com Home ──

const IntroBlock: Block = {
  slug: 'intro',
  labels: { singular: 'Intro', plural: 'Intros' },
  fields: [
    { name: 'text', type: 'richText', required: true, admin: { description: 'A sentence or two at the top of the page.' } },
  ],
}

const LatestNotesBlock: Block = {
  slug: 'latestNotes',
  labels: { singular: 'Latest Notes', plural: 'Latest Notes' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Notes', admin: { description: 'Shows the three newest published notes and a View all link.' } },
  ],
}

const LatestPlaygroundBlock: Block = {
  slug: 'latestPlayground',
  labels: { singular: 'Latest Playground', plural: 'Latest Playground' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Playground', admin: { description: 'Shows the first three projects on the Playground page and a View all link.' } },
  ],
}

const LatestTalksBlock: Block = {
  slug: 'latestTalks',
  labels: { singular: 'Latest Talks & Interviews', plural: 'Latest Talks & Interviews' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Talks & interviews', admin: { description: 'Shows the three most recent talks and interviews from the About page and a View all link.' } },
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
      label: 'Email and Footer Links',
      admin: { description: 'Email is used by the contact form. All links appear in the site footer; when gabrielvaldivia.com Home has no Contact section, both sites use the Valdivia Works Home links.' },
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: [
            { label: 'Email', value: 'Email' },
            { label: 'X / Twitter', value: 'Twitter' },
            { label: 'LinkedIn', value: 'LinkedIn' },
            { label: 'Substack', value: 'Substack' },
            { label: 'Threads', value: 'Threads' },
          ],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
  ],
}

const aboutMediaFields: Field[] = [
  { name: 'title', type: 'text', required: true },
  { name: 'event', type: 'text', required: true },
  { name: 'year', type: 'text' },
  { name: 'duration', type: 'text' },
  { name: 'url', type: 'text' },
  { name: 'thumbnail', type: 'upload', relationTo: 'media' },
]

const aboutPatentFields: Field[] = [
  { name: 'patentId', type: 'text', required: true },
  { name: 'title', type: 'text', required: true },
  { name: 'url', type: 'text' },
]

const AboutBioSectionBlock: Block = {
  slug: 'aboutBioSection',
  labels: { singular: 'Bio', plural: 'Bio Sections' },
  fields: [
    { name: 'title', label: 'Heading', type: 'text' },
    { name: 'bio', type: 'richText', admin: { description: 'The full About introduction.' } },
    { name: 'portrait', type: 'upload', relationTo: 'media', label: 'Portrait (Light Mode)' },
    { name: 'portraitDark', type: 'upload', relationTo: 'media', label: 'Portrait (Dark Mode)', admin: { description: 'Leave empty to use the light portrait.' } },
  ],
}

const AboutTalksSectionBlock: Block = {
  slug: 'aboutTalksSection',
  labels: { singular: 'Talks', plural: 'Talks Sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Talks' },
    {
      name: 'talks',
      type: 'array',
      fields: aboutMediaFields,
    },
  ],
}

const AboutInterviewsSectionBlock: Block = {
  slug: 'aboutInterviewsSection',
  labels: { singular: 'Interviews', plural: 'Interviews Sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Interviews' },
    {
      name: 'interviews',
      type: 'array',
      fields: aboutMediaFields,
    },
  ],
}

const AboutPatentsSectionBlock: Block = {
  slug: 'aboutPatentsSection',
  labels: { singular: 'Patents', plural: 'Patents Sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Patents' },
    {
      name: 'patents',
      type: 'array',
      fields: aboutPatentFields,
    },
  ],
}

const AboutPlaygroundSectionBlock: Block = {
  slug: 'aboutPlaygroundSection',
  labels: { singular: 'Playground', plural: 'Playground Sections' },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Playground' },
    { name: 'itemLimit', type: 'number', defaultValue: 5 },
    { name: 'linkText', type: 'text', defaultValue: 'View all' },
  ],
}

/** Home sections valdivia.works can use: the Home page's, without Chat Knowledge. */
export const homeSectionBlocks: Block[] = [HeroBlock, HScrollBlock, AboutBlock, PillGridBlock, NumberedGridBlock, MarqueeBlock, CalloutBlock, SocialLinksBlock]

/** About sections, shared with valdivia.works. */
export const aboutSectionBlocks: Block[] = [AboutBioSectionBlock, AboutTalksSectionBlock, AboutInterviewsSectionBlock, AboutPatentsSectionBlock, AboutPlaygroundSectionBlock]

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    plural: 'Nav',
    singular: 'Page',
  },
  defaultSort: 'order',
  admin: {
    components: {
      edit: {
        editMenuItems: ['./components/admin/PagesEditMenuTabs#PagesEditMenuTabs'],
      },
      views: {
        list: {
          Component: './components/admin/NavPagesListView#NavPagesListView',
        },
      },
    },
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'type', 'status', 'order'],
    pagination: { defaultLimit: 100 },
    group: 'Collections',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'custom',
      options: [
        { label: 'Home', value: 'home' },
        { label: 'About', value: 'about' },
        { label: 'Clients', value: 'clients' },
        { label: 'People', value: 'people' },
        { label: 'Custom', value: 'custom' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'published',
      options: [
        { label: 'Published', value: 'published' },
        { label: 'Draft', value: 'draft' },
      ],
      admin: { position: 'sidebar' },
    },

    // ── Home: composable sections ──
    {
      name: 'sections',
      label: 'Home Content',
      type: 'blocks',
      admin: {
        condition: isType('home'),
        initCollapsed: true,
        description: 'Page sections appear in this order. Chat Knowledge supplies the separate Chat page.',
      },
      blocks: [IntroBlock, LatestNotesBlock, LatestPlaygroundBlock, LatestTalksBlock, HeroBlock, HScrollBlock, AboutBlock, PillGridBlock, NumberedGridBlock, MarqueeBlock, AccordionBlock, CalloutBlock, SocialLinksBlock],
    },

    // ── About fields ──
    {
      name: 'bio',
      type: 'richText',
      admin: { condition: () => false },
    },
    {
      name: 'aboutSections',
      label: 'Content',
      type: 'blocks',
      admin: {
        condition: isType('about'),
        initCollapsed: true,
        description: 'Each block is a whole section. Drag blocks to control the About page order.',
      },
      blocks: [AboutBioSectionBlock, AboutTalksSectionBlock, AboutInterviewsSectionBlock, AboutPatentsSectionBlock, AboutPlaygroundSectionBlock],
    },
    {
      name: 'bioImage',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: () => false },
    },
    {
      name: 'talks',
      type: 'array',
      admin: { condition: () => false },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'event', type: 'text', required: true },
        { name: 'year', type: 'text' },
        { name: 'duration', type: 'text' },
        { name: 'url', type: 'text' },
        { name: 'thumbnail', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'interviews',
      type: 'array',
      admin: { condition: () => false },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'event', type: 'text', required: true },
        { name: 'year', type: 'text' },
        { name: 'duration', type: 'text' },
        { name: 'url', type: 'text' },
        { name: 'thumbnail', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'patents',
      type: 'array',
      admin: { condition: () => false },
      fields: [
        { name: 'patentId', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'url', type: 'text' },
      ],
    },

    // ── Clients fields ──
    {
      name: 'clientsHeading',
      label: 'Heading',
      type: 'text',
      defaultValue: 'Clients',
      admin: { condition: isType('clients') },
    },

    // ── People fields ──
    {
      name: 'peopleHeading',
      label: 'Heading',
      type: 'text',
      defaultValue: 'People',
      admin: { condition: isType('people') },
    },
    {
      name: 'peopleDescription',
      label: 'Description',
      type: 'textarea',
      admin: { condition: isType('people') },
    },

    // ── Custom page fields ──
    {
      name: 'content',
      type: 'blocks',
      admin: { condition: isType('custom') },
      blocks: [SectionHeader, FullWidthImage, FullWidthVideo, DeviceMockup, TextBlock, TwoColumn],
    },

    // ── SEO ──
    {
      name: 'meta',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        {
          name: 'image',
          label: 'OG Image',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Overrides the default social share image for this page.',
          },
        },
      ],
    },
  ],
}
