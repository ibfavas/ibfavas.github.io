// Single-track Night Watch ambient loop + subtle UI feedback; lazy-loads audio only after sound enable / gesture.

export type LoadedAudioFormat = 'ogg' | 'mp3' | null;

export interface SoundDebugState {
  enabled: boolean;
  ducked: boolean;
  dawnLevel: number;
  loadedFormat: LoadedAudioFormat;
  ctxState: AudioContextState | 'uninitialized';
  sourceAllocatedCount: number;
  activeGainNodeCount: number;
  targetGain: number;
  shelfGainDb: number;
}

const MUSIC_MASTER_GAIN = 0.18;
const DUCK_LINEAR_DB6 = Math.pow(10, -6 / 20); // ~0.5012 (-6 dB)
const DAWN_MAX_GAIN_BOOST = Math.pow(10, 2 / 20); // ~1.2589 (+2 dB max)
const DAWN_SHELF_HZ = 3200;
const DAWN_SHELF_MAX_DB = 2.5;
const FADE_IN_SECONDS = 2.0;
const FADE_OUT_SECONDS = 1.0;
const DUCK_RAMP_SECONDS = 0.38;
const DAWN_RAMP_SECONDS = 0.45;
const OGG_URL = '/audio/night-watch-theme.ogg';
const MP3_URL = '/audio/night-watch-theme.mp3';

function anchorAudioParam(param: AudioParam, now: number) {
  const withHold = param as AudioParam & { cancelAndHoldAtTime?: (t: number) => AudioParam };
  if (typeof withHold.cancelAndHoldAtTime === 'function') {
    withHold.cancelAndHoldAtTime(now);
    return;
  }
  const current = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(current, now);
}

function canAttemptOgg(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('audio');
    return probe.canPlayType('audio/ogg; codecs="vorbis"') !== '';
  } catch {
    return true;
  }
}

class NightWatchSoundEngine {
  private ctx: AudioContext | null = null;
  private musicSource: AudioBufferSourceNode | null = null;
  private musicShelf: BiquadFilterNode | null = null;
  private musicGain: GainNode | null = null;
  private loadPromise: Promise<AudioBuffer | null> | null = null;
  private loadedFormat: LoadedAudioFormat = null;
  private sourceAllocatedCount = 0;
  private visibilityBound = false;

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
      this.bindVisibilityListener();
    }
    if (this.ctx.state === 'suspended' && (typeof document === 'undefined' || !document.hidden)) {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private bindVisibilityListener() {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleVisibilityChange = () => {
    const ctx = this.ctx;
    if (!ctx) return;

    if (document.hidden) {
      if (this.musicGain && ctx.state === 'running') {
        try {
          const now = ctx.currentTime;
          anchorAudioParam(this.musicGain.gain, now);
          this.musicGain.gain.linearRampToValueAtTime(0, now + 0.06);
        } catch {
        }
      }
      if (ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
      return;
    }

    if (this.enabled) {
      void ctx
        .resume()
        .then(() => {
          this.applyMusicMix(0.6);
        })
        .catch(() => {});
    }
  };

  private computeTargetGain(): number {
    if (!this.enabled) return 0;
    const duckFactor = this.ducked ? DUCK_LINEAR_DB6 : 1;
    const dawnBoost = 1 + (DAWN_MAX_GAIN_BOOST - 1) * this.dawnLevel;
    return MUSIC_MASTER_GAIN * duckFactor * dawnBoost;
  }

  private computeShelfDb(): number {
    return DAWN_SHELF_MAX_DB * this.dawnLevel;
  }

  private applyMusicMix(rampSeconds: number) {
    if (!this.ctx || !this.musicGain || !this.musicShelf) return;
    const now = this.ctx.currentTime;
    const targetGain = this.computeTargetGain();
    const targetShelfDb = this.computeShelfDb();
    try {
      anchorAudioParam(this.musicGain.gain, now);
      this.musicGain.gain.linearRampToValueAtTime(targetGain, now + Math.max(0.02, rampSeconds));

      anchorAudioParam(this.musicShelf.gain, now);
      this.musicShelf.gain.linearRampToValueAtTime(targetShelfDb, now + Math.max(0.05, rampSeconds));
    } catch {
    }
  }

  private async decodeUrl(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const bytes = await res.arrayBuffer();
      return await ctx.decodeAudioData(bytes);
    } catch {
      return null;
    }
  }

  private async ensureMusicStarted() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.musicSource) {
      if (this.enabled && !document.hidden) {
        this.applyMusicMix(FADE_IN_SECONDS);
      }
      return;
    }

    if (!this.loadPromise) {
      this.loadPromise = (async () => {
        if (canAttemptOgg()) {
          const oggBuf = await this.decodeUrl(ctx, OGG_URL);
          if (oggBuf) {
            this.loadedFormat = 'ogg';
            return oggBuf;
          }
        }
        const mp3Buf = await this.decodeUrl(ctx, MP3_URL);
        if (mp3Buf) {
          this.loadedFormat = 'mp3';
          return mp3Buf;
        }
        return null;
      })();
    }

    const buffer = await this.loadPromise;
    if (!buffer || this.musicSource || !this.ctx) return;

    try {
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const shelf = this.ctx.createBiquadFilter();
      shelf.type = 'highshelf';
      shelf.frequency.value = DAWN_SHELF_HZ;
      shelf.gain.value = this.computeShelfDb();

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      source.connect(shelf);
      shelf.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(0);

      this.musicSource = source;
      this.musicShelf = shelf;
      this.musicGain = gain;
      this.sourceAllocatedCount += 1;

      if (this.enabled && !document.hidden) {
        this.applyMusicMix(FADE_IN_SECONDS);
      }
    } catch {
      this.loadPromise = null;
    }
  }

  public setEnabled(next: boolean, fromUserGesture = false) {
    const changed = this.enabled !== next;
    this.enabled = next;

    if (next && fromUserGesture) {
      void this.ensureMusicStarted();
    }

    if (this.musicSource && (changed || next)) {
      this.applyMusicMix(next ? FADE_IN_SECONDS : FADE_OUT_SECONDS);
    }
  }

  public unlockFromGesture() {
    if (!this.enabled) return;
    if (!this.musicSource) {
      void this.ensureMusicStarted();
      return;
    }
    if (this.ctx && this.ctx.state === 'suspended' && !document.hidden) {
      void this.ctx
        .resume()
        .then(() => {
          this.applyMusicMix(0.6);
        })
        .catch(() => {});
    }
  }

  public setDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.enabled && this.musicSource) {
      this.applyMusicMix(DUCK_RAMP_SECONDS);
    }
  }

  public setDawnLevel(dawn: number) {
    const clamped = Math.max(0, Math.min(1, dawn));
    const delta = Math.abs(clamped - this.dawnLevel);
    this.dawnLevel = clamped;
    if (this.enabled && this.musicSource && delta > 0.01) {
      this.applyMusicMix(DAWN_RAMP_SECONDS);
    }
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
    if (!ctx || ctx.state !== 'running') return;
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
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + 0.035);
    } catch {
    }
  }

  public playStampThock() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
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
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
    }
  }

  public playDawnChirp(variant = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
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
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    } catch {
    }
  }

  public getDebugState(): SoundDebugState {
    return {
      enabled: this.enabled,
      ducked: this.ducked,
      dawnLevel: this.dawnLevel,
      loadedFormat: this.loadedFormat,
      ctxState: this.ctx ? this.ctx.state : 'uninitialized',
      sourceAllocatedCount: this.sourceAllocatedCount,
      activeGainNodeCount: this.musicGain ? 1 : 0,
      targetGain: Number(this.computeTargetGain().toFixed(4)),
      shelfGainDb: Number(this.computeShelfDb().toFixed(2)),
    };
  }
}

export const soundEngine = new NightWatchSoundEngine();

if (typeof window !== 'undefined') {
  (window as unknown as { __nwSound?: () => SoundDebugState }).__nwSound = () =>
    soundEngine.getDebugState();
}
