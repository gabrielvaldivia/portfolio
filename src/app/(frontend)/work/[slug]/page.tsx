import type { Metadata } from 'next'
import { ProjectPage, projectPageMetadata, projectStaticParams } from '@/components/site-pages/ProjectPage'
import { PERSONAL_SITE } from '@/lib/sites'

export const revalidate = 3600

export const generateStaticParams = projectStaticParams

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return projectPageMetadata((await params).slug)
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ProjectPage site={PERSONAL_SITE} slug={(await params).slug} />
}
