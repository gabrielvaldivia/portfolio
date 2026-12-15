import { EventListPage } from '@/components/PersonalListPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getPageBySlug } from '@/lib/queries'
import type { Metadata } from 'next'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return withSiteSocialDefaults(buildPageMetadata(await getPageBySlug('talks'), {
    fallbackTitle: 'Talks',
    fallbackDescription: 'Talks by Gabriel Valdivia at Config, Front Conference, JAM Conf and other design events.',
    canonicalPath: '/talks',
  }))
}

export default function Page() {
  return <EventListPage list="talks" fallbackTitle="Talks" />
}
