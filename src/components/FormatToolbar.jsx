import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

const ACTIONS = [
  { label: <b>B</b>, title: 'Bold', before: '**', after: '**' },
  { label: <i>I</i>, title: 'Italic', before: '*', after: '*' },
  { label: <mark className="ink-highlight">H</mark>, title: 'Highlight', before: '==', after: '==' },
  { label: '<>', title: 'Code', before: '`', after: '`' },
  { label: '→', title: 'Ink arrow', before: ' -> ', after: '' },
  { label: '[[ ]]', title: 'Link to a note', before: '[[', after: ']]' },
]

// Wraps the selection through the native setter so React sees a normal input event.
function apply(field, { before, after }) {
  const { selectionStart: start, selectionEnd: end, value } = field
  const next = value.slice(0, start) + before + value.slice(start, end) + after + value.slice(end)
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, next)
  field.dispatchEvent(new Event('input', { bubbles: true }))
  field.setSelectionRange(start + before.length, end + before.length)
}

// Floats above whichever formattable text area has focus.
export default function FormatToolbar() {
  const [field, setField] = useState(null)
  const [position, setPosition] = useState(null)

  useEffect(() => {
    const onFocus = (e) => setField(e.target?.matches?.('textarea[data-format]') ? e.target : null)
    const onBlur = () => setField(null)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    onFocus({ target: document.activeElement })
    return () => {
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
    }
  }, [])

  useEffect(() => {
    if (!field) return
    const place = () => {
      const rect = field.getBoundingClientRect()
      setPosition({ top: Math.max(8, rect.top - 44), left: rect.left })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [field])

  if (!field || !position) return null

  return createPortal(
    <div className="format-toolbar" style={position} role="toolbar" aria-label="Formatting">
      {ACTIONS.map((action) => (
        <button
          key={action.title}
          type="button"
          title={action.title}
          aria-label={action.title}
          // keep focus (and the selection) in the text area
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => apply(field, action)}
        >
          {action.label}
        </button>
      ))}
    </div>,
    document.body,
  )
}
