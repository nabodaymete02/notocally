import express from 'express'
import multer from 'multer'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import {
  DATA_DIR,
  listSubjects,
  readSubject,
  writeSubject,
  createSubjectDir,
  deleteSubjectDir,
  ensureAssetsDir,
  readTracker,
  writeTracker,
} from './store.js'

const PORT = process.env.PORT || 4001

const app = express()
app.use(express.json({ limit: '10mb' }))

// A single path segment: no separators, no "..", no dotfiles.
const isPlainName = (name) => /^[^/\\]+$/.test(name) && !name.startsWith('.')

// Only files inside a notebook's assets/ folder are served, never subject.json
// or tracker.json. URLs keep the /api/assets/<dir>/assets/<file> shape that
// existing notes already store.
app.get('/api/assets/:dirName/assets/:file', (req, res) => {
  const { dirName, file } = req.params
  if (!isPlainName(dirName) || !isPlainName(file)) return res.status(404).end()
  res.sendFile(path.join(dirName, 'assets', file), { root: DATA_DIR, dotfiles: 'deny' }, (err) => {
    if (err && !res.headersSent) res.status(err.status || 404).end()
  })
})

async function findDirById(id) {
  const subjects = await listSubjects()
  const match = subjects.find((s) => s.id === id)
  return match?.dirName ?? null
}

app.get('/api/subjects', async (req, res) => {
  const subjects = await listSubjects()
  res.json(subjects)
})

app.get('/api/subjects/:id', async (req, res) => {
  const dirName = await findDirById(req.params.id)
  if (!dirName) return res.status(404).json({ error: 'Subject not found' })
  res.json(await readSubject(dirName))
})

app.post('/api/subjects', async (req, res) => {
  const { id, title, description, createdAt, updatedAt, chapters, tags, memos } = req.body
  const dirName = await createSubjectDir(title || 'Untitled')
  const subject = {
    id,
    dirName,
    title,
    description: description ?? '',
    createdAt,
    updatedAt,
    chapters: chapters ?? [],
    tags: tags ?? [],
    memos: memos ?? [],
  }
  await writeSubject(dirName, subject)
  res.status(201).json(subject)
})

app.put('/api/subjects/:id', async (req, res) => {
  const dirName = await findDirById(req.params.id)
  if (!dirName) return res.status(404).json({ error: 'Subject not found' })
  const subject = { ...req.body, id: req.params.id, dirName }
  await writeSubject(dirName, subject)
  res.json(subject)
})

app.delete('/api/subjects/:id', async (req, res) => {
  const dirName = await findDirById(req.params.id)
  if (!dirName) return res.status(404).json({ error: 'Subject not found' })
  await deleteSubjectDir(dirName)
  res.status(204).end()
})

app.get('/api/tracker', async (req, res) => {
  res.json(await readTracker())
})

app.put('/api/tracker', async (req, res) => {
  await writeTracker(req.body)
  res.json(req.body)
})

// Decides an upload's type from its first bytes, not its name or the type the
// browser claims, and returns the extension to save it with (or null to refuse).
// SVG is left out on purpose: opened directly, it could run script on this origin.
function sniffExtension(buf) {
  const ascii = (start, end) => buf.toString('latin1', start, end)
  if (buf.length < 12) return null
  if (buf[0] === 0x89 && ascii(1, 4) === 'PNG') return '.png'
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg'
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return '.gif'
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return '.webp'
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return '.wav'
  if (ascii(0, 5) === '%PDF-') return '.pdf'
  if (buf.readUInt32BE(0) === 0x1a45dfa3) return '.webm' // Matroska/WebM (Chrome, Firefox memos)
  if (ascii(4, 8) === 'ftyp') {
    const brand = ascii(8, 12)
    if (['avif', 'avis'].includes(brand)) return '.avif'
    if (['heic', 'heix', 'mif1', 'msf1'].includes(brand)) return '.heic'
    return '.m4a' // MP4 audio (Safari memos)
  }
  if (ascii(0, 4) === 'OggS') return '.ogg'
  if (ascii(0, 3) === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return '.mp3'
  return null
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } })

app.post('/api/subjects/:id/assets', upload.single('file'), async (req, res) => {
  const dirName = await findDirById(req.params.id)
  if (!dirName) return res.status(404).json({ error: 'Subject not found' })
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

  const ext = sniffExtension(req.file.buffer)
  if (!ext) {
    return res.status(415).json({ error: 'Unsupported file type: use an image, a PDF or an audio recording' })
  }
  const filename = `${randomUUID()}${ext}`
  const assetsDir = await ensureAssetsDir(dirName)
  await fs.writeFile(path.join(assetsDir, filename), req.file.buffer)

  res.status(201).json({ url: `/api/assets/${dirName}/assets/${filename}` })
})

app.listen(PORT, () => {
  console.log(`notocally API listening on http://localhost:${PORT}`)
})
