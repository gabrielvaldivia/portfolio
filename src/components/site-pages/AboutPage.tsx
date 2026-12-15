import { getAboutPagePortraits } from '@/lib/aboutBio'
import { lexicalToPlainText } from '@/lib/agentMarkdown'
import { PersonalIntro } from '@/components/PersonalIntro'
import { getPageBySlug } from '@/lib/queries'
import { PERSONAL_SITE } from '@/lib/sites'
import { JsonLd } from '@/components/JsonLd'
import { absoluteSiteUrl, buildSiteStructuredData, personReference, websiteReference } from '@/lib/structuredData'

const PUBLIC_CMS_API = 'https://www.gabrielvaldivia.com/api'

async function getPublicAboutPreview() {
  const request = async (path: string) => {
    const response = await fetch(`${PUBLIC_CMS_API}${path}`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`Public CMS request failed with ${response.status}`)
    return response.json()
  }

  const [aboutResult, homeResult] = await Promise.all([
    request('/pages?where%5Bslug%5D%5Bequals%5D=about&depth=2&limit=1'),
    request('/pages?where%5Bslug%5D%5Bequals%5D=home&depth=1&limit=1'),
  ])

  return { aboutPage: aboutResult.docs?.[0] || null, homePage: homeResult.docs?.[0] || null }
}

/** gabrielvaldivia.com's About: Home's intro with the bio open. valdivia.works has Info on its Home instead. */
export async function AboutPage() {
  const [localPage, homePage] = await Promise.all([getPageBySlug('about'), getPageBySlug('home')])
  const publicPreview = process.env.NODE_ENV === 'development' && !localPage
    ? await getPublicAboutPreview().catch((error) => {
        console.error('Public about preview unavailable.', error)
        return null
      })
    : null
  const page = localPage || publicPreview?.aboutPage
  const aboutSections = (page?.aboutSections as any[]) || []
  const homeSections = ((homePage || publicPreview?.homePage)?.sections || []) as any[]
  const bioSection = aboutSections.find((section: any) => section.blockType === 'aboutBioSection')
  const homeIntro = homeSections.find((section: any) => section.blockType === 'intro')
  // Match the JSON-LD to the headline the page shows: Home's intro.
  const bioHeading = lexicalToPlainText(homeIntro?.text) || bioSection?.title
  const { origin, name } = PERSONAL_SITE
  const structuredData = buildSiteStructuredData([{
    '@type': 'ProfilePage',
    '@id': absoluteSiteUrl('/about#profile-page', origin),
    url: absoluteSiteUrl('/about', origin),
    name: 'About',
    ...(typeof bioHeading === 'string' && bioHeading.trim() ? { description: bioHeading.trim() } : {}),
    inLanguage: 'en-US',
    isPartOf: websiteReference(origin),
    mainEntity: personReference(origin),
  }], origin, name)

  return (
    <>
      <JsonLd data={structuredData} />
      <PersonalIntro
        siteName={name}
        text={homeIntro?.text}
        bio={bioSection?.bio}
        portraits={getAboutPagePortraits(bioSection, homeSections.find((section: any) => section.blockType === 'aboutSection'))}
        className="pb-20 tablet:pb-40 desktop:pt-12"
      />
    </>
  )
}
