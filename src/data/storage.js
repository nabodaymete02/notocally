// Browser-only preferences live in localStorage under the `notocally:` prefix.
// Earlier versions used `study-ledger:` and `noted:`; this copies any of those
// across once so a rename never loses a saved theme, sticky note or timer.
// Imported first in main.jsx, so it runs before any component reads a key.

const RENAMED = {
  'study-ledger:theme': 'notocally:theme',
  'study-ledger:paper': 'notocally:paper',
  'study-ledger:timer': 'notocally:timer',
  'study-ledger:timer-muted': 'notocally:timer-muted',
  'noted:sticky': 'notocally:sticky',
}

try {
  for (const [from, to] of Object.entries(RENAMED)) {
    const value = localStorage.getItem(from)
    if (value === null) continue
    if (localStorage.getItem(to) === null) localStorage.setItem(to, value)
    localStorage.removeItem(from)
  }
} catch {
  // localStorage unavailable: there is nothing to carry over
}
