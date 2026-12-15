import { JsonLd } from '@/components/JsonLd'
import { PersonalIntro } from '@/components/PersonalIntro'
import { lexicalToPlainText } from '@/lib/agentMarkdown'
import { getPersonalHome } from '@/lib/personalHome'
import { SITE_TAGLINE } from '@/lib/siteMetadata'
import { PERSONAL_SITE } from '@/lib/sites'
import { contactLinks } from '@/lib/socialLinks'
import { absoluteSiteUrl, buildSiteStructuredData, personReference, websiteReference } from '@/lib/structuredData'

/** gabrielvaldivia.com's Home: a portrait, the intro, the bio and contact links, centered in the window when they fit. */
export async function PersonalHomePage() {
  const { origin, name } = PERSONAL_SITE
  const home = await getPersonalHome()
  const structuredData = buildSiteStructuredData([{
    '@type': 'WebPage',
    '@id': absoluteSiteUrl('/#webpage', origin),
    url: absoluteSiteUrl('/', origin),
    name,
    description: (lexicalToPlainText(home.intro) || SITE_TAGLINE).replace(/\s+/g, ' ').trim(),
    inLanguage: 'en-US',
    isPartOf: websiteReference(origin),
    mainEntity: personReference(origin),
  }], origin, name)

  return (
    <>
      <JsonLd data={structuredData} />
      <div className="home-page-content mx-auto w-full">
        <PersonalIntro
          siteName={name}
          text={home.intro}
          bio={home.bio}
          links={contactLinks(home.links)}
          portraits={home.portraits}
          home
          className="flex min-h-svh flex-col justify-center py-20"
        />
      </div>
    </>
  )
}
