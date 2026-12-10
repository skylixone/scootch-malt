'use client'

// Fork copy of the box model from the vendored Spacing component. It keeps the design system's diagram
// (margin, padding, content) and its token menu, and adds the value-entry state layer:
// spinbutton semantics, provenance, inline validation and a 24 px hit area. The old custom Tab handler
// is gone: it skipped the token buttons, so the menu could not be reached by keyboard.
import { useId, useRef, useState } from 'react'
import DropdownMenu from '../system/DropdownMenu'
import { SquareDot } from '../system/icons'
import { ProvenanceMark } from './TokenField'
import FieldError from './FieldError'

export const SIDES = ['top', 'right', 'bottom', 'left']
export const SPACE_SCALE = [0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 120]

const tokensOf = (scale) => (scale ?? []).map((s) => (typeof s === 'number' ? { name: `--space-${s}`, px: s } : s))
const tokenFor = (v, scale) => tokensOf(scale).find((t) => Math.abs(t.px - v) < 0.01)

const TITLE = {
  plain: (v) => `${v.value}px`,
  token: (v, scale) => `Uses ${v.token ?? tokenFor(v.value, scale)?.name}`,
  matches: (v, scale) => `Typed in, but equal to ${tokenFor(v.value, scale)?.name}: pick it to use the token`,
  rogue: () => 'Not a token value',
  none: () => 'Not set',
}

const toneOf = ({ value, picked, token, provenance }, scale) => {
  if (provenance === 'unset' || value === 0) return 'none'
  if (provenance === 'token' || provenance === 'matches') return provenance
  if (!scale) return 'plain'
  const on = !!tokenFor(value, scale)
  return picked && (on || token) ? 'token' : on ? 'matches' : 'rogue'
}

const provOf = (value, tone) => {
  if (value.provenance) return value.provenance
  if (tone === 'none') return 'unset'
  if (tone === 'token') return 'token'
  if (tone === 'matches') return 'matches'
  return 'raw'
}

export function SpaceValue({ value, label, min = 0, wide = false, scale = SPACE_SCALE, onChange }) {
  const uid = useId().replace(/:/g, '')
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(null)
  const draftRef = useRef(null)
  const skipBlur = useRef(false)
  const wrap = useRef(null)
  const input = useRef(null)
  const tone = toneOf(value, scale)
  const prov = provOf(value, tone)
  const provLabel = prov === 'unset' ? 'not set' : prov === 'token' ? `token ${value.token ?? tokenFor(value.value, scale)?.name ?? ''}`.trim() : prov === 'matches' ? 'matches a token' : prov
  const tokenUsed = prov === 'token'
  const changed = !!value.changed
  const changedFrom = value.changedFrom
  const desc = [
    prov === 'unset' ? 'No value is declared here; the browser computes 0.' : null,
    prov === 'computed' ? 'Not declared here; computed by the browser.' : null,
    prov === 'inherited' ? 'Inherited from an ancestor.' : null,
    prov === 'token' ? `Uses ${value.token ?? tokenFor(value.value, scale)?.name}.` : null,
    prov === 'matches' ? 'A literal value equal to a token. Pick the token to link it.' : null,
    changed ? `Changed from ${changedFrom ?? 'its original value'}.` : null,
  ]
    .filter(Boolean)
    .join(' ') || null
  const descId = `sc-space-desc-${uid}`
  const errorId = `sc-space-error-${uid}`

  const setDraftBoth = (v) => {
    draftRef.current = v
    setDraft(v)
  }
  const commit = () => {
    if (draftRef.current === null) return true
    const text = draftRef.current.trim()
    if (!text) {
      setError('Enter a value, or press Esc to cancel.')
      return false
    }
    if (!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(text)) {
      setError('Enter a number in pixels.')
      return false
    }
    const n = parseFloat(text)
    if (!Number.isFinite(n)) {
      setError('Enter a number in pixels.')
      return false
    }
    if (min !== null && n < min) {
      setError(`Minimum is ${min}. Try ${min}.`)
      return false
    }
    onChange(n, false)
    setDraftBoth(null)
    setError(null)
    return true
  }
  const cancel = () => {
    setDraftBoth(null)
    setError(null)
  }

  return (
    <span
      ref={wrap}
      className="sc-ui-space-value"
      data-tone={tone}
      data-provenance={prov}
      data-wide={wide || undefined}
      data-changed={changed || undefined}
      data-invalid={error || undefined}
      title={prov === 'unset' ? 'Not set' : prov === 'computed' ? `Computed: ${value.value}px` : prov === 'inherited' ? `Inherited: ${value.value}px` : TITLE[tone](value, scale)}
    >
      <ProvenanceMark kind={prov} />
      <input
        ref={input}
        className="sc-ui-space-value-input"
        inputMode="decimal"
        aria-label={label}
        role="spinbutton"
        aria-valuenow={value.value}
        aria-valuemin={min !== null ? min : undefined}
        aria-valuetext={`${value.value} pixels, ${provLabel}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={[desc ? descId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined}
        value={draft ?? String(value.value)}
        onChange={(e) => {
          setDraftBoth(e.target.value)
          setError(null)
        }}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => {
          if (skipBlur.current) {
            skipBlur.current = false
            return
          }
          commit()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            if (commit()) {
              skipBlur.current = true
              e.currentTarget.blur()
            }
          }
          if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            cancel()
            skipBlur.current = true
            e.currentTarget.blur()
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            setError(null)
            onChange(Math.max(min ?? -Infinity, value.value + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1)), false)
            setDraftBoth(null)
          }
          if (e.key === 'Home' && min !== null) {
            e.preventDefault()
            setError(null)
            onChange(min, false)
            setDraftBoth(null)
          }
        }}
      />
      {scale && (
        <DropdownMenu
          align="center"
          trigger={
            <button
              type="button"
              className="sc-ui-space-token sc-ui-focus"
              data-token-used={tokenUsed ? '' : undefined}
              aria-label={tokenUsed ? `Token for ${label}: ${value.token ?? tokenFor(value.value, scale)?.name ?? ''}. Pick another` : `Pick a token for ${label}: ${value.value}`}
              title="Pick a token"
            >
              <SquareDot size={10} />
            </button>
          }
          items={tokensOf(scale)
            .filter((t) => t.px >= (min ?? -Infinity))
            .map((t) => ({
              label: (
                <span className="sc-ui-space-token-row" data-current={(value.picked && value.value === t.px && (!value.token || value.token === t.name)) || undefined}>
                  <span>{t.name}</span>
                  <span className="sc-ui-space-token-px">{t.px}px</span>
                </span>
              ),
              onSelect: () => onChange(t.px, true, t.name),
            }))}
        />
      )}
      {desc && <span id={descId} className="sc-ui-visually-hidden">{desc}</span>}
      <FieldError id={errorId} anchor={wrap} message={error} />
    </span>
  )
}

export function BoxModel({ margin, padding, content, onMarginChange, onPaddingChange, scale = SPACE_SCALE }) {
  const values = (box, st, on, min) =>
    SIDES.map((side) => (
      <span key={side} className="sc-ui-box-side" data-side={side}>
        <SpaceValue value={st[side]} min={min} scale={scale} label={`${box} ${side}`} onChange={(v, picked, token) => on(side, v, picked, token)} />
      </span>
    ))
  return (
    <div className="sc-ui-box sc-ui-box-margin">
      <span className="sc-ui-box-label">Margin</span>
      {values('margin', margin, onMarginChange, null)}
      <div className="sc-ui-box sc-ui-box-padding">
        <span className="sc-ui-box-label">Padding</span>
        {values('padding', padding, onPaddingChange, 0)}
        <div className="sc-ui-box-content">{content}</div>
      </div>
    </div>
  )
}
