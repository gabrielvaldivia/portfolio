import type { Field, GlobalConfig } from 'payload'
import { aboutSectionBlocks, homeSectionBlocks } from '../collections/Pages'

function seoGroup(name: string): Field {
  return {
    name,
    type: 'group',
    label: 'SEO',
    fields: [
      { name: 'title', type: 'text' },
      { name: 'description', type: 'textarea' },
      {
        name: 'image',
        label: 'OG Image',
        type: 'upload',
        relationTo: 'media',
        admin: { description: 'Overrides the default social share image for this page.' },
      },
    ],
  }
}

/**
 * The studio's own pages. Work, Clients, Playground and Working together are
 * shared with gabrielvaldivia.com and edited in their usual places.
 */
export const ValdiviaWorks: GlobalConfig = {
  slug: 'valdivia-works',
  // A short table prefix keeps Postgres names for nested blocks under 63 characters.
  dbName: 'studio',
  label: 'Valdivia Works',
  admin: {
    description: 'Home and About for valdivia.works. A page left empty shows the gabrielvaldivia.com version.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Home',
          fields: [
            {
              name: 'homeSections',
              label: 'Home Content',
              type: 'blocks',
              blocks: homeSectionBlocks,
              admin: {
                initCollapsed: true,
                description: 'Page sections appear in this order. Leave empty to use the gabrielvaldivia.com Home sections.',
              },
            },
            seoGroup('homeMeta'),
          ],
        },
        {
          label: 'About',
          fields: [
            {
              name: 'aboutSections',
              label: 'Content',
              type: 'blocks',
              blocks: aboutSectionBlocks,
              admin: {
                initCollapsed: true,
                description: 'Each block is a whole section. Leave empty to use the gabrielvaldivia.com About sections.',
              },
            },
            seoGroup('aboutMeta'),
          ],
        },
        {
          label: 'Site',
          fields: [
            { name: 'siteTitle', type: 'text', label: 'Site title', defaultValue: 'Valdivia Works' },
            { name: 'siteDescription', type: 'textarea', label: 'Site description' },
            {
              name: 'socialImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Default share image',
              admin: { description: 'Leave empty to use the gabrielvaldivia.com share image.' },
            },
          ],
        },
      ],
    },
  ],
}
