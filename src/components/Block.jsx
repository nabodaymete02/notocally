import ParagraphBlock from './blocks/ParagraphBlock.jsx'
import DefinitionsBlock from './blocks/DefinitionsBlock.jsx'
import CalloutBlock from './blocks/CalloutBlock.jsx'
import ReferenceBlock from './blocks/ReferenceBlock.jsx'
import FlashcardsBlock from './blocks/FlashcardsBlock.jsx'
import ImageBlock from './blocks/ImageBlock.jsx'
import PdfBlock from './blocks/PdfBlock.jsx'
import LinkBlock from './blocks/LinkBlock.jsx'
import QuoteBlock from './blocks/QuoteBlock.jsx'
import ChecklistBlock from './blocks/ChecklistBlock.jsx'
import './blocks/Blocks.css'
import './Block.css'

const BLOCK_COMPONENTS = {
  paragraph: ParagraphBlock,
  definitions: DefinitionsBlock,
  callout: CalloutBlock,
  reference: ReferenceBlock,
  flashcards: FlashcardsBlock,
  image: ImageBlock,
  pdf: PdfBlock,
  link: LinkBlock,
  quote: QuoteBlock,
  checklist: ChecklistBlock,
}

export default function Block({
  block,
  isFirst,
  isLast,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  autoFocus,
  subjectId,
}) {
  const Content = BLOCK_COMPONENTS[block.type]
  if (!Content) return null

  return (
    <div className="block">
      <div className="block-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={onMoveUp}
          disabled={isFirst}
          aria-label="Move block up"
          title="Move up"
        >
          &uarr;
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onMoveDown}
          disabled={isLast}
          aria-label="Move block down"
          title="Move down"
        >
          &darr;
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onDelete}
          aria-label="Delete block"
          title="Delete"
        >
          &times;
        </button>
      </div>
      <div className="block-content">
        <Content block={block} onChange={onChange} autoFocus={autoFocus} subjectId={subjectId} />
      </div>
    </div>
  )
}
