import { Link, useLocation } from 'react-router-dom'
import { useLibrary } from '../../hooks/useLibrary.js'
import { allTags } from '../../data/library.js'
import { IconJournal, IconNotes, IconSearch, IconTracker, NotebookMark } from '../icons.jsx'
import ThemeToggle from '../ThemeToggle.jsx'
import DateTimeDisplay from '../DateTimeDisplay.jsx'

const isMac = navigator.platform.toLowerCase().includes('mac')

function Heading({ children }) {
  return (
    <p className="m-0 mt-5 mb-1.5 px-2 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
      {children}
    </p>
  )
}

function NavItem({ to, active, icon, children, trailing }) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13.5px] no-underline transition-colors ${
        active ? 'nav-active text-ink' : 'text-muted hover:bg-card/70 hover:text-ink'
      }`}
    >
      <span className="grid w-4 flex-none place-items-center">{icon}</span>
      <span className="truncate">{children}</span>
      {trailing != null && <span className="ml-auto text-[11px] text-muted">{trailing}</span>}
    </Link>
  )
}

export default function Sidebar({ isOpen, onSearch }) {
  const subjects = useLibrary()
  const { pathname, search, hash } = useLocation()
  const tags = allTags(subjects)
  const activeTag = new URLSearchParams(search).get('tag')
  const recent = [...subjects]
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    .slice(0, 3)

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[250px] flex-none flex-col border-0 border-r border-solid border-line bg-side px-3 pt-4 pb-3 transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between px-2">
        <Link to="/" className="font-serif text-[26px] font-bold text-ink no-underline">
          notocally
        </Link>
        <ThemeToggle />
      </div>
      <div className="px-2">
        <DateTimeDisplay />
      </div>

      <button
        type="button"
        onClick={onSearch}
        className="mt-3 flex items-center gap-2 rounded-lg border border-solid border-line bg-card px-2.5 py-1.5 text-[13px] text-muted hover:border-muted"
      >
        <IconSearch size={14} />
        Search
        <kbd className="ml-auto rounded border border-solid border-line px-1.5 font-ui text-[11px]">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>
      <Link to="/subjects" state={{ create: true }} className="btn-accent mt-2">
        + New Note
      </Link>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
        <nav className="flex flex-col gap-0.5 pt-1">
          <NavItem
            to="/subjects"
            icon={<IconNotes />}
            active={pathname === '/subjects' && !activeTag}
            trailing={subjects.length || null}
          >
            All Notes
          </NavItem>
          <NavItem to="/#journal" icon={<IconJournal />} active={pathname === '/' && hash === '#journal'}>
            Daily Journal
          </NavItem>
          <NavItem to="/" icon={<IconTracker />} active={pathname === '/' && hash !== '#journal'}>
            Tracker
          </NavItem>
        </nav>

        <Heading>Notebooks</Heading>
        <nav className="flex flex-col gap-0.5">
          {subjects.map((s) => (
            <NavItem
              key={s.id}
              to={`/subject/${s.id}`}
              icon={<NotebookMark id={s.id} />}
              active={pathname.split('/')[2] === s.id}
            >
              {s.title}
            </NavItem>
          ))}
          {subjects.length === 0 && <p className="m-0 px-2 text-xs text-muted">No notebooks yet.</p>}
        </nav>

        <Heading>Tags</Heading>
        <div className="flex flex-wrap gap-1.5 px-2">
          {tags.map(({ tag }) => (
            <Link
              key={tag}
              to={activeTag === tag ? '/subjects' : `/subjects?tag=${encodeURIComponent(tag)}`}
              className={`tag-chip no-underline ${activeTag === tag ? 'ring-1 ring-pen' : ''}`}
            >
              #{tag}
            </Link>
          ))}
          {tags.length === 0 && <p className="m-0 text-xs text-muted">Add tags from any note.</p>}
        </div>
      </div>

      {recent.length > 0 && (
        <div className="border-0 border-t border-solid border-line pt-2">
          <p className="m-0 mb-1.5 px-2 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">Recent</p>
          <div className="grid grid-cols-3 gap-2 px-1">
            {recent.map((s) => (
              <Link
                key={s.id}
                to={`/subject/${s.id}`}
                title={s.title}
                className="flex h-[84px] flex-col gap-1 overflow-hidden rounded-md border border-solid border-line bg-card p-1.5 no-underline shadow-sm transition-transform hover:-translate-y-0.5 hover:-rotate-2"
              >
                <span className="line-clamp-2 font-serif text-[9px] leading-tight font-semibold">{s.title}</span>
                {['w-full', 'w-4/5', 'w-full', 'w-3/5'].map((w, i) => (
                  <span key={i} className={`h-px flex-none bg-muted/40 ${w} mt-1`} />
                ))}
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
