import { useCallback, useEffect, useRef, useState } from 'react'
import { getSubject, saveSubject } from '../data/index.js'

// Loads one subject and saves every change. `update` takes a function of the
// latest subject, so slow work (uploads, recordings) never overwrites edits
// made while it was running. Saves are queued to land in order.
export function useSubject(subjectId) {
  const [subject, setSubject] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const latest = useRef(null)
  const queue = useRef(Promise.resolve())

  useEffect(() => {
    getSubject(subjectId)
      .then((loaded) => {
        latest.current = loaded
        setSubject(loaded)
      })
      .catch((err) => setLoadError(err.message))
  }, [subjectId])

  const update = useCallback((fn) => {
    if (!latest.current) return
    const next = fn(latest.current)
    latest.current = next
    setSubject(next)
    queue.current = queue.current
      .then(() => saveSubject(next))
      .catch((err) => window.alert(`Save failed: ${err.message}`))
  }, [])

  return { subject, loadError, update }
}
