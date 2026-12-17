import PanelSection from './PanelSection.jsx'

function jump(id) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' })
}

// items: [{ id, label, depth }]
export default function Outline({ items, title = 'Outline' }) {
  return (
    <PanelSection title={title}>
      {items.length === 0 ? (
        <p className="m-0 text-xs text-muted">Nothing to outline yet.</p>
      ) : (
        <ul className="m-0 list-none border-0 border-l border-solid border-line p-0">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => jump(item.id)}
                className={`-ml-px block w-full border-0 border-l-2 border-solid border-transparent py-1 text-left text-[12.5px] leading-snug hover:border-pen hover:text-ink ${
                  item.depth ? 'pl-5 text-muted' : 'pl-3 font-medium'
                }`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </PanelSection>
  )
}

export function subjectOutline(subject) {
  return subject.chapters.flatMap((c) => [
    { id: `ch-${c.id}`, label: c.title, depth: 0 },
    ...c.sections.map((s) => ({ id: `sec-${s.id}`, label: s.title, depth: 1 })),
  ])
}
