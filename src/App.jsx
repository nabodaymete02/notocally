import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useParams } from 'react-router-dom'
import TrackerHome from './components/tracker/TrackerHome.jsx'
import Dashboard from './components/Dashboard.jsx'
import SubjectView from './components/view/SubjectView.jsx'
import SubjectEdit from './components/SubjectEdit.jsx'
import RevisionMode from './components/RevisionMode.jsx'
import Sidebar from './components/shell/Sidebar.jsx'
import SearchPalette from './components/shell/SearchPalette.jsx'
import { IconMenu } from './components/icons.jsx'

// On the edit page "/" opens the component menu; everywhere else it opens search.
function ownsSlash(pathname) {
  return pathname.endsWith('/edit')
}

function isTyping() {
  const el = document.activeElement
  return el?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName)
}

// Remounts a page when the note in the URL changes, so no state leaks between notes.
function PerNote({ page: Page }) {
  const { subjectId, sectionId = '' } = useParams()
  return <Page key={`${subjectId}/${sectionId}`} />
}

function Shell() {
  const location = useLocation()
  const pathnameRef = useRef(location.pathname)
  pathnameRef.current = location.pathname
  const [isSearching, setIsSearching] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearching((open) => !open)
        return
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping() && !ownsSlash(pathnameRef.current)) {
        e.preventDefault()
        setIsSearching(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => setIsMenuOpen(false), [location])

  return (
    <div className="flex min-h-screen bg-sheet">
      <button
        type="button"
        className="fixed top-3 left-3 z-30 grid h-9 w-9 place-items-center rounded-lg border border-solid border-line bg-side shadow-sm lg:hidden"
        onClick={() => setIsMenuOpen(true)}
        aria-label="Open navigation"
      >
        <IconMenu />
      </button>
      {isMenuOpen && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setIsMenuOpen(false)} />
      )}

      <Sidebar isOpen={isMenuOpen} onSearch={() => setIsSearching(true)} />

      <div className="min-w-0 flex-1">
        <Routes>
          <Route path="/" element={<TrackerHome />} />
          <Route path="/subjects" element={<Dashboard />} />
          <Route path="/subject/:subjectId" element={<PerNote page={SubjectView} />} />
          <Route path="/subject/:subjectId/edit" element={<PerNote page={SubjectEdit} />} />
          <Route path="/subject/:subjectId/revise" element={<PerNote page={RevisionMode} />} />
          <Route path="/subject/:subjectId/revise/:sectionId" element={<PerNote page={RevisionMode} />} />
        </Routes>
      </div>

      {isSearching && <SearchPalette onClose={() => setIsSearching(false)} />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
