import { ProjectPage, projectPageMetadata, projectStaticParams } from '@/components/site-pages/ProjectPage'
import { studioMetadata } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 3600

export const generateStaticParams = projectStaticParams

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return studioMetadata(projectPageMetadata((await params).slug))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ProjectPage site={STUDIO_SITE} slug={(await params).slug} />
}
