
import { Container } from '@/components/Container'
import { FitText } from '@/components/FitText'
import { PersonalListPage } from '@/components/PersonalListPage'
import { YearList } from '@/components/YearList'
import { getSideProjects } from '@/lib/queries'
import type { Site } from '@/lib/sites'

/** Both sites list the same projects: gabrielvaldivia.com in the column notes are read in, valdivia.works across the page. */
export async function PlaygroundPage({ site }: { site: Site }) {
  const { docs: projects } = await getSideProjects()
  const items = (projects as any[]).map((project) => ({
    id: String(project.id),
    title: project.title,
    href: project.slug ? `/playground/${project.slug}` : null,
    description: project.description,
    year: project.year ? String(project.year) : null,
  }))

  if (site.key === 'personal') {
    return (
      <PersonalListPage title="Playground">
        <div className="note-body-list"><YearList items={items} /></div>
      </PersonalListPage>
    )
  }

  return (
    <section className="pb-20">
      <Container>
        <div className="pb-20">
          <h1 className="text-[34px] tablet:hidden">Playground</h1>
          <div className="hidden tablet:block">
            <FitText className="font-heading" maxSize={120}>Playground</FitText>
          </div>
        </div>
        <YearList items={items} />
      </Container>
    </section>
  )
}
