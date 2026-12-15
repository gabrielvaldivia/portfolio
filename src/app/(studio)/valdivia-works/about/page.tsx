import type { Metadata } from 'next'
import { AboutPage } from '@/components/site-pages/AboutPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { studioMetadata, withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'
import { getStudioContent } from '@/lib/studioContent'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const studio = await getStudioContent()
  return studioMetadata(withSiteSocialDefaults(buildPageMetadata({ meta: studio?.aboutMeta }, {
    fallbackTitle: 'About',
    fallbackDescription: 'Gabriel Valdivia is a fractional Head of Design for early-stage startups, with experience at Meta, Google, CNN, and Patreon.',
    canonicalPath: '/about',
  })))
}

export default function Page() {
  return <AboutPage site={STUDIO_SITE} />
}
