import { JsonLd } from '@/components/JsonLd'
import { PersonalIntro } from '@/components/PersonalIntro'
import { lexicalToPlainText } from '@/lib/agentMarkdown'
import { getPersonalHome } from '@/lib/personalHome'
import { PERSONAL_SITE } from '@/lib/sites'
import { absoluteSiteUrl, buildSiteStructuredData, personReference, websiteReference } from '@/lib/structuredData'

/** gabrielvaldivia.com's About: Home's portrait, intro and bio, without its links. valdivia.works has Info on its Home instead. */
export async function AboutPage() {
  const home = await getPersonalHome()
  const introText = lexicalToPlainText(home.intro).trim()
  const { origin, name } = PERSONAL_SITE
  const structuredData = buildSiteStructuredData([{
    '@type': 'ProfilePage',
    '@id': absoluteSiteUrl('/about#profile-page', origin),
    url: absoluteSiteUrl('/about', origin),
    name: 'About',
    ...(introText ? { description: introText } : {}),
    inLanguage: 'en-US',
    isPartOf: websiteReference(origin),
    mainEntity: personReference(origin),
  }], origin, name)

  return (
    <>
      <JsonLd data={structuredData} />
      <PersonalIntro
        siteName={name}
        text={home.intro}
        bio={home.bio}
        portraits={home.portraits}
        className="pb-20 tablet:pb-40 desktop:pt-12"
      />
    </>
  )
}
