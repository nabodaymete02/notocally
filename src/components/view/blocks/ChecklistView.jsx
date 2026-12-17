import RichText from '../../RichText.jsx'

export default function ChecklistView({ block, onChange }) {
  const items = block.items ?? []

  function toggle(id) {
    onChange({ items: items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })
  }

  return (
    <ul className="checklist">
      {items
        .filter((item) => item.text)
        .map((item) => (
          <li key={item.id}>
            <label className={`checklist-row${item.done ? ' is-done' : ''}`}>
              <input type="checkbox" className="ink-check" checked={item.done} onChange={() => toggle(item.id)} />
              <span>
                <RichText text={item.text} />
              </span>
            </label>
          </li>
        ))}
    </ul>
  )
}
