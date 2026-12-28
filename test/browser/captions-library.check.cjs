// Browser checks: sign captions, replay, shared links and the sign library.
const { chromium, launchOptions, BASE, OUT } = require('./browser.cjs')

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)
}

;(async () => {
  const browser = await chromium.launch(launchOptions())
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const errors = []
  const open = async (path, viewport) => {
    const page = await context.newPage()
    if (viewport) await page.setViewportSize(viewport)
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' })
    return page
  }
  const badge = (page, state) =>
    page.waitForFunction((text) => document.querySelector('.canvas-badge')?.textContent.includes(text), state, {
      timeout: 30000,
    })
  const strip = (page) =>
    page
      .locator('.gloss-strip li')
      .evaluateAll((items) => items.map((item) => (item.querySelector('[aria-hidden]') ?? item).textContent))

  // A shared link fills the message and signs it, captioned in ISL order.
  const page = await open(`/?${new URLSearchParams({ text: 'I need water, Om' })}`)
  check(
    'shared link fills the message',
    (await page.locator('.translator-controls input').inputValue()) === 'I need water, Om',
  )
  await badge(page, 'signing')
  check(
    'caption lists the signs in ISL order',
    (await strip(page)).join(' ') === 'I WATER OM NEED',
    (await strip(page)).join(' '),
  )
  check('one sign is marked current', (await page.locator('.gloss-strip [aria-current="step"]').count()) === 1)
  check(
    'fingerspelling marks its letter',
    await page
      .waitForFunction(() => document.querySelector('.gloss-strip .is-spelled .is-letter')?.textContent === 'M', null, {
        timeout: 30000,
      })
      .then(
        () => true,
        () => false,
      ),
  )
  await badge(page, 'ready')
  check('every sign ends as played', (await page.locator('.gloss-strip li.is-played').count()) === 4)

  const footer = page.locator('.terminal-footer-live')
  await footer.getByRole('button', { name: 'Replay the last signs' }).click()
  await badge(page, 'signing')
  check('replay signs the phrase again', (await strip(page)).length === 4)
  await footer.getByRole('button', { name: 'Stop translation' }).click()
  await badge(page, 'ready')

  await page.locator('.translator-controls input').fill('hello friend')
  await footer.getByRole('button', { name: 'Copy a link to this message' }).click()
  await footer.getByRole('button', { name: 'Link copied' }).waitFor({ timeout: 3000 })
  check(
    'copied link carries the message',
    (await page.evaluate(() => navigator.clipboard.readText())) === `${new URL(BASE).origin}/?text=hello+friend`,
  )

  await footer.getByRole('button', { name: 'Reset avatar' }).click()
  await badge(page, 'ready')
  check('reset clears the caption', (await page.locator('.gloss-strip').count()) === 0)
  await page.close()

  // Sign library: search in Hindi, play, and tell the letter I from the pronoun.
  const signs = await open('/signs')
  await signs.locator('.signs-search input').fill('पानी')
  check(
    'Hindi search finds WATER',
    await signs
      .locator('.signs-group button')
      .allTextContents()
      .then((labels) => labels.join() === 'WATER'),
  )
  await badge(signs, 'ready')
  await signs.getByRole('button', { name: 'WATER', exact: true }).click()
  await badge(signs, 'signing')
  check('library plays a sign', (await signs.locator('.signs-now strong').textContent()) === 'WATER')
  await signs.locator('.signs-search input').fill('')
  await signs.getByRole('button', { name: 'Letter I', exact: true }).click()
  await badge(signs, 'signing')
  check(
    'only the letter I is selected',
    (await signs
      .locator('.signs-group [aria-pressed="true"]')
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')).join())) === 'Letter I',
  )
  await signs.locator('.signs-search input').fill('zzz')
  check(
    'an unknown word links to the translator',
    (await signs.locator('.signs-empty a').getAttribute('href')) === '/?text=zzz',
  )
  await signs.close()

  const phone = await open('/signs', { width: 390, height: 844 })
  check('library fits a phone', await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await phone.screenshot({ path: `${OUT}/library-mobile.png` })
  const shared = await open('/?text=hello&avatar=human', { width: 390, height: 844 })
  await badge(shared, 'signing')
  check(
    'a shared Human sign loads only the human model on a phone',
    await shared.evaluate(() => {
      const models = performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.glb'))
      return models.length === 1 && models[0].name.endsWith('/models/human.glb')
    }),
  )
  check(
    'shared link brings the avatar into view on a phone',
    await shared.evaluate(() => {
      const box = document.querySelector('.avatar-canvas').getBoundingClientRect()
      return box.top < innerHeight && box.bottom > 0
    }),
  )
  check(
    'caption clears the quick signs and message box',
    await shared.evaluate(() => {
      const caption = document.querySelector('.gloss-strip').getBoundingClientRect()
      return (
        caption.height > 0 &&
        ['.quick-phrases', '.translator-controls'].every(
          (selector) => caption.bottom <= document.querySelector(selector).getBoundingClientRect().top,
        )
      )
    }),
  )
  await shared.screenshot({ path: `${OUT}/captions-mobile.png` })
  await badge(shared, 'ready')
  // The idle mobile poster shifts the signer to the right. A turned hand
  // would pass the edge of the screen if the canvas stayed there.
  const canvas = shared.locator('.avatar-canvas')
  const aside = () =>
    shared.waitForFunction(() => document.querySelector('.avatar-canvas').getBoundingClientRect().left > 50)
  const centred = () =>
    shared.waitForFunction(() => Math.abs(document.querySelector('.avatar-canvas').getBoundingClientRect().left) < 1)
  await aside()
  const touch = { pointerType: 'touch', pointerId: 1, isPrimary: true, clientY: 360 }
  await canvas.dispatchEvent('pointerdown', { ...touch, clientX: 150 })
  await canvas.dispatchEvent('pointermove', { ...touch, clientX: 240 })
  await centred()
  check('a sideways swipe centres the idle Human signer', true)
  await canvas.dispatchEvent('pointerup', { ...touch, clientX: 240 })
  await aside()
  check('the signer steps back beside the title on release', true)

  // Stop freezes the current pose. The signer's outstretched hands still
  // need the whole stage until another sign finishes or the player resets.
  const message = shared.locator('.translator-controls input')
  await message.fill('ROOM')
  await message.press('Enter')
  await badge(shared, 'signing')
  await centred()
  await shared.locator('.terminal-footer .playback-stop').click()
  await badge(shared, 'ready')
  await canvas.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  check('stopping mid-sign keeps the pose centred', Math.abs((await canvas.boundingBox()).x) < 1)

  check('no uncaught page errors', errors.length === 0, errors.join('; '))
  await browser.close()
  const failed = results.filter((result) => !result.ok)
  console.log(`\n${results.length - failed.length}/${results.length} passed`)
  process.exit(failed.length ? 1 : 0)
})().catch((error) => {
  console.error(error)
  process.exit(2)
})
