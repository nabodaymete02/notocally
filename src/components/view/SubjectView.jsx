import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { toggleSectionReviewed, getSubjectProgress, updateBlock } from '../../data/index.js'
import { readingStats } from '../../data/library.js'
import { useSubject } from '../../hooks/useSubject.js'
import ChapterView from './ChapterView.jsx'
import ProgressBar from '../ProgressBar.jsx'
import TagEditor from '../TagEditor.jsx'
import PageShell from '../shell/PageShell.jsx'
import Outline, { subjectOutline } from '../shell/Outline.jsx'
import Connections from '../shell/Connections.jsx'
import AudioMemo from '../shell/AudioMemo.jsx'
import './SubjectView.css'

const ALL_NOTES = { label: 'All Notes', to: '/subjects' }

export default function SubjectView() {
  const { subjectId } = useParams()
  const { subject, loadError, update } = useSubject(subjectId)
  const { hash, key } = useLocation()
  const isLoaded = Boolean(subject)

  useEffect(() => {
    if (!isLoaded) return
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [isLoaded, hash, key])

  if (!subject) {
    return (
      <PageShell hand crumbs={[ALL_NOTES]}>
        {loadError ? (
          <p className="subject-view-error">Couldn&rsquo;t load this subject ({loadError}).</p>
        ) : (
          <p className="dashboard-empty">Loading…</p>
        )}
      </PageShell>
    )
  }

  const progress = getSubjectProgress(subject)
  const stats = readingStats(subject)
  const editPath = `/subject/${subject.id}/edit`

  return (
    <PageShell hand
      crumbs={[ALL_NOTES, { label: subject.title }]}
      actions={
        <>
          <Link to={`/subject/${subject.id}/revise`} className="btn-ghost">
            Revise
          </Link>
          <Link to={editPath} className="btn-accent">
            Edit
          </Link>
        </>
      }
      panel={
        <>
          <Outline items={subjectOutline(subject)} />
          <Connections subject={subject} />
          <AudioMemo subject={subject} update={update} />
        </>
      }
    >
      <div className="subject-view">
        <h1 className="page-title">{subject.title}</h1>
        {subject.description && <p className="subject-view-lede">{subject.description}</p>}
        <div className="page-meta">
          <span>{stats.minutes} min read</span>
          <span>{stats.words} words</span>
          <span>
            Edited{' '}
            {new Date(subject.updatedAt).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
        <TagEditor tags={subject.tags} onChange={(tags) => update((s) => ({ ...s, tags }))} />

        <div className="subject-view-tracker">
          <span className="subject-view-tracker-count">
            <b>{progress.reviewed}</b> / {progress.total} sections reviewed
          </span>
          <ProgressBar pct={progress.pct} />
        </div>

        {subject.chapters.length === 0 ? (
          <p className="subject-view-empty">Nothing here yet — open Edit to start adding chapters.</p>
        ) : (
          subject.chapters.map((chapter, index) => (
            <ChapterView
              key={chapter.id}
              chapter={chapter}
              index={index}
              onToggleReviewed={(sectionId) => update((s) => toggleSectionReviewed(s, chapter.id, sectionId))}
              onUpdateBlock={(sectionId, blockId, patch) =>
                update((s) => updateBlock(s, chapter.id, sectionId, blockId, patch))
              }
              revisionHrefFor={(section) =>
                section.blocks.some((b) => b.type === 'flashcards')
                  ? `/subject/${subject.id}/revise/${section.id}`
                  : null
              }
            />
          ))
        )}

        <Link
          to={editPath}
          state={{ slash: true }}
          className="mt-10 inline-flex items-center gap-2 text-sm text-muted no-underline hover:text-ink"
        >
          + Add components
        </Link>
      </div>
    </PageShell>
  )
}
