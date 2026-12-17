// Small inline SVG icon set (stroke/fill = currentColor) used in place of emoji glyphs,
// so icons render consistently across platforms instead of relying on the OS emoji font.

export function IconBell({ size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

export function IconBellOff({ size = 16, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8.7 3.2A6 6 0 0 1 18 8c0 3.5.5 5.7 1.1 7" />
      <path d="M17.2 17H2s3-2 3-9c0-.6.06-1.16.18-1.71" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

export function IconFlame({ size = 14, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2c1 3-2 4-2 7a3 3 0 0 0 6 0c1.5 1.5 2 3.5 2 5a6 6 0 1 1-12 0c0-3 1-5 3-7 1-1 2-3 3-5z" />
    </svg>
  )
}

function Stroke({ size = 16, className, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function IconMenu(props) {
  return (
    <Stroke {...props}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Stroke>
  )
}

export function IconSearch(props) {
  return (
    <Stroke {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Stroke>
  )
}

export function IconNotes(props) {
  return (
    <Stroke {...props}>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M9 11h7M9 15h7" />
    </Stroke>
  )
}

export function IconJournal(props) {
  return (
    <Stroke {...props}>
      <path d="M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 0-2 2z" />
      <path d="M9 7h6" />
    </Stroke>
  )
}

export function IconTracker(props) {
  return (
    <Stroke {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Stroke>
  )
}

const SHAPES = [
  <circle key="c" cx="6" cy="6" r="4.5" />,
  <path key="t" d="M6 1.2 11 10.4H1z" />,
  <rect key="s" x="2" y="2" width="8" height="8" rx="1.5" />,
  <path key="d" d="M6 .8 11.2 6 6 11.2.8 6z" />,
  <path key="h" d="M6 .8 10.6 3.4v5.2L6 11.2 1.4 8.6V3.4z" />,
]
const SHAPE_COLORS = ['#b4603a', '#5f7f68', '#5b77a6', '#a98a35', '#8a6a96']

const notebookHash = (id) => Array.from(id).reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7)

// The colour a notebook is known by: its mark, and its cover on All Notes.
export function notebookColor(id) {
  return SHAPE_COLORS[notebookHash(id) % 5]
}

// A stable geometric mark per notebook, derived from its id.
export function NotebookMark({ id, size = 11 }) {
  const hash = notebookHash(id)
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill={SHAPE_COLORS[hash % 5]} aria-hidden="true">
      {SHAPES[(hash >>> 3) % 5]}
    </svg>
  )
}
