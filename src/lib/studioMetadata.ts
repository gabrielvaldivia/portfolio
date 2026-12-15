import type { Metadata } from 'next'
import { PERSONAL_SITE, STUDIO_SITE } from './sites'

const PERSONAL_TITLE_SUFFIX = new RegExp(`\\s+(?:—|\\|)\\s+${PERSONAL_SITE.name}$`)

function rebrandTitle<T>(title: T): T {
  if (typeof title !== 'string') return title
  if (title === PERSONAL_SITE.name) return STUDIO_SITE.name as T
  return title.replace(PERSONAL_TITLE_SUFFIX, ` — ${STUDIO_SITE.name}`) as T
}

/**
 * Page metadata written for gabrielvaldivia.com, as valdivia.works shows it:
 * titles and share cards carry the studio name. Canonical paths are relative,
 * so the studio layout's metadataBase already points them at valdivia.works.
 * Markdown copies describe gabrielvaldivia.com pages; drop them unless asked.
 */
export function forStudio(metadata: Metadata, { keepMarkdown = false }: { keepMarkdown?: boolean } = {}): Metadata {
  const { alternates, openGraph, twitter } = metadata
  const types = keepMarkdown ? alternates?.types : undefined

  return {
    ...metadata,
    title: rebrandTitle(metadata.title),
    ...(alternates ? {
      alternates: {
        ...alternates,
        types: types || undefined,
      },
    } : {}),
    ...(openGraph ? {
      openGraph: { ...openGraph, title: rebrandTitle(openGraph.title), siteName: STUDIO_SITE.name },
    } : {}),
    ...(twitter ? { twitter: { ...twitter, title: rebrandTitle(twitter.title) } } : {}),
  }
}
