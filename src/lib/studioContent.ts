import { cache } from 'react'
import { getPayload } from './payload'
import { getHomePage, getPageBySlug } from './queries'

type MetaImage = { url?: string | null; width?: number | null; height?: number | null; alt?: string | null }

export type StudioPageMeta = {
  title?: string | null
  description?: string | null
  image?: number | string | MetaImage | null
}

export type StudioContent = {
  homeSections?: unknown[] | null
  homeMeta?: StudioPageMeta | null
  aboutSections?: unknown[] | null
  aboutMeta?: StudioPageMeta | null
  siteTitle?: string | null
  siteDescription?: string | null
  socialImage?: MetaImage | number | null
}

/**
 * The Valdivia Works global, or null when it cannot be read (for example on a
 * database whose migration has not run yet). The studio then shows the
 * gabrielvaldivia.com pages instead of failing.
 */
export const getStudioContent = cache(async function getStudioContent(): Promise<StudioContent | null> {
  try {
    const payload = await getPayload()
    // Hero slides need depth 3, as on the gabrielvaldivia.com Home page.
    return await payload.findGlobal({ slug: 'valdivia-works', depth: 3 }) as unknown as StudioContent | null
  } catch (error) {
    // Before the migration runs, every studio page would repeat a long query error.
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error
    console.error('Valdivia Works content unavailable; showing gabrielvaldivia.com pages:', cause instanceof Error ? cause.message : cause)
    return null
  }
})

function hasItems(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0
}

/** The studio Home: its own sections, or the gabrielvaldivia.com Home ones while it has none. */
export async function getStudioHomePage() {
  const [studio, personal] = await Promise.all([getStudioContent(), getHomePage()])
  const personalPage = personal.docs[0]
  const sections = hasItems(studio?.homeSections) ? studio.homeSections : personalPage?.sections || []
  return { docs: [{ ...personalPage, sections, meta: studio?.homeMeta || null }] }
}

/** The studio About, with the same fallback, plus the Home page its portraits come from. */
export async function getStudioAboutPages() {
  const [studio, personalAbout, homePage] = await Promise.all([
    getStudioContent(),
    getPageBySlug('about'),
    getStudioHomePage(),
  ])
  const aboutSections = hasItems(studio?.aboutSections) ? studio.aboutSections : personalAbout?.aboutSections || []
  return {
    aboutPage: { ...personalAbout, aboutSections, meta: studio?.aboutMeta || null },
    homePage: homePage.docs[0],
  }
}
