import SideProjectPage, {
  generateMetadata as sideProjectMetadata,
  generateStaticParams as sideProjectStaticParams,
} from '@/app/(frontend)/playground/[slug]/page'
import { studioMetadata } from '@/lib/pageMetadataDefaults'

export const revalidate = 3600

export const generateStaticParams = sideProjectStaticParams

export function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  return studioMetadata(sideProjectMetadata(props))
}

export default SideProjectPage
