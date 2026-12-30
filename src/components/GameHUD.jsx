import React from 'react';
import { getBiomeConfig } from '../utils/biomes';

export function GameHUD({
  collectedCount,
  totalMemories,
  isPaused,
  onTogglePause,
  onResume,
  onRestart,
  onGoMenu,
  muted,
  onToggleMute,
  bumpToast,
  showHint,
  activeBiomeId,
  biomeBanner,
}) {
  const progressPct = totalMemories > 0 ? Math.min(100, (collectedCount / totalMemories) * 100) : 0;
  const biomeCfg = getBiomeConfig(activeBiomeId);

  return (
    <div className="hud-layer">
      {/* Top status bar */}
      <div className="hud-top">
        <div className="hud-memory-pill">
          <div className="hud-memory-row">
            <span className="hud-star">✦</span>
            <strong>
              {collectedCount} / {totalMemories}
            </strong>
            <span className="hud-label">Memories</span>
          </div>
          <div className="hud-progress-track">
            <div className="hud-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="hud-biome-chip">{biomeCfg.name}</div>
        </div>

        <div className="hud-actions" data-ui-interactive="true">
          <button
            type="button"
            className="icon-pill"
            onClick={onToggleMute}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            className="icon-pill"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
          >
            {isPaused ? '▶' : '⏸'}
          </button>
        </div>
      </div>

      {/* Cinematic Biome Entry Title Banner */}
      {biomeBanner && !isPaused && (
        <div className="biome-banner" key={biomeBanner.id}>
          <span className="biome-banner-line" />
          <div className="biome-banner-text">
            <strong>{biomeBanner.name}</strong>
            <span>{biomeBanner.subtitle}</span>
          </div>
          <span className="biome-banner-line" />
        </div>
      )}

      {/* Gentle encouraging stumble toast */}
      {bumpToast && <div className="bump-toast">Steady now — keep running together ✦</div>}

      {/* Brief control hint at start of a run */}
      {showHint && !isPaused && (
        <div className="controls-hint">
          <span>← → Move</span>
          <span>•</span>
          <span>↑ / Space Jump</span>
          <span>•</span>
          <span>↓ Slide</span>
        </div>
      )}

      {/* Approaching final sanctuary island */}
      {collectedCount >= totalMemories && totalMemories > 0 && !isPaused && (
        <div className="final-approach-banner">
          All memories gathered — the floating sanctuary awaits… ✦
        </div>
      )}

      {/* Pause modal */}
      {isPaused && (
        <div className="modal-backdrop" data-ui-interactive="true">
          <div className="soft-modal">
            <h2>Journey Paused</h2>
            <p className="modal-sub">
              {collectedCount} of {totalMemories} memories gathered in {biomeCfg.name}
            </p>
            <div className="modal-btn-stack">
              <button type="button" className="btn btn-primary" onClick={onResume}>
                ▶ Resume Journey
              </button>
              <button type="button" className="btn btn-glass-dark" onClick={onRestart}>
                ↺ Restart Run
              </button>
              <button type="button" className="btn btn-glass-dark" onClick={onGoMenu}>
                ⌂ Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
