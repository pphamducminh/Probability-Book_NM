import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const origin = process.env.RANDOM_PATHS_URL ?? 'http://127.0.0.1:4173'
const output = new URL('../screenshots/', import.meta.url)
const profileDirectory = new URL('../content/authors/', import.meta.url)
const authors = (await Promise.all(
  (await readdir(profileDirectory))
    .filter((file) => file.endsWith('.json'))
    .map(async (file) => JSON.parse(await readFile(new URL(file, profileDirectory), 'utf8'))),
)).sort((a, b) => a.authorOrder - b.authorOrder)
const catalog = JSON.parse(await readFile(new URL('../content/animations/catalog.json', import.meta.url), 'utf8'))

const sources = [
  'https://opac.nlv.gov.vn/chi-tiet-tai-lieu/cac-bai-toan-xac-suat-nang-cao-ve-duong-202611302120813201147',
  'https://nxbthuanhoa.hue.gov.vn/book/sach-khac/cac-bai-toan-xac-suat-nang-cao-ve-duong-di-ngau-nhien-danh-cho-hoc-sinh-chuyen-toan-thcs-song-ngu-viet-anh-phien-ban-thu-2.html',
  'https://nlv.gov.vn/dmdocuments/tmqg-09-2026.pdf#page=144',
]

const browser = await chromium.launch({
  ...(process.env.CHROME_EXECUTABLE
    ? { executablePath: process.env.CHROME_EXECUTABLE }
    : { channel: 'chrome' }),
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})

async function checkWidths(page) {
  const dimensions = await page.evaluate(() => ({
    viewport: innerWidth,
    content: document.documentElement.scrollWidth,
  }))
  assert.ok(dimensions.content <= dimensions.viewport, JSON.stringify(dimensions))
}

async function checkTitlePhrase(page) {
  const lines = await page.locator('#hero-title span').last().evaluate((element) => {
    const node = element.lastChild
    const phrase = 'đường đi ngẫu nhiên'
    const start = node.textContent.indexOf(phrase)
    const range = document.createRange()
    range.setStart(node, start)
    range.setEnd(node, start + phrase.length)
    return range.getClientRects().length
  })
  assert.equal(lines, 1)
}

async function takeScreenshot(page, name) {
  if (process.env.RANDOM_PATHS_SKIP_SCREENSHOTS) return
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: new URL(name, output).pathname, animations: 'disabled' })
}

async function waitForModel(page) {
  await page.waitForFunction(() => document.querySelector('model-viewer')?.loaded === true)
  await page.waitForFunction(() => document.querySelector('model-viewer')?.modelIsVisible === true)
  await page.locator('.book-viewer[data-state="ready"]').waitFor()
}

async function camera(page) {
  return page.locator('model-viewer').evaluate((viewer) => {
    const { theta, phi, radius } = viewer.getCameraOrbit()
    return { theta, phi, radius }
  })
}

async function swipeUp(page, viewer) {
  const bounds = await viewer.boundingBox()
  assert.ok(bounds)
  const client = await page.context().newCDPSession(page)
  const x = Math.round(bounds.x + bounds.width * .51)
  const y = Math.round(bounds.y + bounds.height * .7)
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let distance = 20; distance <= 200; distance += 20) {
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y - distance }],
    })
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await client.detach()
}

async function checkAnimationSelection(page, { problem, case: example, file }) {
  const problemSelect = page.locator('#animation-problem')
  if (await problemSelect.count() && await problemSelect.inputValue() !== problem) {
    await problemSelect.selectOption(problem)
  }
  await page.getByRole('button', { name: example, exact: true }).click()
  await page.getByRole('button', { name: 'Phát ảnh động', exact: true }).click()
  const image = page.locator('.animation-viewer__image')
  await image.waitFor()
  await image.evaluate((element) => element.decode())
  assert.ok(new URL(await image.getAttribute('src'), page.url()).pathname.endsWith('/' + file))
}

try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await desktop.newPage()
  const pageErrors = []
  const externalRequests = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.host !== new URL(origin).host) externalRequests.push(url.href)
  })
  let releaseModel
  const pendingModel = new Promise((resolve) => { releaseModel = resolve })
  await page.route('**/random-paths.glb', async (route) => {
    await pendingModel
    await route.continue()
  })
  await page.goto(origin)
  await page.getByRole('heading', { level: 1, name: /Các bài toán xác suất nâng cao về đường đi ngẫu nhiên/ }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  await checkWidths(page)
  await checkTitlePhrase(page)
  assert.equal(await page.locator('html').getAttribute('lang'), 'vi')
  assert.deepEqual(await page.locator('.statistics dd').allTextContents(), ['425', '6', '2', '7'])
  assert.equal(await page.locator('.statistics + section').getAttribute('id'), 'book')

  const initialPoster = page.locator('.book-viewer__poster')
  assert.ok(await initialPoster.isVisible())
  assert.ok(await initialPoster.evaluate(async (image) => { await image.decode(); return image.naturalWidth > 0 }))
  const beforeModel = await page.locator('.statistics').boundingBox()
  releaseModel()
  await waitForModel(page)
  assert.equal((await page.locator('.statistics').boundingBox()).y, beforeModel.y)
  const initial = await camera(page)
  await takeScreenshot(page, 'desktop.png')

  await page.getByRole('link', { name: 'Giới thiệu cuốn sách' }).click()
  assert.equal(new URL(page.url()).hash, '#book')
  assert.deepEqual(await page.locator('#book .book-intro__sources a').evaluateAll((anchors) => anchors.map((anchor) => anchor.href)), sources.slice(0, 2))
  assert.equal(await page.locator('#book .book-intro__library').getAttribute('href'), '#animations')
  await page.getByRole('link', { name: 'Tác giả', exact: true }).click()
  assert.equal(new URL(page.url()).hash, '#authors')

  const biographies = page.locator('#authors details')
  assert.equal(await biographies.count(), authors.length)
  for (const [index, author] of authors.entries()) {
    const biography = biographies.nth(index)
    assert.match(await biography.textContent(), new RegExp(author.name))
    const summary = biography.locator('summary')
    await summary.click()
    assert.equal(await biography.getAttribute('open'), '')
    const content = (await biography.textContent()).replace(/\s+/g, ' ')
    assert.ok(content.includes(author.vi.bio.replace(/\s+/g, ' ')), author.name)
    const images = biography.locator('img')
    if (author.portrait) {
      assert.equal(await images.count(), 1)
      const src = await images.getAttribute('src')
      assert.ok(src.includes(author.portrait.split('/').at(-1).replace('.webp', '')), src)
      await images.evaluate((image) => image.decode())
    } else {
      assert.equal(await images.count(), 0, author.name)
    }
  }

  const oldTop = await page.locator('#authors').evaluate((element) => element.getBoundingClientRect().top)
  await page.getByRole('button', { name: 'English' }).click()
  assert.equal(new URL(page.url()).hash, '#authors')
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.ok(Math.abs(await page.locator('#authors').evaluate((element) => element.getBoundingClientRect().top) - oldTop) < 3)
  for (const [index, author] of authors.entries()) {
    const biography = biographies.nth(index)
    assert.ok((await biography.textContent()).replace(/\s+/g, ' ').includes(author.en.bio.replace(/\s+/g, ' ')), author.name)
  }

  await page.getByRole('link', { name: 'Resources', exact: true }).click()
  const actualSources = await page.locator('#resources a').evaluateAll((anchors) => anchors.map((anchor) => anchor.href))
  assert.deepEqual(actualSources, sources)
  await page.getByRole('button', { name: 'Copy citation' }).click()
  await page.getByText('Citation copied.', { exact: true }).waitFor()
  const citation = await page.evaluate(() => navigator.clipboard.readText())
  assert.ok(citation.startsWith(authors.map((author) => author.name).join(', ')))
  assert.ok(citation.includes('Advanced Probability Problems on Random Paths for Gifted Secondary School Mathematics Students'))
  assert.ok(citation.includes('978-632-6263-01-5'))
  await page.getByRole('button', { name: 'Tiếng Việt' }).click()
  await page.getByRole('button', { name: 'Sao chép trích dẫn' }).click()
  await page.getByText('Đã sao chép trích dẫn.', { exact: true }).waitFor()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /song ngữ Việt–Anh/)

  await page.getByRole('link', { name: 'Trang chủ Random Paths' }).first().click()
  await page.waitForFunction(() => scrollY === 0)
  const viewer = page.locator('model-viewer')
  const bounds = await viewer.boundingBox()
  await page.mouse.move(bounds.x + bounds.width * .5, bounds.y + bounds.height * .5)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * .69, bounds.y + bounds.height * .53, { steps: 12 })
  await page.mouse.up()
  await page.waitForFunction((theta) => Math.abs(document.querySelector('model-viewer').getCameraOrbit().theta - theta) > .12, initial.theta)
  await page.getByRole('button', { name: /Phóng to/i }).click()
  await page.waitForFunction((radius) => document.querySelector('model-viewer').getCameraOrbit().radius < radius - .01, initial.radius)
  await page.getByRole('button', { name: /Đặt lại góc nhìn/i }).click()
  await page.waitForFunction(({ theta, radius }) => {
    const current = document.querySelector('model-viewer').getCameraOrbit()
    return Math.abs(current.theta - theta) < .03 && Math.abs(current.radius - radius) < .03
  }, initial)
  await viewer.locator('.userInput').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction((theta) => Math.abs(document.querySelector('model-viewer').getCameraOrbit().theta - theta) > .04, initial.theta)

  await page.getByRole('link', { name: 'Tra cứu ảnh động', exact: true }).last().click()
  assert.equal(new URL(page.url()).hash, '#animations')
  const code = page.locator('#animation-code')
  await code.waitFor()
  assert.equal(await page.locator('.animation-viewer__image').count(), 0)
  for (const problem of ['1.10', '3.9']) {
    await code.fill(problem)
    await page.getByText('Không tìm thấy bài toán phù hợp.', { exact: true }).waitFor()
  }
  for (const problem of ['1.1', '3.9a', '3.9b', '5.1', '5.10']) {
    await code.fill(problem)
    const examples = catalog.filter((entry) => entry.problem === problem)
    await checkAnimationSelection(page, examples[0])
  }
  await code.fill('')
  await page.locator('#animation-category').selectOption('6')
  const filtered = await page.locator('#animation-problem option').evaluateAll((options) => options.map((option) => option.value).filter(Boolean))
  assert.deepEqual(filtered, [...new Set(catalog.filter((entry) => entry.category === 6).map((entry) => entry.problem))])
  await page.locator('#animation-category').selectOption({ index: 0 })

  for (const entry of catalog) await checkAnimationSelection(page, entry)
  await page.getByRole('button', { name: 'Phát lại', exact: true }).click()
  await page.locator('.animation-viewer__image').evaluate((element) => element.decode())
  const animatedImage = page.locator('.animation-viewer__image')
  const firstFrame = await animatedImage.screenshot()
  await new Promise((resolve) => setTimeout(resolve, 530))
  assert.ok(!firstFrame.equals(await animatedImage.screenshot()))
  await page.getByRole('button', { name: 'Dừng', exact: true }).click()
  assert.equal(await page.locator('.animation-viewer__image').count(), 0)
  assert.deepEqual(pageErrors, [])
  assert.deepEqual(externalRequests, [])

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const phone = await mobile.newPage()
  await phone.goto(origin)
  await waitForModel(phone)
  await checkWidths(phone)
  await checkTitlePhrase(phone)
  const columnCount = await phone.locator('.statistics').evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)
  assert.equal(columnCount, 2)
  await phone.setViewportSize({ width: 390, height: 932 })
  await takeScreenshot(phone, 'mobile.png')
  await phone.setViewportSize({ width: 390, height: 844 })

  const phoneViewer = phone.locator('model-viewer')
  await phoneViewer.scrollIntoViewIfNeeded()
  const beforeSwipe = await phone.evaluate(() => scrollY)
  await swipeUp(phone, phoneViewer)
  await phone.waitForFunction((scrollBefore) => scrollY > scrollBefore + 30, beforeSwipe)
  await phone.getByRole('button', { name: 'Mở menu' }).tap()
  await phone.getByRole('link', { name: 'Tra cứu ảnh động', exact: true }).first().tap()
  assert.equal(new URL(phone.url()).hash, '#animations')
  const search = phone.getByRole('searchbox')
  await search.waitFor()
  await checkWidths(phone)
  assert.ok((await search.boundingBox()).height >= 44)
  await search.tap()
  await search.fill('3.9a')
  await phone.getByRole('heading', { level: 1 }).waitFor()
  await search.blur()
  await phone.getByRole('button', { name: 'TH2', exact: true }).tap()
  await phone.getByRole('button', { name: 'Phát ảnh động', exact: true }).tap()
  await phone.locator('.animation-viewer__image').evaluate((element) => element.decode())
  await phone.getByRole('button', { name: 'Phát lại', exact: true }).blur()
  await phone.setViewportSize({ width: 390, height: 1080 })
  await phone.evaluate(() => scrollTo(0, 0))
  await takeScreenshot(phone, 'mobile-library.png')

  for (const width of [375, 320, 844]) {
    await phone.setViewportSize({ width, height: width === 844 ? 390 : 844 })
    await checkWidths(phone)
    await phone.goto(origin)
    await phone.locator('#hero-title').waitFor()
    await checkWidths(phone)
    await phone.getByRole('button', { name: 'English' }).click()
    await checkWidths(phone)
    await phone.goto(`${origin}/#animations`)
    await search.waitFor()
  }

  const fallback = await browser.newPage()
  await fallback.route('**/random-paths.glb', (route) => route.abort())
  await fallback.goto(origin)
  await fallback.getByText(/không thể tải mô hình 3D/i).waitFor()
  const poster = fallback.locator('.book-viewer__poster')
  assert.ok(await poster.isVisible())
  assert.ok(await poster.evaluate((image) => image.complete && image.naturalWidth > 0))

  const unsupported = await browser.newPage()
  await unsupported.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : originalGetContext.call(this, kind, ...args)
    }
  })
  await unsupported.goto(origin)
  await unsupported.locator('.book-viewer[data-state="fallback"]').waitFor()
  assert.ok(await unsupported.locator('.book-viewer__poster').isVisible())

  const motion = await browser.newPage({ reducedMotion: 'reduce' })
  await motion.goto(origin)
  await waitForModel(motion)
  assert.equal(await motion.locator('model-viewer').evaluate((element) => element.interpolationDecay), 0)
  const svgLoads = []
  motion.on('request', (request) => {
    if (request.url().includes('/content/animations/') && new URL(request.url()).pathname.endsWith('.svg')) {
      svgLoads.push(request.url())
    }
  })
  await motion.goto(`${origin}/#animations`)
  await motion.locator('#animation-code').fill('3.9a')
  await motion.getByRole('button', { name: 'TH2', exact: true }).click()
  assert.deepEqual(svgLoads, [])
  await motion.getByRole('button', { name: 'English' }).click()
  assert.equal(new URL(motion.url()).hash, '#animations')
  assert.deepEqual(svgLoads, [])
  await motion.route('**/3.9a/TH2.svg*', (route) => route.abort())
  await motion.getByRole('button', { name: 'Play animation', exact: true }).click()
  await motion.getByText(/could not load the animation/i).waitFor()
  assert.equal(svgLoads.length, 1)

  console.log(`Home, mobile, 3D, author profiles and bibliography passed (${browser.version()}).`)
  console.log(`All ${catalog.length} animations played and decoded from ${new Set(catalog.map((entry) => entry.problem)).size} problem codes.`)
} finally {
  await browser.close()
}
