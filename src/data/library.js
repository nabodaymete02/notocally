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

export function searchLibrary(subjects, query, limit = 30) {
  const q = query.trim().toLowerCase()
  const results = []
  const has = (text) => String(text ?? '').toLowerCase().includes(q)
  for (const subject of subjects) {
    const base = `/subject/${subject.id}`
    if (!q || has(subject.title) || has(subject.description) || (subject.tags ?? []).some(has)) {
      results.push({ key: subject.id, id: subject.id, title: subject.title, context: 'Notebook', to: base })
    }
    if (!q) continue
    for (const chapter of subject.chapters) {
      if (has(chapter.title)) {
        results.push({ key: chapter.id, id: subject.id, title: chapter.title, context: subject.title, to: `${base}#ch-${chapter.id}` })
      }
      for (const section of chapter.sections) {
        const body = section.blocks.map(blockText).join(' ')
        if (!has(section.title) && !has(body)) continue
        const at = body.toLowerCase().indexOf(q)
        results.push({
          key: section.id,
          id: subject.id,
          title: section.title,
          context: `${subject.title} › ${chapter.title}`,
          snippet: at >= 0 ? body.slice(Math.max(0, at - 30), at + 60) : '',
          to: `${base}#sec-${section.id}`,
        })
      }
    }
  }
  return results.slice(0, limit)
}
