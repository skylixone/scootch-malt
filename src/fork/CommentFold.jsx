'use client'

// The panel's Comment section, folded to its heading by default. Picking an element must not put the
// caret in the composer: the values keep the focus and the Shift shortcuts keep working. The caller
// keys the section per element, so every element starts folded.
//
// The children stay mounted while folded: a draft survives a fold, and the browser hides them from
// focus and assistive tech through `hidden` and the section's data-collapsed rule. Opening the fold,
// or opening a note from its marker, shows the body and puts the caret in the first field.
import { useEffect, useId, useRef, useState } from 'react'
import { CaretDown } from '../system/icons'

export function CommentFold({ focusId = null, count = 0, focusOnOpen = true, children }) {
  const [open, setOpen] = useState(() => !!focusId)
  const body = useRef(null)
  const id = useId()

  // A note opened from its marker (or the notes list) lives inside the fold: show it.
  useEffect(() => {
    if (focusId) setOpen(true)
  }, [focusId])

  // Opening the fold is the user choosing Comment, so the composer takes the caret. With a focused
  // note, its editor comes first in the body, which is the field the user asked for.
  useEffect(() => {
    if (!open || !focusOnOpen) return
    const frame = requestAnimationFrame(() => body.current?.querySelector('textarea')?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open, focusId, focusOnOpen])

  const toggle = () => setOpen((was) => !was)

  return (
    <section className="sc-section sc-comment" data-collapsed={open ? undefined : ''}>
      <h4 className="sc-heading" onClick={toggle}>
        <button
          type="button"
          className="sc-fold"
          aria-expanded={open}
          aria-controls={id}
          title={open ? 'Hide comment' : 'Show comment'}
          onClick={(e) => (e.stopPropagation(), toggle())}
        >
          Comment{count > 0 ? ` (${count})` : ''}
        </button>
        <span className="sc-fold-icon" aria-hidden>
          <CaretDown size={14} />
        </span>
      </h4>
      <div id={id} ref={body} hidden={!open}>
        {children}
      </div>
    </section>
  )
}
