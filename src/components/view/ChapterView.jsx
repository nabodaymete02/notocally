import SectionView from './SectionView.jsx'

export default function ChapterView({ chapter, index, onToggleReviewed, onUpdateBlock, revisionHrefFor }) {
  return (
    <div className="view-chapter" id={`ch-${chapter.id}`}>
      <h2 className="view-chapter-title">
        <span className="view-chapter-index">Chapter {index + 1}</span>
        {chapter.title}
      </h2>
      {chapter.sections.map((section, i) => (
        <SectionView
          key={section.id}
          section={section}
          index={i}
          onToggleReviewed={() => onToggleReviewed(section.id)}
          onUpdateBlock={(blockId, patch) => onUpdateBlock(section.id, blockId, patch)}
          revisionHref={revisionHrefFor(section)}
        />
      ))}
    </div>
  )
}
