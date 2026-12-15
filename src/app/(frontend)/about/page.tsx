import type { Metadata } from 'next'
import { AboutPage } from '@/components/site-pages/AboutPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getPageBySlug } from '@/lib/queries'
import { PERSONAL_SITE } from '@/lib/sites'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('about')

  return withSiteSocialDefaults(buildPageMetadata(page, {
    fallbackTitle: 'About',
    fallbackDescription: 'Gabriel Valdivia is a fractional Head of Design for early-stage startups, with experience at Meta, Google, CNN, and Patreon.',
    canonicalPath: '/about',
    markdownPath: '/about.md',
  }))
}

export const revalidate = 3600

export default function Page() {
  return <AboutPage site={PERSONAL_SITE} />
}
