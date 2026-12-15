import { AboutListPage } from '@/components/PersonalListPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import type { Metadata } from 'next'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return withSiteSocialDefaults(buildPageMetadata(null, {
    fallbackTitle: 'Interviews',
    fallbackDescription: 'Interviews with Gabriel Valdivia about fractional design work and designing products from zero to one.',
    canonicalPath: '/interviews',
  }))
}

export default function Page() {
  return <AboutListPage list="interviews" />
}
