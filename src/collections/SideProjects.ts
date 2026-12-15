import type { CollectionConfig } from 'payload'
import { contentBlocks } from './Projects'

export const SideProjects: CollectionConfig = {
  slug: 'side-projects',
  // Named as on the site; the slug stays `side-projects`.
  labels: { singular: 'Playground project', plural: 'Playground' },
  admin: {
    pagination: { defaultLimit: 100 },
    group: 'Collections',
    useAsTitle: 'title',
    defaultColumns: ['title', 'year', 'order'],
  },
  access: {
    read: () => true,
  },
  fields: [
    // ── Sidebar ──
    {
      name: 'slug',
      type: 'text',
      unique: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'The page groups projects by year, newest first. Within a year, lower numbers come first.' },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      admin: { position: 'sidebar' },
    },

    // ── Info ──
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Info',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'description', type: 'textarea', admin: { description: 'Shows when someone points at the project on Playground.' } },
            { name: 'richDescription', type: 'richText', label: 'Full description', admin: { description: 'The text on the project\'s own page. Without it, the short description shows there.' } },
            { name: 'year', type: 'text' },
            {
              name: 'collaborators',
              type: 'relationship',
              relationTo: 'people',
              hasMany: true,
            },
            {
              name: 'links',
              type: 'array',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'url', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Content',
          fields: [
            {
              name: 'content',
              type: 'blocks',
              admin: {
                initCollapsed: true,
                components: { Field: './components/admin/VisualBlocksField#VisualBlocksField' },
              },
              blocks: contentBlocks,
            },
          ],
        },
      ],
    },
  ],
}
