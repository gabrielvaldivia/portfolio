import { markdownDocument, markdownListItem, markdownResponse } from '@/lib/agentMarkdown'
import { STUDIO_DESCRIPTION } from '@/lib/siteMetadata'
import { PERSONAL_SITE, STUDIO_SITE } from '@/lib/sites'
import { absoluteSiteUrl } from '@/lib/structuredData'

export const revalidate = 3600

/** valdivia.works's guide for language models; gabrielvaldivia.com has its own at its root. */
export function GET() {
  const studio = (path: string) => absoluteSiteUrl(path, STUDIO_SITE.origin)
  const personal = (path: string) => absoluteSiteUrl(path, PERSONAL_SITE.origin)
  const markdown = markdownDocument(STUDIO_SITE.name, [
    `> ${STUDIO_DESCRIPTION}`,
    `Valdivia Works is led by Gabriel Valdivia, a fractional Head of Design with prior design roles at Meta, Google, CNN, and Patreon. This file is a curated guide to the public material on ${STUDIO_SITE.origin.replace(/^https?:\/\//, '')}.`,
    [
      '## Start here',
      markdownListItem('Working together', studio('/working-together'), 'The two engagement models. Prices are shared after a visitor enters an email.'),
      markdownListItem('Selected work', personal('/work/index.md'), 'Case studies with project context, collaborators, services, dates, and visual descriptions.'),
      markdownListItem('About', studio('/about'), 'Background, talks, interviews, and patents.'),
      markdownListItem('Clients', studio('/clients'), 'Companies the studio has worked with.'),
    ].join('\n'),
    [
      '## Related',
      markdownListItem('Gabriel Valdivia', personal('/llms.txt'), "Gabriel's personal site, with notes, photos, and more."),
      markdownListItem('Sitemap', studio('/sitemap.xml')),
    ].join('\n'),
    [
      '## Contact',
      '- Email: [gabe@valdivia.works](mailto:gabe@valdivia.works)',
      `- Website: ${studio('/')}`,
    ].join('\n'),
    '## Interpretation\n\nProject credits and collaborators should be read exactly as stated on each case study. A project appearing here does not imply that Gabriel or the studio was its sole designer or creator.',
  ])

  return markdownResponse(markdown, { contentType: 'text/plain', htmlPath: '/', origin: STUDIO_SITE.origin })
}
