'use client'

// A side panel's folded state: remembered in this browser, toggled by its button or by a double-click on
// its heading, and moved out of the body when the body hides. The Layers overlay and the inspector use
// it, so both fold the same way.
import { useCallback, useEffect, useRef } from 'react'
import { usePersisted } from './persist'

// A double-click on one of these belongs to the control, not to the heading around it
const CONTROL = 'button, a, input, select, textarea, [role="tab"], [role="slider"], [contenteditable="true"]'

// enabled: false in the bar layout and embedded, where the panel does not fold. The saved state is kept,
// so it comes back when the side-panel layout does.
export function useCollapsedPanel(key, enabled = true) {
  const [saved, save] = usePersisted(key, false)
  const collapsed = enabled && saved === true
  const buttonRef = useRef(null)
  const bodyRef = useRef(null)
  const dragged = useRef(false)
  const toggle = useCallback(() => save((v) => !v), [save])

  // The body stays mounted under `hidden`. When it hides, focus inside it goes to the button that hid
  // it, so the keyboard is not left on an invisible row or field.
  const was = useRef(collapsed)
  useEffect(() => {
    if (!enabled) {
      was.current = false
      return
    }
    if (collapsed && !was.current && bodyRef.current?.contains(document.activeElement)) buttonRef.current?.focus()
    was.current = collapsed
  }, [collapsed, enabled])

  // A heading that is also a drag handle calls these. A pointer that moved past the drag threshold is a
  // drag, and its trailing double-click must not fold the panel.
  const resetDrag = useCallback(() => (dragged.current = false), [])
  const markDrag = useCallback(() => (dragged.current = true), [])
  const onDoubleClick = useCallback(
    (e) => {
      if (!enabled || e.target.closest?.(CONTROL)) return
      if (dragged.current) {
        dragged.current = false
        return
      }
      toggle()
    },
    [enabled, toggle],
  )

  return { collapsed, toggle, buttonRef, bodyRef, onDoubleClick, resetDrag, markDrag }
}
