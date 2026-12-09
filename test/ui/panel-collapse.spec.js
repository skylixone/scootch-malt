import { test, expect } from '@playwright/test'

// Issue #3: both side panels fold into their heading. The demo is the fixture: the bar layout is its
// default, and these tests switch it to the side-panel layout where the fold lives.

const box = async (locator) => {
  const b = await locator.boundingBox()
  expect(b).not.toBeNull()
  return b
}

// The side-panel layout, before the app mounts
const sidePanel = async (page, path = '/') => {
  await page.addInitScript(() => localStorage.setItem('scootch-settings', JSON.stringify({ layout: 'panel' })))
  await page.goto(path)
  await expect(page.locator('.sc-panel')).toBeVisible()
}

const openLayers = async (page) => {
  await page.getByRole('button', { name: 'Layers' }).click()
  await expect(page.locator('.sc-layers')).toBeVisible()
}

// A note from an earlier run leaves a marker over the page and can sit exactly where a test clicks.
// The fold test writes its note on its own page, so no other test clears that page mid-run.
const clearNotes = async (request, path) => {
  const res = await request.get(`/api/notes?page=${encodeURIComponent(path)}`)
  if (!res.ok()) return
  for (const note of await res.json()) await request.delete('/api/notes', { data: { id: note.id } })
}

test.beforeEach(async ({ request }) => {
  await clearNotes(request, '/')
})

test('layers folds to its header and back, by double-click and by button', async ({ page }) => {
  await page.goto('/')
  await openLayers(page)
  const panel = page.locator('.sc-layers')
  const tree = page.locator('.sc-layers-scroll')
  const fold = page.locator('.sc-layers-collapse')
  const openBox = await box(panel)

  await expect(fold).toHaveAttribute('aria-expanded', 'true')
  await expect(fold).toHaveAttribute('aria-controls', 'sc-layers-tree')

  // The tree's expansion is state in the mounted panel, and a fold must not lose it
  await page.locator('.sc-layer', { hasText: 'aside.sidebar' }).locator('.sc-layer-caret[data-action]').click()
  await expect(page.getByRole('treeitem')).toHaveCount(9)

  // Double-click the title, not a button
  await page.locator('.sc-layers-title').dblclick()
  await expect(tree).toBeHidden()
  await expect(fold).toHaveAttribute('aria-expanded', 'false')
  await expect(fold).toHaveAccessibleName('Expand layers')
  const headBox = await box(page.locator('.sc-layers-head'))
  const foldedBox = await box(panel)
  expect(Math.abs(foldedBox.height - headBox.height)).toBeLessThanOrEqual(1)
  expect(foldedBox.width).toBeCloseTo(openBox.width, 0)
  expect(foldedBox.x).toBeCloseTo(openBox.x, 0)
  expect(foldedBox.y).toBeCloseTo(openBox.y, 0)

  await page.locator('.sc-layers-title').dblclick()
  await expect(tree).toBeVisible()
  await expect(page.getByRole('treeitem')).toHaveCount(9)
  await expect(fold).toHaveAttribute('aria-expanded', 'true')

  // A double-click on the fold button toggles twice; the header must not add a third toggle
  await fold.dblclick()
  await expect(fold).toHaveAttribute('aria-expanded', 'true')
  await expect(tree).toBeVisible()

  // A double-click on Close closes, and must not also fold the header for the next open
  await page.getByRole('button', { name: 'Close layers' }).dblclick()
  await expect(page.locator('.sc-layers')).toHaveCount(0)
  await openLayers(page)
  await expect(page.locator('.sc-layers-collapse')).toHaveAttribute('aria-expanded', 'true')
})

test('layers keeps its fold through a reload, and the button toggles with Enter', async ({ page }) => {
  await page.goto('/')
  await openLayers(page)
  const fold = page.locator('.sc-layers-collapse')

  await fold.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.sc-layers-scroll')).toBeHidden()

  await page.reload()
  await expect(page.locator('.sc-layers')).toBeVisible()
  await expect(page.locator('.sc-layers-scroll')).toBeHidden()
  await expect(page.locator('.sc-layers-collapse')).toHaveAttribute('aria-expanded', 'false')
})

test('layers moves focus to the fold button when the tree hides', async ({ page }) => {
  await page.goto('/')
  await openLayers(page)
  const row = page.getByRole('treeitem').first()
  await row.focus()
  await expect(row).toBeFocused()

  // A programmatic click leaves focus in the tree, which is what a keyboard flow can do
  await page.locator('.sc-layers-collapse').evaluate((el) => el.click())
  await expect(page.locator('.sc-layers-collapse')).toBeFocused()
  await expect(page.locator('.sc-layers-scroll')).toBeHidden()
})

test('inspector folds to its bar, hides the body, and remembers it', async ({ page, request }) => {
  // This test writes a note. A page of its own keeps it out of the other tests' notes and markers.
  await clearNotes(request, '/fold-note')
  await sidePanel(page, '/fold-note?tabs')
  const panel = page.locator('.sc-panel')
  const bar = panel.locator('.sc-bar')
  const fold = panel.locator('.sc-panel-collapse')
  const width = (await box(panel)).width

  await expect(fold).toHaveAttribute('aria-expanded', 'true')
  await expect(fold).toHaveAttribute('aria-controls', 'sc-panel-body')

  // Give the panel a body, a tab row and a footer
  await page.locator('h1').click()
  await page.locator('.sc-pinned textarea').fill('A note for the fold test')
  await page.locator('.sc-pinned textarea').press('Enter')
  await expect(panel.locator('.sc-tabs')).toBeVisible()
  await expect(panel.locator('.sc-foot')).toBeVisible()
  // Text typed but not sent is the form state the fold must keep
  await page.locator('.sc-pinned textarea').fill('A draft that must survive')

  await panel.locator('.sc-name').dblclick()
  await expect(panel.locator('#sc-panel-body')).toBeHidden()
  await expect(fold).toHaveAttribute('aria-expanded', 'false')
  await expect(fold).toHaveAccessibleName('Expand panel')
  await expect(panel.locator('.sc-tabs')).toBeHidden()
  await expect(panel.locator('.sc-head')).toBeHidden()
  await expect(panel.locator('.sc-pinned')).toBeHidden()
  await expect(panel.locator('.sc-foot')).toBeHidden()
  const barBox = await box(bar)
  const foldedBox = await box(panel)
  expect(Math.abs(foldedBox.height - barBox.height)).toBeLessThanOrEqual(1)
  expect(foldedBox.width).toBeCloseTo(width, 0)

  // Unfolded, the body is the same mounted one, with its draft and its footer
  await fold.click()
  await expect(panel.locator('#sc-panel-body')).toBeVisible()
  await expect(panel.locator('.sc-pinned textarea')).toHaveValue('A draft that must survive')
  await expect(panel.locator('.sc-foot')).toBeVisible()
  await fold.click()
  await expect(panel.locator('#sc-panel-body')).toBeHidden()

  await page.reload()
  await expect(panel.locator('#sc-panel-body')).toBeHidden()
  await expect(panel.locator('.sc-panel-collapse')).toHaveAttribute('aria-expanded', 'false')

  await panel.locator('.sc-panel-collapse').click()
  await expect(panel.locator('#sc-panel-body')).toBeVisible()
  await expect(panel.locator('.sc-tabs')).toBeVisible()
})

test('inspector moves focus to the fold button when the body hides', async ({ page }) => {
  await sidePanel(page, '/?tabs')
  await page.locator('h1').click()
  const textarea = page.locator('.sc-pinned textarea')
  await textarea.focus()
  await expect(textarea).toBeFocused()

  await page.locator('.sc-panel-collapse').evaluate((el) => el.click())
  await expect(page.locator('.sc-panel-collapse')).toBeFocused()
  await expect(page.locator('#sc-panel-body')).toBeHidden()
})

test('double-clicking a bar button does not fold the panel', async ({ page }) => {
  await sidePanel(page)
  const fold = page.locator('.sc-panel-collapse')
  await page.getByRole('button', { name: 'Inspect' }).dblclick()
  await expect(page.locator('#sc-panel-body')).toBeVisible()
  await expect(fold).toHaveAttribute('aria-expanded', 'true')
})

test('a moved floating panel folds where it is', async ({ page }) => {
  await sidePanel(page)
  const panel = page.locator('.sc-panel')
  const bar = panel.locator('.sc-bar')
  const start = await box(bar)

  // Drag the bar away from the top-right home, then fold from the button
  await page.mouse.move(start.x + 60, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(start.x - 140, start.y + start.height / 2 + 130, { steps: 10 })
  await page.mouse.up()
  await expect.poll(async () => Math.round((await box(panel)).x)).not.toBe(Math.round(start.x))
  const moved = await box(panel)

  await panel.locator('.sc-panel-collapse').click()
  await expect(panel.locator('#sc-panel-body')).toBeHidden()
  const folded = await box(panel)
  expect(Math.abs(folded.x - moved.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(folded.y - moved.y)).toBeLessThanOrEqual(1)
})

test('a docked panel releases the page width when it folds, and takes it back', async ({ page }) => {
  await sidePanel(page)
  const panel = page.locator('.sc-panel')
  const margin = () => page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).marginRight))

  await page.locator('button[title^="Dock the panel"]').click()
  await expect(page.locator('.sc-dock-handle')).toBeVisible()
  await expect.poll(margin).toBeGreaterThan(0)
  const dockedWidth = await margin()
  const panelWidth = (await box(panel)).width

  await panel.locator('.sc-panel-collapse').click()
  await expect(panel.locator('#sc-panel-body')).toBeHidden()
  await expect.poll(margin).toBe(0)
  await expect(page.locator('.sc-dock-handle')).toHaveCount(0)
  expect((await box(panel)).width).toBeCloseTo(344, 0)

  await panel.locator('.sc-panel-collapse').click()
  await expect(panel.locator('#sc-panel-body')).toBeVisible()
  await expect.poll(margin).toBe(dockedWidth)
  await expect(page.locator('.sc-dock-handle')).toBeVisible()
  expect((await box(panel)).width).toBeCloseTo(panelWidth, 0)
})

test('the bar layout has no fold control and does not fold', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.sc-toolbar')).toBeVisible()
  await page.locator('h1').click()
  await expect(page.locator('.sc-panel')).toBeVisible()
  await expect(page.locator('.sc-panel-collapse')).toHaveCount(0)
  await expect(page.locator('.sc-panel')).not.toHaveAttribute('data-collapsed', /.*/)
  await expect(page.locator('#sc-panel-body')).toBeVisible()
})
