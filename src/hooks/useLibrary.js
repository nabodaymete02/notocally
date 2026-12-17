import { useEffect, useState } from 'react'
import { listSubjects, LIBRARY_CHANGED } from '../data/api.js'

// Every subject, reloaded whenever something is saved, created or deleted.
export function useLibrary() {
  const [subjects, setSubjects] = useState([])

  useEffect(() => {
    let alive = true
    const load = () =>
      listSubjects()
        .then((list) => alive && setSubjects(list))
        .catch(() => {})
    load()
    window.addEventListener(LIBRARY_CHANGED, load)
    return () => {
      alive = false
      window.removeEventListener(LIBRARY_CHANGED, load)
    }
  }, [])

  return subjects
}
