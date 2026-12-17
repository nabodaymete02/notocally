import { useState } from 'react'
import RichText from '../RichText.jsx'

export default function QuoteBlock({ block, onChange, autoFocus }) {
  const [isEditing, setIsEditing] = useState(Boolean(autoFocus))
  const [text, setText] = useState(block.text)

  function handleSave() {
    const trimmed = text.trim()
    if (trimmed !== block.text) onChange({ text: trimmed })
    setIsEditing(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setText(block.text)
      setIsEditing(false)
    }
  }

  if (isEditing) {
    return (
      <textarea
        className="paragraph-block-input"
        data-format
        value={text}
        autoFocus
        rows={2}
        onChange={(e) => setText(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
      />
    )
  }

  return (
    <blockquote className="quote cursor-text" onClick={() => setIsEditing(true)}>
      {block.text ? <RichText text={block.text} /> : <span className="block-placeholder">Click to quote.</span>}
    </blockquote>
  )
}
