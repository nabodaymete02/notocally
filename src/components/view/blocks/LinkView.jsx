import { useState } from 'react'
import { youtubeThumbnailUrl, youtubeEmbedUrl, youtubeWatchUrl } from '../../../data/index.js'

export default function LinkView({ block }) {
  const [isPlaying, setIsPlaying] = useState(false)

  if (!block.url) return null

  if (block.youtubeId) {
    if (isPlaying) {
      return (
        <div className="view-link-youtube-player">
          <iframe
            src={youtubeEmbedUrl(block.youtubeId)}
            title={block.label || 'YouTube video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )
    }

    return (
      <div className="view-link view-link-youtube">
        <button
          type="button"
          className="view-link-youtube-thumb"
          onClick={() => setIsPlaying(true)}
          aria-label={block.label ? `Play ${block.label}` : 'Play video'}
        >
          <img src={youtubeThumbnailUrl(block.youtubeId)} alt="" />
          <span className="view-link-youtube-play" aria-hidden="true">
            &#9658;
          </span>
        </button>
        <div className="view-link-youtube-caption">
          <span>{block.label || 'YouTube video'}</span>
          <a
            className="view-link-youtube-external"
            href={youtubeWatchUrl(block.youtubeId)}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube &#8599;
          </a>
        </div>
      </div>
    )
  }

  return (
    <a className="view-link" href={block.url} target="_blank" rel="noreferrer">
      {block.label || block.url}
    </a>
  )
}
