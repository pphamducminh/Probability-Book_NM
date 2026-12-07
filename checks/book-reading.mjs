import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const origin = process.env.RANDOM_PATHS_URL ?? 'http://localhost:5173'
const destination = new URL('/#book', origin).href
const screenshotDirectory = new URL('../screenshots/', import.meta.url)
const states = {
  center: {
    labels: { vi: 'Tâm', en: 'Center' },
    source: '1,1',
    neighbors: ['0,0', '0,1', '0,2', '1,0', '1,2', '2,0', '2,1', '2,2'],
  },
  edge: {
    labels: { vi: 'Cạnh', en: 'Edge' },
    source: '0,1',
    neighbors: ['0,0', '0,2', '1,0', '1,1', '1,2'],
  },
  corner: {
    labels: { vi: 'Góc', en: 'Corner' },
    source: '0,0',
    neighbors: ['0,1', '1,0', '1,1'],
  },
}

const browser = await chromium.launch({
  ...(process.env.CHROME_EXECUTABLE
    ? { executablePath: process.env.CHROME_EXECUTABLE }
    : { channel: 'chrome' }),
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})

const board = (page) => page.locator('[data-chess-board]')
const step = (page, state) => page.locator(`[data-chess-step="${state}"]`)
const control = (page, state, language = 'vi') => page.getByRole('button', {
  name: states[state].labels[language], exact: true,
})

async function openBook(options) {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const response = await page.goto(destination)
  assert.equal(response.status(), 200)
  await board(page).waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(new URL(page.url()).hash, '#book')
  const sectionTop = await page.locator('#book').evaluate((section) => section.getBoundingClientRect().top)
  assert.ok(sectionTop >= 60 && sectionTop <= 120, `Book anchor arrived at ${sectionTop}px`)
  return { page, errors }
}

async function assertBoard(page, state, { immediate = false } = {}) {
  const active = page.locator(`[data-chess-board][data-chess-state="${state}"]`)
  if (!immediate) await active.waitFor()
  assert.equal(await board(page).getAttribute('data-chess-state'), state)

  const expected = states[state]
  assert.equal(await active.locator('[data-chess-cell]').count(), 9)
  const source = active.locator('[data-chess-cell-kind="source"]')
  assert.equal(await source.count(), 1)
  assert.equal(await source.getAttribute('data-chess-cell'), expected.source)
  const marked = await active.locator('[data-chess-cell-kind="neighbor"]').evaluateAll((elements) => (
    elements.map((cell) => cell.getAttribute('data-chess-cell')).sort()
  ))
  assert.deepEqual(marked, expected.neighbors)
  assert.equal(Number((await page.locator('.chess-walk__count').textContent()).trim()), marked.length)
}

async function scrollToStep(page, state, readingPosition = .43) {
  const delta = await step(page, state).evaluate((element, position) => (
    Math.round(element.getBoundingClientRect().top - innerHeight * position)
  ), readingPosition)
  const before = await page.evaluate(() => scrollY)
  await page.mouse.move(page.viewportSize().width - 10, 290)
  await page.mouse.wheel(0, delta)
  await page.waitForFunction(({ before, delta }) => Math.abs(scrollY - before - delta) <= 2, { before, delta })
  await assertBoard(page, state)
  return page.evaluate(() => scrollY)
}

function top(locator) {
  return locator.evaluate((element) => element.getBoundingClientRect().top)
}

async function assertNoOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}

async function switchLanguage(page, language, state, anchor) {
  const before = await top(anchor)
  await page.getByRole('button', { name: language === 'vi' ? 'Tiếng Việt' : 'English', exact: true }).click()
  await page.waitForFunction((language) => document.documentElement.lang === language, language)
  await assertBoard(page, state)
  const after = await top(anchor)
  assert.ok(Math.abs(after - before) <= 4, `Reading anchor moved from ${before}px to ${after}px`)
}

async function takeScreenshot(page, name) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: fileURLToPath(new URL(name, screenshotDirectory)), animations: 'disabled' })
}

async function moveBookToMobileView(page) {
  await page.locator('.chess-walk').evaluate((scene) => {
    const headerBottom = document.querySelector('.site-header').getBoundingClientRect().bottom
    window.scrollBy(0, scene.getBoundingClientRect().top - headerBottom - 18)
  })
}

try {
  const { page: desktop, errors: desktopErrors } = await openBook({ viewport: { width: 1440, height: 900 } })
  await assertNoOverflow(desktop)
  const initial = await scrollToStep(desktop, 'center', .24)
  const pinnedTop = await top(board(desktop))
  const edge = await scrollToStep(desktop, 'edge')
  assert.ok(edge > initial)
  assert.ok(Math.abs(await top(board(desktop)) - pinnedTop) <= 2, 'The board should remain pinned while the right column scrolls')
  await switchLanguage(desktop, 'en', 'edge', step(desktop, 'edge'))
  await switchLanguage(desktop, 'vi', 'edge', step(desktop, 'edge'))
  await takeScreenshot(desktop, 'book-edge-desktop.png')

  const boardBox = await board(desktop).boundingBox()
  const light = desktop.locator('.reading-light')
  await desktop.mouse.move(boardBox.x + boardBox.width * .16, boardBox.y + boardBox.height * .45)
  await desktop.waitForFunction(() => {
    const area = document.querySelector('[data-chess-board]')
    const light = document.querySelector('.reading-light')
    return light.hasAttribute('data-active') && parseFloat(getComputedStyle(area).getPropertyValue('--chess-shadow-x')) > 0
  })
  const leftLight = await light.evaluate((element) => parseFloat(element.style.getPropertyValue('--reading-light-x')))
  await desktop.mouse.move(boardBox.x + boardBox.width * .84, boardBox.y + boardBox.height * .45)
  await desktop.waitForFunction(() => {
    const area = document.querySelector('[data-chess-board]')
    const offset = parseFloat(getComputedStyle(area).getPropertyValue('--chess-shadow-x'))
    return offset < 0 && offset >= -6
  })
  const rightLight = await light.evaluate((element) => parseFloat(element.style.getPropertyValue('--reading-light-x')))
  assert.ok(rightLight > leftLight)
  await desktop.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await light.evaluate((element) => getComputedStyle(element).display), 'none')
  await desktop.waitForFunction(() => !document.querySelector('.reading-light').hasAttribute('data-active'))
  const corner = await scrollToStep(desktop, 'corner')
  assert.ok(Math.abs(await top(board(desktop)) - pinnedTop) <= 2, 'The board should remain pinned at the final step')
  await desktop.emulateMedia({ reducedMotion: 'no-preference' })
  const returningEdge = await scrollToStep(desktop, 'edge')
  const returningCenter = await scrollToStep(desktop, 'center')
  assert.ok(corner > returningEdge && returningEdge > returningCenter)
  assert.ok(corner > edge)
  assert.deepEqual(desktopErrors, [])

  const { page: mobile, errors: mobileErrors } = await openBook({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  await assertNoOverflow(mobile)
  await moveBookToMobileView(mobile)
  for (const name of Object.keys(states)) {
    const button = control(mobile, name)
    const box = await button.boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44)
    await button.tap()
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    await assertBoard(mobile, name)
  }
  await switchLanguage(mobile, 'en', 'corner', board(mobile))
  assert.equal(await control(mobile, 'corner', 'en').getAttribute('aria-pressed'), 'true')
  await assertNoOverflow(mobile)
  await switchLanguage(mobile, 'vi', 'corner', board(mobile))
  await mobile.setViewportSize({ width: 390, height: 980 })
  await moveBookToMobileView(mobile)
  await takeScreenshot(mobile, 'book-corner-mobile.png')
  await mobile.setViewportSize({ width: 390, height: 844 })

  await mobile.emulateMedia({ reducedMotion: 'reduce' })
  await control(mobile, 'edge').focus()
  await mobile.keyboard.press('Enter')
  await assertBoard(mobile, 'edge', { immediate: true })
  await control(mobile, 'center').focus()
  await mobile.keyboard.press('Space')
  await assertBoard(mobile, 'center', { immediate: true })
  assert.equal(await mobile.locator('.reading-light').evaluate((element) => getComputedStyle(element).display), 'none')
  for (const viewport of [{ width: 375, height: 812 }, { width: 844, height: 390 }]) {
    await mobile.setViewportSize(viewport)
    await assertNoOverflow(mobile)
    await control(mobile, 'center').waitFor()
  }
  assert.deepEqual(mobileErrors, [])

  console.log('1440px desktop and 390px mobile: center 8, edge 5, corner 3. Scroll, sticky board, touch, keyboard, language and reduced motion passed.')
  console.log('Saved screenshots/book-edge-desktop.png and screenshots/book-corner-mobile.png')
} finally {
  await browser.close()
}
