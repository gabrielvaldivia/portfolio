import config from '@payload-config'
import { getPayload } from 'payload'
import { writeFileSync } from 'node:fs'
const payload = await getPayload({ config })
const find = async (slug: string) => (await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, depth: 0, overrideAccess: true })).docs[0] as any
const home = await find('home'); const about = await find('about')
let studio: any = null
try { studio = await payload.findGlobal({ slug: 'valdivia-works-home', depth: 0, overrideAccess: true }) } catch {}
writeFileSync(process.env.OUT!, JSON.stringify({ home: home.sections, about: about.aboutSections, studio: studio?.sections || [] }, null, 1))
await payload.destroy(); process.exit(0)
