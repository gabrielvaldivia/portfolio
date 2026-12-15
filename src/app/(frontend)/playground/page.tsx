import { PlaygroundPage } from '@/components/site-pages/PlaygroundPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getPageBySlug } from '@/lib/queries'
import { PERSONAL_SITE } from '@/lib/sites'
import type { Metadata } from 'next'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('playground')

  return withSiteSocialDefaults(buildPageMetadata(page, {
    fallbackTitle: 'Playground',
    fallbackDescription: 'Side projects and experiments',
    canonicalPath: '/playground',
  }))
}

export default function Page() {
  return <PlaygroundPage site={PERSONAL_SITE} />
}
