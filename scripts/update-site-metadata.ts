// Preview: payload run scripts/update-site-metadata.ts
// Apply only the reviewed positioning fields: add -- --write.
import config from '@payload-config'
import { getPayload } from 'payload'
import { SITE_DESCRIPTION, SITE_TAGLINE } from '../src/lib/siteMetadata'

const payload = await getPayload({ config })
const write = process.argv.includes('--write')
const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
const pages = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1 })
const home = pages.docs[0]
if (!home) throw new Error('Homepage not found')

const sections = (home.sections || []) as Array<{ blockType?: string; heading?: string | null }>
const hero = sections.find((section) => section.blockType === 'hero')
if (!hero) throw new Error('Homepage hero not found')

// Position the site for early-stage startups; "first-generation products" is retired.
const previousTitle = 'Fractional Head of Design for startups and early-stage teams'
const previousDescription = 'Gabriel Valdivia is a fractional Head of Design for startups and early-stage teams, helping founders move quickly from idea to product.'
const nextTitle = SITE_TAGLINE.replace(/\.$/, '')
const fields = [
  { field: 'site-settings.siteDescription', current: settings.siteDescription, previous: previousDescription, next: SITE_DESCRIPTION },
  { field: 'home.meta.title', current: home.meta?.title, previous: previousTitle, next: nextTitle },
  { field: 'home.meta.description', current: home.meta?.description, previous: previousDescription, next: SITE_DESCRIPTION },
  { field: 'home.hero.heading', current: hero.heading, previous: 'Fractional Head of Design\nfor startups and\nearly-stage teams', next: 'Fractional Head of Design\nfor early-stage startups' },
]
for (const field of fields) {
  if (field.current !== field.previous && field.current !== field.next) {
    throw new Error(`${field.field} has changed; inspect before updating it`)
  }
}
if (write) {
  const [siteDescription, title, description, heading] = fields.map((field) => field.next)
  if (settings.siteDescription !== siteDescription) {
    await payload.updateGlobal({ slug: 'site-settings', data: { siteDescription } })
  }
  await payload.update({
    collection: 'pages',
    id: home.id,
    data: {
      meta: { ...home.meta, title, description },
      sections: sections.map((section) => (section === hero ? { ...section, heading } : section)) as typeof home.sections,
    },
  })
}
console.log(JSON.stringify({ write, fields: fields.map(({ field, current, next }) => ({ field, before: current, after: next })) }, null, 2))
await payload.destroy()
