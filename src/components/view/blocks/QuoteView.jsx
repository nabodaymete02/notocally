import RichText from '../../RichText.jsx'

export default function QuoteView({ block }) {
  if (!block.text) return null
  return (
    <blockquote className="quote">
      <RichText text={block.text} />
    </blockquote>
  )
}
