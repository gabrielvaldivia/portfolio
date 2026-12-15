import type { Metadata } from 'next'
import { PersonalHomePage } from '@/components/site-pages/PersonalHomePage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getPageBySlug } from '@/lib/queries'
import { SITE_DESCRIPTION, SITE_TAGLINE } from '@/lib/siteMetadata'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('home')
  const meta = page?.meta
  // A description that only repeats the title gives search results nothing new to show.
  const description = meta?.description && meta.description.trim() !== meta.title?.trim()
    ? meta.description
    : SITE_DESCRIPTION

  return withSiteSocialDefaults(buildPageMetadata({ ...page, meta: { ...meta, description } }, {
    fallbackTitle: SITE_TAGLINE.replace(/\.$/, ''),
    fallbackDescription: SITE_DESCRIPTION,
    canonicalPath: '/',
  }))
}

export default function Page() {
  return <PersonalHomePage />
}
