import type { Field, GlobalConfig } from 'payload'
import { aboutSectionBlocks, homeSectionBlocks } from '../collections/Pages'

// A fresh object per global: Payload sanitizes field configs in place.
const seoGroup = (): Field => ({
  name: 'meta',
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
})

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
    description: 'The valdivia.works Home page. Its Contact links also fill both sites\' footers while gabrielvaldivia.com Home has no Contact section.',
  },
  fields: [
    {
      name: 'sections',
      label: 'Home Content',
      type: 'blocks',
      blocks: homeSectionBlocks,
      admin: { initCollapsed: true, description: 'Page sections appear in this order.' },
    },
    seoGroup(),
  ],
}

/**
 * valdivia.works no longer has an About page and the admin sidebar leaves this
 * out. The content stays: the gabrielvaldivia.com chat still reads its bio.
 */
export const ValdiviaWorksAbout: GlobalConfig = {
  slug: 'valdivia-works-about',
  dbName: 'studio_about',
  label: 'Valdivia Works About',
  admin: {
    description: 'Not shown on valdivia.works, whose About page was removed. The gabrielvaldivia.com chat still reads the bio.',
  },
  fields: [
    {
      name: 'sections',
      label: 'Content',
      type: 'blocks',
      blocks: aboutSectionBlocks,
      admin: { initCollapsed: true, description: 'Each block is a whole section.' },
    },
    seoGroup(),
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
    { name: 'siteDescription', type: 'textarea', label: 'Site description' },
    {
      name: 'socialImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Default share image',
      admin: { description: 'Leave empty to use the gabrielvaldivia.com share image.' },
    },
  ],
}
