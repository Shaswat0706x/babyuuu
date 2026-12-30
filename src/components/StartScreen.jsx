import React from 'react';

export function StartScreen({
  onPlay,
  onOpenAlbum,
  onOpenCharacters,
  unlockedCount,
  totalMemories,
  selectedCharacter,
  muted,
  onToggleMute,
}) {
  return (
    <div className="screen-overlay start-screen">
      {/* Top right sound button */}
      <button
        type="button"
        className="icon-pill sound-fab"
        onClick={onToggleMute}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      >
        {muted ? '🔇' : '🔊'}
      </button>

      {/* Top romantic title block floats cleanly above the waving 3D couple */}
      <header className="start-header">
        <span className="year-badge">2026 → 2027</span>
        <h1 className="main-title">
          Our Little Memory Run <span className="heart-pulse">❤️</span>
        </h1>
        <p className="main-subtitle">A little adventure through our favourite memories.</p>
      </header>

      {/* Bottom rounded controls keep both 3D characters fully visible in the center */}
      <div className="start-actions" data-ui-interactive="true">
        <button type="button" className="btn btn-primary btn-lg" onClick={onPlay}>
          ▶ Play Now
        </button>

        <div className="start-secondary-row">
          <button type="button" className="btn btn-glass" onClick={onOpenAlbum}>
            📸 Memory Album ({unlockedCount}/{totalMemories})
          </button>
          <button type="button" className="btn btn-glass" onClick={onOpenCharacters}>
            {selectedCharacter === 'girl' ? '✧' : '✦'} Character
          </button>
        </div>
      </div>
    </div>
  );
}
