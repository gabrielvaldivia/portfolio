import { WorkIndexPage, workIndexMetadata } from '@/components/site-pages/WorkIndexPage'
import { PERSONAL_SITE } from '@/lib/sites'

export const generateMetadata = workIndexMetadata

export const revalidate = 3600

export default function Page() {
  return <WorkIndexPage site={PERSONAL_SITE} />
}
