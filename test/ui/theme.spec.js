import { test, expect } from '@playwright/test'

// The theme file is the single place for Scootch's visual values. These tests treat the
// demo as the fixture: they check that the tokens reach the panel, Layers and bar, that a
// live edit moves the UI without a reload, and that the light / dark scopes stay apart.

const openPanel = async (page, theme = 'light') => {
  await page.addInitScript((theme) => localStorage.setItem('scootch-settings', JSON.stringify({ layout: 'panel', theme })), theme)
  await page.goto('/')
  const panel = page.locator('.sc-panel')
  await expect(panel).toBeVisible()
  return panel
}

const tokens = (panel) =>
  panel.evaluate((el) => {
    const style = getComputedStyle(el)
    return {
      surface: style.getPropertyValue('--sc-surface').trim(),
      primary: style.getPropertyValue('--sc-primary').trim(),
      shadow: style.getPropertyValue('--sc-shadow-color').trim(),
      scheme: style.colorScheme,
    }
  })

test('theme tokens style the panel, Layers and the side panel width', async ({ page }) => {
  const panel = await openPanel(page)

  // A token that exists only in the fork theme. Its presence proves the file reached the page.
  const layersWidth = await panel.evaluate((el) => getComputedStyle(el).getPropertyValue('--sc-layers-width').trim())
  expect(layersWidth).toBe('min(280px, calc(100vw - 32px))')

  await expect(panel).toHaveCSS('width', '344px')
  await page.getByRole('button', { name: 'Layers' }).click()
  await expect(page.locator('.sc-layers')).toHaveCSS('width', '280px')
})

test('an edited token updates the UI without a reload', async ({ page }) => {
  const panel = await openPanel(page)
  const before = await panel.evaluate((el) => getComputedStyle(el).backgroundColor)

  await panel.evaluate((el) => el.style.setProperty('--sc-surface', '#123456'))
  await expect(panel).toHaveCSS('background-color', 'rgb(18, 52, 86)')

  await panel.evaluate((el) => el.style.removeProperty('--sc-surface'))
  await expect(panel).toHaveCSS('background-color', before)
})

test('the dark panel takes the dark colour inputs', async ({ page }) => {
  const panel = await openPanel(page, 'dark')
  expect(await tokens(panel)).toEqual({
    surface: 'oklch(0.18 0 0)',
    primary: '#dcdcdc',
    shadow: '#000000',
    scheme: 'dark',
  })
})

test('a light panel on a dark page keeps the light inputs', async ({ page }) => {
  const panel = await openPanel(page, 'light')

  // Set both scopes in one task so React cannot re-render between the writes and the read.
  const values = await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark'
    const panel = document.querySelector('.sc-panel')
    panel.dataset.theme = 'light'
    const style = getComputedStyle(panel)
    return {
      surface: style.getPropertyValue('--sc-surface').trim(),
      primary: style.getPropertyValue('--sc-primary').trim(),
      scheme: style.colorScheme,
      pageSurface: getComputedStyle(document.documentElement).getPropertyValue('--sc-surface').trim(),
    }
  })

  expect(values).toEqual({
    surface: 'oklch(1 0 0)',
    primary: '#111111',
    scheme: 'light',
    pageSurface: 'oklch(0.18 0 0)',
  })
})

test('reduced motion zeroes the motion tokens', async ({ page }) => {
  const panel = await openPanel(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })

  const durations = await panel.evaluate((el) => {
    const style = getComputedStyle(el)
    return ['instant', 'micro', 'fast', 'standard', 'slow'].map((name) => style.getPropertyValue(`--sc-dur-${name}`).trim())
  })
  expect(durations).toEqual(['0ms', '0ms', '0ms', '0ms', '0ms'])
})
