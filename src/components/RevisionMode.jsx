import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getSubject, findChapterForSection } from '../data/index.js'
import PageShell from './shell/PageShell.jsx'
import './RevisionMode.css'

function shuffle(items) {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = next[i]
    next[i] = next[j]
    next[j] = temp
  }
  return next
}

function collectCards(sections) {
  const collected = []
  sections.forEach((section) => {
    section.blocks.forEach((block) => {
      if (block.type === 'flashcards') {
        block.cards.forEach((card) => collected.push(card))
      }
    })
  })
  return collected
}

export default function RevisionMode() {
  const { subjectId, sectionId } = useParams()
  const [subject, setSubject] = useState(null)
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    getSubject(subjectId)
      .then(setSubject)
      .catch((err) => setLoadError(err.message))
  }, [subjectId])

  const section = sectionId
    ? findChapterForSection(subject ?? { chapters: [] }, sectionId)?.sections.find(
        (s) => s.id === sectionId,
      )
    : null

  const cards = useMemo(() => {
    if (!subject) return []
    const scope = section ? [section] : subject.chapters.flatMap((c) => c.sections)
    return shuffle(collectCards(scope))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, sectionId])

  const [index, setIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [tally, setTally] = useState({ correct: 0, incorrect: 0 })
  const [isFinished, setIsFinished] = useState(false)

  const crumbs = [
    { label: 'All Notes', to: '/subjects' },
    ...(subject ? [{ label: subject.title, to: `/subject/${subject.id}` }] : []),
    { label: 'Revise' },
  ]

  if (loadError) {
    return (
      <PageShell hand crumbs={crumbs}>
      <div className="revision-mode">
        <p className="revision-empty">Couldn&rsquo;t load this subject ({loadError}).</p>
      </div>
      </PageShell>
    )
  }

  if (!subject) {
    return (
      <PageShell hand crumbs={crumbs}>
      <div className="revision-mode">
        <p className="dashboard-empty">Loading…</p>
      </div>
      </PageShell>
    )
  }

  const scopeTitle = section ? section.title : subject.title

  function handleGrade(isCorrect) {
    setTally((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      incorrect: prev.incorrect + (isCorrect ? 0 : 1),
    }))
    const next = index + 1
    if (next >= cards.length) {
      setIsFinished(true)
    } else {
      setIndex(next)
      setIsRevealed(false)
    }
  }

  function handleRestart() {
    setIndex(0)
    setIsRevealed(false)
    setTally({ correct: 0, incorrect: 0 })
    setIsFinished(false)
  }

  if (cards.length === 0) {
    return (
      <PageShell hand crumbs={crumbs}>
      <div className="revision-mode">
        <h1>Revise {scopeTitle}</h1>
        <p className="revision-empty">
          No flashcards yet — add a flashcards block to a section first.
        </p>
      </div>
      </PageShell>
    )
  }

  if (isFinished) {
    return (
      <PageShell hand crumbs={crumbs}>
      <div className="revision-mode">
        <h1>Revision complete</h1>
        <p className="revision-score">
          {tally.correct} / {cards.length} correct
        </p>
        <div className="revision-actions">
          <button type="button" className="btn-accent" onClick={handleRestart}>
            Revise again
          </button>
          <Link to={`/subject/${subject.id}`} className="btn-ghost">
            Back to subject
          </Link>
        </div>
      </div>
      </PageShell>
    )
  }

  const card = cards[index]

  return (
    <PageShell hand crumbs={crumbs}>
      <div className="revision-mode">
      <h1>Revise {scopeTitle}</h1>
      <div className="revision-progress">
        Card {index + 1} of {cards.length}
      </div>
      <div className="revision-card">
        <p className="revision-question">
          {card.question || <span className="block-placeholder">(blank question)</span>}
        </p>
        {isRevealed ? (
          <>
            <p className="revision-answer">
              {card.answer || <span className="block-placeholder">(blank answer)</span>}
            </p>
            <div className="revision-grade-actions">
              <button
                type="button"
                className="btn-ghost revision-grade-wrong"
                onClick={() => handleGrade(false)}
              >
                Missed it
              </button>
              <button type="button" className="btn-accent" onClick={() => handleGrade(true)}>
                Got it
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn-accent" onClick={() => setIsRevealed(true)}>
            Reveal answer
          </button>
        )}
      </div>
    </div>
      </PageShell>
  )
}
