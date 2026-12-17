import { useEffect, useState } from 'react'
import { generateId } from '../data/index.js'

const BLOCK_TYPES = [
  { key: 'paragraph', label: 'Paragraph', factory: () => ({ type: 'paragraph', text: '' }) },
  {
    key: 'checklist',
    label: 'Checklist',
    factory: () => ({ type: 'checklist', items: [{ id: generateId(), text: '', done: false }] }),
  },
  { key: 'quote', label: 'Quote', factory: () => ({ type: 'quote', text: '' }) },
  {
    key: 'definitions',
    label: 'Definitions',
    factory: () => ({ type: 'definitions', items: [{ term: '', meaning: '' }] }),
  },
  {
    key: 'note',
    label: 'Note',
    factory: () => ({ type: 'callout', variant: 'note', text: '' }),
  },
  {
    key: 'flag',
    label: 'Flag',
    factory: () => ({ type: 'callout', variant: 'flag', text: '' }),
  },
  {
    key: 'task',
    label: 'Task',
    factory: () => ({ type: 'callout', variant: 'task', text: '' }),
  },
  { key: 'reference', label: 'Reference', factory: () => ({ type: 'reference', text: '' }) },
  {
    key: 'flashcards',
    label: 'Flashcards',
    factory: () => ({
      type: 'flashcards',
      cards: [{ id: generateId(), question: '', answer: '' }],
    }),
  },
  { key: 'image', label: 'Image', factory: () => ({ type: 'image', url: '', alt: '' }) },
  { key: 'pdf', label: 'PDF', factory: () => ({ type: 'pdf', url: '', name: '' }) },
  {
    key: 'link',
    label: 'Link',
    factory: () => ({ type: 'link', url: '', label: '', youtubeId: null }),
  },
]

export default function AddBlockToolbar({ isOpen, onOpenChange, onAdd }) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const matches = BLOCK_TYPES.filter((t) => t.label.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setCursor(0)
    }
  }, [isOpen])

  function choose(entry) {
    onOpenChange(false)
    onAdd(entry.factory())
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') onOpenChange(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      setCursor((c) => (matches.length ? (c + step + matches.length) % matches.length : 0))
    }
    if (e.key === 'Enter' && matches[cursor]) {
      e.preventDefault()
      choose(matches[cursor])
    }
  }

  return (
    <div className="add-block-toolbar">
      <div className="add-block-buttons">
        {BLOCK_TYPES.map((entry) => (
          <button key={entry.key} type="button" className="btn-ghost" onClick={() => onAdd(entry.factory())}>
            + {entry.label}
          </button>
        ))}
        <button type="button" className="slash-trigger" onClick={() => onOpenChange(!isOpen)} aria-expanded={isOpen}>
          or press <kbd>/</kbd>
        </button>
      </div>
      {isOpen && (
        <div
          className="slash-menu"
          onBlur={(e) => !e.currentTarget.parentNode.contains(e.relatedTarget) && onOpenChange(false)}
        >
          <input
            autoFocus
            value={query}
            placeholder="Filter components…"
            aria-label="Filter components"
            onChange={(e) => {
              setQuery(e.target.value)
              setCursor(0)
            }}
            onKeyDown={handleKeyDown}
          />
          <div className="slash-options">
            {matches.map((entry, i) => (
              <button
                key={entry.key}
                type="button"
                className={i === cursor ? 'is-active' : ''}
                onMouseMove={() => setCursor(i)}
                onClick={() => choose(entry)}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
