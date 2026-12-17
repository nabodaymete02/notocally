import { useState } from 'react'
import Linkify from '../Linkify.jsx'
import './DailyBucket.css'

export default function DailyBucket({ todos, onAdd, onPop, onRestore, onRemove, onMove, onClearDone }) {
  const [text, setText] = useState('')
  const [poppingIds, setPoppingIds] = useState(() => new Set())

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setText('')
  }

  function triggerPop(id) {
    setPoppingIds((prev) => new Set(prev).add(id))
    setTimeout(() => {
      onPop(id)
      setPoppingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }, 220)
  }

  const stack = todos.stack
  const doneToday = todos.done

  return (
    <section className="tracker-card daily-bucket" id="bucket">
      <div className="tracker-card-header">
        <h2>Today&rsquo;s bucket</h2>
        {stack.length > 0 && <span className="bucket-count">{stack.length} open</span>}
      </div>

      <form className="bucket-add-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Add a task for today…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn-accent" disabled={!text.trim()}>
          Add
        </button>
      </form>

      {stack.length === 0 ? (
        <p className="tracker-empty">Nothing in the bucket — add a task above.</p>
      ) : (
        <ul className="bucket-list">
          {stack.map((task, i) => (
            <li
              key={task.id}
              className={`bucket-item${poppingIds.has(task.id) ? ' is-done' : ''}`}
            >
              <label className="bucket-check">
                <input
                  type="checkbox"
                  checked={false}
                  onChange={() => triggerPop(task.id)}
                  aria-label={`Mark "${task.text}" done`}
                />
                <span className="bucket-text">
                  <Linkify text={task.text} />
                </span>
              </label>
              <div className="bucket-item-controls">
                <button
                  type="button"
                  className="bucket-item-move"
                  onClick={() => onMove(task.id, -1)}
                  disabled={i === 0}
                  title="Move up"
                  aria-label="Move task up"
                >
                  &uarr;
                </button>
                <button
                  type="button"
                  className="bucket-item-move"
                  onClick={() => onMove(task.id, 1)}
                  disabled={i === stack.length - 1}
                  title="Move down"
                  aria-label="Move task down"
                >
                  &darr;
                </button>
                <button
                  type="button"
                  className="bucket-item-remove"
                  onClick={() => onRemove(task.id)}
                  title="Remove (didn't mean to add this)"
                  aria-label="Remove task"
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {doneToday.length > 0 && (
        <div className="bucket-done">
          <div className="bucket-done-header">
            <h3>Done today</h3>
            <button
              type="button"
              className="btn-ghost bucket-done-clear"
              onClick={() => {
                if (window.confirm('Clear the done-today list? This can\'t be undone.')) {
                  onClearDone()
                }
              }}
            >
              Clear
            </button>
          </div>
          <ul className="bucket-done-list">
            {doneToday
              .slice()
              .reverse()
              .map((task) => (
                <li key={task.id} className="bucket-done-item">
                  <span className="bucket-done-text">
                    <Linkify text={task.text} />
                  </span>
                  <button
                    type="button"
                    className="bucket-done-restore"
                    onClick={() => onRestore(task.id)}
                    title="Not done after all? Move back to today's bucket"
                    aria-label="Restore task"
                  >
                    &#8617;
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </section>
  )
}
