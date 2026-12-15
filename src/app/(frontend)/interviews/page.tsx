import { EventListPage } from '@/components/PersonalListPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getPageBySlug } from '@/lib/queries'
import type { Metadata } from 'next'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return withSiteSocialDefaults(buildPageMetadata(await getPageBySlug('interviews'), {
    fallbackTitle: 'Interviews',
    fallbackDescription: 'Interviews with Gabriel Valdivia about fractional design work and designing products from zero to one.',
    canonicalPath: '/interviews',
  }))
}

export default function Page() {
  return <EventListPage list="interviews" fallbackTitle="Interviews" />
}
