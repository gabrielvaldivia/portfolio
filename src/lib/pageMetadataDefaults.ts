import type { Metadata } from 'next'
import { getSiteSettings } from './queries'
import { getStudioSettings } from './studioContent'
import { forStudio } from './studioMetadata'

/**
 * A page's openGraph replaces the layout's whole object, so pages without
 * their own image would lose the site's default share image and name.
 */
export async function withSiteSocialDefaults(metadata: Metadata): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null) as {
    siteName?: string | null
    siteTitle?: string | null
    socialImage?: { url?: string | null } | null
  } | null
  const defaultImage = settings?.socialImage?.url || undefined
  const siteName = settings?.siteName || settings?.siteTitle || undefined
  const { openGraph, twitter } = metadata

  return {
    ...metadata,
    ...(openGraph ? {
      openGraph: {
        ...(siteName ? { siteName } : {}),
        ...(defaultImage ? { images: [{ url: defaultImage }] } : {}),
        ...openGraph,
      },
    } : {}),
    ...(twitter ? {
      twitter: {
        ...(defaultImage ? { images: [defaultImage] } : {}),
        ...twitter,
      },
    } : {}),
  }
}

type ImageItem = string | URL | { url?: string | URL | null }

function imageURL(image: ImageItem) {
  return typeof image === 'string' || image instanceof URL ? String(image) : image?.url ? String(image.url) : undefined
}

/**
 * Metadata written for gabrielvaldivia.com, made ready for valdivia.works: the
 * studio name, and its share image wherever the page would otherwise use
 * gabrielvaldivia.com's default one.
 */
export async function studioMetadata(
  metadata: Metadata | Promise<Metadata>,
  options?: Parameters<typeof forStudio>[1],
): Promise<Metadata> {
  const [resolved, settings, studio] = await Promise.all([
    metadata,
    getSiteSettings().catch(() => null) as Promise<{ socialImage?: { url?: string | null } | null } | null>,
    getStudioSettings(),
  ])
  const rebranded = forStudio(resolved, options)
  const studioImage = studio?.socialImage && typeof studio.socialImage === 'object' ? studio.socialImage.url : undefined
  if (!studioImage) return rebranded

  const personalImage = settings?.socialImage?.url || undefined
  const usesDefault = (images: unknown) => {
    const list = (Array.isArray(images) ? images : images ? [images] : []) as ImageItem[]
    return list.length === 0 || list.every((image) => imageURL(image) === personalImage)
  }
  const { openGraph, twitter } = rebranded
  return {
    ...rebranded,
    ...(openGraph && usesDefault(openGraph.images) ? { openGraph: { ...openGraph, images: [{ url: studioImage }] } } : {}),
    ...(twitter && usesDefault(twitter.images) ? { twitter: { ...twitter, images: [studioImage] } } : {}),
  }
}
