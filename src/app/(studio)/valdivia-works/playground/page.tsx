import PlaygroundPage, { generateMetadata as playgroundMetadata } from '@/app/(frontend)/playground/page'
import { studioMetadata } from '@/lib/pageMetadataDefaults'

export const revalidate = 3600

export function generateMetadata() {
  return studioMetadata(playgroundMetadata())
}

/** The same Playground as gabrielvaldivia.com, linked from About. */
export default PlaygroundPage
