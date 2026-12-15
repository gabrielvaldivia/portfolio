import { cache } from 'react'
import { getPayload } from './payload'

type MetaImage = { url?: string | null; width?: number | null; height?: number | null; alt?: string | null }

export type StudioPageMeta = {
  title?: string | null
  description?: string | null
  image?: number | string | MetaImage | null
}

/** The valdivia.works Home global. */
export type StudioPageContent = {
  sections?: unknown[] | null
  meta?: StudioPageMeta | null
}

export type StudioSettings = {
  siteTitle?: string | null
  siteDescription?: string | null
  socialImage?: MetaImage | number | null
}

type StudioGlobalSlug = 'valdivia-works-home' | 'valdivia-works'

/**
 * A Valdivia Works global, or null when it cannot be read (for example on a
 * database whose migration has not run yet). The studio then shows the
 * defaults instead of failing.
 */
async function readStudioGlobal<T>(slug: StudioGlobalSlug, depth: number): Promise<T | null> {
  try {
    const payload = await getPayload()
    return await payload.findGlobal({ slug, depth }) as unknown as T | null
  } catch (error) {
    // Before the migration runs, every studio page would repeat a long query error.
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error
    console.error(`Valdivia Works ${slug} unavailable:`, cause instanceof Error ? cause.message : cause)
    return null
  }
}

// Hero slides need depth 3, as on the gabrielvaldivia.com Home page.
export const getStudioHome = cache(() => readStudioGlobal<StudioPageContent>('valdivia-works-home', 3))
export const getStudioSettings = cache(() => readStudioGlobal<StudioSettings>('valdivia-works', 1))

function hasItems(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0
}

/** The studio Home. gabrielvaldivia.com's Home is personal now, so it is no fallback. */
export async function getStudioHomePage() {
  const studio = await getStudioHome()
  return { docs: [{ sections: hasItems(studio?.sections) ? studio.sections : [], meta: studio?.meta || null }] }
}
