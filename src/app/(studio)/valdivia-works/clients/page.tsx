import ClientsPage, { generateMetadata as clientsMetadata } from '@/app/(frontend)/clients/page'
import { studioMetadata } from '@/lib/pageMetadataDefaults'

export const revalidate = 3600

export function generateMetadata() {
  return studioMetadata(clientsMetadata())
}

/** The same Clients page as gabrielvaldivia.com. */
export default ClientsPage
