import type { Metadata } from 'next'
import { HomePage } from '@/components/site-pages/HomePage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getHomePage } from '@/lib/queries'
import { SITE_DESCRIPTION, SITE_TAGLINE } from '@/lib/siteMetadata'
import { PERSONAL_SITE } from '@/lib/sites'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getHomePage()).docs[0] as { meta?: { title?: string | null; description?: string | null } | null } | undefined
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
  return <HomePage site={PERSONAL_SITE} />
}
