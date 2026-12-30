import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Game } from './components/Game';
import { StartScreen } from './components/StartScreen';
import { CharacterSelection } from './components/CharacterSelection';
import { GameHUD } from './components/GameHUD';
import { MemoryPopup } from './components/MemoryPopup';
import { MemoryAlbum } from './components/MemoryAlbum';
import { FinalScreen } from './components/FinalScreen';
import { MEMORIES } from './data/memories';
import { useGameControls } from './hooks/useGameControls';
import { audioManager } from './utils/audioManager';
import { getBiomeConfig } from './utils/biomes';
import {
  loadSelectedCharacter,
  loadUnlockedMemoryIds,
  saveSelectedCharacter,
  saveUnlockedMemoryIds,
} from './utils/gameLogic';

export function App() {
  const [screen, setScreen] = useState('menu');
  const [previousScreen, setPreviousScreen] = useState('menu');
  const [selectedCharacter, setSelectedCharacter] = useState(() => loadSelectedCharacter());
  const [unlockedIds, setUnlockedIds] = useState(() => loadUnlockedMemoryIds());
  const [activeMemory, setActiveMemory] = useState(null);
  const [runId, setRunId] = useState(0);
  const [runProgress, setRunProgress] = useState({ collected: 0, total: MEMORIES.length });
  const [muted, setMuted] = useState(false);
  const [bumpToast, setBumpToast] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [activeBiomeId, setActiveBiomeId] = useState('city');
  const [biomeBanner, setBiomeBanner] = useState(null);

  const gameRef = useRef(null);
  const mistVeilRef = useRef(null);
  const toastTimerRef = useRef(null);
  const hintTimerRef = useRef(null);
  const bannerTimerRef = useRef(null);
  const activeBiomeRef = useRef('city');

  useEffect(() => {
    saveUnlockedMemoryIds(unlockedIds);
  }, [unlockedIds]);

  useEffect(() => {
    saveSelectedCharacter(selectedCharacter);
  }, [selectedCharacter]);

  // Smoothly balance official background soundtrack volume to match game state
  useEffect(() => {
    audioManager.setMusicMood(screen);
  }, [screen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      audioManager.stopMusic();
    };
  }, []);

  const unlockAndStartMusic = useCallback(() => {
    audioManager.unlock();
    audioManager.startMusic();
  }, []);

  const handleToggleMute = useCallback(() => {
    audioManager.unlock();
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) audioManager.playClick();
  }, []);

  const showBiomeBanner = useCallback((biomeId) => {
    const cfg = getBiomeConfig(biomeId);
    setBiomeBanner({ id: `${biomeId}-${Date.now()}`, name: cfg.name, subtitle: cfg.subtitle });
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setBiomeBanner(null);
    }, 3400);
  }, []);

  const handleBiomeChange = useCallback(
    (nextBiomeId) => {
      setActiveBiomeId(nextBiomeId);
      if (nextBiomeId !== activeBiomeRef.current) {
        activeBiomeRef.current = nextBiomeId;
        showBiomeBanner(nextBiomeId);
      }
    },
    [showBiomeBanner]
  );

  // Direct DOM opacity update for silky 60fps blue mist veil during biome transitions
  const handleMistUpdate = useCallback((intensity) => {
    if (!mistVeilRef.current) return;
    const clamped = Math.max(0, Math.min(1, intensity));
    mistVeilRef.current.style.opacity = String(clamped * 0.62);
  }, []);

  const handleStartGame = useCallback(() => {
    unlockAndStartMusic();
    audioManager.playClick();
    activeBiomeRef.current = 'city';
    setActiveBiomeId('city');
    setActiveMemory(null);
    setRunProgress({ collected: 0, total: MEMORIES.length });
    setRunId((id) => id + 1);
    setShowHint(true);
    setScreen('playing');
    showBiomeBanner('city');

    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setShowHint(false);
    }, 6500);
  }, [unlockAndStartMusic, showBiomeBanner]);

  const handleOpenAlbum = useCallback(() => {
    unlockAndStartMusic();
    audioManager.playClick();
    setPreviousScreen(screen === 'ending' ? 'ending' : 'menu');
    setScreen('album');
  }, [screen, unlockAndStartMusic]);

  const handleOpenCharacters = useCallback(() => {
    unlockAndStartMusic();
    audioManager.playClick();
    setScreen('characters');
  }, [unlockAndStartMusic]);

  const handleSelectCharacter = useCallback(
    (charId) => {
      unlockAndStartMusic();
      audioManager.playClick();
      setSelectedCharacter(charId);
    },
    [unlockAndStartMusic]
  );

  const handleCollectMemory = useCallback((memory) => {
    setUnlockedIds((prev) => (prev.includes(memory.id) ? prev : [...prev, memory.id]));
    setActiveMemory(memory);
    setScreen('memory');
    audioManager.playMemoryUnlock();
  }, []);

  const handleContinueMemory = useCallback(() => {
    audioManager.playClick();
    setActiveMemory(null);
    setScreen('playing');
  }, []);

  const handleProgress = useCallback((collected, total) => {
    setRunProgress({ collected, total });
  }, []);

  const handleReachEnding = useCallback(() => {
    setBiomeBanner(null);
    setScreen('ending');
  }, []);

  const handleBump = useCallback(() => {
    setBumpToast(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setBumpToast(false);
    }, 1800);
  }, []);

  const handleTogglePause = useCallback(() => {
    audioManager.playClick();
    setScreen((prev) => (prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev));
  }, []);

  const handleResetAlbum = useCallback(() => {
    audioManager.playClick();
    setUnlockedIds([]);
  }, []);

  const handleGoMenu = useCallback(() => {
    audioManager.playClick();
    setActiveMemory(null);
    setBiomeBanner(null);
    setScreen('menu');
  }, []);

  useGameControls({
    enabled: screen === 'playing',
    onLeft: () => gameRef.current?.moveLeft(),
    onRight: () => gameRef.current?.moveRight(),
    onJump: () => gameRef.current?.jump(),
    onSlide: () => gameRef.current?.slide(),
    onPause: () => {
      if (screen === 'playing' || screen === 'paused') {
        handleTogglePause();
      }
    },
  });

  const activeMemoryIndex = activeMemory
    ? Math.max(1, MEMORIES.findIndex((m) => m.id === activeMemory.id) + 1)
    : runProgress.collected;

  return (
    <div className="app-root">
      <Game
        ref={gameRef}
        screen={screen}
        selectedCharacter={selectedCharacter}
        memories={MEMORIES}
        runId={runId}
        onCollectMemory={handleCollectMemory}
        onProgress={handleProgress}
        onReachEnding={handleReachEnding}
        onBump={handleBump}
        onBiomeChange={handleBiomeChange}
        onMistUpdate={handleMistUpdate}
      />

      {/* Luminous magical mist veil synced smoothly to biome portal transitions */}
      <div
        ref={mistVeilRef}
        className="biome-mist-veil"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${getBiomeConfig(activeBiomeId).transitionTint}, rgba(14, 28, 60, 0.85))`,
        }}
        aria-hidden="true"
      />

      {screen === 'menu' && (
        <StartScreen
          onPlay={handleStartGame}
          onOpenAlbum={handleOpenAlbum}
          onOpenCharacters={handleOpenCharacters}
          unlockedCount={unlockedIds.length}
          totalMemories={MEMORIES.length}
          selectedCharacter={selectedCharacter}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'characters' && (
        <CharacterSelection
          selectedCharacter={selectedCharacter}
          onSelect={handleSelectCharacter}
          onBack={handleGoMenu}
          onPlay={handleStartGame}
        />
      )}

      {(screen === 'playing' || screen === 'paused' || screen === 'memory') && (
        <GameHUD
          collectedCount={runProgress.collected}
          totalMemories={runProgress.total}
          isPaused={screen === 'paused'}
          onTogglePause={handleTogglePause}
          onResume={() => {
            audioManager.playClick();
            setScreen('playing');
          }}
          onRestart={handleStartGame}
          onGoMenu={handleGoMenu}
          muted={muted}
          onToggleMute={handleToggleMute}
          bumpToast={bumpToast}
          showHint={showHint}
          activeBiomeId={activeBiomeId}
          biomeBanner={biomeBanner}
        />
      )}

      {screen === 'memory' && activeMemory && (
        <MemoryPopup
          memory={activeMemory}
          index={activeMemoryIndex}
          total={MEMORIES.length}
          onContinue={handleContinueMemory}
        />
      )}

      {screen === 'album' && (
        <MemoryAlbum
          memories={MEMORIES}
          unlockedIds={unlockedIds}
          onBack={() => {
            audioManager.playClick();
            setScreen(previousScreen);
          }}
          onPlay={handleStartGame}
          onResetAlbum={handleResetAlbum}
        />
      )}

      {screen === 'ending' && (
        <FinalScreen
          totalMemories={MEMORIES.length}
          onViewAlbum={handleOpenAlbum}
          onPlayAgain={handleStartGame}
        />
      )}
    </div>
  );
}

export default App;
