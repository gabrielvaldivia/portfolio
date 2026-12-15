import { AboutListPage } from '@/components/PersonalListPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import type { Metadata } from 'next'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return withSiteSocialDefaults(buildPageMetadata(null, {
    fallbackTitle: 'Talks',
    fallbackDescription: 'Talks by Gabriel Valdivia at Config, Front Conference, JAM Conf and other design events.',
    canonicalPath: '/talks',
  }))
}

export default function Page() {
  return <AboutListPage list="talks" />
}
