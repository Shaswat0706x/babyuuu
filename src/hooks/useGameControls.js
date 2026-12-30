import { useEffect, useRef } from 'react';

/**
 * Keyboard & mobile touch swipe controls for the three-lane runner.
 * Supports:
 *  - Left / Right arrows or A / D
 *  - Up arrow / Space / W (Jump)
 *  - Down arrow / S (Slide)
 *  - Escape (Pause / Resume)
 *  - Touch swipes on mobile screens
 */
export function useGameControls({ enabled, onLeft, onRight, onJump, onSlide, onPause }) {
  const callbacksRef = useRef({ onLeft, onRight, onJump, onSlide, onPause });
  callbacksRef.current = { onLeft, onRight, onJump, onSlide, onPause };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Escape') {
        if (callbacksRef.current.onPause) {
          e.preventDefault();
          callbacksRef.current.onPause();
        }
        return;
      }

      if (!enabled) return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          e.preventDefault();
          callbacksRef.current.onLeft?.();
          break;
        case 'ArrowRight':
        case 'KeyD':
          e.preventDefault();
          callbacksRef.current.onRight?.();
          break;
        case 'ArrowUp':
        case 'Space':
        case 'KeyW':
          e.preventDefault();
          callbacksRef.current.onJump?.();
          break;
        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          callbacksRef.current.onSlide?.();
          break;
        default:
          break;
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchHandled = false;
    const minSwipeDistance = 26;

    const handleTouchStart = (e) => {
      if (!enabled || e.touches.length === 0) return;
      // Ignore touches that start inside buttons/overlays
      if (e.target.closest('button, a, input, [data-ui-interactive="true"]')) {
        touchHandled = true;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchHandled = false;
    };

    const handleTouchMove = (e) => {
      if (!enabled || touchHandled || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (Math.max(absX, absY) >= minSwipeDistance) {
        touchHandled = true;
        if (absX > absY) {
          if (dx > 0) callbacksRef.current.onRight?.();
          else callbacksRef.current.onLeft?.();
        } else if (dy < 0) {
          callbacksRef.current.onJump?.();
        } else {
          callbacksRef.current.onSlide?.();
        }
      }
    };

    const handleTouchEnd = () => {
      touchHandled = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [enabled]);
}
