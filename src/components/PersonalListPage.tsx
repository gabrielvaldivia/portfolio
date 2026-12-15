import type { ReactNode } from 'react'
import { EventList } from '@/components/EventList'
import { ReadingColumn } from '@/components/ReadingColumn'
import { getPageBySlug } from '@/lib/queries'
import { eventListItems } from '@/lib/yearList'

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

/** /talks or /interviews, from the page of that name in the admin. */
export async function EventListPage({ list, fallbackTitle }: { list: 'talks' | 'interviews'; fallbackTitle: string }) {
  const page = await getPageBySlug(list)
  return (
    <PersonalListPage title={page?.title || fallbackTitle}>
      <EventList items={eventListItems(page?.[list] as Parameters<typeof eventListItems>[0])} />
    </PersonalListPage>
  )
}
