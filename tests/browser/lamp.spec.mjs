import { expect, test } from '@playwright/test'

test('the floor lamp redraws the still room and keeps its setting after the elf game', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('./')
  await page.getByRole('button', { name: 'Window', exact: true }).click()
  const lamp = page.getByRole('button', { name: 'Floor lamp' })
  await expect(lamp).toBeInViewport()
  await expect(lamp).toHaveAttribute('aria-pressed', 'true')
  // Sample the shade inside the rounded keyboard focus outline.
  const { x, y, width, height } = await lamp.boundingBox()
  const clip = { x: x + width / 4, y: y + height / 6, width: width / 2, height: height / 4 }
  const shade = () => page.screenshot({ clip })
  const lit = await shade()
  await lamp.click()
  await expect(lamp).toHaveAttribute('aria-pressed', 'false')
  const dim = await shade()
  expect(dim.equals(lit)).toBe(false)

  await page.getByRole('button', { name: 'Fire', exact: true }).click()
  await page.getByRole('button', { name: 'Play The Naughty Elf' }).click()
  await page.getByRole('button', { name: /Easy/ }).click()
  await expect(page.getByRole('region', { name: 'The Naughty Elf' })).toBeFocused()
  await expect(lamp).toBeHidden()
  await page.getByRole('button', { name: 'Window', exact: true }).click()
  expect((await shade()).equals(lit)).toBe(true)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Window', exact: true }).click()
  await expect(lamp).toHaveAttribute('aria-pressed', 'false')
  expect((await shade()).equals(dim)).toBe(true)

  await lamp.press('Enter')
  await expect(lamp).toHaveAttribute('aria-pressed', 'true')
  expect((await shade()).equals(lit)).toBe(true)
  expect(await page.pageErrors()).toEqual([])
})
