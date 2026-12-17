import { Link } from 'react-router-dom'
import { useLibrary } from '../../hooks/useLibrary.js'
import { connectionsFor } from '../../data/library.js'
import { NotebookMark } from '../icons.jsx'
import PanelSection from './PanelSection.jsx'

export default function Connections({ subject }) {
  const connections = connectionsFor(subject, useLibrary())

  return (
    <PanelSection title="Connections">
      {connections.length === 0 ? (
        <p className="m-0 text-xs text-muted">Write [[another note’s title]] or share a tag to connect notes.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {connections.map(({ subject: other, reasons }) => (
            <li key={other.id}>
              <Link
                to={`/subject/${other.id}`}
                className="flex gap-2 rounded-lg border border-solid border-line bg-card px-2.5 py-1.5 no-underline hover:border-muted"
              >
                <span className="mt-0.5">
                  <NotebookMark id={other.id} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-medium">{other.title}</span>
                  <span className="block truncate text-[11px] text-muted">{reasons.join(' · ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PanelSection>
  )
}
