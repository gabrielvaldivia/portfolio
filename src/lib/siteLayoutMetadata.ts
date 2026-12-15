import type { Metadata } from 'next'
import { getSiteSettings } from '@/lib/queries'
import { SITE_ORIGIN, SITE_TAGLINE, STUDIO_DESCRIPTION } from '@/lib/siteMetadata'
import { PERSONAL_SITE, STUDIO_SITE } from '@/lib/sites'
import { getStudioSettings } from '@/lib/studioContent'

/** Site-wide metadata shared by every root layout. */
export async function generateSiteMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings() as any
  const title = settings?.siteTitle || 'Gabriel Valdivia'
  const description = settings?.siteDescription || SITE_TAGLINE
  return {
    title,
    description,
    metadataBase: new URL(settings?.canonicalUrl || SITE_ORIGIN),
    authors: [{ name: 'Gabriel Valdivia', url: '/about' }],
    creator: 'Gabriel Valdivia',
    publisher: 'Gabriel Valdivia',
    ...(settings?.noIndex ? { robots: { index: false, follow: false } } : {}),
    icons: {
      icon: settings?.favicon?.url || undefined,
      apple: settings?.appleTouchIcon?.url || undefined,
    },
    openGraph: {
      title,
      siteName: settings?.siteName || title,
      description,
      images: settings?.socialImage?.url ? [{ url: settings.socialImage.url }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: settings?.socialImage?.url ? [settings.socialImage.url] : undefined,
    },
  }
}

/**
 * The Valdivia Works logo, in public/. The SVG follows the color scheme; the PNGs are
 * for browsers that don't take one, and for home screens, which round it themselves.
 */
const STUDIO_ICONS: Metadata['icons'] = {
  icon: [
    { url: '/valdivia-works-icon-32.png', type: 'image/png', sizes: '32x32' },
    { url: '/valdivia-works-icon.svg', type: 'image/svg+xml' },
  ],
  apple: { url: '/valdivia-works-touch-icon.png', sizes: '180x180' },
}

/** valdivia.works: its own name, description, address and icons. */
export async function generateStudioSiteMetadata(): Promise<Metadata> {
  const [settings, studio] = await Promise.all([getSiteSettings() as Promise<any>, getStudioSettings()])
  const title = studio?.siteTitle || STUDIO_SITE.name
  const description = studio?.siteDescription || STUDIO_DESCRIPTION
  const studioImage = studio?.socialImage && typeof studio.socialImage === 'object' ? studio.socialImage.url : undefined
  const socialImage = studioImage || settings?.socialImage?.url || undefined
  return {
    title,
    description,
    metadataBase: new URL(STUDIO_SITE.origin),
    authors: [{ name: 'Gabriel Valdivia', url: `${PERSONAL_SITE.origin}/about` }],
    creator: 'Gabriel Valdivia',
    publisher: STUDIO_SITE.name,
    icons: STUDIO_ICONS,
    openGraph: {
      title,
      siteName: title,
      description,
      images: socialImage ? [{ url: socialImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: socialImage ? [socialImage] : undefined,
    },
  }
}
