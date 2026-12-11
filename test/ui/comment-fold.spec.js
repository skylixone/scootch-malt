import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// The Comment section in the panel is folded to its heading until the user chooses it. These tests
// cover the default state, the caret path, the note that survives a reload, and the marker that opens
// the fold it points at. Each test uses its own path so a saved note cannot cross into another test.

const clearNotes = async (request, path) => {
  const res = await request.get(`/api/notes?page=${encodeURIComponent(path)}`)
  if (!res.ok()) return
  for (const note of await res.json()) await request.delete('/api/notes', { data: { id: note.id } })
}

const open = async (page, request, path) => {
  await clearNotes(request, path)
  await page.addInitScript(() => localStorage.setItem('scootch-settings', JSON.stringify({ layout: 'bar', theme: 'light' })))
  await page.goto(path)
  await page.waitForTimeout(600)
  // Away from the marker spot, so a note from the previous run cannot intercept the pick.
  await page.locator('h1.text-display').click({ position: { x: 300, y: 10 } })
  await page.waitForTimeout(400)
  await expect(page.locator('.sc-panel')).toBeVisible()
}

const fold = (page) => page.locator('.sc-comment .sc-fold')
const textarea = (page) => page.locator('.sc-pinned textarea')

test('starts folded, with the caret outside the composer', async ({ page, request }) => {
  await open(page, request, '/comment-fold-default')

  await expect(fold(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('.sc-comment')).toHaveAttribute('data-collapsed', '')
  await expect(textarea(page)).toBeHidden()
  const active = await page.evaluate(() => document.activeElement?.tagName)
  expect(active).not.toBe('TEXTAREA')
})

test('opens on request, focuses the composer, and comes back folded after reload', async ({ page, request }) => {
  await open(page, request, '/comment-fold-reload')

  await fold(page).click()
  await expect(fold(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(textarea(page)).toBeVisible()
  await expect(textarea(page)).toBeFocused()

  await textarea(page).fill('A note behind the fold')
  await textarea(page).press('Enter')
  await expect(page.locator('.sc-ui-thread-text')).toHaveText('A note behind the fold')
  await expect(fold(page)).toHaveText('Comment (1)')

  await fold(page).click()
  await expect(fold(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(textarea(page)).toBeHidden()

  await page.reload()
  await page.waitForTimeout(800)
  // A different point from the saved marker at 300,10, so the marker cannot take the pick.
  await page.locator('h1.text-display').click({ position: { x: 100, y: 10 } })
  await page.waitForTimeout(400)

  await expect(fold(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(fold(page)).toHaveText('Comment (1)')
  await fold(page).click()
  await expect(page.locator('.sc-ui-thread-text')).toHaveText('A note behind the fold')
})

test('a marker opens the fold and shows the note it belongs to', async ({ page, request }) => {
  await open(page, request, '/comment-fold-marker')

  await fold(page).click()
  await textarea(page).fill('Found from its marker')
  await textarea(page).press('Enter')
  await expect(page.locator('.sc-ui-thread-text')).toBeVisible()

  await fold(page).click()
  await expect(fold(page)).toHaveAttribute('aria-expanded', 'false')

  await page.locator('.sc-ui-marker').first().click()
  await expect(fold(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.sc-ui-thread[data-focus]')).toBeVisible()
  await expect(page.locator('.sc-ui-thread[data-focus] textarea')).toHaveValue('Found from its marker')
})

test('the folded and open heading pass an axe scan', async ({ page, request }) => {
  await open(page, request, '/comment-fold-axe')

  const scan = async () => {
    const { violations } = await new AxeBuilder({ page }).include('.sc-panel').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations).toEqual([])
  }
  await scan()
  await fold(page).click()
  await scan()
})
