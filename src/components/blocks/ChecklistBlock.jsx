import { useState } from 'react'
import { generateId } from '../../data/index.js'

export default function ChecklistBlock({ block, onChange, autoFocus }) {
  const items = block.items
  const [focusId, setFocusId] = useState(autoFocus ? items[0]?.id : null)

  function updateItem(id, patch) {
    onChange({ items: items.map((item) => (item.id === id ? { ...item, ...patch } : item)) })
  }

  function addAfter(index) {
    const item = { id: generateId(), text: '', done: false }
    setFocusId(item.id)
    onChange({ items: [...items.slice(0, index + 1), item, ...items.slice(index + 1)] })
  }

  return (
    <div>
      {items.map((item, index) => (
        <div className={`checklist-row${item.done ? ' is-done' : ''}`} key={item.id}>
          <input
            type="checkbox"
            className="ink-check"
            checked={item.done}
            aria-label="Done"
            onChange={() => updateItem(item.id, { done: !item.done })}
          />
          <input
            className="checklist-input"
            placeholder="To-do"
            value={item.text}
            autoFocus={item.id === focusId}
            onChange={(e) => updateItem(item.id, { text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addAfter(index)
              }
            }}
          />
          <button
            type="button"
            className="icon-btn"
            onClick={() => onChange({ items: items.filter((i) => i.id !== item.id) })}
            disabled={items.length === 1}
            aria-label="Remove item"
            title="Remove"
          >
            &times;
          </button>
        </div>
      ))}
      <button type="button" className="btn-ghost flashcards-block-add" onClick={() => addAfter(items.length - 1)}>
        + Add item
      </button>
    </div>
  )
}
