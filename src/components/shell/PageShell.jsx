import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import StickyNote from './StickyNote.jsx'

const MODE_KEY = 'study-ledger:paper'
const MODES = ['lines', 'plain', 'grid']

function loadMode() {
  try {
    const stored = localStorage.getItem(MODE_KEY)
    return MODES.includes(stored) ? stored : 'lines'
  } catch {
    return 'lines'
  }
}

// The canvas (paper sheet with breadcrumbs and paper toggle) plus the right panel.
// `hand` writes the page body in the handwriting font (note pages).
export default function PageShell({ crumbs = [], actions, panel, hand = false, children }) {
  const [mode, setMode] = useState(loadMode)

  function choose(next) {
    setMode(next)
    try {
      localStorage.setItem(MODE_KEY, next)
    } catch {
      // preference just won't persist
    }
  }

  return (
    <div className="flex min-h-screen flex-col xl:flex-row">
      <main className="min-w-0 flex-1 px-2 pt-14 pb-6 sm:px-5 lg:pt-5">
        <div className="relative mx-auto max-w-[980px]">
          <div className={`sheet sheet-${mode}`}>
            <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2">
              <nav className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted" aria-label="Breadcrumb">
                {crumbs.map((crumb, i) => (
                  <Fragment key={i}>
                    {i > 0 && <span aria-hidden="true">/</span>}
                    {crumb.to ? (
                      <Link to={crumb.to} className="truncate no-underline hover:text-ink">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="truncate text-ink">{crumb.label}</span>
                    )}
                  </Fragment>
                ))}
              </nav>

              <div className="ml-auto flex flex-wrap items-center gap-2.5">
                <div className="flex rounded-lg border border-solid border-line bg-card p-0.5" role="group" aria-label="Paper style">
                  {MODES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={mode === m}
                      onClick={() => choose(m)}
                      className={`rounded-md px-2.5 py-0.5 text-xs capitalize ${mode === m ? 'bg-soft font-semibold text-ink' : 'text-muted hover:text-ink'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                {actions}
              </div>
            </div>
            <div className={hand ? 'sheet-hand' : undefined}>{children}</div>
          </div>
          <div className="sheet-margin" />
        </div>
      </main>

      <aside className="flex w-full flex-none flex-col gap-6 border-0 border-t border-solid border-line bg-side px-4 py-5 xl:sticky xl:top-0 xl:h-screen xl:w-[230px] xl:overflow-y-auto xl:border-t-0 xl:border-l">
        {panel}
        <StickyNote />
      </aside>
    </div>
  )
}
