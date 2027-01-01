// Pinch, pan, double tap and trackpad zoom in the project lightbox.
// LIGHTBOX_TEST_URL is a project page. Optional: PLAYWRIGHT_MODULE, BROWSER_EXECUTABLE, LIGHTBOX_SCREENSHOTS.
import assert from 'node:assert/strict'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const url = process.env.LIGHTBOX_TEST_URL
assert.ok(url, 'Set LIGHTBOX_TEST_URL to a project page')
const shots = process.env.LIGHTBOX_SCREENSHOTS
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE })
const failures = []

const triggers = '[role="button"][aria-label$="fullscreen"]'

async function openSlide(page, index) {
  await page.goto(url, { waitUntil: 'load' })
  const trigger = page.locator(triggers).nth(index)
  await trigger.scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await trigger.evaluate((element) => element.click())
  await page.locator('[role="dialog"][aria-label="Media viewer"]').waitFor()
  await page.waitForTimeout(1100)
}

// The rendered size of the slide relative to its resting size, and where its centre sits.
const read = (page) => page.evaluate(() => {
  const target = document.querySelector('[data-lightbox-present="true"] [data-lightbox-zoom-target]')
  if (!target) return null
  const rect = target.getBoundingClientRect()
  return {
    scale: rect.width / target.offsetWidth,
    x: rect.left + rect.width / 2 - innerWidth / 2,
    y: rect.top + rect.height / 2 - innerHeight / 2,
    page: visualViewport.scale,
  }
})

async function touchPage(name, index, run) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(([x, y], id) => ({ x, y, id })),
  })
  const pinch = async (from, to, center = [195, 422], { lift = true, horizontal = false } = {}) => {
    const points = (gap) => horizontal
      ? [[center[0] - gap, center[1]], [center[0] + gap, center[1]]]
      : [[center[0], center[1] - gap], [center[0], center[1] + gap]]
    await touch('touchStart', [points(from)[0]])
    await touch('touchStart', points(from))
    for (let i = 1; i <= 12; i++) {
      await touch('touchMove', points(from + ((to - from) * i) / 12))
      await page.waitForTimeout(16)
    }
    if (lift) { await touch('touchEnd', []); await page.waitForTimeout(900) }
  }
  const drag = async (from, to, { steps = 8, rest = 0, end = true } = {}) => {
    await touch('touchStart', [from])
    for (let i = 1; i <= steps; i++) {
      await touch('touchMove', [[from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]])
      await page.waitForTimeout(16)
    }
    await page.waitForTimeout(rest)
    if (end) { await touch('touchEnd', []); await page.waitForTimeout(1100) }
  }
  const tap = async (x, y) => { await touch('touchStart', [[x, y]]); await touch('touchEnd', []) }
  try {
    await openSlide(page, index)
    await run({ page, touch, pinch, drag, tap })
    console.log(`PASS: ${name}`)
  } catch (error) {
    failures.push(name)
    console.log(`FAIL: ${name}: ${error.message.split('\n').slice(0, 3).join(' ')}`)
  } finally {
    await context.close()
  }
}

const probe = await browser.newPage()
await probe.goto(url, { waitUntil: 'load' })
await probe.locator(triggers).first().waitFor()
const count = Math.min(6, await probe.locator(triggers).count())
await probe.close()

const jobs = []
for (let index = 0; index < count; index++) {
  jobs.push(() => touchPage(`module ${index + 1} pinches in and back out`, index, async ({ page, pinch }) => {
    // Fingers this far apart land beside a wide image, not on it.
    await pinch(130, 325)
    const zoomed = await read(page)
    assert.ok(Math.abs(zoomed.scale - 2.5) < 0.15, `scale ${zoomed.scale}`)
    assert.equal(zoomed.page, 1, 'the page itself must not zoom')
    if (shots) await page.screenshot({ path: `${shots}/zoom-${index + 1}.png` })
    await pinch(325, 60)
    assert.ok(Math.abs((await read(page)).scale - 1) < 0.01, 'rests at the fitted size')
    assert.equal(await page.locator('[role="dialog"][aria-label="Media viewer"]').count(), 1, 'stays open')
  }))
}
jobs.push(() => touchPage('pinch resists below the fitted size, then springs back', 0, async ({ page, pinch, touch }) => {
  await pinch(300, 120, undefined, { lift: false })
  const held = (await read(page)).scale
  assert.ok(held > 0.5 && held < 0.9, `held at ${held}`)
  await touch('touchEnd', [])
  await page.waitForTimeout(900)
  assert.ok(Math.abs((await read(page)).scale - 1) < 0.01)
}))
jobs.push(() => touchPage('a zoomed image pans, glides, stops at its edge, and does not change slide', 0, async ({ page, pinch, drag }) => {
  const slide = () => page.locator('[data-lightbox-present="true"]').getAttribute('data-lightbox-slide')
  const before = await slide()
  await pinch(70, 280)
  const start = await read(page)
  await drag([250, 422], [200, 422], { rest: 150 })
  const placed = await read(page)
  assert.ok(Math.abs(placed.x - start.x + 50) < 8, `moved ${placed.x - start.x}`)
  await drag([150, 422], [200, 422])
  assert.ok((await read(page)).x - placed.x > 60, 'glides on after a flick')
  await drag([20, 422], [380, 422]); await drag([20, 422], [380, 422]); await drag([20, 422], [380, 422])
  const edge = await read(page)
  assert.ok(Math.abs(edge.x - (390 * edge.scale - 390) / 2) < 3, `edge ${edge.x}`)
  assert.equal(await slide(), before)
}))
jobs.push(() => touchPage('double tap zooms in and out', 0, async ({ page, tap }) => {
  await tap(195, 422); await page.waitForTimeout(90); await tap(195, 422); await page.waitForTimeout(900)
  assert.ok((await read(page)).scale > 1.5)
  await tap(195, 422); await page.waitForTimeout(90); await tap(195, 422); await page.waitForTimeout(900)
  assert.ok(Math.abs((await read(page)).scale - 1) < 0.01)
}))
jobs.push(() => touchPage('lifting one finger keeps panning without a jump', 0, async ({ page, pinch, touch }) => {
  await pinch(70, 210, undefined, { lift: false })
  const before = await read(page)
  await touch('touchEnd', [[195, 212]])
  await page.waitForTimeout(50)
  await touch('touchMove', [[190, 212]])
  await page.waitForTimeout(50)
  const after = await read(page)
  assert.ok(Math.abs(after.x - before.x) < 12 && Math.abs(after.y - before.y) < 12, JSON.stringify({ before, after }))
  await touch('touchEnd', [])
}))
jobs.push(() => touchPage('swipes still change slide and close at the fitted size, also after zooming', 0, async ({ page, pinch, drag }) => {
  const slide = () => page.locator('[data-lightbox-present="true"]').getAttribute('data-lightbox-slide')
  await pinch(70, 200); await pinch(200, 50)
  const before = await slide()
  await drag([320, 422], [80, 422])
  assert.notEqual(await slide(), before)
  await pinch(70, 210)
  assert.ok((await read(page)).scale > 2, 'the next slide zooms too')
  await pinch(210, 50)
  await drag([195, 380], [195, 680])
  assert.equal(await page.locator('[role="dialog"][aria-label="Media viewer"]').count(), 0, 'swiping down closes')
}))
jobs.push(() => touchPage('closing while zoomed returns smoothly to the page', 0, async ({ page, pinch }) => {
  await pinch(70, 210)
  await page.getByLabel('Close lightbox').evaluate((element) => element.click())
  const widths = []
  for (let i = 0; i < 12; i++) {
    widths.push(await page.evaluate(() => document.querySelector('[data-lightbox-zoom-target]')?.firstElementChild?.getBoundingClientRect().width ?? 0))
    await page.waitForTimeout(25)
  }
  assert.ok(widths[0] > 500, `starts zoomed: ${widths.map(Math.round)}`)
  await page.waitForTimeout(700)
  assert.equal(await page.locator('[role="dialog"][aria-label="Media viewer"]').count(), 0)
}))
jobs.push(async () => {
  const name = 'trackpad pinch, two-finger scroll and double click'
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    await openSlide(page, 0)
    await page.mouse.move(900, 450)
    const wheel = (init) => page.evaluate((options) => {
      document.elementFromPoint(900, 450).dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, clientX: 900, clientY: 450, ...options }))
    }, init)
    for (let i = 0; i < 10; i++) await wheel({ ctrlKey: true, deltaY: -25 })
    await page.waitForTimeout(700)
    const zoomed = await read(page)
    assert.ok(zoomed.scale > 2, `scale ${zoomed.scale}`)
    await wheel({ deltaX: 40, deltaY: 0 })
    await page.waitForTimeout(700)
    assert.ok(Math.abs((await read(page)).x - zoomed.x + 40) < 2)
    await page.mouse.dblclick(900, 450)
    await page.waitForTimeout(900)
    assert.ok(Math.abs((await read(page)).scale - 1) < 0.01)
    await page.mouse.dblclick(900, 450)
    await page.waitForTimeout(900)
    assert.ok((await read(page)).scale > 1.2)
    console.log(`PASS: ${name}`)
  } catch (error) {
    failures.push(name)
    console.log(`FAIL: ${name}: ${error.message.split('\n')[0]}`)
  } finally { await page.close() }
})

// A few at a time: enough to be quick without starving each page of frames.
await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) await jobs.shift()() }))
await browser.close()
if (failures.length) process.exit(1)
