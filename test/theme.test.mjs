// Tests for the fork's theme file. The file is the single place for Scootch's visual
// values, so the checks are about its contract: every token upstream reads is defined
// here, the light and dark inputs match, and the structure a reader relies on is present.
// They need no browser: the file is plain CSS.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import fs from 'node:fs'

const theme = fs.readFileSync('src/fork/theme.css', 'utf8')
const upstream = fs.readFileSync('src/scootch.css', 'utf8')

const names = (text) => new Set([...text.matchAll(/(--sc-[\w-]+)\s*:/g)].map((m) => m[1]))
const block = (text, marker, end = '/* ----') => {
  const start = text.indexOf(marker)
  assert.notEqual(start, -1, `missing block: ${marker}`)
  const stop = text.indexOf(end, start + marker.length)
  return text.slice(start, stop === -1 ? undefined : stop)
}

// Upstream's token blocks end at the reset styles. Only those blocks define the
// token contract; later --sc-* assignments are component-local.
const upstreamTokens = names(upstream.slice(0, upstream.indexOf(':where([data-scootch]')))
const themeTokens = names(theme)
const lightTokens = names(block(theme, ":root:root,\n[data-theme='light']"))
const darkTokens = names(block(theme, "html[data-theme='dark'][data-theme='dark'],"))

test('the theme defines every token upstream reads', () => {
  const missing = [...upstreamTokens].filter((name) => !themeTokens.has(name)).sort()
  assert.deepEqual(missing, [], `theme.css is missing: ${missing.join(', ')}`)
})

test('the light and dark blocks define the same colour inputs', () => {
  const missingInDark = [...lightTokens].filter((name) => !darkTokens.has(name)).sort()
  const missingInLight = [...darkTokens].filter((name) => !lightTokens.has(name)).sort()
  assert.deepEqual(missingInDark, [], `dark is missing: ${missingInDark.join(', ')}`)
  assert.deepEqual(missingInLight, [], `light is missing: ${missingInLight.join(', ')}`)
})

test('the theme keeps its semantic sections', () => {
  for (const section of ['01  Shape', '02  Space and density', '03  Typography', '04  Motion', '05  Colour: light', '06  Colour: dark', '07  Derived tokens', '08  Component geometry', '09  Preferences']) {
    assert.ok(theme.includes(section), `missing section: ${section}`)
  }
})

test('the derived tokens read the theme inputs', () => {
  const derived = block(theme, '07  Derived tokens\n')
  assert.match(derived, /--sc-shadow-4:[\s\S]*var\(--sc-shadow-color\)/)
  assert.match(derived, /--sc-marker-fill:\s*var\(--sc-link\)/)
  assert.match(derived, /--sc-destructive-15:[\s\S]*color-mix/)
})

test('the theme respects motion preferences and does not use !important', () => {
  assert.ok(theme.includes('@media (prefers-reduced-motion: reduce)'))
  assert.equal(theme.includes('!important'), false)
})

test('the theme file has balanced braces and no empty declarations', () => {
  assert.equal((theme.match(/\{/g) ?? []).length, (theme.match(/\}/g) ?? []).length)
  assert.equal(/:\s*;/.test(theme), false)
})
