import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// The value-entry audit (docs/audits/2026-12-09-inputs.md). Each test uses its own path so a note
// saved on one path cannot leave a marker over another test's click.

const clearNotes = async (request, path) => {
  const res = await request.get(`/api/notes?page=${encodeURIComponent(path)}`)
  if (!res.ok()) return
  for (const note of await res.json()) await request.delete('/api/notes', { data: { id: note.id } })
}

const open = async (page, request, path, { mode = 'after', theme = 'light', width = 1440, height = 900 } = {}) => {
  await clearNotes(request, path)
  await page.addInitScript(() => localStorage.setItem('scootch-settings', JSON.stringify({ layout: 'bar', theme: 'light' })))
  await page.setViewportSize({ width, height })
  await page.goto(`${path}?inputs=${mode}`)
  await page.waitForTimeout(600)
  if (theme === 'dark') {
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await page.waitForTimeout(500)
  }
  await page.locator('h1.text-display').click()
  await page.waitForTimeout(400)
  await expect(page.locator('.sc-panel')).toBeVisible()
  const fold = page.locator('.sc-fold', { hasText: 'Spacing' })
  if ((await fold.getAttribute('aria-expanded')) === 'false') await fold.click()
  // The comment section now starts folded; these tests are about its controls, so open it first.
  // Keyboard, not a click: at 200% the pinned row can sit under the bottom bar.
  const comment = page.locator('.sc-fold', { hasText: 'Comment' })
  if ((await comment.getAttribute('aria-expanded')) === 'false') {
    await comment.focus()
    await page.keyboard.press('Enter')
  }
  await page.waitForTimeout(250)
}

const widthInput = (page) => page.locator('.sc-size-row .sc-ui-token-field input').first()
const widthField = (page) => page.locator('.sc-size-row .sc-ui-token-field').first()

// The composited colours, not the raw token values: alpha and color-mix are resolved in the page.
const contrast = (page, selector, pseudo = null) =>
  page.evaluate(
    ({ selector, pseudo }) => {
      const el = document.querySelector(selector)
      if (!el) return null
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const rgba = (css) => {
        ctx.clearRect(0, 0, 1, 1)
        ctx.fillStyle = '#010203'
        ctx.fillStyle = css
        ctx.fillRect(0, 0, 1, 1)
        const d = ctx.getImageData(0, 0, 1, 1).data
        return [d[0], d[1], d[2], d[3] / 255]
      }
      const over = (fg, bg) => {
        const a = fg[3] + bg[3] * (1 - fg[3])
        if (!a) return [0, 0, 0, 0]
        return [0, 1, 2].map((i) => (fg[i] * fg[3] + bg[i] * bg[3] * (1 - fg[3])) / a).concat(a)
      }
      const lum = (c) => {
        const f = (v) => {
          v /= 255
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
        }
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
      }
      const ratio = (a, b) => {
        const l1 = lum(a)
        const l2 = lum(b)
        return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100
      }
      const layers = []
      for (let n = el; n; n = n.parentElement) layers.push(rgba(getComputedStyle(n).backgroundColor))
      let bg = [255, 255, 255, 1]
      for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg)
      const cs = getComputedStyle(el, pseudo || undefined)
      const fg = rgba(cs.color)
      return {
        ratio: ratio(over(fg, bg), bg),
        color: cs.color,
        background: bg.map((v, i) => (i === 3 ? v : Math.round(v))).join(','),
      }
    },
    { selector, pseudo },
  )

const borderContrast = (page, selector) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector)
    if (!el) return null
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const rgba = (css) => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#010203'
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return [d[0], d[1], d[2], d[3] / 255]
    }
    const over = (fg, bg) => {
      const a = fg[3] + bg[3] * (1 - fg[3])
      if (!a) return [0, 0, 0, 0]
      return [0, 1, 2].map((i) => (fg[i] * fg[3] + bg[i] * bg[3] * (1 - fg[3])) / a).concat(a)
    }
    const lum = (c) => {
      const f = (v) => {
        v /= 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    }
    const parts = el.parentElement
    let bg = [255, 255, 255, 1]
    const layers = []
    for (let n = parts; n; n = n.parentElement) layers.push(rgba(getComputedStyle(n).backgroundColor))
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg)
    const border = rgba(getComputedStyle(el).borderTopColor)
    const l1 = lum(over(border, bg))
    const l2 = lum(bg)
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100
  }, selector)

test('the demo switch flips the attribute and the input styles', async ({ page, request }) => {
  await open(page, request, '/inputs-switch', { mode: 'before' })
  await expect(page.locator('html')).toHaveAttribute('data-inputs', 'before')
  const before = await page.evaluate(() => {
    const f = document.querySelector('.sc-size-row .sc-ui-token-field')
    const c = document.querySelector('.sc-ui-comment-composer')
    const save = document.querySelector('.sc-ui-comment-save')
    return {
      fieldBg: getComputedStyle(f).backgroundColor,
      fieldBorder: getComputedStyle(f).borderTopWidth,
      composerPadding: getComputedStyle(c).paddingTop,
      composerBorder: getComputedStyle(c).borderTopWidth,
      saveVisible: !!save && save.getClientRects().length > 0,
    }
  })
  expect(before.fieldBg).toBe('rgb(242, 244, 246)')
  expect(before.fieldBorder).toBe('0px')
  expect(before.composerPadding).toBe('0px')
  expect(before.composerBorder).toBe('0px')
  expect(before.saveVisible).toBe(false)

  await page.getByRole('button', { name: 'Inputs: before' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-inputs', 'after')
  await page.waitForTimeout(300)
  await expect(page.getByRole('button', { name: 'Inputs: after' })).toBeVisible()
  const after = await page.evaluate(() => {
    const f = document.querySelector('.sc-size-row .sc-ui-token-field')
    const c = document.querySelector('.sc-ui-comment-composer')
    const save = document.querySelector('.sc-ui-comment-save')
    return {
      fieldBg: getComputedStyle(f).backgroundColor,
      fieldBorder: getComputedStyle(f).borderTopWidth,
      composerPadding: getComputedStyle(c).paddingTop,
      composerBorder: getComputedStyle(c).borderTopWidth,
      saveVisible: !!save && save.getClientRects().length > 0,
    }
  })
  expect(after.fieldBg).not.toBe(before.fieldBg)
  expect(after.fieldBorder).toBe('1px')
  expect(after.composerPadding).toBe('0px')
  expect(after.composerBorder).toBe('0px')
  expect(after.saveVisible).toBe(true)

  await page.goto('/inputs-default')
  await expect(page.locator('html')).toHaveAttribute('data-inputs', 'after')
  await expect(page.getByRole('button', { name: 'Inputs: after' })).toBeVisible()
})

test('unset, raw, token, locked, invalid and disabled states are exposed', async ({ page, request }) => {
  await open(page, request, '/inputs-states')
  const original = await page.locator('h1.text-display').evaluate((el) => getComputedStyle(el).width)

  // Unset: a zero from no declaration is editable and named "not set"
  const margin = page.getByRole('spinbutton', { name: 'margin top' })
  await expect(margin).toHaveAttribute('aria-valuetext', '0 pixels, not set')
  await expect(page.locator('.sc-ui-space-value[data-provenance="unset"]').first()).toBeVisible()

  // Raw and changed
  await widthInput(page).fill('420')
  await widthInput(page).press('Enter')
  await expect(page.locator('h1.text-display')).toHaveCSS('width', '420px')
  await expect(widthField(page)).toHaveAttribute('data-provenance', 'raw')
  await expect(widthField(page)).toHaveAttribute('data-changed', 'true')

  // Token
  await page.locator('.sc-size-row .sc-ui-token-field button[aria-label^="Pick a token"]').first().click()
  await page.locator('.sc-ui-token-item', { hasText: 'space-8' }).first().click()
  await expect(widthField(page)).toHaveAttribute('data-provenance', 'token')
  await expect(page.locator('h1.text-display')).toHaveCSS('width', '8px')
  const widthToken = page.locator('.sc-size-row .sc-ui-token-field').first().locator('button[title="Pick a token"]')
  await expect(widthToken).toHaveAttribute('data-token-used', '')
  await expect(widthToken).toHaveAccessibleName(/Token for Width: --space-8/)
  await expect(page.locator('.sc-size-row .sc-ui-token-field .sc-prov[data-kind="token"]')).toHaveCount(0)
  expect(await widthToken.locator('.sc-token-pick-used').evaluate((el) => getComputedStyle(el).display)).not.toBe('none')
  expect(await widthToken.locator('.sc-token-pick-hollow').evaluate((el) => getComputedStyle(el).display)).toBe('none')
  await expect(widthToken.locator('.sc-token-pick-used mask circle')).toHaveCount(1)

  // Locked: a type style owns the value; it stays focusable and read-only
  const locked = page.locator('.sc-type .sc-ui-token-field[data-provenance="locked"]').first()
  await expect(locked).toHaveAttribute('data-locked', 'true')
  const lockedInput = locked.locator('input')
  await expect(lockedInput).toHaveAttribute('aria-readonly', 'true')
  await expect(lockedInput).toHaveAttribute('aria-label', /locked/)
  await lockedInput.focus()
  await expect(lockedInput).toBeFocused()

  // Invalid: the typed value stays, the page does not change, the error is text
  const before = await page.locator('h1.text-display').evaluate((el) => getComputedStyle(el).width)
  await widthInput(page).fill('banana')
  await widthInput(page).press('Enter')
  await expect(widthInput(page)).toHaveValue('banana')
  await expect(widthInput(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('.sc-input-error')).toBeVisible()
  await expect(page.locator('.sc-input-error')).toContainText('Enter a number')
  await expect(page.locator('h1.text-display')).toHaveCSS('width', before)

  // Disabled: the empty comment's save button is a real disabled action
  const save = page.getByRole('button', { name: 'Save note' })
  await expect(save).toBeDisabled()

  // Reset removes the changed state and restores the page
  await page.getByRole('button', { name: 'Reset Spacing' }).click()
  await expect(page.getByRole('button', { name: 'Reset Spacing' })).toHaveCount(0)
  await expect(widthField(page)).not.toHaveAttribute('data-changed', 'true')
  await expect(page.locator('h1.text-display')).toHaveCSS('width', original)
})

test('focus is visible, keyboard edits, Escape cancels and select-all works', async ({ page, request }) => {
  await open(page, request, '/inputs-keyboard')
  const fold = page.locator('.sc-fold', { hasText: 'Spacing' })
  await fold.focus()
  await page.keyboard.press('Tab')
  const margin = page.getByRole('spinbutton', { name: 'margin top' })
  await expect(margin).toBeFocused()
  const ring = await page.evaluate(() => {
    const input = document.activeElement
    const field = input.closest('.sc-ui-space-value')
    return { outline: getComputedStyle(field).outlineStyle, shadow: getComputedStyle(field).boxShadow }
  })
  expect(ring.outline).toBe('none')
  expect(ring.shadow).toContain('inset')
  expect(ring.shadow).toContain('2px')

  // The box model aligns each value towards its side; the token button has its own strip.
  const align = (name) => page.getByRole('spinbutton', { name }).evaluate((el) => getComputedStyle(el).textAlign)
  expect(await align('margin left')).toBe('left')
  expect(await align('margin right')).toBe('right')
  expect(await align('padding left')).toBe('left')

  // The token button is reachable by Tab; the old box-model handler skipped it
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Pick a token for margin top: 0' })).toBeFocused()

  // Arrow stepping and Shift ×10
  await margin.focus()
  await page.keyboard.press('ArrowUp')
  await expect(margin).toHaveValue('1')
  await expect(page.locator('h1.text-display')).toHaveCSS('margin-top', '1px')
  await page.keyboard.press('Shift+ArrowUp')
  await expect(margin).toHaveValue('11')

  // Enter commits; Escape leaves the panel open and keeps the committed value
  await widthInput(page).focus()
  const selection = await widthInput(page).evaluate((el) => [el.selectionStart, el.selectionEnd, el.value.length])
  expect(selection[0]).toBe(0)
  expect(selection[1]).toBe(selection[2])
  await widthInput(page).fill('420')
  await widthInput(page).press('Enter')
  await expect(page.locator('h1.text-display')).toHaveCSS('width', '420px')
  await widthInput(page).fill('500')
  await widthInput(page).press('Escape')
  await expect(page.locator('.sc-panel')).toBeVisible()
  await expect(page.locator('h1.text-display')).toHaveCSS('width', '420px')
  await expect(widthInput(page)).toHaveValue('420')

  // Invalid keeps the draft and the error; Escape clears it
  await widthInput(page).fill('banana')
  await widthInput(page).press('Enter')
  await expect(page.locator('.sc-input-error')).toBeVisible()
  await expect(widthInput(page)).toHaveValue('banana')
  await widthInput(page).press('Escape')
  await expect(page.locator('.sc-input-error')).toHaveCount(0)
  await expect(widthInput(page)).toHaveValue('420')
})

test('the comment composer is one field and one save action', async ({ page, request }) => {
  await open(page, request, '/inputs-comment')
  const textarea = page.getByLabel('New comment')
  await expect(textarea).toBeVisible()
  await expect(textarea).toHaveAccessibleName('New comment')
  await expect(page.getByText('New comment', { exact: true })).toHaveCount(0)
  await expect(page.locator('.sc-ui-comment-composer .sc-ui-field-label')).toHaveCount(0)
  await expect(page.locator('.sc-ui-comment-composer .sc-ui-field-description')).toHaveCount(0)
  await expect(page.getByText('Enter saves. Shift+Enter adds a line.')).toHaveCount(0)
  await expect(textarea).toHaveAttribute('placeholder', 'Add a note. Enter to save')

  const composer = page.locator('.sc-ui-comment-composer')
  await expect(composer).toHaveCSS('padding-top', '0px')
  await expect(composer).toHaveCSS('border-top-width', '0px')
  await expect(composer).toHaveCSS('background-color', /rgba\(0, 0, 0, 0\)/)
  await expect(textarea).toHaveCSS('border-top-width', '1px')
  await expect(page.getByRole('button', { name: 'Save note' })).toBeDisabled()

  const light = {
    placeholder: await contrast(page, '.sc-pinned textarea', '::placeholder'),
    boundary: await borderContrast(page, '.sc-pinned textarea'),
  }
  expect(light.placeholder.ratio).toBeGreaterThanOrEqual(4.5)
  expect(light.boundary).toBeGreaterThanOrEqual(3)

  await textarea.focus()
  const ring = await textarea.evaluate((el) => ({ outline: getComputedStyle(el).outline, width: getComputedStyle(el).outlineWidth }))
  expect(ring.width).toBe('2px')
  expect(ring.outline).toContain('solid')

  await textarea.fill('A note for the test')
  await expect(page.getByRole('button', { name: 'Save note' })).toBeEnabled()
  await textarea.press('Shift+Enter')
  await textarea.type('second line')
  await expect(textarea).toHaveValue('A note for the test\nsecond line')
  await textarea.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Note saved.')
  await expect(page.locator('.sc-ui-thread').filter({ hasText: 'A note for the test' })).toBeVisible()
  await expect(textarea).toHaveValue('')

  // Escape leaves the composer and keeps the panel
  await textarea.focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('.sc-panel')).toBeVisible()
})

test('text and placeholder contrast pass in light and dark', async ({ page, request }) => {
  await open(page, request, '/inputs-contrast', { theme: 'light' })
  const pairs = [
    ['space unset', '.sc-ui-space-value[data-provenance="unset"] input'],
    ['width computed', '.sc-size-row .sc-ui-token-field[data-provenance="computed"] input'],
    ['width label', '.sc-size-row .sc-ui-token-lead'],
    ['width unit', '.sc-size-row .sc-ui-token-unit'],
    ['locked type', '.sc-type .sc-ui-token-field[data-provenance="locked"] input'],
    ['comment placeholder', '.sc-pinned textarea::placeholder'],
  ]
  for (const [name, sel] of pairs) {
    const pseudo = sel.endsWith('::placeholder') ? '::placeholder' : null
    const value = await contrast(page, sel.replace('::placeholder', ''), pseudo)
    expect(value, name).not.toBeNull()
    expect(value.ratio, name).toBeGreaterThanOrEqual(4.5)
  }
  expect(await borderContrast(page, '.sc-pinned textarea')).toBeGreaterThanOrEqual(3)
  expect(await borderContrast(page, '.sc-size-row .sc-ui-token-field')).toBeGreaterThanOrEqual(3)

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.waitForTimeout(500)
  // Re-select the h1 because the dark toggle is on the bar and the panel may have closed
  if (!(await page.locator('.sc-panel').count())) {
    await page.locator('h1.text-display').click()
    await page.waitForTimeout(400)
  }
  for (const [name, sel] of pairs) {
    const pseudo = sel.endsWith('::placeholder') ? '::placeholder' : null
    const value = await contrast(page, sel.replace('::placeholder', ''), pseudo)
    expect(value, name + ' dark').not.toBeNull()
    expect(value.ratio, name + ' dark').toBeGreaterThanOrEqual(4.5)
  }
  expect(await borderContrast(page, '.sc-pinned textarea')).toBeGreaterThanOrEqual(3)
  expect(await borderContrast(page, '.sc-size-row .sc-ui-token-field')).toBeGreaterThanOrEqual(3)
})

test('axe finds no input violations in the panel, light and dark', async ({ page, request }) => {
  await open(page, request, '/inputs-axe')
  let axe = await new AxeBuilder({ page }).include('.sc-panel').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(axe.violations, JSON.stringify(axe.violations, null, 2)).toEqual([])

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.waitForTimeout(500)
  if (!(await page.locator('.sc-panel').count())) {
    await page.locator('h1.text-display').click()
    await page.waitForTimeout(400)
  }
  axe = await new AxeBuilder({ page }).include('.sc-panel').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(axe.violations, JSON.stringify(axe.violations, null, 2)).toEqual([])
})

test('the token popup exposes combobox and listbox state', async ({ page, request }) => {
  await open(page, request, '/inputs-token')
  const trigger = page.locator('.sc-size-row .sc-ui-token-field button[title="Pick a token"]').first()
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
  const search = page.getByRole('combobox', { name: /Search tokens for Width/ })
  await expect(search).toBeFocused()
  await expect(search).toHaveAttribute('aria-controls', /sc-token-list/)
  await expect(page.getByRole('listbox', { name: 'Tokens for Width' })).toBeVisible()
  await expect(page.getByRole('option').first()).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(widthField(page)).toHaveAttribute('data-provenance', 'token')

  // Escape closes the popup, not the panel
  await trigger.click()
  await expect(page.getByRole('listbox', { name: 'Tokens for Width' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox', { name: 'Tokens for Width' })).toHaveCount(0)
  await expect(page.locator('.sc-panel')).toBeVisible()

  // The spacing picker uses the same filled state and drops the separate token diamond.
  const marginTop = page.locator('.sc-ui-box-margin > .sc-ui-box-side[data-side="top"] button[title="Pick a token"]')
  await marginTop.click()
  await page.locator('.sc-ui-menu .sc-ui-item', { hasText: 'space-4' }).first().click()
  await expect(marginTop).toHaveAttribute('data-token-used', '')
  await expect(page.locator('.sc-ui-box-margin > .sc-ui-box-side[data-side="top"] .sc-prov[data-kind="token"]')).toHaveCount(0)
})

test('Display numeric fields expose spinbutton range semantics', async ({ page, request }) => {
  await clearNotes(request, '/inputs-display')
  await page.goto('/inputs-display?inputs=after')
  await page.waitForTimeout(600)
  await page.locator('.stats').click()
  await page.waitForTimeout(500)
  const columns = page.getByRole('spinbutton', { name: 'Columns' })
  await expect(columns).toHaveAttribute('aria-valuenow', '4')
  await expect(columns).toHaveAttribute('aria-valuemin', '1')
  await expect(columns).toHaveAttribute('aria-valuemax', '12')
  await expect(page.getByRole('spinbutton', { name: 'Column gap' })).toHaveAttribute('aria-valuetext', /token/)
})

test('the panel fits at 1024 and at 200% and every value target is at least 24px', async ({ page, request }) => {
  for (const [width, height] of [
    [1024, 768],
    [720, 450],
    [512, 384],
  ]) {
    await open(page, request, '/inputs-size', { width, height })
    const result = await page.evaluate(() => {
      const panel = document.querySelector('.sc-panel').getBoundingClientRect()
      const comment = document.querySelector('.sc-pinned textarea')?.getBoundingClientRect()
      const targets = [...document.querySelectorAll('.sc-panel input, .sc-panel textarea, .sc-panel .sc-ui-comment-save, .sc-panel .sc-ui-token-button, .sc-panel .sc-ui-space-token')]
        .filter((el) => el.getClientRects().length)
        .map((el) => {
          const r = el.getBoundingClientRect()
          return { name: el.getAttribute('aria-label') || el.textContent.trim(), w: r.width, h: r.height }
        })
      return {
        panel: { right: panel.right, bottom: panel.bottom },
        viewport: { w: innerWidth, h: innerHeight },
        comment: comment ? { top: comment.top, bottom: comment.bottom } : null,
        scrollWidth: document.documentElement.scrollWidth,
        targets,
      }
    })
    expect(result.panel.right).toBeLessThanOrEqual(result.viewport.w)
    expect(result.panel.bottom).toBeLessThanOrEqual(result.viewport.h)
    expect(result.comment).not.toBeNull()
    expect(result.comment.bottom).toBeLessThanOrEqual(result.viewport.h)
    expect(result.scrollWidth).toBeLessThanOrEqual(result.viewport.w)
    for (const target of result.targets) {
      expect(target.w, `${width}: ${target.name}`).toBeGreaterThanOrEqual(24)
      expect(target.h, `${width}: ${target.name}`).toBeGreaterThanOrEqual(24)
    }
    await page.goto('about:blank')
  }
})
