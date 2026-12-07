import { test, expect } from '@playwright/test'

// The demo opens in the bar layout, with the panel open. These tests treat it as the fixture:
// they check the Layers overlay that the fork adds, not the demo's own content.

test('opens, selects a layer, and outlines it on hover', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Layers' }).click()
  await expect(page.locator('.sc-layers')).toBeVisible()
  await expect(page.getByRole('treeitem')).toHaveCount(5)

  const main = page.getByRole('treeitem', { name: 'main.main' })
  await main.click()
  await expect(page.locator('.sc-head .sc-el')).toHaveText('main.main')
  await expect(main).toHaveAttribute('aria-selected', 'true')

  await main.hover()
  await expect(page.locator('.sc-layer-outline')).toBeVisible()
})

test('reveals a selection made on the page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Layers' }).click()
  await page.locator('h1').click()

  const row = page.locator('.sc-layer[data-selected]')
  await expect(row).toContainText('h1.text-display')
  await expect(row).toBeVisible()
})

test('keeps its expansion when closed and reopened', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Layers' }).click()
  await page.locator('.sc-layer', { hasText: 'aside.sidebar' }).locator('.sc-layer-caret[data-action]').click()
  await expect(page.getByRole('treeitem')).toHaveCount(9)

  await page.getByRole('button', { name: 'Close layers' }).click()
  await expect(page.locator('.sc-layers')).toHaveCount(0)

  await page.getByRole('button', { name: 'Layers' }).click()
  await expect(page.getByRole('treeitem')).toHaveCount(9)
})
