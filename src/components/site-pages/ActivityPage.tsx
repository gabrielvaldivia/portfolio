import { ActivityLazyContent } from '@/components/ActivityLazyContent'
import { Container } from '@/components/Container'
import {
  getModuleLikeActivityPage,
  type ModuleLikeActivityPage,
} from '@/lib/moduleLikeActivity'
import type { Site } from '@/lib/sites'

function getEmptyActivityPage(): ModuleLikeActivityPage {
  return { items: [], nextCursor: null }
}

export async function ActivityPage({ site }: { site: Site }) {
  let activityPage = getEmptyActivityPage()
  let unavailable = false

  try {
    activityPage = await getModuleLikeActivityPage({ site: site.key })
  } catch (error) {
    console.error('Activity data unavailable.', error)
    unavailable = true
  }

  return (
    <section data-closable-page className="pb-20">
      <Container>
        <h1 className="pb-12 text-[34px] text-text-strong tablet:text-h2">Activity</h1>
        <ActivityLazyContent
          initialActivityPage={activityPage}
          initialNow={new Date().toISOString()}
          site={site}
          unavailable={unavailable}
        />
      </Container>
    </section>
  )
}
