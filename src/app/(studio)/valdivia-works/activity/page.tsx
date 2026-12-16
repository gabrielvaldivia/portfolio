import { ActivityPage } from '@/components/site-pages/ActivityPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { studioMetadata, withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 0

export function generateMetadata() {
  return studioMetadata(withSiteSocialDefaults(buildPageMetadata(null, {
    fallbackTitle: 'Activity',
    fallbackDescription: 'Recent likes on the work of Valdivia Works.',
    canonicalPath: '/activity',
  })))
}

/** Activity from gabrielvaldivia.com, limited to the work and linked from the footer. */
export default function Page() {
  return <ActivityPage site={STUDIO_SITE} />
}
