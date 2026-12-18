import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  getTracker,
  saveTracker,
  createDefaultTracker,
  pruneDoneToday,
  addHabit,
  deleteHabit,
  toggleHabitDay,
  addImportantDate,
  deleteImportantDate,
  addTodo,
  popTodo,
  restoreTodo,
  deleteTodo,
  reorderTodos,
  clearDoneToday,
  addLongTermTask,
  toggleLongTermTask,
  deleteLongTermTask,
  logSession,
  setDiaryEntry,
} from '../../data/index.js'
import FocusTimer from './FocusTimer.jsx'
import HabitTracker from './HabitTracker.jsx'
import ImportantDates from './ImportantDates.jsx'
import DailyBucket from './DailyBucket.jsx'
import LongTermTasks from './LongTermTasks.jsx'
import DailyDiary from './DailyDiary.jsx'
import PageShell from '../shell/PageShell.jsx'
import Outline from '../shell/Outline.jsx'
import './TrackerHome.css'

const CARDS = [
  { id: 'focus', label: 'Focus session' },
  { id: 'habits', label: 'Habits' },
  { id: 'dates', label: 'Important dates' },
  { id: 'bucket', label: 'Today’s bucket' },
  { id: 'reading', label: 'Reading & long-term list' },
  { id: 'journal', label: 'Daily diary' },
].map((card) => ({ ...card, depth: 0 }))

const CRUMBS = []

export default function TrackerHome() {
  const [tracker, setTracker] = useState(null)
  const [loadError, setLoadError] = useState(null)
  // Like useSubject: changes apply to the latest tracker and saves land in order.
  const latest = useRef(null)
  const queue = useRef(Promise.resolve())
  const { hash, key } = useLocation()
  const isLoaded = Boolean(tracker)

  useEffect(() => {
    if (!isLoaded) return
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [isLoaded, hash, key])

  useEffect(() => {
    getTracker()
      .then((loaded) => {
        const base = loaded ? { ...loaded, diary: loaded.diary ?? {} } : createDefaultTracker()
        const pruned = pruneDoneToday(base)
        latest.current = pruned
        setTracker(pruned)
        if (!loaded || pruned !== base) save(pruned, () => {})
      })
      .catch((err) => setLoadError(err.message))
  }, [])

  function save(next, onError) {
    queue.current = queue.current.then(() => saveTracker(next)).catch(onError)
  }

  function update(fn) {
    if (!latest.current) return
    const next = fn(latest.current)
    latest.current = next
    setTracker(next)
    save(next, (err) => window.alert(`Save failed: ${err.message}`))
  }

  if (loadError) {
    return (
      <PageShell crumbs={CRUMBS}>
        <p className="dashboard-error">
          Couldn&rsquo;t reach the local server ({loadError}). Make sure{' '}
          <code>npm run dev</code> is running — it starts both the web app and the API.
        </p>
      </PageShell>
    )
  }

  if (!tracker) {
    return (
      <PageShell crumbs={CRUMBS}>
        <p className="dashboard-empty">Loading…</p>
      </PageShell>
    )
  }

  // direction: +1 moves the task toward the top of the stack (done sooner),
  // -1 moves it back down.
  function handleMoveTodo(id, direction) {
    const stack = tracker.todos.stack
    const index = stack.findIndex((t) => t.id === id)
    const targetIndex = index + direction
    if (index === -1 || targetIndex < 0 || targetIndex >= stack.length) return
    const ids = stack.map((t) => t.id)
    const temp = ids[index]
    ids[index] = ids[targetIndex]
    ids[targetIndex] = temp
    update((t) => reorderTodos(t, ids))
  }

  return (
    <PageShell crumbs={CRUMBS} panel={<Outline items={CARDS} title="On this page" />}>
      <div className="tracker-page">
      <header className="tracker-header">
        <div>
          <p className="tracker-eyebrow">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="page-title">Today</h1>
        </div>
        <Link to="/subjects" className="btn-ghost">
          All Notes →
        </Link>
      </header>

      <div className="tracker-grid">
        <FocusTimer
          sessions={tracker.sessions}
          onLogSession={(session) => update((t) => logSession(t, session))}
        />

        <HabitTracker
          habits={tracker.habits}
          onToggleDay={(habitId, dateKey) => update((t) => toggleHabitDay(t, habitId, dateKey))}
          onAddHabit={(name) => update((t) => addHabit(t, name))}
          onDeleteHabit={(habitId) => update((t) => deleteHabit(t, habitId))}
        />

        <ImportantDates
          dates={tracker.importantDates}
          onAdd={(entry) => update((t) => addImportantDate(t, entry))}
          onDelete={(id) => update((t) => deleteImportantDate(t, id))}
        />

        <DailyBucket
          todos={tracker.todos}
          onAdd={(text) => update((t) => addTodo(t, text))}
          onPop={(id) => update((t) => popTodo(t, id))}
          onRestore={(id) => update((t) => restoreTodo(t, id))}
          onRemove={(id) => update((t) => deleteTodo(t, id))}
          onMove={handleMoveTodo}
          onClearDone={() => update((t) => clearDoneToday(t))}
        />

        <LongTermTasks
          tasks={tracker.longTermTasks}
          onAdd={(task) => update((t) => addLongTermTask(t, task))}
          onToggle={(id) => update((t) => toggleLongTermTask(t, id))}
          onDelete={(id) => update((t) => deleteLongTermTask(t, id))}
        />

        <DailyDiary
          diary={tracker.diary}
          onSave={(dateKey, text) => update((t) => setDiaryEntry(t, dateKey, text))}
        />
      </div>
      </div>
    </PageShell>
  )
}
