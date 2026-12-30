/**
 * Official Background Music ("Ishq Hai") + Procedural Web Audio SFX Manager
 * - Loops /assets/sounds/ishq_hai.mp3 smoothly once the user interacts.
 * - Ducks gently during gift popups/pause so SFX & reading feel warm and balanced.
 * - Keeps crisp procedural SFX for jump, slide, lane switch, footsteps, gift chime & ending.
 * - Gracefully falls back to gentle music-box chords only if the MP3 fails to load.
 */

const BGM_URL = '/assets/sounds/ishq_hai.mp3';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.isMusicPlaying = false;
    this.stepIndex = 0;

    // HTML5 Audio element for official background soundtrack
    this.bgm = null;
    this.bgmTargetVol = 0.45;
    this.bgmFadeTimer = null;
    this.usingFallbackSynth = false;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  ensureBgm() {
    if (typeof window === 'undefined') return null;
    if (!this.bgm) {
      const audio = new Audio(BGM_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.addEventListener('error', () => {
        if (!this.usingFallbackSynth && this.isMusicPlaying) {
          this.usingFallbackSynth = true;
          this.startSynthFallback();
        }
      });
      this.bgm = audio;
    }
    return this.bgm;
  }

  fadeBgmTo(targetVol, durationMs = 600) {
    const bgm = this.bgm;
    if (!bgm) return;
    if (this.bgmFadeTimer) {
      window.clearInterval(this.bgmFadeTimer);
      this.bgmFadeTimer = null;
    }
    const finalVol = this.muted ? 0 : Math.max(0, Math.min(1, targetVol));
    const startVol = bgm.volume;
    const steps = 16;
    const stepMs = Math.max(16, Math.round(durationMs / steps));
    let count = 0;

    this.bgmFadeTimer = window.setInterval(() => {
      count += 1;
      const p = count / steps;
      bgm.volume = Math.max(0, Math.min(1, startVol + (finalVol - startVol) * p));
      if (count >= steps) {
        window.clearInterval(this.bgmFadeTimer);
        this.bgmFadeTimer = null;
      }
    }, stepMs);
  }

  /**
   * Adjusts background music volume subtly to match the active game moment
   * (e.g. full warm volume while running, slightly softer during pause/gift reading).
   */
  setMusicMood(mood = 'playing') {
    const volMap = {
      menu: 0.42,
      characters: 0.4,
      playing: 0.56,
      memory: 0.34,
      paused: 0.22,
      album: 0.36,
      ending: 0.62,
    };
    this.bgmTargetVol = volMap[mood] ?? 0.48;
    if (this.bgm && this.isMusicPlaying && !this.usingFallbackSynth) {
      this.fadeBgmTo(this.bgmTargetVol, 480);
    }
  }

  unlock() {
    this.ensureContext();
    this.ensureBgm();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
    if (this.bgm) {
      if (muted) {
        this.fadeBgmTo(0, 180);
      } else {
        if (this.isMusicPlaying && this.bgm.paused && !this.usingFallbackSynth) {
          this.bgm.play().catch(() => {});
        }
        this.fadeBgmTo(this.bgmTargetVol, 350);
      }
    }
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playTone(freq, duration, { type = 'sine', gain = 0.25, dest = 'sfx', delay = 0, endFreq = null } = {}) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + Math.min(0.02, duration * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(dest === 'music' ? this.musicGain : this.sfxGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  startMusic() {
    this.ensureContext();
    this.isMusicPlaying = true;

    const bgm = this.ensureBgm();
    if (bgm && !this.usingFallbackSynth) {
      if (bgm.paused) {
        bgm.play().then(() => {
          this.fadeBgmTo(this.bgmTargetVol, 900);
        }).catch(() => {
          // Will retry on next user interaction or gracefully stay silent until allowed
        });
      } else {
        this.fadeBgmTo(this.bgmTargetVol, 500);
      }
      return;
    }

    this.startSynthFallback();
  }

  startSynthFallback() {
    if (this.musicTimer) return;
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 349.23],
      [233.08, 293.66, 349.23, 440.0],
      [196.0, 246.94, 293.66, 392.0],
    ];
    const melody = [
      523.25, 440.0, 392.0, 440.0,
      587.33, 523.25, 440.0, 349.23,
      523.25, 440.0, 392.0, 523.25,
      659.25, 587.33, 523.25, 392.0,
    ];

    const playStep = () => {
      if (!this.isMusicPlaying) return;
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        const beatInBar = this.stepIndex % 4;
        const chordIdx = Math.floor(this.stepIndex / 4) % chords.length;
        const chord = chords[chordIdx];

        if (beatInBar === 0) {
          chord.forEach((f, i) => {
            this.playTone(f, 1.9, { type: 'sine', gain: i === 0 ? 0.14 : 0.08, dest: 'music', delay: i * 0.025 });
          });
        }
        this.playTone(melody[this.stepIndex % melody.length], 0.55, { type: 'triangle', gain: 0.14, dest: 'music' });
      }
      this.stepIndex += 1;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 480);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.bgm) {
      this.bgm.pause();
    }
    if (this.bgmFadeTimer) {
      window.clearInterval(this.bgmFadeTimer);
      this.bgmFadeTimer = null;
    }
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playClick() {
    this.playTone(560, 0.08, { type: 'sine', gain: 0.18, endFreq: 720 });
  }

  playLaneSwitch() {
    this.playTone(340, 0.08, { type: 'triangle', gain: 0.12, endFreq: 480 });
  }

  playJump() {
    this.playTone(280, 0.18, { type: 'sine', gain: 0.18, endFreq: 620 });
    this.playTone(420, 0.14, { type: 'triangle', gain: 0.09, delay: 0.03, endFreq: 760 });
  }

  playSlide() {
    this.playTone(320, 0.2, { type: 'triangle', gain: 0.12, endFreq: 130 });
  }

  playFootstep(toggle = false) {
    const base = toggle ? 128 : 112;
    this.playTone(base, 0.04, { type: 'triangle', gain: 0.032, endFreq: 68 });
  }

  playBump() {
    this.playTone(185, 0.18, { type: 'sawtooth', gain: 0.12, endFreq: 90 });
    this.playTone(140, 0.24, { type: 'sine', gain: 0.16, endFreq: 75 });
  }

  playMemoryCollect() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.36, { type: 'triangle', gain: 0.18, delay: i * 0.06 });
    });
  }

  playMemoryUnlock() {
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.45, { type: 'sine', gain: 0.15, delay: 0.08 + i * 0.075 });
    });
  }

  playFinalFanfare() {
    const fanfare = [
      { f: 523.25, d: 0.4, t: 0.0 },
      { f: 659.25, d: 0.4, t: 0.14 },
      { f: 783.99, d: 0.45, t: 0.28 },
      { f: 1046.5, d: 0.85, t: 0.42 },
      { f: 880.0, d: 0.45, t: 0.64 },
      { f: 1046.5, d: 1.2, t: 0.82 },
    ];
    fanfare.forEach(({ f, d, t }) => {
      this.playTone(f, d, { type: 'triangle', gain: 0.16, delay: t });
      this.playTone(f / 2, d, { type: 'sine', gain: 0.09, delay: t });
    });
  }
}

export const audioManager = new AudioManager();
