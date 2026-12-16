import { ActivityPage } from '@/components/site-pages/ActivityPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { studioMetadata, withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 0

export function generateMetadata() {
  return studioMetadata(withSiteSocialDefaults(buildPageMetadata(null, {
    fallbackTitle: 'Activity',
    fallbackDescription: 'Recent likes, highlights, and chats across the work, notes, and photos of Gabriel Valdivia and Valdivia Works.',
    canonicalPath: '/activity',
  })))
}

/** The same Activity as gabrielvaldivia.com, linked from the footer. */
export default function Page() {
  return <ActivityPage site={STUDIO_SITE} />
}
