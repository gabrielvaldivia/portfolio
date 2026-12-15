import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import type { PayloadRequest } from 'payload'

// gabrielvaldivia.com gets a third-person Home intro and About bio, modeled on
// the short personal blurbs of frankchimero.com and kevintwohy.com. The About
// bio until now was the Valdivia Works pitch, so the current About sections are
// first copied to Valdivia Works About, which keeps valdivia.works unchanged.
// Text is only replaced while it is still the earlier text, so edits made in the
// admin are kept. No schema change: this can run before or after its deploy.

type Section = { blockType: string; [key: string]: unknown }
type Page = { id: number | string; sections?: Section[] | null; aboutSections?: Section[] | null }
type Payload = MigrateUpArgs['payload']
type Inline = ReturnType<typeof text> | ReturnType<typeof link>

const OLD_ABOUT_HEADING = 'I help founders avoid attractive wrong turns and move quickly from idea to product.'
const OLD_INTRO = 'I’m Gabriel, a designer with two decades of experience building products. These days I help early-stage startups through Valdivia Works.'
const NEW_ABOUT_HEADING = 'Gabriel Valdivia is a designer and the founder of Valdivia Works.'

function text(value: string) {
  return { mode: 'normal', text: value, type: 'text', style: '', detail: 0, format: 0, version: 1 }
}

function link(label: string, url: string) {
  return {
    type: 'link',
    fields: { url, newTab: false, linkType: 'custom' },
    format: '',
    indent: 0,
    version: 3,
    direction: 'ltr',
    children: [text(label)],
  }
}

function richText(...paragraphs: Inline[][]) {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: paragraphs.map((children) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textStyle: '',
        textFormat: 0,
        children,
      })),
    },
  }
}

const NEW_INTRO = richText([
  text('Gabriel Valdivia is a designer and the founder of '),
  link('Valdivia Works', 'https://valdivia.works'),
  text(', an independent design practice for early-stage startups. He also writes notes and builds side projects.'),
])

const NEW_ABOUT_BIO = richText(
  [
    text('Over the past '),
    link('two decades', '/timeline'),
    text(', he has designed products for early-stage startups and some of the largest technology companies in the world. He was the founding designer at Automatic and went on to design at Facebook, Google, Canopy, CNN and Patreon. Today he runs '),
    link('Valdivia Works', 'https://valdivia.works'),
    text(', an independent practice where he partners with founders and early-stage teams as a fractional Head of Design.'),
  ],
  [
    text('He writes '),
    link('notes', '/notes'),
    text(' about design, work and building products, and has spoken at conferences including Config. His work has spanned mobile, virtual reality, privacy, news and creator tools, and he is named on eight patents along the way. He is drawn to products whose benefit is easy to explain to a neighbor.'),
  ],
  [
    text('He was born in Fomento, Cuba, studied graphic design in Costa Rica, and landed his first West Coast interview by giving himself a California phone number. He still can’t stop building '),
    link('side projects', '/playground'),
    text('.'),
  ],
)

function plainText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const node = value as { text?: unknown; root?: unknown; children?: unknown[] }
  if (typeof node.text === 'string') return node.text
  if (node.root) return plainText(node.root)
  return Array.isArray(node.children) ? node.children.map(plainText).join('') : ''
}

async function findPage(payload: Payload, req: PayloadRequest, slug: string) {
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  })
  return (result.docs[0] as unknown as Page | undefined) || null
}

async function getStudioAboutSections(payload: Payload, req: PayloadRequest) {
  const studioAbout = await payload.findGlobal({ slug: 'valdivia-works-about' as never, depth: 0, overrideAccess: true, req })
  return ((studioAbout as { sections?: Section[] | null }).sections || []) as Section[]
}

async function updatePage(payload: Payload, req: PayloadRequest, id: Page['id'], data: Record<string, unknown>) {
  await payload.update({ collection: 'pages', id, data: data as never, depth: 0, overrideAccess: true, req })
}

/** Replace the intro block's text on the gabrielvaldivia.com Home when it is still `from`. */
async function swapIntro(payload: Payload, req: PayloadRequest, from: string, to: unknown) {
  const home = await findPage(payload, req, 'home')
  const sections = (home?.sections || []) as Section[]
  const index = sections.findIndex((section) => section.blockType === 'intro')
  if (!home || index < 0 || plainText(sections[index].text) !== from) return
  await updatePage(payload, req, home.id, {
    sections: sections.map((section, i) => (i === index ? { ...section, text: to } : section)),
  })
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const about = await findPage(payload, req, 'about')
  const aboutSections = (about?.aboutSections || []) as Section[]
  const bioIndex = aboutSections.findIndex((section) => section.blockType === 'aboutBioSection')

  if (about && bioIndex >= 0 && aboutSections[bioIndex].title === OLD_ABOUT_HEADING) {
    // valdivia.works keeps the pitch, talks, interviews and patents it shows today.
    if (!(await getStudioAboutSections(payload, req)).length) {
      await payload.updateGlobal({
        slug: 'valdivia-works-about' as never,
        data: { sections: aboutSections } as never,
        depth: 0,
        overrideAccess: true,
        req,
      })
    }
    await updatePage(payload, req, about.id, {
      aboutSections: aboutSections.map((section, i) => (
        i === bioIndex ? { ...section, title: NEW_ABOUT_HEADING, bio: NEW_ABOUT_BIO } : section
      )),
    })
  }

  await swapIntro(payload, req, OLD_INTRO, NEW_INTRO)
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await swapIntro(payload, req, plainText(NEW_INTRO), richText([
    text('I’m Gabriel, a designer with two decades of experience building products. These days I help early-stage startups through '),
    link('Valdivia Works', 'https://valdivia.works'),
    text('.'),
  ]))

  // The earlier bio survives in the Valdivia Works About copy; Valdivia Works About itself is left as it is.
  const about = await findPage(payload, req, 'about')
  const aboutSections = (about?.aboutSections || []) as Section[]
  const bioIndex = aboutSections.findIndex((section) => section.blockType === 'aboutBioSection')
  const studioBio = (await getStudioAboutSections(payload, req)).find((section) => section.blockType === 'aboutBioSection')
  if (!about || bioIndex < 0 || aboutSections[bioIndex].title !== NEW_ABOUT_HEADING || !studioBio) return
  await updatePage(payload, req, about.id, {
    aboutSections: aboutSections.map((section, i) => (
      i === bioIndex ? { ...section, title: studioBio.title ?? null, bio: studioBio.bio ?? null } : section
    )),
  })
}
