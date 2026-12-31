// Optional: HERO_TEST_URL, PLAYWRIGHT_MODULE, BROWSER_EXECUTABLE.
import assert from 'node:assert/strict'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const baseURL = process.env.HERO_TEST_URL || 'http://valdivia.localhost:3000'
const browser = await chromium.launch({ headless: true,
  ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}),
})
const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 2, `${label}: ${actual} != ${expected}`)

try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1600, height: 1100 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const errors = []
    const kaleVideoRequests = []
    page.on('request', request => { if (request.url().includes('kale-turntable')) kaleVideoRequests.push(request.url()) })
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 90000 })
    await page.evaluate(() => document.fonts.ready)
    await page.addStyleTag({ content: '[data-agentation-root], nextjs-portal { display: none !important; }' })

    const index = page.locator('[data-project-card]').last()
    assert.equal(await index.getAttribute('href'), '/work', 'the row ends with a link to all projects')
    assert.match(await index.textContent(), /^Index\s*View all projects$/)
    const [indexHeight, cardHeight] = await page.locator('[data-project-card]').evaluateAll(cards => [cards.at(-1), cards[0]].map(card => card.getBoundingClientRect().height))
    near(indexHeight, cardHeight, 'the Index tile is as tall as the project cards')

    if (mobile) {
      const strip = page.getByRole('region', { name: 'Scroll through featured projects' })
      const cards = page.locator('[data-project-card]')
      await cards.first().waitFor({ state: 'visible' })
      const first = await cards.first().evaluate(card => {
        const shown = selector => [...card.querySelectorAll(selector)].filter(el => el.offsetParent).length
        const image = card.firstElementChild.getBoundingClientRect()
        return {
          x: image.x, ratio: image.width / image.height, next: card.nextElementSibling.getBoundingClientRect().x,
          textInside: [...card.querySelectorAll('h2, p')].every(el => {
            const box = el.getBoundingClientRect()
            return !el.offsetParent || (box.left >= image.left + 19 && box.right <= image.right - 19 && box.bottom <= image.bottom - 19)
          }),
          extras: shown('.hero-project-pills') + shown('blockquote') + shown('svg'),
        }
      })
      near(first.x, 20, 'first card starts at the page gutter')
      assert.ok(Math.abs(first.ratio - 1) < 0.005, 'square image')
      assert.ok(first.next < 390, 'the next card shows at the edge')
      assert.ok(first.textInside, 'title and subtitle sit inside the image')
      assert.equal(first.extras, 0, 'phone cards are only an image, title and subtitle')

      const y = Math.round((await cards.first().boundingBox()).y + 150)
      const startY = await page.evaluate(() => scrollY)
      const touch = await page.context().newCDPSession(page)
      const swipe = async (from, to) => {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
        for (let step = 1; step <= 18; step++) {
          await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{
            x: from.x + (to.x - from.x) * step / 18, y: from.y + (to.y - from.y) * step / 18,
          }] })
          await page.waitForTimeout(16)
        }
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await page.waitForTimeout(900)
      }
      await swipe({ x: 320, y }, { x: 80, y })
      const second = await cards.nth(1).boundingBox()
      near(second.x + second.width / 2, 195, 'a swipe centers the second card')
      near(await page.evaluate(() => scrollY), startY, 'swiping sideways leaves the page in place')
      const left = await strip.evaluate(el => el.scrollLeft)
      await page.waitForTimeout(7000)
      near(await strip.evaluate(el => el.scrollLeft), left, 'cards never move on their own')
      await swipe({ x: 195, y: y + 150 }, { x: 195, y: y - 50 })
      assert.ok(await page.evaluate(() => scrollY) > startY + 100, 'swiping up over a card scrolls the page')
      assert.equal(new URL(page.url()).pathname, '/', 'swiping does not open a project')
      await touch.detach()

      const kale = page.locator('[data-project-card][href="/work/kale"]')
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await kale.evaluate(card => card.parentElement.parentElement.scrollTo({ left: card.offsetLeft - 30, behavior: 'instant' }))
      await page.waitForFunction(() => document.querySelector('[href="/work/kale"] video')?.currentTime > 0.2)
      const kaleMedia = await kale.evaluate(card => {
        const video = card.querySelector('video')
        return { muted: video.muted, loops: video.loop, width: video.offsetWidth, card: card.offsetWidth, still: card.querySelector('img').offsetWidth }
      })
      assert.deepEqual([kaleMedia.muted, kaleMedia.loops, kaleMedia.still], [true, true, 0], 'Kale turns silently in place of its still')
      near(kaleMedia.width, kaleMedia.card, 'the Kale video fills its card')
      near(await page.evaluate(() => document.documentElement.scrollWidth), 390, 'mobile page does not overflow')
    } else {
      const strip = page.getByRole('region', { name: 'Scroll through featured projects' })
      await strip.evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }))
      const geometry = await strip.evaluate(el => {
        const cards = [...el.querySelectorAll('[data-project-card]')]
        return {
          x: el.getBoundingClientRect().x,
          width: el.clientWidth,
          viewport: innerWidth,
          pageWidth: document.documentElement.scrollWidth,
          step: cards[1].offsetLeft - cards[0].offsetLeft,
          first: cards[0].getBoundingClientRect().x,
          second: cards[1].getBoundingClientRect().x,
        }
      })
      near(geometry.x, 0, 'strip reaches the viewport edge')
      near(geometry.width, geometry.viewport, 'no clipping at the content gutter')
      near(geometry.pageWidth, geometry.viewport, 'no horizontal document overflow')
      near(geometry.first, 40, 'first card aligns with viewport gutter')
      assert.ok(geometry.second < geometry.viewport, 'next card remains visible')
      assert.equal(await page.locator('.hero-project-strip button').count(), 0, 'no pagination buttons')
      const cardWidth = await page.locator('[data-project-card]').first().evaluate(card => card.getBoundingClientRect().width)
      near(cardWidth, (geometry.viewport - 80) * 0.9, 'project card spans 90% of available width')

      const box = await strip.boundingBox()
      const firstCard = await page.locator('[data-project-card]').first().boundingBox()
      assert.ok(firstCard.height <= 1100 * 0.9 + 1, 'cards never exceed 90vh')
      assert.ok(Math.abs(firstCard.width / firstCard.height - 3 / 2) < 0.005, 'landscape card')
      const x = firstCard.x + firstCard.width * 0.75
      const y = Math.max(100, box.y + 150)
      const card = page.locator('[data-project-card]').first()
      await page.mouse.move(x, y)
      await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-project-card] span[aria-hidden]')).opacity === '1')
      await page.mouse.down()
      await page.mouse.move(x - 280, y, { steps: 20 })
      await page.mouse.up()
      await page.waitForTimeout(800)
      const centeredCard = page.locator('[data-project-card]').nth(1)
      const centeredBox = await centeredCard.boundingBox()
      near(centeredBox.x + centeredBox.width / 2, geometry.viewport / 2, 'second card centers after dragging')
      for (let index = 2; index < await page.locator('[data-project-card]').count(); index++) {
        await page.mouse.move(1200, y)
        await page.mouse.down()
        await page.mouse.move(920, y, { steps: 20 })
        await page.mouse.up()
        await page.waitForTimeout(650)
        const cardBox = await page.locator('[data-project-card]').nth(index).boundingBox()
        if (index === await page.locator('[data-project-card]').count() - 1) {
          near(cardBox.x + cardBox.width, geometry.viewport - 40, 'last card aligns with the right gutter')
        } else {
          near(cardBox.x + cardBox.width / 2, geometry.viewport / 2, 'middle card centers after dragging')
        }
      }
      assert.equal(new URL(page.url()).pathname, '/', 'drag does not activate a project link')
      assert.ok(await page.locator('[data-project-card][href="/work/kale"] img').isVisible(), 'wide Kale card keeps its still')
      assert.deepEqual(kaleVideoRequests, [], 'the phone video never downloads on wide screens')
    }

    if (!mobile) {
      await page.setViewportSize({ width: 1600, height: 400 })
      const cappedCard = await page.locator('[data-project-card]').first().boundingBox()
      assert.ok(cappedCard.height <= 400 * 0.9 + 1, '90vh cap holds on short viewports')
      assert.ok(Math.abs(cappedCard.width / cappedCard.height - 3 / 2) < 0.005, 'height cap preserves aspect ratio')
    }

    if (!mobile) {
      await page.setViewportSize({ width: 2200, height: 1000 })
      const wide = await page.evaluate(() => ({
        content: document.querySelector('#info .home-page-content').getBoundingClientRect().width,
        tagline: document.querySelector('.home-hero-tagline').getBoundingClientRect().width,
        strip: document.querySelector('.hero-project-strip-viewport').getBoundingClientRect(),
        cardX: document.querySelector('[data-project-card]').getBoundingClientRect().x,
        page: document.documentElement.scrollWidth,
      }))
      assert.equal(wide.content, 1400, 'content keeps its maximum width')
      assert.equal(wide.tagline, 2200, 'hero tagline has no maximum width')
      assert.equal(wide.strip.width, 2200, 'overflow remains visible beyond the grid')
      assert.equal(wide.strip.x, 0, 'strip reaches both viewport edges')
      assert.equal(wide.page, 2200, 'wide layout does not overflow the document')
    }
    assert.deepEqual(errors, [], 'no browser runtime errors')
    console.log(`PASS: ${mobile ? 'mobile cards and swipe' : 'desktop drag and hover'}, and full-width strip`)
    await page.close()
  }
} finally {
  await browser.close()
}
