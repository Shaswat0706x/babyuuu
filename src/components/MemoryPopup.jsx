import React, { useEffect, useState } from 'react';

/**
 * Elegant Gift Box Opening & Photo Reveal Popup.
 * Sequence:
 *   1. 'shaking': deep royal-blue & lavender gift box with silver ribbon & heart emblem wobbles.
 *   2. 'opening': lid lifts open, soft blue light shines out, tiny blue hearts & sparkles emerge,
 *      and the real uploaded photograph rises out inside a Polaroid frame.
 *   3. 'revealed': Polaroid expands gently into focus with title, message & Continue button.
 */
export function MemoryPopup({ memory, index, total, onContinue }) {
  const [stage, setStage] = useState('shaking');

  useEffect(() => {
    setStage('shaking');
    const t1 = window.setTimeout(() => setStage('opening'), 450);
    const t2 = window.setTimeout(() => setStage('revealed'), 1050);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [memory?.id]);

  if (!memory) return null;

  const isOpen = stage === 'opening' || stage === 'revealed';
  const isRevealed = stage === 'revealed';

  return (
    <div className="modal-backdrop memory-backdrop" data-ui-interactive="true">
      {/* Subtle floating blue hearts & stars */}
      <div className="popup-hearts" aria-hidden="true">
        <span>💙</span>
        <span>✦</span>
        <span>🩵</span>
        <span>✧</span>
        <span>💙</span>
        <span>✦</span>
      </div>

      <div
        className={`unbox-stage stage-${stage}`}
        onClick={() => {
          if (!isRevealed) setStage('revealed');
        }}
      >
        <div className="memory-unlocked-tag">
          {isOpen ? 'Memory Unlocked ✦' : 'Unwrapping Your Gift…'}
          <span>
            {index}/{total}
          </span>
        </div>

        <div className="unbox-arena">
          {/* Soft blue light rays, tiny hearts & sparkles emerging from box */}
          {isOpen && (
            <div className="unbox-burst" aria-hidden="true">
              <span className="burst-glow" />
              <i style={{ '--ang': '-70deg', '--dist': '160px' }}>💙</i>
              <i style={{ '--ang': '-38deg', '--dist': '188px' }}>✦</i>
              <i style={{ '--ang': '-14deg', '--dist': '205px' }}>🩵</i>
              <i style={{ '--ang': '12deg', '--dist': '208px' }}>✧</i>
              <i style={{ '--ang': '36deg', '--dist': '188px' }}>💙</i>
              <i style={{ '--ang': '68deg', '--dist': '158px' }}>✦</i>
              <i style={{ '--ang': '0deg', '--dist': '165px' }}>✨</i>
            </div>
          )}

          {/* Real uploaded photograph rising out inside a Polaroid frame */}
          <div className="polaroid-frame unbox-polaroid">
            <div className="polaroid-photo-wrap">
              <img src={memory.image} alt={memory.title} />
            </div>
            <div className="polaroid-caption">
              <div className="polaroid-meta">
                <span className="memory-cat-badge">{memory.category}</span>
                {memory.date && <span className="memory-date">{memory.date}</span>}
              </div>
              <h3>{memory.title}</h3>
              <p>"{memory.message}"</p>
            </div>
          </div>

          {/* Royal Blue & Lavender Gift Box with Silver-White Ribbons & Heart Emblem */}
          <div className="gift-box-wrap" aria-hidden="true">
            <div className="gift-lid">
              <div className="gift-bow">
                <span className="bow-loop left" />
                <span className="bow-loop right" />
                <span className="bow-gem" />
              </div>
              <div className="gift-lid-ribbon" />
            </div>
            <div className="gift-body">
              <div className="gift-body-ribbon-v" />
              <div className="gift-body-ribbon-h" />
              <span className="gift-front-heart">💙</span>
              <div className="gift-inner-glow" />
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`btn btn-primary btn-lg continue-btn ${isOpen ? 'show' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onContinue();
          }}
        >
          Continue Our Journey →
        </button>
      </div>
    </div>
  );
}
