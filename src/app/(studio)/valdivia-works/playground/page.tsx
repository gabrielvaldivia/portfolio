import { generateMetadata as playgroundMetadata } from '@/app/(frontend)/playground/page'
import { PlaygroundPage } from '@/components/site-pages/PlaygroundPage'
import { studioMetadata } from '@/lib/pageMetadataDefaults'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 3600

export function generateMetadata() {
  return studioMetadata(playgroundMetadata())
}

/** The same Playground as gabrielvaldivia.com, linked from About. */
export default function Page() {
  return <PlaygroundPage site={STUDIO_SITE} />
}
