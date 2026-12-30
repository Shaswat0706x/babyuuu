import React, { useState } from 'react';
import { FINAL_MESSAGE } from '../data/memories';

/**
 * Minimal, unobstructed Ending Screen.
 * Lets both characters and the giant glowing blue sky heart with the message
 * shine across the entire screen, plus a brief dreamy teleport shimmer on arrival!
 */
export function FinalScreen({ onViewAlbum, onPlayAgain, totalMemories }) {
  const [showLetterModal, setShowLetterModal] = useState(false);

  return (
    <div className="screen-overlay final-screen" data-ui-interactive="true">
      {/* Brief luminous blue teleport burst flash when arriving */}
      <div className="teleport-flash" aria-hidden="true" />

      {/* Sleek floating bottom action dock keeps the couple & sky heart 100% clear */}
      <div className="final-dock">
        <span className="year-badge">
          {totalMemories}/{totalMemories} Memories Unlocked ✦
        </span>
        <div className="final-actions">
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => setShowLetterModal(true)}
          >
            💌 Read Message
          </button>
          <button type="button" className="btn btn-primary" onClick={onViewAlbum}>
            📸 View All Memories
          </button>
          <button type="button" className="btn btn-glass" onClick={onPlayAgain}>
            ↺ Play Again
          </button>
        </div>
      </div>

      {/* Optional easy-to-read modal letter for small phone screens */}
      {showLetterModal && (
        <div
          className="modal-backdrop memory-backdrop"
          onClick={() => setShowLetterModal(false)}
        >
          <div className="final-card" onClick={(e) => e.stopPropagation()}>
            <h1 className="final-heading">{FINAL_MESSAGE.heading}</h1>
            <p className="final-sub">{FINAL_MESSAGE.subheading}</p>
            <div className="final-letter">
              {FINAL_MESSAGE.paragraphs.map((line, i) => (
                <p
                  key={i}
                  className={i === FINAL_MESSAGE.paragraphs.length - 1 ? 'final-love-line' : ''}
                >
                  {line}
                </p>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowLetterModal(false)}
            >
              Back to the Sky 💙
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
