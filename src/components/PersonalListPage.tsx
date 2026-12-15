import { ReadingColumn } from '@/components/ReadingColumn'
import { YearList } from '@/components/YearList'
import { getPageBySlug } from '@/lib/queries'
import { aboutList, type YearListItem } from '@/lib/yearList'

/** gabrielvaldivia.com's Playground, Talks and Interviews: a title, then entries by year, without the site footer. */
export function PersonalListPage({ title, items }: { title: string; items: YearListItem[] }) {
  return (
    <section data-no-footer className="pb-20 desktop:pt-12">
      <ReadingColumn>
        <h1 className="page-title pb-4 tablet:pb-12">{title}</h1>
        <div className="note-body-list"><YearList items={items} /></div>
      </ReadingColumn>
    </section>
  )
}

/** Talks or Interviews, as entered on the About page. */
export async function AboutListPage({ list }: { list: 'talks' | 'interviews' }) {
  const about = await getPageBySlug('about') as { aboutSections?: Parameters<typeof aboutList>[0] | null } | null
  return <PersonalListPage {...aboutList(about?.aboutSections || [], list)} />
}
