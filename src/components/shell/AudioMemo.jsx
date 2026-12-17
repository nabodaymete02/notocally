import { useEffect, useRef, useState } from 'react'
import { uploadAsset, generateId } from '../../data/index.js'
import PanelSection from './PanelSection.jsx'

const BARS = 36

const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

// Reduces the loudness samples taken while recording to a fixed number of bars.
function toBars(samples) {
  const bars = Array.from({ length: BARS }, (_, i) => {
    const from = Math.floor((i * samples.length) / BARS)
    const to = Math.max(from + 1, Math.floor(((i + 1) * samples.length) / BARS))
    return Math.max(0, ...samples.slice(from, to))
  })
  const peak = Math.max(...bars, 0.01)
  return bars.map((b) => Math.round((b / peak) * 100))
}

function Memo({ memo, onDelete }) {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  return (
    <li className="rounded-lg border border-solid border-line bg-card p-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="grid h-7 w-7 flex-none place-items-center rounded-full bg-ink text-[10px] text-sheet"
          aria-label={isPlaying ? 'Pause memo' : 'Play memo'}
          onClick={() => (isPlaying ? audioRef.current.pause() : audioRef.current.play())}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>
        <div className="flex h-7 min-w-0 flex-1 items-center gap-px">
          {memo.bars.map((h, i) => (
            <span
              key={i}
              className={`flex-1 rounded-full ${i / BARS < progress ? 'bg-pen' : 'bg-muted/40'}`}
              style={{ height: `${Math.max(10, h)}%` }}
            />
          ))}
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between text-[11px] text-muted">
        <span>
          {new Date(memo.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} ·{' '}
          {clock(memo.duration)}
        </span>
        <button type="button" className="hover:text-ink" onClick={onDelete}>
          Delete
        </button>
      </div>
      {/* Recorded webm has no duration metadata, so progress uses the timed length. */}
      <audio
        ref={audioRef}
        src={memo.url}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setProgress(0)}
        onTimeUpdate={(e) => setProgress(e.target.currentTime / memo.duration)}
      />
    </li>
  )
}

export default function AudioMemo({ subject, update }) {
  const [isRecording, setIsRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState(null)
  const recorderRef = useRef(null)
  const unmounted = useRef(false)
  const memos = subject.memos ?? []

  // Leaving the page stops the recording, which still saves it.
  useEffect(() => {
    unmounted.current = false
    return () => {
      unmounted.current = true
      recorderRef.current?.stop()
    }
  }, [])

  async function start() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (unmounted.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }

      const context = new AudioContext()
      const analyser = context.createAnalyser()
      analyser.fftSize = 512
      context.createMediaStreamSource(stream).connect(analyser)
      const data = new Uint8Array(analyser.fftSize)
      const samples = []
      const chunks = []
      const startedAt = Date.now()
      const timer = setInterval(() => {
        analyser.getByteTimeDomainData(data)
        samples.push(data.reduce((max, v) => Math.max(max, Math.abs(v - 128)), 0) / 128)
        setElapsed((Date.now() - startedAt) / 1000)
      }, 100)

      const recorder = new MediaRecorder(stream)
      recorder.ondataavailable = (e) => chunks.push(e.data)
      recorder.onstop = async () => {
        clearInterval(timer)
        stream.getTracks().forEach((t) => t.stop())
        context.close()
        recorderRef.current = null
        setIsRecording(false)
        const duration = Math.max(1, (Date.now() - startedAt) / 1000)
        const ext = recorder.mimeType.includes('mp4') ? 'm4a' : 'webm'
        try {
          const file = new File(chunks, `memo.${ext}`, { type: recorder.mimeType })
          const { url } = await uploadAsset(subject.id, file)
          const memo = { id: generateId(), url, duration, bars: toBars(samples), createdAt: new Date().toISOString() }
          update((s) => ({ ...s, memos: [...(s.memos ?? []), memo], updatedAt: memo.createdAt }))
        } catch (err) {
          setError(`Couldn’t save the memo: ${err.message}`)
        }
      }
      recorder.start()
      recorderRef.current = recorder
      setElapsed(0)
      setIsRecording(true)
    } catch (err) {
      setError(`Microphone unavailable: ${err.message}`)
    }
  }

  function remove(id) {
    if (!window.confirm("Delete this audio memo? This can't be undone.")) return
    update((s) => ({ ...s, memos: s.memos.filter((m) => m.id !== id) }))
  }

  return (
    <PanelSection title="Audio memo">
      <ul className="m-0 mb-2 flex list-none flex-col gap-2 p-0">
        {memos.map((memo) => (
          <Memo key={memo.id} memo={memo} onDelete={() => remove(memo.id)} />
        ))}
      </ul>
      <button type="button" className="btn-ghost w-full" onClick={isRecording ? () => recorderRef.current?.stop() : start}>
        <span className={`h-2 w-2 rounded-full bg-pen ${isRecording ? 'animate-pulse' : ''}`} />
        {isRecording ? `Stop · ${clock(elapsed)}` : 'Record memo'}
      </button>
      {error && <p className="m-0 mt-1.5 text-xs text-pen">{error}</p>}
    </PanelSection>
  )
}
