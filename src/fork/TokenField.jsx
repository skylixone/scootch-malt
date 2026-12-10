'use client'

// Fork copy of the vendored TokenField. The vendored component is replaced on every upstream release,
// so the fork owns this copy: it adds provenance, validation, spinbutton semantics, the 24 px hit
// areas and the combobox/listbox relationship that the value-entry audit requires.
// The visual language is still the design system's: a field, an icon, a value, a unit and a token button.
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import ColorPicker from '../system/ColorPicker'
import ScrollArea from '../system/ScrollArea'
import DropdownMenu from '../system/DropdownMenu'
import { Grid, Link, LinkBreak, List, SquareDot } from '../system/icons'
import { LockIcon } from './icons'
import FieldError from './FieldError'

const PROVENANCE = {
  token: { label: 'token' },
  matches: { label: 'matches a token' },
  computed: { label: 'computed' },
  inherited: { label: 'inherited' },
  unset: { label: 'not set' },
  raw: { label: 'literal' },
  locked: { label: 'locked' },
}

const fromTone = (tone) => (tone === 'token' ? 'token' : tone === 'matches' ? 'matches' : tone === 'none' ? 'unset' : 'raw')

const GLYPHS = {
  matches: <path d="M6 1.5 10.5 6 6 10.5 1.5 6Z" fill="none" stroke="currentColor" strokeWidth="1.5" />,
  computed: (
    <>
      <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 1a5 5 0 0 1 0 10Z" fill="currentColor" />
    </>
  ),
  inherited: <path d="M6 11V2M2.5 5.5 6 2l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />,
  unset: <path d="M2.5 6h7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
}

export function ProvenanceMark({ kind }) {
  if (!kind || kind === 'raw' || kind === 'token') return null
  if (kind === 'locked') {
    return (
      <span className="sc-prov" data-kind="locked" aria-hidden="true" title="Locked by a type style">
        <LockIcon size={10} />
      </span>
    )
  }
  const p = PROVENANCE[kind]
  if (!p) return null
  return (
    <span className="sc-prov" data-kind={kind} aria-hidden="true" title={p.label}>
      <svg width="12" height="12" viewBox="0 0 12 12" focusable="false" aria-hidden="true">
        {GLYPHS[kind]}
      </svg>
    </span>
  )
}

const TONE_TITLE = {
  token: (t) => `Uses ${t}`,
  matches: (t) => `Typed in, but equal to ${t}: pick it to use the token`,
  rogue: () => 'Not a token value',
  custom: (t) => `Uses ${t}, which isn't in the token list`,
  none: () => 'Not set',
}

function optionId(listId, i) {
  return `${listId}-opt-${i}`
}

function TokenList({ anchor, tokens, current, unit, colour, onColour, onPick, onClose, label, listId, searchId }) {
  const [query, setQuery] = useState('')
  const [hi, setHi] = useState(0)
  const [view, setView] = useState('list')
  const swatches = tokens.some((t) => t.swatch)
  const [picked, setPicked] = useState(colour || '#000000')
  const box = useRef(null)
  const width = Math.max(anchor.width, 160)
  const [pos, setPos] = useState({ width, left: anchor.left, top: anchor.bottom + 4 })
  const shown = tokens.filter((t) => `${t.name} ${t.label ?? ''}`.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    const i = tokens.findIndex((t) => t.name === current)
    if (i >= 0) setHi(i)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setHi((h) => Math.min(h, Math.max(0, shown.length - 1))), [query]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const h = el.offsetHeight
    const w = el.offsetWidth
    const below = anchor.bottom + 4 + h <= window.innerHeight - 8
    setPos({
      width,
      left: Math.min(Math.max(8, anchor.left), window.innerWidth - w - 8),
      top: below ? anchor.bottom + 4 : Math.max(8, anchor.top - 4 - h),
    })
  }, [anchor, width])

  useEffect(() => {
    const onDown = (e) => {
      const t = e.target
      if (!box.current?.contains(t) && !t.closest?.('.sc-ui-positioner')) onClose()
    }
    window.addEventListener('pointerdown', onDown, true)
    return () => window.removeEventListener('pointerdown', onDown, true)
  }, [onClose])

  useEffect(() => {
    const el = box.current?.querySelector('[data-hi]')
    el?.scrollIntoView({ block: 'nearest' })
  }, [hi])

  const onSearchKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      onClose()
      return
    }
    const next = e.key === 'ArrowDown' || (view === 'grid' && e.key === 'ArrowRight')
    const prev = e.key === 'ArrowUp' || (view === 'grid' && e.key === 'ArrowLeft')
    if (next) {
      e.preventDefault()
      setHi((h) => Math.min(shown.length - 1, h + 1))
    }
    if (prev) {
      e.preventDefault()
      setHi((h) => Math.max(0, h - 1))
    }
    if (e.key === 'Home') {
      e.preventDefault()
      setHi(0)
    }
    if (e.key === 'End') {
      e.preventDefault()
      setHi(Math.max(0, shown.length - 1))
    }
    if (e.key === 'Enter' && shown[hi]) {
      e.preventDefault()
      onPick(shown[hi].name)
    }
  }

  return (
    <div
      ref={box}
      className="sc-ui-token-list"
      data-colour={onColour ? '' : undefined}
      style={pos}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }}
    >
      {onColour && (
        <div className="sc-ui-token-picker">
          <ColorPicker inline value={picked} onValueChange={(v) => (setPicked(v), onColour(v))} />
        </div>
      )}
      <div className="sc-ui-token-searchbar">
        <input
          id={searchId}
          autoFocus
          className="sc-ui-token-search"
          placeholder="Search tokens"
          aria-label={label ? `Search tokens for ${label}` : 'Search tokens'}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown[hi] ? optionId(listId, hi) : undefined}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKey}
        />
        {swatches && (
          <>
            <button type="button" className="sc-ui-token-view sc-ui-focus" aria-pressed={view === 'list'} aria-label="Show as a list" title="List" onClick={() => setView('list')}>
              <List size={14} />
            </button>
            <button type="button" className="sc-ui-token-view sc-ui-focus" aria-pressed={view === 'grid'} aria-label="Show as a grid" title="Grid" onClick={() => setView('grid')}>
              <Grid size={14} />
            </button>
          </>
        )}
      </div>
      <ScrollArea className="sc-ui-token-scroll">
        <div id={listId} className="sc-ui-token-items" role="listbox" aria-label={label ? `Tokens for ${label}` : 'Tokens'} data-view={swatches ? view : undefined}>
          {shown.length === 0 && <p className="sc-ui-token-empty">No tokens match</p>}
          {shown.map((t, i) => (
            <Fragment key={t.name}>
              {t.group && t.group !== shown[i - 1]?.group && (
                <div className="sc-ui-token-grouphead" role="presentation">
                  {t.group}
                </div>
              )}
              <div
                id={optionId(listId, i)}
                role="option"
                aria-selected={t.name === current}
                className="sc-ui-token-item"
                data-hi={i === hi || undefined}
                data-current={t.name === current || undefined}
                title={view === 'grid' && swatches ? t.name.replace(/^--/, '') : undefined}
                onMouseEnter={() => setHi(i)}
                onClick={() => onPick(t.name)}
              >
                {t.swatch && <span className="sc-ui-token-swatch" style={{ background: t.swatch }} />}
                <span className="sc-ui-token-name">{t.name.replace(/^--/, '')}</span>
                <span className="sc-ui-token-value">
                  {t.label}
                  {unit && /^-?[\d.]+$/.test(t.label ?? '') ? unit : ''}
                </span>
              </div>
            </Fragment>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

export default function TokenField({
  value,
  display,
  unit = '',
  units,
  onUnit,
  tokenUnit,
  tone = 'none',
  tokens = [],
  current,
  onType,
  onPick,
  onColour,
  step = 1,
  min = null,
  max = null,
  swatch,
  icon,
  label,
  variant = 'field',
  title,
  className,
  disabled = false,
  onDetach,
  onText,
  provenance,
  description,
  invalidMessage,
  lockedReason,
  changed = false,
  changedFrom,
}) {
  const uid = useId().replace(/:/g, '')
  const listId = `sc-token-list-${uid}`
  const descId = `sc-token-desc-${uid}`
  const errorId = `sc-token-error-${uid}`
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(null)
  const draftRef = useRef(null)
  const skipBlur = useRef(false)
  const wrap = useRef(null)
  const input = useRef(null)
  const drag = useRef(null)
  const typeable = !disabled && !!onType && value !== null && value !== undefined
  const prov = provenance ?? (disabled ? 'locked' : fromTone(tone))
  const provInfo = PROVENANCE[prov] ?? PROVENANCE.raw
  const provText = prov === 'token' && current ? `token ${current}` : prov === 'matches' && current ? `matches ${current}` : provInfo.label
  const tokenUsed = prov === 'token'
  const clamp = (n) => (min !== null ? Math.max(min, n) : n)

  const shown = draft ?? display ?? (Number.isFinite(value) ? String(Math.round(value * 1000) / 1000) : '')
  const changedText = changed ? `Changed from ${changedFrom ?? 'its original value'}.` : ''
  const desc =
    [
      description,
      prov === 'locked' ? (lockedReason ?? 'Locked by a type style. Detach the style to edit it.') : null,
      !description && prov === 'computed' ? 'Not declared here; computed by the browser. Editing sets an inline value.' : null,
      !description && prov === 'inherited' ? 'Inherited from an ancestor.' : null,
      !description && prov === 'unset' ? 'No value is declared here.' : null,
      !description && prov === 'token' ? `Uses ${current}.` : null,
      !description && prov === 'matches' ? `Typed in, but equal to ${current}. Pick the token to link it.` : null,
      changedText,
    ]
      .filter(Boolean)
      .join(' ') || null

  const setDraftBoth = (v) => {
    draftRef.current = v
    setDraft(v)
  }
  const clearError = () => setError(null)

  const commit = () => {
    const text = (draftRef.current ?? '').trim()
    if (draftRef.current === null) return true
    if (!text) {
      setError('Enter a value, or press Esc to cancel.')
      return false
    }
    // A size field can take a CSS size ("50%", "auto", "fit-content") before it is read as a number
    if (onText && onText(text)) {
      setDraftBoth(null)
      setError(null)
      return true
    }
    const m = text.match(/^(-?\d*\.?\d+)\s*([a-z%]+)$/i)
    const typed = m?.[2]?.toLowerCase()
    if (typed && units?.length && !units.includes(typed)) {
      setError(`Use ${units.join(', ')}.`)
      return false
    }
    if (typed && !units?.length && unit && typed !== unit) {
      setError(onText ? `Use ${unit}, or a CSS size.` : `Use ${unit}.`)
      return false
    }
    const bare = /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(text)
    if (!bare && !m) {
      setError(invalidMessage ?? 'Enter a number.')
      return false
    }
    const n = parseFloat(text)
    if (!Number.isFinite(n)) {
      setError(invalidMessage ?? 'Enter a number.')
      return false
    }
    if (min !== null && n < min) {
      setError(`Minimum is ${min}. Try ${min}.`)
      return false
    }
    if (max !== null && n > max) {
      setError(`Maximum is ${max}. Try ${max}.`)
      return false
    }
    onType?.(n, typed && typed !== unit && units?.includes(typed) ? typed : undefined)
    setDraftBoth(null)
    setError(null)
    return true
  }

  const cancel = () => {
    setDraftBoth(null)
    setError(null)
  }

  const rect = () => wrap.current.getBoundingClientRect()

  const rowOpens = variant === 'bar' && !typeable && !disabled && (tokens.length > 0 || !!onColour)
  const closedAt = useRef(-1000)
  const wasOpen = useRef(false)
  const onRowClick = (e) => {
    if (e.target.closest('button, input, .sc-ui-token-list, .sc-ui-positioner')) return
    if (!wasOpen.current) setOpen(rect())
  }

  // Drag on the field to scrub; a press without moving puts the cursor in it to type
  const onPointerDown = (e) => {
    if (!typeable || document.activeElement === input.current || e.button !== 0) return
    e.preventDefault()
    drag.current = { x: e.clientX, y: e.clientY, v: value, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const delta = e.clientX - d.x - (e.clientY - d.y)
    if (!d.moved && Math.abs(delta) < 3) return
    d.moved = true
    clearError()
    onType?.(clamp(Math.round((d.v + Math.round(delta / 3) * step * (e.shiftKey ? 10 : 1)) * 1000) / 1000))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (d && !d.moved) {
      input.current?.focus()
      input.current?.select()
    }
  }

  const focusField = (e) => {
    if (!typeable || e.target.closest('button, input')) return
    e.preventDefault()
    input.current?.focus()
    input.current?.select()
  }

  const inputDescribedBy = [desc ? descId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined
  const fieldDescribedBy = desc ? descId : undefined

  return (
    <span
      ref={wrap}
      className={['sc-ui-token-field', className].filter(Boolean).join(' ')}
      data-tone={tone}
      data-provenance={prov}
      data-variant={variant === 'bar' ? 'bar' : undefined}
      data-row-opens={rowOpens ? '' : undefined}
      onPointerDown={rowOpens ? () => (wasOpen.current = performance.now() - closedAt.current < 100) : undefined}
      onClick={rowOpens ? onRowClick : undefined}
      onPointerDownCapture={typeable ? focusField : undefined}
      data-open={open ? '' : undefined}
      data-disabled={disabled || undefined}
      data-locked={disabled || undefined}
      data-changed={changed || undefined}
      data-invalid={error || undefined}
      title={title ?? TONE_TITLE[tone]?.(current) ?? `${label}: ${provInfo.label}`}
    >
      {variant === 'bar' && label && <span className="sc-ui-token-label">{label}</span>}
      {swatch && <span className="sc-ui-token-swatch" style={{ background: swatch }} />}
      {icon && <span className="sc-ui-token-lead">{icon}</span>}
      <ProvenanceMark kind={prov} />
      {typeable ? (
        <input
          ref={input}
          className="sc-ui-token-input"
          aria-label={label}
          aria-describedby={inputDescribedBy}
          role="spinbutton"
          aria-valuenow={value}
          aria-valuemin={min !== null ? min : undefined}
          aria-valuemax={max !== null ? max : undefined}
          aria-valuetext={`${shown}${unit ? ` ${unit}` : ''}, ${provText}`}
          aria-invalid={error ? true : undefined}
          inputMode="decimal"
          value={shown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setDraftBoth(e.target.value)
            clearError()
          }}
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
              clearError()
              onType?.(clamp(Math.round((value + (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1)) * 1000) / 1000))
              setDraftBoth(null)
            }
            if (e.key === 'Home' && min !== null) {
              e.preventDefault()
              clearError()
              onType?.(min)
              setDraftBoth(null)
            }
          }}
        />
      ) : disabled ? (
        <input
          className="sc-ui-token-input sc-ui-token-readonly"
          readOnly
          role="spinbutton"
          aria-label={`${label}: ${shown || 'not set'}${unit ? ` ${unit}` : ''}, locked`}
          aria-describedby={fieldDescribedBy}
          aria-readonly="true"
          aria-valuenow={Number.isFinite(value) ? value : undefined}
          aria-valuemin={min !== null ? min : undefined}
          aria-valuemax={max !== null ? max : undefined}
          aria-valuetext={`${shown || 'not set'}${unit ? ` ${unit}` : ''}, locked`}
          aria-invalid={undefined}
          value={shown || '—'}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      ) : (
        <button
          type="button"
          className="sc-ui-token-text"
          aria-label={`${label}: ${shown || 'not set'}`}
          aria-haspopup="listbox"
          aria-expanded={!!open}
          aria-controls={listId}
          onClick={() => setOpen(rect())}
        >
          {shown || '—'}
        </button>
      )}
      {changed && <span className="sc-changed" aria-hidden="true" title={changedFrom ? `Changed from ${changedFrom}` : 'Changed'} />}
      <span className="sc-ui-token-end">
        {units && units.length > 1 && onUnit && !disabled ? (
          <DropdownMenu
            compact
            align="end"
            trigger={
              <button type="button" className="sc-ui-token-unit sc-ui-token-unit-pick sc-ui-focus" aria-label={`Unit for ${label}: ${unit}`} title={`Unit: ${unit}. Change the unit`}>
                {unit}
              </button>
            }
            items={units.map((u) => ({ label: u, onSelect: () => u !== unit && onUnit(u) }))}
          />
        ) : (
          unit && <span className="sc-ui-token-unit">{unit}</span>
        )}
        {tone === 'matches' && current && !disabled && (
          <button type="button" className="sc-ui-token-button sc-ui-focus" aria-label={`Use ${current}`} title={`Use ${current}: it has the same value`} onClick={() => onPick(current)}>
            <Link size={14} />
          </button>
        )}
        {onDetach && !disabled && (
          <button type="button" className="sc-ui-token-button sc-ui-focus" aria-label={`Detach ${label}`} title="Detach: use its values one by one" onClick={onDetach}>
            <LinkBreak size={14} />
          </button>
        )}
        {!disabled && (tokens.length > 0 || onColour) && (
          <button
            type="button"
            className="sc-ui-token-button sc-ui-focus"
            data-token-used={tokenUsed ? '' : undefined}
            aria-label={tokenUsed && current ? `Token for ${label}: ${current}. Pick another` : `Pick a token for ${label}`}
            aria-haspopup="listbox"
            aria-expanded={!!open}
            aria-controls={listId}
            title="Pick a token"
            onClick={() => setOpen((o) => (o ? null : rect()))}
          >
            <SquareDot size={10} />
          </button>
        )}
      </span>
      {desc && <span id={descId} className="sc-ui-visually-hidden">{desc}</span>}
      {open && (
        <TokenList
          anchor={open}
          tokens={tokens}
          current={current}
          unit={tokenUnit ?? unit}
          colour={swatch}
          onColour={onColour}
          label={label}
          listId={listId}
          searchId={`${listId}-search`}
          onPick={(name) => {
            onPick(name)
            setOpen(null)
          }}
          onClose={() => ((closedAt.current = performance.now()), setOpen(null))}
        />
      )}
      <FieldError id={errorId} anchor={wrap} message={error} />
    </span>
  )
}
