'use client'

// Fork copy of the vendored Comments component. It keeps the thread/marker API and changes the
// composer: a persistent visible label, a persistent hint, a visible boundary, a Save button and an
// inline error. Enter saves; Shift+Enter adds a line; Escape leaves the box without closing the panel.
import { useEffect, useRef, useState } from 'react'
import Textarea from '../system/Textarea'
import { WarningIcon } from './icons'

const keys = (submit, cancel) => (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    submit()
  }
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    cancel?.()
    e.currentTarget.blur()
  }
}

function CommentThread({ note, focus = false, editing: startEditing = false, onChange, onRemove }) {
  const [editing, setEditing] = useState(startEditing || focus ? 'initial' : null)
  const [draft, setDraft] = useState(note.comment)
  const resolved = note.status === 'resolved'
  const edit = () => (setDraft(note.comment), setEditing('click'))
  const save = () => {
    const t = draft.trim()
    if (t && t !== note.comment) onChange({ comment: t, status: 'open' })
    setEditing(null)
  }
  return (
    <div className="sc-ui-thread" data-resolved={resolved || undefined} data-focus={focus || undefined}>
      {editing ? (
        <Textarea
          autoFocus={editing === 'click'}
          aria-label="Edit the note"
          minRows={2}
          maxRows={6}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={keys(save)}
          onBlur={save}
        />
      ) : (
        <button type="button" className="sc-ui-thread-text sc-ui-focus" title="Edit" onClick={edit}>
          {note.comment}
        </button>
      )}
      {resolved && note.reply && <p className="sc-ui-thread-reply">{note.reply}</p>}
      <div className="sc-ui-thread-actions">
        <span className="sc-ui-thread-status">
          {resolved ? (
            'Resolved'
          ) : (
            <button type="button" className="sc-ui-thread-action sc-ui-focus" title="Edit" onClick={edit} disabled={!!editing}>
              Open
            </button>
          )}
        </span>
        {resolved && (
          <button type="button" className="sc-ui-thread-action sc-ui-focus" onClick={() => onChange({ status: 'open' })}>
            Reopen
          </button>
        )}
        <button type="button" className="sc-ui-thread-action sc-ui-focus" onClick={onRemove}>
          Delete
        </button>
      </div>
    </div>
  )
}

export function CommentBox({ notes, onAdd, onChange, onRemove, placeholder = 'Add a note. Enter to save', defaultText = '', focusId = null, autoFocus = false }) {
  const [text, setText] = useState(defaultText)
  const [error, setError] = useState(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const add = async () => {
    if (saving) return
    const t = text.trim()
    if (!t) {
      setError('Type a note before saving.')
      return
    }
    setError(null)
    setStatus('Saving…')
    setSaving(true)
    try {
      await onAdd(t)
      setText('')
      setStatus('Note saved.')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setStatus(''), 2500)
    } catch {
      setStatus('')
      setError('The note could not be saved. Check the notes server and try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="sc-ui-comment">
      {notes.map((n) => (
        <CommentThread key={`${n.id}${n.id === focusId ? '-focus' : ''}`} note={n} focus={n.id === focusId} onChange={(p) => onChange(n.id, p)} onRemove={() => onRemove(n.id)} />
      ))}
      <div className="sc-ui-comment-composer" data-invalid={error || undefined}>
        <Textarea
          autoFocus={autoFocus}
          label="New comment"
          description="Enter saves. Shift+Enter adds a line."
          placeholder={placeholder}
          minRows={2}
          maxRows={6}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError(null)
          }}
          onKeyDown={keys(add)}
        />
        {error && (
          <p className="sc-ui-field-error" role="alert">
            <WarningIcon size={12} />
            <span>{error}</span>
          </p>
        )}
        <div className="sc-ui-comment-actions">
          <span className="sc-ui-comment-status" role="status">{status}</span>
          <button type="button" className="sc-ui-comment-save sc-ui-focus" disabled={!text.trim() || saving} onClick={add}>
            Save note
          </button>
        </div>
      </div>
    </div>
  )
}

export function Marker({ n, kind = 'note', active, resolved, flat, title, style, onClick }) {
  const data = {
    className: 'sc-ui-marker',
    'data-kind': kind,
    'data-active': active || undefined,
    'data-resolved': resolved || undefined,
    'data-flat': flat || undefined,
    title,
    style,
  }
  return flat ? (
    <span {...data}>{n}</span>
  ) : (
    <button type="button" {...data} className="sc-ui-marker sc-ui-focus" onClick={onClick}>
      {n}
    </button>
  )
}

export function NoteList({ items, onOpen }) {
  return (
    <div className="sc-ui-notes">
      {items.map((it) => (
        <button key={it.id} type="button" className="sc-ui-note sc-ui-focus" onClick={() => onOpen?.(it)}>
          <Marker n={it.n} kind={it.kind} flat />
          <span className="sc-ui-note-main">
            <span className="sc-ui-note-text sc-text-label">{it.text}</span>
            {it.detail && <span className="sc-ui-note-detail sc-text-label">{it.detail}</span>}
          </span>
        </button>
      ))}
    </div>
  )
}
