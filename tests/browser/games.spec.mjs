import { expect, test } from '@playwright/test'

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('The Naughty Elf reveals the elf, starts a new round and restores focus', async ({ page }) => {
  await page.clock.install({ time: 0 })
  await page.goto('./')
  const start = page.getByRole('button', { name: 'Play The Naughty Elf' })
  const controls = page.getByRole('region', { name: 'The Naughty Elf' })
  const hint = page.getByRole('button', { name: 'Hint', exact: true })
  await start.click()
  await page.getByRole('button', { name: /Easy/ }).click()
  await hint.click()
  await page.getByRole('button', { name: 'Show me' }).click()
  await expect(page.getByRole('button', { name: 'Found the elf' })).toBeFocused()
  // A slow render can outlast the two-second message before Playwright reads it.
  await page.clock.pauseAt(60_000)
  await page.keyboard.press('Enter')
  await expect(controls.getByRole('status')).toContainText('You found me!')
  await page.clock.fastForward(2000)
  await page.clock.resume()

  await expect(hint).toBeVisible()
  await expect(controls).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(hint).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(start).toBeFocused()
})

test('Snowball Showdown scores, resumes and ducks in portrait', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('./')
  const globe = page.getByRole('button', { name: 'Play Snowball Showdown' })
  const field = page.getByRole('group', { name: /Hit every elf/ })
  await globe.click()
  await page.getByRole('button', { name: 'Easy' }).click()
  await expect(field).toBeFocused()

  // Easy starts with the keyboard aimed at the first elf.
  await page.keyboard.press('Enter')
  await expect(page.getByText('Score 10', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Resume' }).click()
  await expect(field).toBeFocused()
  await expect(page.getByText('Score 10', { exact: true })).toBeVisible()

  const duck = page.getByRole('button', { name: 'Hold to duck' })
  await page.keyboard.down('Space')
  await expect(duck).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.up('Space')
  await expect(duck).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.getByRole('button', { name: 'Back to the room' }).click()
  await expect(globe).toBeFocused()
})
