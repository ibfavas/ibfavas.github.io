/**
 * Procedural WebAudio synthesizer for Night Watch ambient monsoon rain & UI feedback.
 * Zero external audio assets; AudioContext starts strictly after user gesture.
 */

class NightWatchSoundEngine {
  private ctx: AudioContext | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private enabled = false;
  private ducked = false;
  private dawnLevel = 0;
  private dawnChirpPlayed = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        this.ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startRainLoop() {
    const ctx = this.ensureContext();
    if (!ctx || this.rainSource) return;

    try {
      const sampleRate = ctx.sampleRate;
      const len = sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown/pink slope for warm rain texture
        lastOut = (lastOut + 0.04 * white) / 1.04;
        data[i] = lastOut * 2.8 + white * 0.14;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 1150;
      bandpass.Q.value = 0.65;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2600;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      source.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainSource = source;
      this.rainGain = gain;
      this.updateRainGain();
    } catch {
      // Ignore WebAudio restrictions cleanly.
    }
  }

  private updateRainGain() {
    if (!this.ctx || !this.rainGain) return;
    // Rain eases off completely as dawn breaks (0 -> 0.32 progress)
    const rainAtten = Math.max(0, 1 - this.dawnLevel / 0.32);
    const base = this.enabled ? 0.055 * rainAtten : 0;
    const target = this.ducked ? base * 0.35 : base;
    try {
      this.rainGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.rainGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.18);
    } catch {
      // Ignore gain scheduling errors.
    }
  }

  public setEnabled(next: boolean, fromUserGesture = false) {
    this.enabled = next;
    if (next && fromUserGesture) {
      this.startRainLoop();
    }
    this.updateRainGain();
  }

  public unlockFromGesture() {
    if (!this.enabled) return;
    if (!this.rainSource) {
      this.startRainLoop();
    } else if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  public setDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    this.updateRainGain();
  }

  public setDawnLevel(dawn: number) {
    this.dawnLevel = Math.max(0, Math.min(1, dawn));
    this.updateRainGain();
    if (this.dawnLevel < 0.1) {
      this.dawnChirpPlayed = false;
    } else if (this.enabled && !this.dawnChirpPlayed && this.dawnLevel >= 0.45) {
      this.dawnChirpPlayed = true;
      this.playDawnChirp(0);
    }
  }

  public playTick(kind: 'hover' | 'open' = 'open') {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(kind === 'hover' ? 760 : 620, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'hover' ? 540 : 420, now + 0.025);
      gain.gain.setValueAtTime(kind === 'hover' ? 0.015 : 0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch {
      // Ignore.
    }
  }

  public playStampThock() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.085);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Ignore.
    }
  }

  public playDawnChirp(variant = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const baseHz = variant % 2 === 0 ? 1820 : 1480;
      const peakHz = variant % 2 === 0 ? 2560 : 2120;
      const endHz = variant % 2 === 0 ? 1980 : 1680;
      const notes = [0, 0.13];
      notes.forEach((offset, idx) => {
        const start = now + offset;
        const dur = idx === 0 ? 0.085 : 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(baseHz, start);
        osc.frequency.exponentialRampToValueAtTime(peakHz + idx * 140, start + dur * 0.55);
        osc.frequency.exponentialRampToValueAtTime(endHz, start + dur);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.022, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    } catch {
      // Ignore.
    }
  }
}

export const soundEngine = new NightWatchSoundEngine();
