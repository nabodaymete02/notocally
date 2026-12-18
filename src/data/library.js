// Pure helpers over the subject tree: tags, search, word counts and backlinks.

export function normalizeTag(raw) {
  return String(raw).trim().replace(/^#+/, '').toLowerCase().replace(/\s+/g, '-')
}

export function allTags(subjects) {
  const counts = new Map()
  for (const subject of subjects) {
    for (const tag of subject.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return Array.from(counts, ([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag))
}

export function blockText(block) {
  return [
    block.text,
    block.label,
    block.name,
    block.alt,
    ...(block.items ?? []).flatMap((i) => [i.term, i.meaning, i.text]),
    ...(block.cards ?? []).flatMap((c) => [c.question, c.answer]),
  ]
    .filter(Boolean)
    .join(' ')
}

function subjectText(subject) {
  return [
    subject.title,
    subject.description,
    ...subject.chapters.flatMap((c) => [
      c.title,
      ...c.sections.flatMap((s) => [s.title, ...s.blocks.map(blockText)]),
    ]),
  ]
    .filter(Boolean)
    .join('\n')
}

export function readingStats(subject) {
  const words = subjectText(subject).split(/\s+/).filter(Boolean).length
  return { words, minutes: Math.max(1, Math.round(words / 200)) }
}

// Short titles only count when written as [[Title]], to avoid accidental matches.
function mentions(text, title) {
  const haystack = text.toLowerCase()
  const needle = title.trim().toLowerCase()
  if (!needle) return false
  if (haystack.includes(`[[${needle}]]`)) return true
  if (needle.length < 4) return false
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'u').test(haystack)
}

export function connectionsFor(subject, subjects) {
  const ownText = subjectText(subject)
  const ownTags = new Set(subject.tags ?? [])
  return subjects
    .filter((other) => other.id !== subject.id)
    .map((other) => {
      const reasons = []
      if (mentions(subjectText(other), subject.title)) reasons.push('links here')
      if (mentions(ownText, other.title)) reasons.push('mentioned')
      const shared = (other.tags ?? []).filter((t) => ownTags.has(t))
      if (shared.length) reasons.push(`#${shared.join(' #')}`)
      return { subject: other, reasons }
    })
    .filter((c) => c.reasons.length > 0)
}

// Every word of the query must appear (in any order). Results whose title
// matches come first, then matches inside the note text.
export function searchTerms(query) {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean)
}

function snippetAround(body, terms) {
  const lower = body.toLowerCase()
  const at = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0))
  if (!Number.isFinite(at)) return ''
  let from = Math.max(0, at - 30)
  if (from > 0) from = body.indexOf(' ', from) + 1 || from // start on a word
  const to = Math.min(body.length, at + 70)
  return `${from > 0 ? '…' : ''}${body.slice(from, to).trim()}${to < body.length ? '…' : ''}`
}

export function searchLibrary(subjects, query, limit = 30) {
  const terms = searchTerms(query)
  const results = []
  const all = (...texts) => {
    const hay = texts.flat().filter(Boolean).join(' ').toLowerCase()
    return terms.every((t) => hay.includes(t))
  }
  const score = (title) => (all(title) ? 2 : 1)

  for (const subject of subjects) {
    const base = `/subject/${subject.id}`
    if (!terms.length || all(subject.title, subject.description, subject.tags ?? [])) {
      results.push({
        key: subject.id,
        id: subject.id,
        title: subject.title,
        context: 'Notebook',
        to: base,
        score: terms.length ? score(subject.title) + 1 : 0,
      })
    }
    if (!terms.length) continue
    for (const chapter of subject.chapters) {
      if (all(chapter.title)) {
        results.push({ key: chapter.id, id: subject.id, title: chapter.title, context: subject.title, to: `${base}#ch-${chapter.id}`, score: 2 })
      }
      for (const section of chapter.sections) {
        const body = section.blocks.map(blockText).join(' ')
        if (!all(section.title, body)) continue
        results.push({
          key: section.id,
          id: subject.id,
          title: section.title,
          context: `${subject.title} › ${chapter.title}`,
          snippet: snippetAround(body, terms),
          to: `${base}#sec-${section.id}`,
          score: score(section.title),
        })
      }
    }
  }
  // Array sort is stable, so equal scores keep notebook order.
  return results.sort((a, b) => b.score - a.score).slice(0, limit)
}
