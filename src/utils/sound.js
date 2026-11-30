/**
 * Synthesized Web Audio API sound manager.
 * Generates custom sound waves without relying on any external audio files.
 */

class SoundSynthesizer {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.2, delay = 0, pitchEnd = null) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime + delay;
      const attackTime = 0.015;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (pitchEnd && pitchEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(pitchEnd, 10), startTime + duration);
      }

      // Smooth attack and decay envelope to eliminate speaker clicks and ensure lush acoustic body
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(gainVal, startTime + attackTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    } catch {
      // Audio playback fails gracefully if blocked by browser autoplay policy
    }
  }

  playMove(player) {
    if (player === 'X') {
      // High electric harmonic chime for X
      this.playTone(520, 'sine', 0.1, 0.22, 0);
      this.playTone(780, 'triangle', 0.15, 0.18, 0.04);
    } else {
      // Warm resonant tone for O
      this.playTone(392, 'sine', 0.12, 0.22, 0);
      this.playTone(493.88, 'triangle', 0.16, 0.16, 0.05);
    }
  }

  playWin() {
    if (!this.enabled) return;
    // Multi-voice triumphant arcade victory fanfare:
    // 1. Opening power chord (C4 + G4)
    this.playTone(261.63, 'triangle', 0.18, 0.22, 0);
    this.playTone(392.00, 'sine', 0.18, 0.20, 0);

    // 2. Rising harmonic step (F4 + A4)
    this.playTone(349.23, 'triangle', 0.18, 0.22, 0.12);
    this.playTone(440.00, 'sine', 0.18, 0.20, 0.12);

    // 3. Fast glittering arpeggio to high celebration climax
    this.playTone(523.25, 'sine', 0.15, 0.22, 0.25); // C5
    this.playTone(659.25, 'sine', 0.15, 0.22, 0.35); // E5
    this.playTone(783.99, 'triangle', 0.20, 0.24, 0.45); // G5
    this.playTone(1046.50, 'triangle', 0.45, 0.26, 0.55); // High C6 (sustained celebration)
    this.playTone(1318.51, 'sine', 0.35, 0.14, 0.60); // High E6 sparkle
  }

  playLoss() {
    if (!this.enabled) return;
    // Dramatic sorrowful retro defeat descent with authentic pitch droop:
    // 1. Sad minor key lead with subtle bend (Eb4 311Hz -> 290Hz)
    this.playTone(311.13, 'sawtooth', 0.22, 0.20, 0, 290.00);
    this.playTone(155.56, 'triangle', 0.22, 0.18, 0);

    // 2. Deepening sorrow (D4 293Hz -> 275Hz)
    this.playTone(293.66, 'sawtooth', 0.22, 0.20, 0.18, 275.00);
    this.playTone(146.83, 'triangle', 0.22, 0.18, 0.18);

    // 3. Falling resignation (Db4 277Hz -> 255Hz)
    this.playTone(277.18, 'sawtooth', 0.24, 0.22, 0.36, 255.00);
    this.playTone(138.59, 'triangle', 0.24, 0.20, 0.36);

    // 4. Low resonant Game Over defeat thud (C4 261Hz sliding down into low G2 98Hz)
    this.playTone(261.63, 'sawtooth', 0.65, 0.25, 0.56, 130.00);
    this.playTone(98.00, 'triangle', 0.75, 0.30, 0.58, 65.00);
  }

  playPvpLoss() {
    if (!this.enabled) return;
    // Decisive 2-player showdown duel finish chord:
    this.playTone(440.00, 'triangle', 0.16, 0.22, 0);
    this.playTone(554.37, 'sine', 0.16, 0.20, 0.10);
    this.playTone(659.25, 'triangle', 0.22, 0.24, 0.22);
    // Powerful final strike resolving with split victory/loss chord
    this.playTone(880.00, 'triangle', 0.40, 0.24, 0.35);
    this.playTone(220.00, 'sawtooth', 0.45, 0.22, 0.35, 110.00);
  }

  playTie() {
    if (!this.enabled) return;
    // Gentle descending neutral triad
    this.playTone(440, 'sine', 0.18, 0.18, 0);
    this.playTone(370, 'sine', 0.18, 0.18, 0.1);
    this.playTone(330, 'sine', 0.28, 0.18, 0.2);
  }

  playClick() {
    this.playTone(800, 'sine', 0.05, 0.08);
  }

  playError() {
    this.playTone(180, 'sawtooth', 0.12, 0.15);
  }

  play(type = 'click') {
    if (type === 'click') {
      this.playClick();
    } else if (type === 'error') {
      this.playError();
    } else if (type === 'win') {
      this.playWin();
    } else if (type === 'loss') {
      this.playLoss();
    } else if (type === 'pvpLoss') {
      this.playPvpLoss();
    } else if (type === 'tie') {
      this.playTie();
    } else {
      this.playClick();
    }
  }
}

export const sound = new SoundSynthesizer();
