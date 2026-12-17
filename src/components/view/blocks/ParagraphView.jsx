import RichText from '../../RichText.jsx'

export default function ParagraphView({ block }) {
  if (!block.text) return null
  return (
    <p className="view-paragraph">
      <RichText text={block.text} />
    </p>
  )
}
