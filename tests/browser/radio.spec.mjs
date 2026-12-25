import { expect, test } from '@playwright/test'

test('the silent radio lights up, shows still notes and resets with reduced motion', async ({ page, baseURL }) => {
  const unexpected = []
  const origin = new URL(baseURL).origin
  page.on('request', request => {
    if (request.resourceType() === 'media' || new URL(request.url()).origin !== origin) {
      unexpected.push(request.url())
    }
  })
  await page.clock.install({ time: 0 })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('./')
  await page.getByRole('button', { name: 'Tree', exact: true }).click()
  const radio = page.getByRole('button', { name: /Light up the radio/ })
  await expect(radio).toBeInViewport()
  const { x, y, width, height } = await radio.boundingBox()
  const notes = () => page.screenshot({ clip: { x, y: y - height, width, height: height * 0.8 } })
  const dial = () => page.screenshot({ clip: {
    x: x + width * 0.6, y: y + height * 0.35, width: width * 0.3, height: height * 0.2,
  } })
  const dark = await dial()
  const empty = await notes()
  await radio.click()
  expect((await dial()).equals(dark)).toBe(false)
  await page.clock.pauseAt(60_000)
  await page.clock.fastForward(50)
  expect((await dial()).equals(dark)).toBe(true)
  await radio.press('Enter')
  await page.clock.fastForward(100)
  const lit = await dial()
  const still = await notes()
  expect(lit.equals(dark)).toBe(false)
  expect(still.equals(empty)).toBe(false)
  await page.clock.fastForward(1800)
  expect((await notes()).equals(still)).toBe(true)
  await page.clock.fastForward(3000)
  await page.clock.fastForward(50)
  expect((await dial()).equals(dark)).toBe(true)
  expect((await notes()).equals(empty)).toBe(true)
  expect(unexpected).toEqual([])
  expect(await page.pageErrors()).toEqual([])
})
