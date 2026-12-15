import { notFound } from 'next/navigation'

/** Any other address on valdivia.works gets the studio's own 404 page. */
export default function MissingPage() {
  notFound()
}
