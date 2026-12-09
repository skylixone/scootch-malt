'use client'

// The Layers panel: the page's DOM as a tree, over the left edge of the page, as Figma's layers panel does.
// It mirrors the page as it changes, keeps the tree open on whatever is selected (from the page or from a
// row), and outlines a layer on the page while its row is hovered. It is read-only: picking a row selects
// the element, the same as clicking it on the page, so the panel on the right shows its values.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CaretDown, Type, X } from '../system/index'
import { FrameIcon, ImageIcon, VectorIcon } from './icons'
import { useCollapsedPanel } from './useCollapsedPanel'
import { hasOwnText } from '../inspect'
import { useFrame } from '../Notes'

// Scootch's own nodes (the panel, its popups) are not part of the page's tree
const isOwn = (n) => !!n?.closest?.('[data-scootch], .sc-ui-positioner')

// Not layers a person can pick on the page
const HIDDEN = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'TITLE', 'BASE'])

const kidsOf = (el) => [...el.children].filter((k) => !isOwn(k) && !HIDDEN.has(k.tagName))

// A row's icon says what kind of layer it is: a frame (it holds other layers), text of its own, an image,
// or a drawing. Figma's layers panel does the same.
const MEDIA = new Set(['IMG', 'PICTURE', 'VIDEO', 'CANVAS', 'IFRAME', 'OBJECT', 'EMBED'])
const iconFor = (el, kids) => {
  if (MEDIA.has(el.tagName)) return ImageIcon
  if (el.tagName.toLowerCase() === 'svg') return VectorIcon
  if (!kids && hasOwnText(el)) return Type
  return FrameIcon
}
const IconFor = ({ el, kids }) => {
  const Icon = iconFor(el, kids)
  return <Icon size={14} className="sc-layer-icon" />
}

// The row's name: the tag, then its id or first class, as the code names it
function nameOf(el) {
  const tag = el.tagName.toLowerCase()
  if (el.id) return { tag, qualifier: '#' + el.id }
  const cls = [...el.classList].find((c) => /^[a-z][\w-]*$/i.test(c))
  return { tag, qualifier: cls ? '.' + cls : '' }
}

// The text a leaf shows, so a row reads as the thing on the page, not just its tag. Inputs show their
// placeholder. Only leaves get one: a container's children are the rows below.
function previewOf(el) {
  if (el === document.body) return ''
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return el.getAttribute('placeholder') || el.value || ''
  return (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
}

// An outline on the page for the row under the pointer, as Figma shows a blue box on hover. It follows
// scrolling and layout every frame, like Scootch's own boxes.
function HoverOutline({ el }) {
  useFrame(!!el)
  if (!el?.isConnected) return null
  const r = el.getBoundingClientRect()
  if (!r.width && !r.height) return null
  return <div data-scootch aria-hidden className="sc-layer-outline" style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />
}

// open: hidden but still mounted while false, so the tree keeps what's open in it across a close and reopen
export default function Layers({ open = true, selected, onSelect, onClose, rulers = false, theme }) {
  const [expanded, setExpanded] = useState(() => new Set())
  const [version, setVersion] = useState(0)
  const [hovered, setHovered] = useState(null)
  const scrollRef = useRef(null)
  const revealRef = useRef(null) // the element to bring into view after the next render
  const fold = useCollapsedPanel('scootch-layers-collapsed')

  // The page changes under the panel (a route, a state, a list): read it again, once a frame
  useEffect(() => {
    if (!open) return
    let frame = 0
    const mo = new MutationObserver(() => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        setVersion((v) => v + 1)
      })
    })
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'id'] })
    return () => {
      mo.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [open])

  // Open the tree a few levels down by default, so it starts on the page's structure (body › root › app)
  // rather than on an empty row. Everything below that is opened as it's needed, or as it's selected.
  useEffect(() => {
    setExpanded((was) => {
      if (was.size) return was
      const next = new Set()
      const walk = (el, depth) => {
        if (depth > 2) return
        next.add(el)
        for (const child of kidsOf(el)) walk(child, depth + 1)
      }
      walk(document.body, 0)
      return next
    })
  }, [])

  // The selected element and all its ancestors are opened, so its row is always there to see
  const reveal = useCallback((el) => {
    if (!el?.isConnected || !document.body.contains(el)) return
    setExpanded((was) => {
      const next = new Set(was)
      next.add(document.body)
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) next.add(n)
      return next
    })
    revealRef.current = el
  }, [])

  useEffect(() => {
    if (open && selected) reveal(selected)
  }, [open, selected, reveal])

  // Rows: the body, then its children while a layer is open. A flat list, indented by depth, which is
  // what a tree is on screen (and keeps keyboard moves simple).
  const rows = useMemo(() => {
    if (!open || typeof document === 'undefined' || !document.body) return []
    const out = []
    const walk = (el, depth) => {
      out.push({ el, depth })
      if (!expanded.has(el)) return
      for (const child of kidsOf(el)) walk(child, depth + 1)
    }
    walk(document.body, 0)
    return out
  }, [open, expanded, version])

  // Bring the selected row into view once, when the selection changed. Not on every render: the tree
  // must be free to be scrolled away from what's selected.
  useLayoutEffect(() => {
    const el = revealRef.current
    if (!el) return
    revealRef.current = null
    const view = scrollRef.current
    if (!view) return
    const row = view.querySelector('[data-selected]')
    if (!row) return
    const box = row.getBoundingClientRect()
    const frame = view.getBoundingClientRect()
    const edge = 6
    if (box.top < frame.top + edge) view.scrollTop += box.top - frame.top - edge
    else if (box.bottom > frame.bottom - edge) view.scrollTop += box.bottom - frame.bottom + edge
  })

  const toggle = (el) =>
    setExpanded((was) => {
      const next = new Set(was)
      next.has(el) ? next.delete(el) : next.add(el)
      return next
    })

  // Keyboard moves, as in a tree: up and down between rows, right opens or goes in, left closes or goes
  // out, Home and End to the ends. Enter or Space picks the row, as a click does.
  const onKeyDown = (e) => {
    const view = scrollRef.current
    if (!view) return
    const rowEls = [...view.querySelectorAll('[data-layer-row]')]
    const i = rowEls.indexOf(document.activeElement)
    if (i < 0) return
    const at = rows[i]
    const move = (to) => {
      rowEls[to]?.focus()
      e.preventDefault()
    }
    if (e.key === 'ArrowDown') return move(Math.min(i + 1, rows.length - 1))
    if (e.key === 'ArrowUp') return move(Math.max(i - 1, 0))
    if (e.key === 'Home') return move(0)
    if (e.key === 'End') return move(rows.length - 1)
    if (e.key === 'ArrowRight') {
      if (!kidsOf(at.el).length) return
      if (!expanded.has(at.el)) return e.preventDefault(), toggle(at.el)
      return move(Math.min(i + 1, rows.length - 1))
    }
    if (e.key === 'ArrowLeft') {
      if (expanded.has(at.el) && kidsOf(at.el).length) return e.preventDefault(), toggle(at.el)
      const parent = rows.findIndex((r) => r.el === at.el.parentElement)
      if (parent >= 0) return move(parent)
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.(at.el)
    }
  }

  // The row that takes Tab: the selected one, else the first
  const tabRow = Math.max(0, rows.findIndex((r) => r.el === selected))

  if (!open) return null

  return (
    <aside data-scootch data-theme={theme} data-rulers={rulers || undefined} data-collapsed={fold.collapsed || undefined} className="sc-layers sc-text">
      <header className="sc-layers-head" onDoubleClick={fold.onDoubleClick}>
        <span className="sc-layers-title">Layers</span>
        <span className="sc-layers-head-tools">
          <button
            ref={fold.buttonRef}
            className="sc-icon sc-layers-collapse"
            title={fold.collapsed ? 'Expand layers' : 'Collapse layers'}
            aria-label={fold.collapsed ? 'Expand layers' : 'Collapse layers'}
            aria-expanded={!fold.collapsed}
            aria-controls="sc-layers-tree"
            onClick={fold.toggle}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <CaretDown size={16} className="sc-collapse-caret" />
          </button>
          <button className="sc-icon" title="Close layers (⇧L)" aria-label="Close layers" onClick={onClose} onDoubleClick={(e) => e.stopPropagation()}>
            <X size={16} />
          </button>
        </span>
      </header>
      <div
        ref={(el) => {
          scrollRef.current = el
          fold.bodyRef.current = el
        }}
        id="sc-layers-tree"
        hidden={fold.collapsed || undefined}
        className="sc-layers-scroll"
        role="tree"
        aria-label="Page layers"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        {rows.map(({ el, depth }, i) => {
          const { tag, qualifier } = nameOf(el)
          const kids = kidsOf(el).length
          const preview = kids ? '' : previewOf(el)
          const isOpen = expanded.has(el)
          const isSelected = el === selected
          return (
            <div
              key={i}
              data-layer-row
              data-selected={isSelected || undefined}
              role="treeitem"
              aria-level={depth + 1}
              aria-selected={isSelected}
              aria-expanded={kids ? isOpen : undefined}
              tabIndex={i === tabRow ? 0 : -1}
              className="sc-layer"
              style={{ paddingLeft: 6 + Math.min(depth, 12) * 12 }}
              onPointerOver={() => setHovered((was) => (was === el ? was : el))}
              onPointerOut={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setHovered((was) => (was === el ? null : was))
              }}
              onClick={() => onSelect?.(el)}
              onDoubleClick={() => kids && toggle(el)}
            >
              {kids ? (
                <span
                  className="sc-layer-caret"
                  data-action
                  data-open={isOpen || undefined}
                  aria-hidden
                  onClick={(e) => (e.stopPropagation(), toggle(el))}
                >
                  <CaretDown size={12} />
                </span>
              ) : (
                <span className="sc-layer-caret" aria-hidden />
              )}
              <IconFor el={el} kids={kids} />
              <span className="sc-layer-name">
                {tag}
                {qualifier && <span className="sc-layer-qualifier">{qualifier}</span>}
                {preview && <span className="sc-layer-preview">{preview}</span>}
              </span>
            </div>
          )
        })}
      </div>
      {hovered && hovered.isConnected && <HoverOutline el={hovered} />}
    </aside>
  )
}
