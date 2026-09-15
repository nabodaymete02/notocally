export default function PdfView({ block }) {
  if (!block.url) return null
  return (
    <div className="view-pdf">
      <iframe src={block.url} title={block.name || 'PDF'} className="view-pdf-frame" />
      <div className="view-pdf-footer">
        {block.name && <span className="view-pdf-name">{block.name}</span>}
        <a href={block.url} target="_blank" rel="noreferrer" className="view-pdf-open">
          Open in new tab &#8599;
        </a>
      </div>
    </div>
  )
}
