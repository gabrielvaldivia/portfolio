import type { CollectionConfig, Field } from 'payload'
import { isCmsUser } from '../lib/cmsAccess'
import { isBuiltInPage, type BuiltInPageSlug } from '../lib/builtInPages'
import { SectionHeader } from '../blocks/SectionHeader/config'
import { FullWidthImage } from '../blocks/FullWidthImage/config'
import { FullWidthVideo } from '../blocks/FullWidthVideo/config'
import { DeviceMockup } from '../blocks/DeviceMockup/config'
import { TextBlock } from '../blocks/TextBlock/config'
import { TwoColumn } from '../blocks/TwoColumn/config'
import { socialPlatforms } from '../blocks/studioHome/config'

const rowLabel = { RowLabel: './components/admin/PageRowLabel#PageRowLabel' }

type PageData = { slug?: unknown } | undefined

/** Show a field only on the page that uses it. */
const on = (...slugs: BuiltInPageSlug[]) => (data: PageData) => (slugs as unknown[]).includes(data?.slug)
const onCustomPage = (data: PageData) => !isBuiltInPage(data?.slug)

/** One talk or interview. /talks and /interviews list them by event. */
function eventFields({ event, title, extra = [] }: { event: string; title: string; extra?: Field[] }): Field[] {
  return [
    { name: 'event', type: 'text', label: event, required: true },
    { name: 'title', type: 'text', label: title, admin: { description: 'Optional. Shows when someone points at the entry.' } },
    ...extra,
    { name: 'year', type: 'text' },
    { name: 'url', type: 'text', label: 'Link', admin: { description: 'The menu lists only entries with a link.' } },
    { name: 'duration', type: 'text', admin: { description: 'Shows only in the text version of About (/about.md).' } },
    // No page shows it any more.
    { name: 'thumbnail', type: 'upload', relationTo: 'media', admin: { hidden: true } },
  ]
}

const eventListAdmin = {
  initCollapsed: true,
  description: 'The page groups these by year, newest first. Within a year they keep this order.',
  components: rowLabel,
}

/**
 * gabrielvaldivia.com's pages. Each built-in page shows only its own fields, so
 * the editor matches the page. valdivia.works shares Work, Playground and
 * Clients; its Home is the Valdivia Works Home global.
 *
 * Home, About, Talks, Interviews and Chat used to be blocks in `sections` and
 * `aboutSections`. The code no longer reads them, but their tables stay.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    plural: 'Navigation',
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
    defaultColumns: ['title', 'slug', 'status'],
    pagination: { defaultLimit: 100 },
    group: 'Collections',
  },
  access: {
    read: () => true,
  },
  fields: [
    // ── Sidebar ──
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
      // The site finds built-in pages by their slug, so changing one would empty its page.
      access: { update: ({ doc }) => !isBuiltInPage(doc?.slug) },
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
      // Built-in pages are always live.
      admin: { position: 'sidebar', condition: onCustomPage },
    },
    {
      name: 'order',
      label: 'Menu position',
      type: 'number',
      defaultValue: 10,
      admin: {
        position: 'sidebar',
        condition: onCustomPage,
        description: '10 puts the page after Talks, and 2 right after Home. Credits is always last.',
      },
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
      // The slug decides what a page is; nothing reads this.
      admin: { hidden: true },
    },

    // Says where a page's content is edited when it is not edited here.
    {
      name: 'contentSource',
      type: 'ui',
      admin: {
        condition: on('about', 'work', 'playground', 'clients', 'people'),
        components: { Field: './components/admin/PageContentSource#PageContentSource' },
      },
    },

    // ── Home, in the order the page shows it ──
    {
      type: 'row',
      admin: { condition: on('home') },
      fields: [
        { name: 'portrait', type: 'upload', relationTo: 'media', label: 'Portrait (light mode)', admin: { width: '50%', description: 'Cropped to the face in a circle.' } },
        { name: 'portraitDark', type: 'upload', relationTo: 'media', label: 'Portrait (dark mode)', admin: { width: '50%', description: 'Leave empty to use the light portrait.' } },
      ],
    },
    {
      name: 'intro',
      type: 'richText',
      required: true,
      admin: { condition: on('home'), description: 'The large text at the top of Home and About.' },
    },
    {
      name: 'bio',
      type: 'richText',
      admin: { condition: on('home'), description: 'The body text under the intro, on Home and About.' },
    },
    {
      name: 'links',
      type: 'array',
      label: 'Contact links',
      labels: { singular: 'Link', plural: 'Links' },
      admin: {
        condition: on('home'),
        initCollapsed: true,
        components: rowLabel,
        description: 'Home lists Email, X/Twitter and LinkedIn, in that order. The footer on the other gabrielvaldivia.com pages shows every link as an icon.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'platform', type: 'select', required: true, options: socialPlatforms, admin: { width: '35%' } },
            { name: 'url', type: 'text', label: 'Link', required: true, admin: { width: '65%' } },
          ],
        },
      ],
    },

    // ── Talks and Interviews ──
    // About keeps a few earlier entries in these two fields, so links in saved chats that use an old title still work.
    {
      name: 'talks',
      type: 'array',
      labels: { singular: 'Talk', plural: 'Talks' },
      admin: { ...eventListAdmin, condition: on('talks') },
      fields: eventFields({
        event: 'Event',
        title: 'Talk title',
        extra: [{ name: 'location', type: 'text', admin: { description: 'City, like "Brooklyn, NY". Not shown on the page. Chat and the text version of About use it.' } }],
      }),
    },
    {
      name: 'interviews',
      type: 'array',
      labels: { singular: 'Interview', plural: 'Interviews' },
      admin: { ...eventListAdmin, condition: on('interviews') },
      fields: eventFields({ event: 'Publication or show', title: 'Interview title' }),
    },

    // ── About ──
    {
      name: 'patents',
      type: 'array',
      labels: { singular: 'Patent', plural: 'Patents' },
      admin: {
        condition: on('about'),
        initCollapsed: true,
        components: rowLabel,
        description: 'Not on the page itself. The text version for AI agents (/about.md) lists them, and the chat can mention them.',
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'patentId', type: 'text', label: 'Patent number', required: true },
        { name: 'url', type: 'text', label: 'Link' },
      ],
    },

    // ── Clients ──
    {
      name: 'clientsHeading',
      label: 'Heading',
      type: 'text',
      defaultValue: 'Clients',
      admin: { condition: on('clients') },
    },

    // ── People ──
    {
      name: 'peopleHeading',
      label: 'Heading',
      type: 'text',
      defaultValue: 'People',
      admin: { condition: on('people') },
    },
    {
      name: 'peopleDescription',
      label: 'Description',
      type: 'textarea',
      admin: { condition: on('people') },
    },

    // ── Chat ──
    {
      name: 'chatQuestions',
      type: 'array',
      label: 'Suggested questions',
      labels: { singular: 'Question', plural: 'Questions' },
      admin: {
        condition: on('chat'),
        initCollapsed: true,
        description: 'The chat suggests a few of these at a time, and draws on the answers.',
        components: rowLabel,
      },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'richText', required: true },
      ],
    },
    // Server code reads these two through the local API; visitors must not see them.
    {
      name: 'chatBackground',
      type: 'richText',
      label: 'Background',
      access: { read: isCmsUser },
      admin: { condition: on('chat'), description: 'How you work with founders. The chat reads this with the bio on Home; no page shows it.' },
    },
    {
      name: 'chatInstructions',
      type: 'textarea',
      label: 'Extra instructions',
      access: { read: isCmsUser },
      admin: { condition: on('chat'), description: 'Added to what the chat is told about how to answer.' },
    },

    // ── Custom pages ──
    {
      name: 'content',
      type: 'blocks',
      admin: { condition: onCustomPage },
      blocks: [SectionHeader, FullWidthImage, FullWidthVideo, DeviceMockup, TextBlock, TwoColumn],
    },

    // ── SEO ──
    {
      name: 'meta',
      type: 'group',
      label: 'SEO',
      // Chat is kept out of search engines.
      admin: { condition: (data: PageData) => data?.slug !== 'chat' },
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
