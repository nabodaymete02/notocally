import { useRef, useState } from 'react'
import { uploadAsset } from '../../data/index.js'

export default function PdfBlock({ block, onChange, subjectId }) {
  const fileInputRef = useRef(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState(null)

  async function upload(file) {
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a PDF file.')
      return
    }
    setIsUploading(true)
    setError(null)
    try {
      const { url } = await uploadAsset(subjectId, file)
      onChange({ url, name: block.name || file.name })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUploading(false)
    }
  }

  function handleFileChange(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (file) upload(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    upload(e.dataTransfer.files[0])
  }

  if (!block.url) {
    return (
      <div
        className="pdf-block-drop"
        tabIndex={0}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <p>{isUploading ? 'Uploading…' : 'Click to choose a PDF, or drop one here'}</p>
        {error && <p className="image-block-error">{error}</p>}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="image-block-input"
          onChange={handleFileChange}
        />
      </div>
    )
  }

  return (
    <div className="pdf-block">
      <iframe src={block.url} title={block.name || 'PDF'} className="pdf-block-frame" />
      <div className="pdf-block-footer">
        <input
          type="text"
          placeholder="Label (optional)"
          value={block.name || ''}
          onChange={(e) => onChange({ name: e.target.value })}
          className="image-block-alt"
        />
        <a href={block.url} target="_blank" rel="noreferrer" className="btn-ghost">
          Open
        </a>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onChange({ url: '', name: '' })}
        >
          Remove
        </button>
      </div>
    </div>
  )
}
