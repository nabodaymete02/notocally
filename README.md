# notocally

*note · locally* — a paper-like notebook that lives on your computer.

notocally is a local, single-user app for study notes and daily tracking. It
looks and feels like stationery (lined paper, index cards, washi tape, sticky
notes, handwriting) and stores everything as plain files in `data/`. There's
no account, no cloud and no external server.

It has two halves:

- a **Tracker** home page for your day: focus timer, habits, countdowns,
  todos, a reading list and a diary
- **Notes**: notebooks split into chapters and short sections that you can
  check off, link together and revise from as flashcards

A landing page for the project lives in [`landing/index.html`](landing/index.html).

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/nabodaymete02/study-ledger.git
cd study-ledger
npm install --legacy-peer-deps
npm run dev
```

Then open <http://localhost:5173> (or the address Vite prints, if that port is
busy). `npm run dev` starts the Vite dev server and the local API server
(`http://localhost:4001`) together; the app needs both. If a page says it
couldn't reach the local server, the API half isn't running.

`--legacy-peer-deps` skips a harmless peer-version warning between
`@vitejs/plugin-react` and Vite 8.

Other scripts:

```bash
npm run server    # run just the API server
```

To update, run `git pull`, then `npm install --legacy-peer-deps` again. To back
up, copy the `data/` folder. It's gitignored, so pulling never touches it.

## Layout

Every page uses the same three columns:

- **Sidebar**: search, **+ New Note**, All Notes / Daily Journal / Tracker,
  your notebooks, tags, recent notes, date and time, and the theme toggle
- **Paper sheet**: the page itself, on lined, plain or grid paper (your
  choice is remembered)
- **Right panel**: the page outline, connections to other notes, audio memos
  and a sticky note

Light and dark themes follow your system, or can be set from the sidebar.

## Tracker

The home page (`/`). Each card is backed by the same `data/tracker.json`:

- a **focus timer** with presets (25/45/60/90 min), a label and a
  study/work/other kind; finished sessions are logged and totalled per day
- **habits** with a 7-day grid of hand-drawn boxes and a streak counter
- **important dates** as a sorted D-day countdown list
- **today's bucket**, a todo pile for same-day tasks with a "done today"
  strip that clears itself each morning
- a **reading / long-term list**, grouped by subject, with optional deadlines
- a **daily diary**, one lined page per day, autosaved, with a date picker
  for any past day

## Notes

Each **notebook** is split into **chapters**, and each chapter into
**sections**. Notebooks can have **tags**, and a section can mix these blocks:

- paragraphs with inline formatting: `**bold**`, `*italic*`,
  `==highlight==`, `` `code` ``, `->` arrows, URLs and `[[Note name]]` links
- checklists and quotes
- definition rows (term / meaning)
- callouts as sticky notes: **note**, **flag** and **task**
- reference blocks with a copy button, for commands and snippets
- flashcards with the answer hidden until revealed
- images (paste or pick a file) and PDFs (drop or pick a file), shown inline
- links, with YouTube URLs shown as a thumbnail

In edit mode, add blocks with the buttons under each section or press `/` for
the component menu. Selecting text shows a formatting toolbar.

Each notebook has a **reading view** for studying and an **edit** mode for
writing. The reading view shows read time and word count, plus a "reviewed"
checkbox per section that feeds a progress bar. **Revision mode** turns a
notebook (or one section) into a flashcard deck. Notebooks also show
**connections**: notes that link to them with `[[ ]]` or share their tags.

Each notebook can hold **audio memos**, recorded in the browser and saved
next to its notes.

## Keyboard shortcuts

| Keys | Action |
| ---- | ------ |
| `Ctrl` / `⌘` + `K` | Open search (anywhere) |
| `/` | Open search (outside the editor) |
| `/` in edit mode | Open the component menu |
| `n` on All Notes | New notebook |

Search covers notebook titles, tags, chapters, sections and the text inside
every note.

## Routes

| Path | Page |
| ---- | ---- |
| `/` | Tracker home |
| `/subjects` | All Notes (filter by tag with `?tag=`) |
| `/subject/:id` | Notebook reading view |
| `/subject/:id/edit` | Notebook edit mode |
| `/subject/:id/revise` (and `/revise/:sectionId`) | Flashcard revision mode |

## Stack

- React 18 + Vite 8, React Router
- Express: a small local API in `server/` that reads and writes `data/`
- Tailwind CSS v4 (theme and utilities, no Preflight) plus plain CSS per
  component
- Fonts: Lato for the interface, Architects Daughter for headings and
  handwriting, IBM Plex Mono for code

## Project structure

```
server/                 Express API: reads/writes data/, serves uploaded files
data/                   your notes (gitignored)
  tracker.json          tracker cards and diary
  <notebook>/
    subject.json        one notebook
    assets/             its images, PDFs and audio memos
landing/                standalone landing page for the project
src/
  App.jsx, main.jsx
  components/
    shell/              sidebar, paper sheet, right panel, search palette,
                        outline, connections, audio memo, sticky note
    tracker/            Tracker home cards
    view/               reading-view rendering
    blocks/             edit-mode blocks
                        (plus dashboard, editing, revision and toolbar components)
  hooks/                useSubject (load + save a notebook), useLibrary
  data/                 API client, data-tree helpers, search/tags/links
  styles/               theme tokens, Tailwind setup, paper and stationery styles
```
