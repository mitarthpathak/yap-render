// Browser checks: the phone layout, from the opening stage to camera mode.
const { chromium, launchOptions, BASE, OUT } = require('./browser.cjs')

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === '' ? '' : ` — ${detail}`}`)
}

;(async () => {
  const browser = await chromium.launch(launchOptions())
  const errors = []
  const open = async (path, options = {}) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 664 },
      hasTouch: true,
      isMobile: true,
      ...options,
    })
    const page = await context.newPage()
    page.setDefaultTimeout(20000)
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`${BASE}${path}`, { waitUntil: 'load' })
    return page
  }
  const signing = (page, active) =>
    page.waitForFunction((value) => document.querySelector('main').hasAttribute('data-signing') === value, active)
  const stage = (page) => page.getAttribute('main', 'data-stage')
  const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

  const page = await open('/')
  await signing(page, true)
  check('the avatar greets the visitor', (await page.textContent('.gloss-strip')).trim() === 'HELLO')
  await page.waitForSelector('.stage-word-poster')
  check(
    'the sign being played is set behind the avatar',
    (await page.locator('.stage-word-poster span').first().textContent()) === 'HELLO',
  )
  check('signing changes the stage colour', (await stage(page)) !== 'coral', await stage(page))
  check(
    'the browser bar follows the stage',
    (await page.getAttribute('meta[name="theme-color"]', 'content')) === '#d9ed61',
  )
  await signing(page, false)
  check('the stage rests on coral', (await stage(page)) === 'coral')
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${OUT}/mobile-stage.png` })

  const small = await page.evaluate(() =>
    [...document.querySelectorAll('.topbar button, .hero button, .hero input:not([type="range"]), .mode-dock button')]
      .filter((element) => element.checkVisibility() && !element.disabled && !element.closest('[inert]'))
      .map((element) => ({
        name: element.getAttribute('aria-label') || element.textContent,
        box: element.getBoundingClientRect(),
      }))
      .filter(({ box }) => box.width < 44 || box.height < 44)
      .map(({ name }) => name),
  )
  check('every control on the stage is at least 44px', small.length === 0, small.join(', '))
  check(
    'the whole message box is on the first screen, above the dock',
    await page.evaluate(
      () =>
        document.querySelector('.translator-controls').getBoundingClientRect().bottom <=
        document.querySelector('.mode-dock').getBoundingClientRect().top,
    ),
  )
  check(
    'typing does not zoom the page on iOS',
    await page.evaluate(
      () => parseFloat(getComputedStyle(document.querySelector('.translator-controls input')).fontSize) >= 16,
    ),
  )
  check('no sideways scrolling', await fits(page))

  await page.fill('.translator-controls input', 'Thank you Amit')
  await page.tap('.translator-controls .translate-submit')
  await signing(page, true)
  await page.waitForFunction(
    () => document.querySelector('.stage-word-poster:last-child span')?.textContent === 'THANK YOU',
  )
  const wordColour = await stage(page)
  await page.waitForSelector('.stage-word-poster.is-letter')
  check('each sign brings its own colour', (await stage(page)) !== wordColour, `${wordColour}, ${await stage(page)}`)
  await page.tap('.terminal-footer .playback-stop')
  await signing(page, false)
  check('Stop ends the message', true)

  await page.tap('.stage-settings')
  await page.locator('.stage-sheet').getByRole('button', { name: 'Offline', exact: true }).tap()
  await page.locator('.stage-sheet').getByRole('button', { name: '2×', exact: true }).tap()
  check(
    'the settings sheet sets engine and speed',
    await page
      .locator('.stage-sheet [aria-pressed="true"]')
      .allTextContents()
      .then((texts) => texts.join() === 'Default,2×,Offline'),
  )
  await page.keyboard.press('Escape')
  await page.waitForSelector('.stage-sheet', { state: 'detached' })
  check(
    'focus returns to the settings button',
    await page.evaluate(() => document.activeElement?.classList.contains('stage-settings')),
  )

  await page.tap('.menu-toggle')
  check(
    'the menu lists every section',
    await page
      .locator('.nav-links a')
      .evaluateAll((links) => links.length === 4 && links.every((link) => link.checkVisibility())),
  )
  await page.keyboard.press('Escape')
  check('Escape closes the menu', !(await page.locator('.nav-links').evaluate((nav) => nav.checkVisibility())))

  await page.tap('[aria-label="Maximize avatar canvas"]')
  const last = page.locator('.avatar-command-list button').last()
  await last.tap()
  await signing(page, true)
  check(
    'the sign board keeps the avatar in view',
    await page.evaluate(() => {
      const box = document.querySelector('.avatar-canvas-shell').getBoundingClientRect()
      return box.top >= 0 && box.top < 80 && scrollY === 0
    }),
  )
  await page.screenshot({ path: `${OUT}/mobile-board.png` })
  await page.tap('[aria-label="Restore avatar canvas size"]')

  const story = page.locator('.sign-story-track')
  const chapters = []
  for (const part of [0.05, 0.3, 0.6, 0.9]) {
    await story.evaluate(
      (track, at) =>
        scrollTo({
          top: track.getBoundingClientRect().top + scrollY + (track.offsetHeight - innerHeight) * at,
          behavior: 'instant',
        }),
      part,
    )
    await page.waitForTimeout(250)
    chapters.push(await story.getAttribute('data-chapter'))
  }
  check('the story steps through its four chapters', chapters.join() === '0,1,2,3', chapters.join())
  await page.locator('.mode-dock [aria-controls="sign-stage"]').tap()
  await page.locator('.sign-stage-close').waitFor()
  await page.waitForTimeout(1200)
  check(
    'camera mode covers the header',
    await page.evaluate(() => {
      const box = document.querySelector('.sign-stage-close').getBoundingClientRect()
      return !!document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('.sign-stage-close')
    }),
  )
  await page.screenshot({ path: `${OUT}/mobile-camera.png` })
  await page.context().close()

  const [calm, tiny, library] = await Promise.all([
    open('/', { reducedMotion: 'reduce' }),
    open('/', { viewport: { width: 320, height: 568 } }),
    open('/signs'),
  ])
  await calm.waitForFunction(() => /ready/.test(document.querySelector('.canvas-badge')?.textContent))
  await calm.waitForTimeout(400)
  check(
    'reduced motion skips the greeting',
    !(await calm.locator('main').evaluate((main) => main.hasAttribute('data-signing'))),
  )
  check('a 320px phone fits', await fits(tiny))
  await library.getByRole('button', { name: 'WATER', exact: true }).tap()
  await library.waitForSelector('.stage-word-poster')
  check(
    'the library plays signs on the same stage',
    (await fits(library)) && (await library.locator('.stage-word-poster span').first().textContent()) === 'WATER',
  )
  await library.waitForTimeout(500)
  await library.screenshot({ path: `${OUT}/mobile-library.png` })

  check('no uncaught page errors', errors.length === 0, errors.join('; '))
  await browser.close()
  const failed = results.filter((result) => !result.ok)
  console.log(`\n${results.length - failed.length}/${results.length} passed`)
  process.exit(failed.length ? 1 : 0)
})().catch((error) => {
  console.error(error)
  process.exit(2)
})
