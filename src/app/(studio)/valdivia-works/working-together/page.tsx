import { WorkingTogetherPage } from '@/components/site-pages/WorkingTogetherPage'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { studioMetadata, withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'

export function generateMetadata() {
  return studioMetadata(withSiteSocialDefaults(buildPageMetadata(null, {
    fallbackTitle: 'Working together',
    fallbackDescription: 'Two ways to work with Valdivia Works on product design, from early product direction to ongoing design leadership.',
    canonicalPath: '/working-together',
  })))
}

export const revalidate = 3600

export default function Page() {
  return <WorkingTogetherPage />
}
