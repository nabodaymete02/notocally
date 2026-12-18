import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getSubject, findChapterForSection } from '../data/index.js'
import PageShell from './shell/PageShell.jsx'
import RichText from './RichText.jsx'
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
        ;(block.cards ?? []).forEach((card) => {
          if (card.question || card.answer) collected.push(card)
        })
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

  const allCards = useMemo(() => {
    if (!subject) return []
    const scope = section ? [section] : subject.chapters.flatMap((c) => c.sections)
    return collectCards(scope)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, sectionId])

  // The current round: every card, or only the ones missed last round, shuffled.
  const [cards, setCards] = useState([])
  const [index, setIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [missed, setMissed] = useState([])
  const [isFinished, setIsFinished] = useState(false)

  function startRound(deck) {
    setCards(shuffle(deck))
    setIndex(0)
    setIsRevealed(false)
    setMissed([])
    setIsFinished(false)
  }

  useEffect(() => {
    startRound(allCards)
  }, [allCards])

  // Space or Enter reveals; then 1 / ← for "missed it" and 2 / → for "got it".
  const keys = useRef(null)
  const gradeRef = useRef(null) // set to handleGrade on each render
  keys.current = { cards, isRevealed, isFinished }
  useEffect(() => {
    function handleKeyDown(e) {
      const { cards: deck, isRevealed: revealed, isFinished: done } = keys.current
      if (done || deck.length === 0 || e.ctrlKey || e.metaKey || e.altKey) return
      const focused = document.activeElement?.tagName
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(focused)) return
      // A focused link or button keeps its own Space/Enter.
      if (['A', 'BUTTON'].includes(focused) && (e.key === ' ' || e.key === 'Enter')) return
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setIsRevealed(true)
      } else if (revealed && (e.key === '1' || e.key === 'ArrowLeft')) {
        e.preventDefault()
        gradeRef.current(false)
      } else if (revealed && (e.key === '2' || e.key === 'ArrowRight')) {
        e.preventDefault()
        gradeRef.current(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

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
    if (!isCorrect) setMissed((prev) => [...prev, cards[index]])
    const next = index + 1
    if (next >= cards.length) {
      setIsFinished(true)
    } else {
      setIndex(next)
      setIsRevealed(false)
    }
  }

  gradeRef.current = handleGrade

  if (allCards.length === 0) {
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
          {cards.length - missed.length} / {cards.length} correct
        </p>
        <div className="revision-actions">
          {missed.length > 0 && (
            <button type="button" className="btn-accent" onClick={() => startRound(missed)}>
              Retry {missed.length} missed
            </button>
          )}
          <button
            type="button"
            className={missed.length > 0 ? 'btn-ghost' : 'btn-accent'}
            onClick={() => startRound(allCards)}
          >
            Revise all again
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
  if (!card) return null

  return (
    <PageShell hand crumbs={crumbs}>
      <div className="revision-mode">
      <h1>Revise {scopeTitle}</h1>
      <div className="revision-progress">
        Card {index + 1} of {cards.length}
      </div>
      <div className="revision-card">
        <p className="revision-question">
          {card.question ? <RichText text={card.question} /> : <span className="block-placeholder">(blank question)</span>}
        </p>
        {isRevealed ? (
          <>
            <p className="revision-answer">
              {card.answer ? <RichText text={card.answer} /> : <span className="block-placeholder">(blank answer)</span>}
            </p>
            <div className="revision-grade-actions">
              <button
                type="button"
                className="btn-ghost revision-grade-wrong"
                onClick={() => handleGrade(false)}
              >
                Missed it <kbd className="revision-key">1</kbd>
              </button>
              <button type="button" className="btn-accent" onClick={() => handleGrade(true)}>
                Got it <kbd className="revision-key">2</kbd>
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn-accent" onClick={() => setIsRevealed(true)}>
            Reveal answer <kbd className="revision-key">Space</kbd>
          </button>
        )}
      </div>
    </div>
      </PageShell>
  )
}
