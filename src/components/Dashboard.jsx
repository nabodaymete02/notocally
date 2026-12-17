import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import SubjectCard from './SubjectCard.jsx'
import NewSubjectForm from './NewSubjectForm.jsx'
import {
  listSubjects,
  createSubject,
  deleteSubject,
  createEmptySubject,
  duplicateSubject,
  buildImportedSubject,
} from '../data/index.js'
import PageShell from './shell/PageShell.jsx'
import Outline from './shell/Outline.jsx'
import { notebookColor } from './icons.jsx'
import './Dashboard.css'

export default function Dashboard() {
  const navigate = useNavigate()
  const [subjects, setSubjects] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [isCreating, setIsCreating] = useState(false)
  const location = useLocation()
  const [params] = useSearchParams()
  const activeTag = params.get('tag')

  // The sidebar's "+ New Note" lands here.
  useEffect(() => {
    if (location.state?.create) setIsCreating(true)
  }, [location])

  useEffect(() => {
    listSubjects()
      .then(setSubjects)
      .catch((err) => setLoadError(err.message))
  }, [])

  useEffect(() => {
    function handleKeyDown(e) {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'n' && !isCreating) {
        e.preventDefault()
        setIsCreating(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCreating])

  async function handleCreate({ title, description }) {
    const subject = createEmptySubject({ title, description })
    const created = await createSubject(subject)
    navigate(`/subject/${created.id}/edit`)
  }

  async function handleDuplicate(subject) {
    const copy = duplicateSubject(subject)
    const created = await createSubject(copy)
    setSubjects((prev) => [...prev, created])
  }

  async function handleDelete(subjectId) {
    await deleteSubject(subjectId)
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId))
  }

  function handleExport() {
    const json = JSON.stringify(subjects, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `study-ledger-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImportFile(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (!Array.isArray(parsed)) throw new Error('Expected a JSON array of subjects')
      const imported = []
      for (const raw of parsed) {
        const created = await createSubject(buildImportedSubject(raw))
        imported.push(created)
      }
      setSubjects((prev) => [...prev, ...imported])
    } catch (err) {
      window.alert(`Import failed: ${err.message}`)
    }
  }

  const crumbs = [{ label: 'All Notes', to: activeTag ? '/subjects' : undefined }]
  if (activeTag) crumbs.push({ label: `#${activeTag}` })

  if (loadError) {
    return (
      <PageShell crumbs={crumbs}>
        <p className="dashboard-error">
          Couldn&rsquo;t reach the local server ({loadError}). Make sure <code>npm run dev</code> is
          running — it starts both the web app and the API.
        </p>
      </PageShell>
    )
  }

  if (!subjects) {
    return (
      <PageShell crumbs={crumbs}>
        <p className="dashboard-empty">Loading…</p>
      </PageShell>
    )
  }

  const filteredSubjects = subjects.filter(
    (s) => !activeTag || s.tags?.includes(activeTag),
  )

  return (
    <PageShell
      crumbs={crumbs}
      panel={
        <Outline
          title="On this page"
          items={filteredSubjects.map((s) => ({ id: `note-${s.id}`, label: s.title, depth: 0 }))}
        />
      }
    >
      <div className="dashboard">
        <header className="dashboard-header">
          <h1 className="page-title">{activeTag ? `#${activeTag}` : 'All Notes'}</h1>
          <div className="dashboard-header-actions">
            <button type="button" className="btn-ghost" onClick={handleExport} disabled={subjects.length === 0}>
              Export
            </button>
            <label className="btn-ghost dashboard-import-label">
              Import
              <input
                type="file"
                accept="application/json"
                className="dashboard-import-input"
                onChange={handleImportFile}
              />
            </label>
            {!isCreating && (
              <button type="button" className="btn-accent" onClick={() => setIsCreating(true)} title="New subject (n)">
                + New subject
              </button>
            )}
          </div>
        </header>


        {isCreating && <NewSubjectForm onCreate={handleCreate} onCancel={() => setIsCreating(false)} />}

        {subjects.length === 0 ? (
          <p className="dashboard-empty">No subjects yet — create one to start taking notes.</p>
        ) : filteredSubjects.length === 0 ? (
          <p className="dashboard-empty">No notebooks have this tag.</p>
        ) : (
          <div className="subject-grid">
            {filteredSubjects.map((subject) => (
              <div
                key={subject.id}
                id={`note-${subject.id}`}
                className="subject-slot"
                style={{ '--spine': notebookColor(subject.id) }}
              >
                <SubjectCard
                  subject={subject}
                  onDuplicate={() => handleDuplicate(subject)}
                  onDelete={() => handleDelete(subject.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  )
}
