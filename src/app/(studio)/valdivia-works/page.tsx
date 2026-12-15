import type { Metadata } from 'next'
import { HomePage } from '@/components/site-pages/HomePage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { studioMetadata, withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { STUDIO_DESCRIPTION } from '@/lib/siteMetadata'
import { STUDIO_SITE } from '@/lib/sites'
import { getStudioHome, getStudioSettings } from '@/lib/studioContent'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getStudioHome(), getStudioSettings()])
  return studioMetadata(withSiteSocialDefaults(buildPageMetadata({ meta: home?.meta }, {
    fallbackTitle: settings?.siteTitle || STUDIO_SITE.name,
    fallbackDescription: settings?.siteDescription || STUDIO_DESCRIPTION,
    appendSiteName: false,
    canonicalPath: '/',
  })))
}

export default function Page() {
  return <HomePage site={STUDIO_SITE} />
}
