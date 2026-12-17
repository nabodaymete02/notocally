import { useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeTag } from '../data/library.js'

export default function TagEditor({ tags = [], onChange }) {
  const [draft, setDraft] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const tag = normalizeTag(draft)
    setDraft('')
    if (tag && !tags.includes(tag)) onChange([...tags, tag])
  }

  return (
    <div className="tag-row">
      {tags.map((tag) => (
        <span key={tag} className="tag-chip">
          <Link to={`/subjects?tag=${encodeURIComponent(tag)}`} className="no-underline">
            #{tag}
          </Link>
          <button type="button" onClick={() => onChange(tags.filter((t) => t !== tag))} aria-label={`Remove tag ${tag}`}>
            ×
          </button>
        </span>
      ))}
      <form onSubmit={handleSubmit}>
        <input
          className="tag-input"
          value={draft}
          placeholder="+ tag"
          aria-label="Add tag"
          onChange={(e) => setDraft(e.target.value)}
        />
      </form>
    </div>
  )
}
