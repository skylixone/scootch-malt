'use client'

// A field's error, placed below it and clamped to the window. A dense inspector cannot grow a row
// without moving every field under it, and a tooltip inside the panel would be clipped at its edge.
// The error is text, not a colour: the wrapper also gets data-invalid and aria-invalid.
import { useLayoutEffect, useState } from 'react'
import { WarningIcon } from './icons'

const EDGE = 8
const WIDTH = 224

export default function FieldError({ id, anchor, message }) {
  const [pos, setPos] = useState(null)

  useLayoutEffect(() => {
    const el = anchor?.current
    if (!el || !message) return
    const place = () => {
      const r = el.getBoundingClientRect()
      const below = r.bottom + 4 + 44 <= window.innerHeight - EDGE
      setPos({
        left: Math.min(Math.max(EDGE, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - EDGE),
        top: below ? r.bottom + 4 : Math.max(EDGE, r.top - 48),
      })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor, message])

  if (!message || !pos) return null
  return (
    <span id={id} className="sc-input-error" style={pos} role="alert">
      <WarningIcon size={12} />
      <span>{message}</span>
    </span>
  )
}
