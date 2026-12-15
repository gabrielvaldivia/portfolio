import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// Drops the intro's closing sentence on the gabrielvaldivia.com Home, only while
// the intro is still the text 20261215_230000 wrote. No schema change.

type Section = { blockType: string; text?: unknown; [key: string]: unknown }
type Args = MigrateUpArgs | MigrateDownArgs

const LEAD = 'Gabriel Valdivia is a designer and the founder of '
const CLOSING = ' He also writes notes and builds side projects.'
const SHORT = `${LEAD}Valdivia Works, an independent design practice for early-stage startups.`

function plainText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const node = value as { text?: unknown; root?: unknown; children?: unknown[] }
  if (typeof node.text === 'string') return node.text
  if (node.root) return plainText(node.root)
  return Array.isArray(node.children) ? node.children.map(plainText).join('') : ''
}

function intro(closing: string) {
  const text = (value: string) => ({ mode: 'normal', text: value, type: 'text', style: '', detail: 0, format: 0, version: 1 })
  return {
    root: {
      type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
      children: [{
        type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textStyle: '', textFormat: 0,
        children: [
          text(LEAD),
          {
            type: 'link', format: '', indent: 0, version: 3, direction: 'ltr',
            fields: { url: 'https://valdivia.works', newTab: false, linkType: 'custom' },
            children: [text('Valdivia Works')],
          },
          text(`, an independent design practice for early-stage startups.${closing}`),
        ],
      }],
    },
  }
}

async function swapIntro({ payload, req }: Args, from: string, to: unknown) {
  const home = (await payload.find({
    collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1, overrideAccess: true, req,
  })).docs[0] as unknown as { id: number; sections?: Section[] | null } | undefined
  const sections = home?.sections || []
  const index = sections.findIndex((section) => section.blockType === 'intro')
  if (!home || index < 0 || plainText(sections[index].text) !== from) return
  await payload.update({
    collection: 'pages',
    id: home.id,
    data: { sections: sections.map((section, i) => (i === index ? { ...section, text: to } : section)) } as never,
    depth: 0,
    overrideAccess: true,
    req,
  })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await swapIntro(args, SHORT + CLOSING, intro(''))
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await swapIntro(args, SHORT, intro(CLOSING))
}
