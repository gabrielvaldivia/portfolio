import { cache } from 'react'
import { getPayload } from './payload'
import { getHomePage, getPageBySlug } from './queries'

type MetaImage = { url?: string | null; width?: number | null; height?: number | null; alt?: string | null }

export type StudioPageMeta = {
  title?: string | null
  description?: string | null
  image?: number | string | MetaImage | null
}

/** The valdivia.works Home or About global. */
export type StudioPageContent = {
  sections?: unknown[] | null
  meta?: StudioPageMeta | null
}

export type StudioSettings = {
  siteTitle?: string | null
  siteDescription?: string | null
  socialImage?: MetaImage | number | null
}

type StudioGlobalSlug = 'valdivia-works-home' | 'valdivia-works-about' | 'valdivia-works'

/**
 * A Valdivia Works global, or null when it cannot be read (for example on a
 * database whose migration has not run yet). The studio then shows the
 * gabrielvaldivia.com pages and defaults instead of failing.
 */
async function readStudioGlobal<T>(slug: StudioGlobalSlug, depth: number): Promise<T | null> {
  try {
    const payload = await getPayload()
    return await payload.findGlobal({ slug, depth }) as unknown as T | null
  } catch (error) {
    // Before the migration runs, every studio page would repeat a long query error.
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error
    console.error(`Valdivia Works ${slug} unavailable; using gabrielvaldivia.com content:`, cause instanceof Error ? cause.message : cause)
    return null
  }
}

// Hero slides need depth 3, as on the gabrielvaldivia.com Home page.
export const getStudioHome = cache(() => readStudioGlobal<StudioPageContent>('valdivia-works-home', 3))
export const getStudioAbout = cache(() => readStudioGlobal<StudioPageContent>('valdivia-works-about', 3))
export const getStudioSettings = cache(() => readStudioGlobal<StudioSettings>('valdivia-works', 1))

function hasItems(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0
}

/** The studio Home: its own sections, or the gabrielvaldivia.com Home ones while it has none. */
export async function getStudioHomePage() {
  const [studio, personal] = await Promise.all([getStudioHome(), getHomePage()])
  const personalPage = personal.docs[0]
  const sections = hasItems(studio?.sections) ? studio.sections : personalPage?.sections || []
  return { docs: [{ ...personalPage, sections, meta: studio?.meta || null }] }
}

/** The studio About, with the same fallback, plus the Home page its portraits come from. */
export async function getStudioAboutPages() {
  const [studio, personalAbout, homePage] = await Promise.all([
    getStudioAbout(),
    getPageBySlug('about'),
    getStudioHomePage(),
  ])
  const aboutSections = hasItems(studio?.sections) ? studio.sections : personalAbout?.aboutSections || []
  return {
    aboutPage: { ...personalAbout, aboutSections, meta: studio?.meta || null },
    homePage: homePage.docs[0],
  }
}
