
import { Container } from '@/components/Container'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RichText } from '@/components/RichText'
import { getSideProjectBySlug, getSideProjectSlugs } from '@/lib/queries'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { FitText } from '@/components/FitText'
import { buildProjectMetadata } from '@/lib/projectMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'

export const revalidate = 3600

export async function generateStaticParams() {
  try {
    const slugs = await getSideProjectSlugs()
    return slugs.map((slug) => ({ slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = await getSideProjectBySlug(slug)
  if (!project) return {}
  const canonicalPath = `/playground/${encodeURIComponent(slug)}`
  return withSiteSocialDefaults(buildProjectMetadata({
    ...project,
    // The full write-up says what the project is; the short tagline alone is too thin for search results.
    description: project.richDescription || project.description,
  }, { canonicalPath }))
}


export default async function SideProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = await getSideProjectBySlug(slug) as any
  if (!project) notFound()
  const contentBlocks = project.content as any[]

  return (
    <>

      <article data-project-page>
        <Container>
          <div className="pb-20">
            <h1 className="text-[34px] tablet:hidden">{project.title}</h1>
            <div className="hidden tablet:block">
              <FitText className="font-heading" maxSize={200}>
                {project.title}
              </FitText>
            </div>
          </div>
          <div className="flex flex-col gap-20">
            <div className="flex flex-col gap-10">
              <div className="max-w-[600px]">
                {project.richDescription ? (
                  <RichText data={project.richDescription} />
                ) : project.description ? (
                  <p className="text-body">{project.description}</p>
                ) : null}
                {project.year && (
                  <p style={{ marginTop: 20 }}>
                    <span className="text-text-muted">{project.year}</span>
                    {(project.collaborators as any[])?.length > 0 && (
                      <>
                        <span className="text-text-muted"> · In collaboration with </span>
                        {(project.collaborators as any[]).map((c: any, i: number, arr: any[]) => {
                          const name = typeof c === 'object' ? c.name : c
                          const linkedin = typeof c === 'object' ? c.linkedIn : null
                          const separator = i === 0 ? '' : i === arr.length - 1 ? ' and ' : ', '
                          return (
                            <span key={i}>
                              {separator && <span className="text-text-muted">{separator}</span>}
                              {linkedin ? <a href={linkedin} target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-text-strong hover:underline underline-offset-[3px] transition-all">{name}</a> : <span className="text-text-muted">{name}</span>}
                            </span>
                          )
                        })}
                        <span className="text-text-muted">.</span>
                      </>
                    )}
                  </p>
                )}
              </div>

              {(project.links as any[])?.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {(project.links as any[]).map((link: any, i: number) => (
                    <a
                      key={i}
                      href={link.url}
                      target={link.url.startsWith('/') ? undefined : '_blank'}
                      rel={link.url.startsWith('/') ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-content hover:opacity-80 transition-opacity font-medium"
                      style={{ color: 'var(--color-inverse)' }}
                    >
                      {link.label}
                      {!link.url.startsWith('/') && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M17 7H9M17 7V15" /></svg>
                      )}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <RenderBlocks blocks={contentBlocks} likeNamespace={`side-project:${slug}`} />
          </div>
        </Container>

        <div className="h-20" />
      </article>
    </>
  )
}
