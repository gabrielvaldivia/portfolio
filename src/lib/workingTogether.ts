import type { Payload } from 'payload'
import { DEFAULT_ENGAGEMENTS, DEFAULT_WORKING_TOGETHER, WORKING_TOGETHER_KEYS } from '../data/workingTogetherContent'
import { getPayload } from './payload'
import type { ProjectCardDoc } from './queries'

type SavedEngagement = {
  name?: string | null
  price?: string | null
  cadence?: string | null
  availability?: string | null
  summary?: string | null
  description?: string | null
  terms?: string | null
  steps?: { text: string }[] | null
  examples?: (number | ProjectCardDoc)[] | null
}

type WorkingTogetherDocument = {
  title?: string | null
  introduction?: string | null
  contactHeading?: string | null
  designPartner?: SavedEngagement | null
  designerInResidence?: SavedEngagement | null
}

export async function readWorkingTogether(payload: Pick<Payload, 'findGlobal'>) {
  const saved = await payload.findGlobal({
    slug: 'working-together',
    depth: 2,
    // Called only after the page's access cookie has been checked. REST reads
    // still require a CMS user, so this does not expose gated content there.
    overrideAccess: true,
    populate: { projects: { title: true, slug: true, subtitle: true, featuredImage: true } },
  }) as unknown as WorkingTogetherDocument | null

  return {
    title: saved?.title ?? DEFAULT_WORKING_TOGETHER.title,
    introduction: saved?.introduction ?? DEFAULT_WORKING_TOGETHER.introduction,
    contactHeading: saved?.contactHeading ?? DEFAULT_WORKING_TOGETHER.contactHeading,
    engagements: DEFAULT_ENGAGEMENTS.map((defaults, index) => {
      const model = saved?.[WORKING_TOGETHER_KEYS[index]]
      return {
        number: defaults.number,
        slug: defaults.slug,
        name: model?.name ?? defaults.name,
        price: model?.price ?? defaults.price,
        cadence: model?.cadence ?? defaults.cadence,
        availability: model?.availability ?? defaults.availability,
        summary: model?.summary ?? defaults.summary,
        description: model?.description ?? defaults.description,
        terms: model?.terms ?? defaults.terms,
        steps: model?.steps?.map((step) => step.text) ?? [...defaults.steps],
        examples: (model?.examples ?? []).filter((project): project is ProjectCardDoc =>
          typeof project === 'object' && project !== null && typeof project.slug === 'string'),
      }
    }),
  }
}

type SavedWorkingTogether = Awaited<ReturnType<typeof readWorkingTogether>>
type Engagement = SavedWorkingTogether['engagements'][number]

/** Price and cadence are null while hidden from a visitor without access. */
export type WorkingTogetherContent = Omit<SavedWorkingTogether, 'engagements'> & {
  engagements: Array<Omit<Engagement, 'price' | 'cadence'> & { price: string | null; cadence: string | null }>
}

/** The page without prices, for visitors who have not entered an email. */
export function withoutPrices(content: WorkingTogetherContent): WorkingTogetherContent {
  return {
    ...content,
    engagements: content.engagements.map((engagement) => ({ ...engagement, price: null, cadence: null })),
  }
}

/** Prices stay on the server until the visitor has access; the HTML never carries them. */
export async function getWorkingTogether({ showPrices = true }: { showPrices?: boolean } = {}): Promise<WorkingTogetherContent> {
  const content = await readWorkingTogether(await getPayload())
  return showPrices ? content : withoutPrices(content)
}
