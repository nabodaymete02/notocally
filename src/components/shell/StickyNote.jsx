import { useState } from 'react'

const KEY = 'notocally:sticky'

function load() {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export default function StickyNote() {
  const [text, setText] = useState(load)

  function handleChange(e) {
    setText(e.target.value)
    try {
      localStorage.setItem(KEY, e.target.value)
    } catch {
      // the note just won't persist
    }
  }

  return (
    <div
      className="relative flex-none -rotate-1 rounded-sm p-3 pt-4 shadow-md transition-transform focus-within:rotate-0 hover:rotate-0"
      style={{ background: 'var(--sticky)', color: 'var(--sticky-ink)' }}
    >
      <span className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rotate-2 bg-white/50 shadow-sm" />
      <textarea
        value={text}
        onChange={handleChange}
        rows={4}
        placeholder="Remember to…"
        aria-label="Sticky note reminder"
        className="w-full resize-none border-0 bg-transparent p-0 font-hand text-[16px] leading-6 outline-none placeholder:opacity-50"
        style={{ color: 'inherit' }}
      />
    </div>
  )
}
