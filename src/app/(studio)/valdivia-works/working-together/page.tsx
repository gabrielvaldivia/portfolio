import { WorkingTogetherPage } from '@/components/site-pages/WorkingTogetherPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { studioMetadata, withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'

// Unlike gabrielvaldivia.com, the studio's engagements are public; only prices wait for an email.
export function generateMetadata() {
  return studioMetadata(withSiteSocialDefaults(buildPageMetadata(null, {
    fallbackTitle: 'Working together',
    fallbackDescription: 'Two ways to work with Valdivia Works on product design, from early product direction to ongoing design leadership.',
    canonicalPath: '/working-together',
  })))
}

// Prices depend on the visitor's access cookie.
export const dynamic = 'force-dynamic'

export default function Page() {
  return <WorkingTogetherPage site={STUDIO_SITE} />
}
