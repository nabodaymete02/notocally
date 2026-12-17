import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useLibrary } from '../hooks/useLibrary.js'

const TOKEN =
  /(`[^`\n]+`|\*\*[^*\n]+\*\*|==(?!\s)[^\n]*?[^\s=]==|\[\[[^\]\n]+\]\]|https?:\/\/[^\s]+|(?<=^|\s)\*(?!\s)[^*\n]*[^\s*]\*(?=$|[\s.,;:!?)])|(?<=^|\s)->(?=\s|$))/

function WikiLink({ title }) {
  const subjects = useLibrary()
  const match = subjects.find((s) => s.title.trim().toLowerCase() === title.trim().toLowerCase())
  return (
    <Link
      className="wiki-link"
      to={match ? `/subject/${match.id}` : '/subjects'}
      onClick={(e) => e.stopPropagation()}
    >
      {title}
    </Link>
  )
}

// Light inline markup: **bold**, *italic*, ==highlight==, `code`, ->, [[note]] and URLs.
export default function RichText({ text }) {
  if (!text) return null
  return String(text)
    .split(TOKEN)
    .map((part, i) => {
      if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>
      if (part === '->') return <span key={i} className="ink-arrow">→</span>
      if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
      if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
      if (part.startsWith('==')) return <mark key={i} className="ink-highlight">{part.slice(2, -2)}</mark>
      if (part.startsWith('[[')) return <WikiLink key={i} title={part.slice(2, -2)} />
      if (part.startsWith('http')) {
        return (
          <a key={i} className="linkify-url" href={part} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
            {part}
          </a>
        )
      }
      return <em key={i}>{part.slice(1, -1)}</em>
    })
}
