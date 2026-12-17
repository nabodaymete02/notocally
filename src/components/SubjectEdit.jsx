import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  createChapter,
  renameChapter,
  deleteChapter,
  reorderChapters,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
  addBlock,
  updateBlock,
  deleteBlock,
  reorderBlocks,
  getSubjectProgress,
} from '../data/index.js'
import ChapterEdit from './ChapterEdit.jsx'
import InlineAddForm from './InlineAddForm.jsx'
import ProgressBar from './ProgressBar.jsx'
import TagEditor from './TagEditor.jsx'
import FormatToolbar from './FormatToolbar.jsx'
import PageShell from './shell/PageShell.jsx'
import Outline, { subjectOutline } from './shell/Outline.jsx'
import Connections from './shell/Connections.jsx'
import AudioMemo from './shell/AudioMemo.jsx'
import { useSubject } from '../hooks/useSubject.js'
import './SubjectEdit.css'

export default function SubjectEdit() {
  const { subjectId } = useParams()
  const { subject, loadError, update } = useSubject(subjectId)
  const [isAddingChapter, setIsAddingChapter] = useState(false)
  const [menuSectionId, setMenuSectionId] = useState(null)
  const activeSectionId = useRef(null)
  const { state } = useLocation()
  const openMenuOnLoad = useRef(Boolean(state?.slash))

  // "/" opens the component menu for the last section touched (else the first).
  function openSlashMenu() {
    const ids = subject?.chapters.flatMap((c) => c.sections.map((s) => s.id)) ?? []
    const target = ids.includes(activeSectionId.current) ? activeSectionId.current : ids[0]
    if (target) setMenuSectionId(target)
  }

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey) return
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return
      e.preventDefault()
      openSlashMenu()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  useEffect(() => {
    if (subject && openMenuOnLoad.current) {
      openMenuOnLoad.current = false
      openSlashMenu()
    }
  })

  const allNotes = { label: 'All Notes', to: '/subjects' }

  if (!subject) {
    return (
      <PageShell hand crumbs={[allNotes]}>
        {loadError ? (
          <p className="subject-edit-error">Couldn&rsquo;t load this subject ({loadError}).</p>
        ) : (
          <p className="dashboard-empty">Loading…</p>
        )}
      </PageShell>
    )
  }

  function handleAddChapter(title) {
    update((s) => createChapter(s, { title }).subject)
    setIsAddingChapter(false)
  }

  function handleRenameChapter(chapterId, title) {
    update((s) => renameChapter(s, chapterId, title))
  }

  function handleDeleteChapter(chapterId) {
    update((s) => deleteChapter(s, chapterId))
  }

  function handleMoveChapter(chapterId, direction) {
    const index = subject.chapters.findIndex((c) => c.id === chapterId)
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= subject.chapters.length) return
    const ids = subject.chapters.map((c) => c.id)
    const temp = ids[index]
    ids[index] = ids[targetIndex]
    ids[targetIndex] = temp
    update((s) => reorderChapters(s, ids))
  }

  function handleAddSection(chapterId, title) {
    update((s) => createSection(s, chapterId, { title }).subject)
  }

  function handleRenameSection(chapterId, sectionId, title) {
    update((s) => updateSection(s, chapterId, sectionId, { title }))
  }

  function handleDeleteSection(chapterId, sectionId) {
    update((s) => deleteSection(s, chapterId, sectionId))
  }

  function handleMoveSection(chapterId, sectionId, direction) {
    const chapter = subject.chapters.find((c) => c.id === chapterId)
    const index = chapter.sections.findIndex((s) => s.id === sectionId)
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= chapter.sections.length) return
    const ids = chapter.sections.map((s) => s.id)
    const temp = ids[index]
    ids[index] = ids[targetIndex]
    ids[targetIndex] = temp
    update((s) => reorderSections(s, chapterId, ids))
  }

  function handleAddBlock(chapterId, sectionId, block) {
    let created
    update((s) => {
      const result = addBlock(s, chapterId, sectionId, block)
      created = result.block
      return result.subject
    })
    return created
  }

  function handleUpdateBlock(chapterId, sectionId, blockId, patch) {
    update((s) => updateBlock(s, chapterId, sectionId, blockId, patch))
  }

  function handleDeleteBlock(chapterId, sectionId, blockId) {
    update((s) => deleteBlock(s, chapterId, sectionId, blockId))
  }

  function handleMoveBlock(chapterId, sectionId, blockId, direction) {
    const chapter = subject.chapters.find((c) => c.id === chapterId)
    const section = chapter.sections.find((s) => s.id === sectionId)
    const index = section.blocks.findIndex((b) => b.id === blockId)
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= section.blocks.length) return
    const ids = section.blocks.map((b) => b.id)
    const temp = ids[index]
    ids[index] = ids[targetIndex]
    ids[targetIndex] = temp
    update((s) => reorderBlocks(s, chapterId, sectionId, ids))
  }

  const progress = getSubjectProgress(subject)

  return (
    <PageShell hand
      crumbs={[allNotes, { label: subject.title, to: `/subject/${subject.id}` }, { label: 'Editing' }]}
      actions={
        <Link to={`/subject/${subject.id}`} className="btn-accent">
          View
        </Link>
      }
      panel={
        <>
          <Outline items={subjectOutline(subject)} />
          <Connections subject={subject} />
          <AudioMemo subject={subject} update={update} />
        </>
      }
    >
    <div className="subject-edit">
      <h1 className="page-title">{subject.title}</h1>
      {subject.description && <p className="subject-edit-desc">{subject.description}</p>}
      <TagEditor tags={subject.tags} onChange={(tags) => update((s) => ({ ...s, tags }))} />
      <FormatToolbar />

      {subject.chapters.length === 0 ? (
        <p className="subject-edit-empty">No chapters yet.</p>
      ) : (
        subject.chapters.map((chapter, index) => (
          <ChapterEdit
            key={chapter.id}
            chapter={chapter}
            index={index}
            isFirst={index === 0}
            isLast={index === subject.chapters.length - 1}
            subjectId={subject.id}
            menuSectionId={menuSectionId}
            onMenuChange={setMenuSectionId}
            onActivateSection={(id) => (activeSectionId.current = id)}
            onRename={(title) => handleRenameChapter(chapter.id, title)}
            onDelete={() => handleDeleteChapter(chapter.id)}
            onMoveUp={() => handleMoveChapter(chapter.id, -1)}
            onMoveDown={() => handleMoveChapter(chapter.id, 1)}
            onAddSection={(title) => handleAddSection(chapter.id, title)}
            onRenameSection={(sectionId, title) => handleRenameSection(chapter.id, sectionId, title)}
            onDeleteSection={(sectionId) => handleDeleteSection(chapter.id, sectionId)}
            onMoveSection={(sectionId, direction) =>
              handleMoveSection(chapter.id, sectionId, direction)
            }
            onAddBlock={(sectionId, block) => handleAddBlock(chapter.id, sectionId, block)}
            onUpdateBlock={(sectionId, blockId, patch) =>
              handleUpdateBlock(chapter.id, sectionId, blockId, patch)
            }
            onDeleteBlock={(sectionId, blockId) => handleDeleteBlock(chapter.id, sectionId, blockId)}
            onMoveBlock={(sectionId, blockId, direction) =>
              handleMoveBlock(chapter.id, sectionId, blockId, direction)
            }
          />
        ))
      )}

      {isAddingChapter ? (
        <InlineAddForm
          placeholder="Chapter title"
          onAdd={handleAddChapter}
          onCancel={() => setIsAddingChapter(false)}
        />
      ) : (
        <button type="button" className="btn-accent" onClick={() => setIsAddingChapter(true)}>
          + Add chapter
        </button>
      )}
    </div>
    </PageShell>
  )
}
