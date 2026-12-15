import { SITE_ORIGIN } from './siteMetadata'

/**
 * One app serves two sites: gabrielvaldivia.com, and the Valdivia Works studio
 * at valdivia.works. Studio pages live under STUDIO_PATH_PREFIX, which
 * next.config.ts rewrites to when a request arrives on a studio host, so the
 * prefix never appears in a visitor's address bar.
 */
export type SiteKey = 'personal' | 'studio'

export type Site = {
  key: SiteKey
  /** Shown in the header, page titles and share cards. */
  name: string
  /** Canonical origin, without a trailing slash. */
  origin: string
}

export const STUDIO_PATH_PREFIX = '/valdivia-works'

export const STUDIO_ORIGIN = (process.env.NEXT_PUBLIC_STUDIO_URL || 'https://valdivia.works').replace(/\/+$/, '')

/**
 * Hosts that serve the studio, as a regular expression for next.config `has`
 * conditions. valdivia.localhost lets `next dev` preview the studio locally.
 * The group keeps Next's ^…$ anchors around every alternative.
 */
export const STUDIO_HOST_PATTERN = '(?:(?:www\\.)?valdivia\\.works|valdivia\\.localhost)'

export const PERSONAL_SITE: Site = {
  key: 'personal',
  name: 'Gabriel Valdivia',
  origin: SITE_ORIGIN.replace(/\/+$/, ''),
}

export const STUDIO_SITE: Site = {
  key: 'studio',
  name: 'Valdivia Works',
  origin: STUDIO_ORIGIN,
}

const studioHostExpression = new RegExp(`^${STUDIO_HOST_PATTERN}$`)

export function isStudioHost(host?: string | null) {
  const hostname = host?.split(':', 1)[0].toLowerCase()
  return Boolean(hostname && studioHostExpression.test(hostname))
}

/**
 * The pathname a visitor sees. A prerendered studio page renders on the server
 * under its internal /valdivia-works path, while the browser shows the path
 * without it; reading both through this keeps server and client in agreement.
 */
export function toVisiblePathname(pathname: string) {
  if (pathname === STUDIO_PATH_PREFIX) return '/'
  if (pathname.startsWith(`${STUDIO_PATH_PREFIX}/`)) return pathname.slice(STUDIO_PATH_PREFIX.length)
  return pathname
}
