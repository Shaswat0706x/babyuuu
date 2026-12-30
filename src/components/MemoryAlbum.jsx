import React, { useState } from 'react';

export function MemoryAlbum({
  memories,
  unlockedIds,
  onBack,
  onPlay,
  onResetAlbum,
}) {
  const [selectedMemory, setSelectedMemory] = useState(null);
  const unlockedSet = new Set(unlockedIds);
  const unlockedCount = memories.filter((m) => unlockedSet.has(m.id)).length;

  return (
    <div className="album-overlay" data-ui-interactive="true">
      <div className="album-container">
        <div className="album-header">
          <button type="button" className="btn btn-glass-dark btn-sm" onClick={onBack}>
            ← Back
          </button>
          <div className="album-title-group">
            <h2>Our Memory Album ❤️</h2>
            <p>
              {unlockedCount} of {memories.length} memories unlocked
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onPlay}>
            ▶ Play
          </button>
        </div>

        <div className="album-grid">
          {memories.map((memory) => {
            const isUnlocked = unlockedSet.has(memory.id);
            return (
              <button
                key={memory.id}
                type="button"
                className={`album-polaroid ${isUnlocked ? 'unlocked' : 'locked'}`}
                onClick={() => {
                  if (isUnlocked) setSelectedMemory(memory);
                }}
                disabled={!isUnlocked}
              >
                <div className="album-photo-box">
                  {isUnlocked ? (
                    <img src={memory.image} alt={memory.title} />
                  ) : (
                    <div className="locked-placeholder">
                      <span className="lock-icon">🎁</span>
                      <small>Collect gift to open</small>
                    </div>
                  )}
                </div>
                <div className="album-polaroid-footer">
                  <strong>{isUnlocked ? memory.title : 'Wrapped Gift'}</strong>
                  {isUnlocked && memory.category && <span>{memory.category}</span>}
                </div>
              </button>
            );
          })}
        </div>

        <div className="album-bottom-bar">
          <button type="button" className="btn btn-primary" onClick={onPlay}>
            {unlockedCount === memories.length ? 'Replay Our Journey ❤️' : 'Collect More Memories →'}
          </button>
          {unlockedCount > 0 && (
            <button type="button" className="btn btn-subtle-link" onClick={onResetAlbum}>
              Reset Album
            </button>
          )}
        </div>
      </div>

      {/* Lightbox modal for revisiting any unlocked Polaroid */}
      {selectedMemory && (
        <div
          className="modal-backdrop memory-backdrop"
          onClick={() => setSelectedMemory(null)}
        >
          <div
            className="polaroid-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="memory-unlocked-tag">{selectedMemory.category}</div>
            <div className="polaroid-frame">
              <div className="polaroid-photo-wrap">
                <img src={selectedMemory.image} alt={selectedMemory.title} />
              </div>
              <div className="polaroid-caption">
                {selectedMemory.date && (
                  <div className="polaroid-meta">
                    <span className="memory-date">{selectedMemory.date}</span>
                  </div>
                )}
                <h3>{selectedMemory.title}</h3>
                <p>"{selectedMemory.message}"</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSelectedMemory(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
