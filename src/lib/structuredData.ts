import { PERSONAL_SITE, STUDIO_SITE } from './sites'
import { SITE_ORIGIN, SITE_JOB_TITLE, SITE_PROFILE_URLS, SITE_TAGLINE } from './siteMetadata'

type JsonLdNode = Record<string, unknown>

export const PERSON_ID_PATH = '/#gabriel-valdivia'
export const WEBSITE_ID_PATH = '/#website'

export function normalizeSiteOrigin(origin = SITE_ORIGIN) {
  return origin.replace(/\/$/, '')
}

export function absoluteSiteUrl(path = '/', origin = SITE_ORIGIN) {
  return new URL(path, `${normalizeSiteOrigin(origin)}/`).toString()
}

export function personReference(origin = SITE_ORIGIN) {
  return { '@id': absoluteSiteUrl(PERSON_ID_PATH, origin) }
}

export function websiteReference(origin = SITE_ORIGIN) {
  return { '@id': absoluteSiteUrl(WEBSITE_ID_PATH, origin) }
}

/** siteName names the WebSite node; the Person is always Gabriel. */
export function buildSiteStructuredData(nodes: JsonLdNode[], origin = SITE_ORIGIN, siteName = 'Gabriel Valdivia') {
  const normalizedOrigin = normalizeSiteOrigin(origin)
  const personId = absoluteSiteUrl(PERSON_ID_PATH, normalizedOrigin)
  const websiteId = absoluteSiteUrl(WEBSITE_ID_PATH, normalizedOrigin)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: 'Gabriel Valdivia',
        // valdivia.works has no About page.
        url: absoluteSiteUrl('/about', normalizedOrigin === STUDIO_SITE.origin ? PERSONAL_SITE.origin : normalizedOrigin),
        image: absoluteSiteUrl('/avatar.jpg', normalizedOrigin),
        description: SITE_TAGLINE,
        jobTitle: SITE_JOB_TITLE,
        knowsAbout: ['Product design', 'Design leadership', 'Startups', 'Early-stage product development', 'Brand design'],
        sameAs: SITE_PROFILE_URLS,
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: absoluteSiteUrl('/', normalizedOrigin),
        name: siteName,
        description: SITE_TAGLINE,
        inLanguage: 'en-US',
        creator: { '@id': personId },
      },
      ...nodes,
    ],
  }
}

export function compactJsonLdValues<T>(values: Array<T | null | undefined | false>): T[] {
  return values.filter((value): value is T => Boolean(value))
}
