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

  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.2, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime + delay;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(gainVal, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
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
    // Ascending major chord arpeggio: C5 -> E5 -> G5 -> C6
    const chord = [523.25, 659.25, 783.99, 1046.50];
    chord.forEach((freq, idx) => {
      this.playTone(freq, 'triangle', 0.28, 0.25, idx * 0.09);
    });
  }

  playLoss() {
    if (!this.enabled) return;
    // Dramatic descending minor defeat theme: F4 -> Eb4 -> Db4 -> C4 with low sorrowful resonance
    const tones = [
      { freq: 349.23, type: 'sawtooth', dur: 0.2, gain: 0.2, delay: 0 },
      { freq: 311.13, type: 'sawtooth', dur: 0.22, gain: 0.2, delay: 0.16 },
      { freq: 277.18, type: 'sawtooth', dur: 0.26, gain: 0.22, delay: 0.34 },
      { freq: 196.00, type: 'triangle', dur: 0.45, gain: 0.26, delay: 0.52 }
    ];
    tones.forEach(({ freq, type, dur, gain, delay }) => {
      this.playTone(freq, type, dur, gain, delay);
    });
  }

  playPvpLoss() {
    if (!this.enabled) return;
    // Dramatic 2-player showdown duel finish chord (minor third drop into power resonance)
    const tones = [
      { freq: 440.00, type: 'sine', dur: 0.15, gain: 0.2, delay: 0 },
      { freq: 523.25, type: 'sine', dur: 0.15, gain: 0.2, delay: 0.08 },
      { freq: 369.99, type: 'sawtooth', dur: 0.25, gain: 0.22, delay: 0.2 },
      { freq: 220.00, type: 'triangle', dur: 0.4, gain: 0.25, delay: 0.38 }
    ];
    tones.forEach(({ freq, type, dur, gain, delay }) => {
      this.playTone(freq, type, dur, gain, delay);
    });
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
