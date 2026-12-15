import type { ReactNode } from 'react'
import { EventList } from '@/components/EventList'
import { ReadingColumn } from '@/components/ReadingColumn'
import { getPageBySlug } from '@/lib/queries'
import { aboutList } from '@/lib/yearList'

/** gabrielvaldivia.com's Playground, Talks and Interviews: a title, then the list, without the site footer. */
export function PersonalListPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section data-no-footer className="pb-20 desktop:pt-12">
      <ReadingColumn>
        <h1 className="page-title pb-10 tablet:pb-12">{title}</h1>
        {children}
      </ReadingColumn>
    </section>
  )
}

/** Talks or Interviews, as entered on the About page. */
export async function AboutListPage({ list }: { list: 'talks' | 'interviews' }) {
  const about = await getPageBySlug('about') as { aboutSections?: Parameters<typeof aboutList>[0] | null } | null
  const { title, items } = aboutList(about?.aboutSections || [], list)
  return <PersonalListPage title={title}><EventList items={items} /></PersonalListPage>
}
