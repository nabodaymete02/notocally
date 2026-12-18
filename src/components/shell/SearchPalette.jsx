import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLibrary } from '../../hooks/useLibrary.js'
import { searchLibrary, searchTerms } from '../../data/library.js'
import { NotebookMark } from '../icons.jsx'

// Wraps every occurrence of the search words in <mark>.
function Highlight({ text, terms }) {
  if (!terms.length || !text) return text
  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return String(text)
    .split(pattern)
    .map((part, i) => (i % 2 ? <mark key={i} className="rounded-sm px-0.5" style={{ background: 'var(--sticky)', color: 'var(--sticky-ink)' }}>{part}</mark> : part))
}

export default function SearchPalette({ onClose }) {
  const subjects = useLibrary()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const results = searchLibrary(subjects, query)
  const terms = searchTerms(query)

  function open(result) {
    onClose()
    navigate(result.to)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') onClose()
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      setCursor((c) => (results.length ? (c + step + results.length) % results.length : 0))
    }
    if (e.key === 'Enter' && results[cursor]) open(results[cursor])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-[12vh]" onClick={onClose}>
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-solid border-line bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Search notes"
      >
        <input
          autoFocus
          value={query}
          placeholder="Search notebooks, sections and note text…"
          className="w-full border-0 border-b border-solid border-line bg-transparent px-4 py-3 text-base outline-none"
          onChange={(e) => {
            setQuery(e.target.value)
            setCursor(0)
          }}
          onKeyDown={handleKeyDown}
        />
        <ul className="m-0 max-h-[50vh] list-none overflow-y-auto p-1.5">
          {results.map((r, i) => (
            <li key={r.key}>
              <button
                type="button"
                ref={i === cursor ? (el) => el?.scrollIntoView({ block: 'nearest' }) : null}
                onClick={() => open(r)}
                onMouseMove={() => setCursor(i)}
                className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left ${i === cursor ? 'bg-soft' : ''}`}
              >
                <span className="mt-1">
                  <NotebookMark id={r.id} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    <Highlight text={r.title} terms={terms} />
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {r.context}
                    {r.snippet && (
                      <>
                        {' · '}
                        <Highlight text={r.snippet} terms={terms} />
                      </>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-3 py-4 text-sm text-muted">No matches.</li>}
        </ul>
      </div>
    </div>
  )
}
