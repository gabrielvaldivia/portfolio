import { PERSONAL_SITE, STUDIO_HOST_PATTERN, STUDIO_ORIGIN, STUDIO_PATH_PREFIX, type Site } from './sites'

/** Next.js custom-route shapes, kept local so next.config.ts can import this file. */
type RouteCondition = { type: 'host'; value: string }
type Redirect = { source: string; destination: string; permanent: boolean; has?: RouteCondition[]; missing?: RouteCondition[] }
type Rewrite = { source: string; destination: string; has?: RouteCondition[] }

const onStudio: RouteCondition[] = [{ type: 'host', value: STUDIO_HOST_PATTERN }]

/**
 * Sections that belong to gabrielvaldivia.com only. On valdivia.works they
 * send visitors to the same address there.
 */
export const PERSONAL_ONLY_PATHS = [
  '/notes',
  '/photos',
  '/photo',
  '/people',
  '/talks',
  '/interviews',
  '/timeline',
  '/chat',
  '/credits',
  '/design-system',
  '/changelog',
  '/admin',
] as const

/**
 * Sections that belong to valdivia.works only. On gabrielvaldivia.com they
 * send visitors to the same address there, and the menu leaves them out.
 */
export const STUDIO_ONLY_PATHS = ['/clients', '/working-together'] as const

/** Earlier addresses of the Working together page. */
const WORKING_TOGETHER_PATHS = ['/engagement-models', '/pricing'] as const

function matchesSection(paths: readonly string[], pathname: string) {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

export function isPersonalOnlyPath(pathname: string) {
  return matchesSection(PERSONAL_ONLY_PATHS, pathname)
}

export function isStudioOnlyPath(pathname: string) {
  return matchesSection(STUDIO_ONLY_PATHS, pathname)
}

/**
 * A link as the given site should show it: on valdivia.works, sections that live
 * on gabrielvaldivia.com are linked there instead of through a redirect, which
 * client-side navigation can't follow to another origin.
 */
export function hrefOnSite(href: string, site: Site) {
  return site.key === 'studio' && isPersonalOnlyPath(href) ? `${PERSONAL_SITE.origin}${href}` : href
}

export function studioRedirects(): Redirect[] {
  return [
    ...PERSONAL_ONLY_PATHS.flatMap((path) => [
      { source: path, destination: `${PERSONAL_SITE.origin}${path}`, permanent: false, has: onStudio },
      { source: `${path}/:path+`, destination: `${PERSONAL_SITE.origin}${path}/:path+`, permanent: false, has: onStudio },
    ]),
    ...STUDIO_ONLY_PATHS.map((path) => (
      { source: path, destination: `${STUDIO_ORIGIN}${path}`, permanent: false, missing: onStudio }
    )),
    ...WORKING_TOGETHER_PATHS.flatMap((path) => [
      { source: path, destination: '/working-together', permanent: true, has: onStudio },
      { source: path, destination: `${STUDIO_ORIGIN}/working-together`, permanent: true, missing: onStudio },
    ]),
    // The studio's About page became the Info section on its Home.
    { source: '/about', destination: '/#info', permanent: false, has: onStudio },
    // The studio's internal paths only make sense on its own domain.
    { source: STUDIO_PATH_PREFIX, destination: `${STUDIO_ORIGIN}/`, permanent: false, missing: onStudio },
    { source: `${STUDIO_PATH_PREFIX}/:path+`, destination: `${STUDIO_ORIGIN}/:path+`, permanent: false, missing: onStudio },
  ]
}

/**
 * Serve studio hosts from the /valdivia-works routes. API, admin, framework and
 * static file requests (anything with a dot) stay shared, except the few text
 * files each site answers for itself.
 */
export function studioRewrites(): Rewrite[] {
  return [
    { source: '/', destination: STUDIO_PATH_PREFIX, has: onStudio },
    ...['/robots.txt', '/sitemap.xml', '/llms.txt'].map((source) => ({
      source,
      destination: `${STUDIO_PATH_PREFIX}${source}`,
      has: onStudio,
    })),
    {
      source: '/:path((?!api(?:/|$)|_next(?:/|$)|admin(?:/|$)|oauth(?:/|$)|valdivia-works(?:/|$))[^.]+)',
      destination: `${STUDIO_PATH_PREFIX}/:path`,
      has: onStudio,
    },
  ]
}
