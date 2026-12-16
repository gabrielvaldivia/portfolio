import assert from 'node:assert/strict'
import { test } from 'node:test'
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server'
import nextConfig from '../next.config'
import { isStudioHost, PERSONAL_SITE, STUDIO_SITE, toVisiblePathname } from '../src/lib/sites'
import { hrefOnSite } from '../src/lib/studioRouting'

async function responseFor(url: string) {
  return unstable_getResponseFromNextConfig({ url, nextConfig })
}

function rewriteOf(response: Response) {
  const target = response.headers.get('x-middleware-rewrite')
  return target ? new URL(target).pathname : null
}

test('valdivia.works pages render from the studio routes', async () => {
  for (const host of ['valdivia.works', 'www.valdivia.works']) {
    assert.equal(rewriteOf(await responseFor(`https://${host}/`)), '/valdivia-works')
    for (const path of ['/work', '/work/dex', '/clients', '/playground', '/playground/sky', '/working-together', '/activity', '/missing-page']) {
      assert.equal(rewriteOf(await responseFor(`https://${host}${path}`)), `/valdivia-works${path}`, `${host}${path}`)
    }
    for (const path of ['/robots.txt', '/sitemap.xml', '/llms.txt']) {
      assert.equal(rewriteOf(await responseFor(`https://${host}${path}`)), `/valdivia-works${path}`, `${host}${path}`)
    }
  }
  assert.equal(rewriteOf(await responseFor('http://valdivia.localhost:3000/work/dex')), '/valdivia-works/work/dex')
})

test('valdivia.works shares APIs, framework files and static assets', async () => {
  for (const path of ['/api/contact', '/api/engagement-models/access', '/_next/static/chunk.js', '/images/about-portrait.jpg', '/favicon.ico', '/work/index.md', '/oauth/authorize', '/.well-known/oauth-authorization-server']) {
    const response = await responseFor(`https://valdivia.works${path}`)
    assert.equal(rewriteOf(response), null, path)
    assert.equal(response.headers.has('location'), false, path)
  }
  // A path that only starts like a shared prefix is still a studio page.
  assert.equal(rewriteOf(await responseFor('https://valdivia.works/apiary')), '/valdivia-works/apiary')
})

test('valdivia.works sends gabrielvaldivia.com-only sections there', async () => {
  for (const path of ['/notes', '/notes/hello', '/photos/a-photo', '/people', '/talks', '/interviews', '/timeline', '/chat', '/credits', '/admin', '/admin/collections/pages']) {
    const response = await responseFor(`https://valdivia.works${path}`)
    assert.equal(response.status, 307, path)
    assert.equal(response.headers.get('location'), `https://www.gabrielvaldivia.com${path}`, path)
  }
})

test('Activity on valdivia.works links straight to the sections that live on gabrielvaldivia.com', () => {
  for (const path of ['/notes/hello#highlight-1', '/photos/a-photo', '/chat/12']) {
    assert.equal(hrefOnSite(path, STUDIO_SITE), `https://www.gabrielvaldivia.com${path}`)
    assert.equal(hrefOnSite(path, PERSONAL_SITE), path)
  }
  for (const path of ['/work/dex#module-1', '/playground/sky', '#']) assert.equal(hrefOnSite(path, STUDIO_SITE), path)
})

test("valdivia.works sends its former About page to Home's Info; gabrielvaldivia.com keeps About", async () => {
  const studio = await responseFor('https://valdivia.works/about')
  assert.equal(studio.status, 307)
  assert.equal(studio.headers.get('location'), 'https://valdivia.works/#info')
  assert.equal((await responseFor('https://www.gabrielvaldivia.com/about')).headers.get('location'), null)
})

test('Working together lives on valdivia.works, and its earlier addresses lead there', async () => {
  for (const host of ['valdivia.works', 'www.gabrielvaldivia.com', 'gabrielvaldivia.com']) {
    for (const path of ['/engagement-models', '/pricing']) {
      const response = await responseFor(`https://${host}${path}`)
      assert.equal(response.status, 308, `${host}${path}`)
      assert.equal(response.headers.get('location'), 'https://valdivia.works/working-together', `${host}${path}`)
    }
  }
  const personal = await responseFor('https://www.gabrielvaldivia.com/working-together')
  assert.equal(personal.status, 307)
  assert.equal(personal.headers.get('location'), 'https://valdivia.works/working-together')
})

test('gabrielvaldivia.com is unaffected and never serves the studio routes', async () => {
  for (const host of ['gabrielvaldivia.com', 'www.gabrielvaldivia.com', 'localhost:3000', 'valdivia.works.example.com']) {
    for (const path of ['/', '/about', '/work/dex', '/notes/hello', '/admin']) {
      const response = await responseFor(`https://${host}${path}`)
      assert.equal(rewriteOf(response), null, `${host}${path}`)
      assert.equal(response.headers.has('location'), false, `${host}${path}`)
    }
  }
  const internal = await responseFor('https://www.gabrielvaldivia.com/valdivia-works/about')
  assert.equal(internal.status, 307)
  assert.equal(internal.headers.get('location'), 'https://valdivia.works/about')
})

test('gabrielvaldivia.com sends Clients to valdivia.works', async () => {
  for (const host of ['gabrielvaldivia.com', 'www.gabrielvaldivia.com', 'localhost:3000']) {
    const response = await responseFor(`https://${host}/clients`)
    assert.equal(response.status, 307, host)
    assert.equal(response.headers.get('location'), 'https://valdivia.works/clients', host)
  }
  // Only the section itself; similar paths and other pages stay put.
  for (const path of ['/clientside', '/work/clients']) {
    assert.equal((await responseFor(`https://www.gabrielvaldivia.com${path}`)).headers.has('location'), false, path)
  }
})

test('studio hosts and visible paths are recognized exactly', () => {
  assert.equal(isStudioHost('valdivia.works'), true)
  assert.equal(isStudioHost('WWW.Valdivia.Works:443'), true)
  assert.equal(isStudioHost('valdivia.localhost:3000'), true)
  assert.equal(isStudioHost('valdivia.works.example.com'), false)
  assert.equal(isStudioHost('www.gabrielvaldivia.com'), false)
  assert.equal(isStudioHost(null), false)
  assert.equal(toVisiblePathname('/valdivia-works'), '/')
  assert.equal(toVisiblePathname('/valdivia-works/work/dex'), '/work/dex')
  assert.equal(toVisiblePathname('/valdivia-worksx'), '/valdivia-worksx')
  assert.equal(toVisiblePathname('/work'), '/work')
})
