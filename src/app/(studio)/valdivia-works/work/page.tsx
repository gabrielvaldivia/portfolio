import { WorkIndexPage, workIndexMetadata } from '@/components/site-pages/WorkIndexPage'
import { studioMetadata } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 3600

export function generateMetadata() {
  return studioMetadata(workIndexMetadata())
}

export default function Page() {
  return <WorkIndexPage site={STUDIO_SITE} />
}
