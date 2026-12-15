import type { GlobalConfig } from 'payload'
import { studioHomeBlocks } from '../blocks/studioHome/config'
import { STUDIO_DESCRIPTION } from '../lib/siteMetadata'

/**
 * valdivia.works has its own Home, edited apart from the gabrielvaldivia.com
 * pages. Work, Clients, Playground and Working together are shared and edited in
 * their usual places. Short table prefixes keep Postgres names for nested blocks
 * under 63 characters.
 */
export const ValdiviaWorksHome: GlobalConfig = {
  slug: 'valdivia-works-home',
  dbName: 'studio_home',
  label: 'Valdivia Works Home',
  admin: {
    description: 'The valdivia.works Home page.',
  },
  fields: [
    {
      name: 'sections',
      label: 'Home Content',
      type: 'blocks',
      blocks: studioHomeBlocks,
      admin: { initCollapsed: true, description: 'Page sections appear in this order. Approach shows inside Info.' },
    },
    {
      name: 'meta',
      type: 'group',
      label: 'SEO',
      admin: { description: 'Leave the title and description empty to use the ones in Settings.' },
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
    },
  ],
}

export const ValdiviaWorks: GlobalConfig = {
  slug: 'valdivia-works',
  dbName: 'studio',
  label: 'Valdivia Works Settings',
  admin: {
    description: 'The site title, description and share image for valdivia.works.',
  },
  fields: [
    { name: 'siteTitle', type: 'text', label: 'Site title', defaultValue: 'Valdivia Works' },
    { name: 'siteDescription', type: 'textarea', label: 'Site description', defaultValue: STUDIO_DESCRIPTION },
    {
      name: 'socialImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Default share image',
      admin: { description: 'Leave empty to use the gabrielvaldivia.com share image.' },
    },
  ],
}
