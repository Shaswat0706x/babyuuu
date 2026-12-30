import React from 'react';
import { CHARACTER_INFO } from '../data/memories';

export function CharacterSelection({ selectedCharacter, onSelect, onBack, onPlay }) {
  const options = [CHARACTER_INFO.girl, CHARACTER_INFO.boy];

  return (
    <div className="screen-overlay char-screen">
      <div className="top-bar-minimal">
        <button type="button" className="btn btn-glass btn-sm" onClick={onBack}>
          ← Back
        </button>
        <div className="chip-title">Choose Your Runner</div>
        <div style={{ width: 78 }} />
      </div>

      <div className="char-picker-panel" data-ui-interactive="true">
        <div className="char-cards">
          {options.map((char) => {
            const active = selectedCharacter === char.id;
            return (
              <button
                key={char.id}
                type="button"
                className={`char-card ${active ? 'active' : ''}`}
                onClick={() => onSelect(char.id)}
              >
                <span className="char-emoji">{char.id === 'girl' ? '✧' : '✦'}</span>
                <div className="char-card-text">
                  <strong>{char.name}</strong>
                  <span>{char.tagline}</span>
                </div>
                {active && <span className="char-check">✓</span>}
              </button>
            );
          })}
        </div>

        <button type="button" className="btn btn-primary btn-lg" onClick={onPlay}>
          Run as {CHARACTER_INFO[selectedCharacter].name} →
        </button>
      </div>
    </div>
  );
}
