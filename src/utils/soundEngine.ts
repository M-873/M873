// Web Audio API synthesizer for robotic UI clicks and subtle ambient background music

const STORAGE_KEY = 'm873_audio_enabled';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmNodes: AudioNode[] = [];
  private bgmInterval: number | null = null;
  private enabled: boolean = true;
  private bgmRunning: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        this.enabled = saved === 'true';
      }
    } catch {
      this.enabled = true;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 1 : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // ignore storage errors
    }

    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(next ? 1 : 0, now, 0.05);
    }

    if (next && !this.bgmRunning) {
      this.startAmbientMusic();
    }
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) {
      this.playClick();
    }
    return next;
  }

  // Crisp Nothing-OS / Robotic tactile click sound
  public playClick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Primary crisp mechanical snap
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.038);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);

    // Subtle high-tech overtone tick
    const tick = ctx.createOscillator();
    const tickGain = ctx.createGain();
    tick.type = 'sine';
    tick.frequency.setValueAtTime(2100, now);
    tickGain.gain.setValueAtTime(0.04, now);
    tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    tick.connect(tickGain);
    tickGain.connect(this.masterGain);
    tick.start(now);
    tick.stop(now + 0.02);
  }

  // Soft futuristic ambient pad + gentle pulse
  public startAmbientMusic(): void {
    if (!this.enabled || this.bgmRunning) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.bgmRunning = true;
    const now = ctx.currentTime;

    const bgmGain = ctx.createGain();
    bgmGain.gain.setValueAtTime(0.0001, now);
    bgmGain.gain.linearRampToValueAtTime(0.045, now + 2.0);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    filter.Q.setValueAtTime(1.2, now);

    bgmGain.connect(filter);
    filter.connect(this.masterGain);
    this.bgmGain = bgmGain;

    // Deep warm cybernetic drone (A1 + E2 + B2)
    const droneFreqs = [55, 82.41, 123.47];
    droneFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      oscGain.gain.setValueAtTime(idx === 0 ? 0.55 : 0.25, now);
      osc.connect(oscGain);
      oscGain.connect(bgmGain);
      osc.start(now);
      this.bgmNodes.push(osc, oscGain);
    });

    // Gentle robotic arpeggio pulse every 2.4s
    const notes = [220, 277.18, 329.63, 440, 329.63];
    let step = 0;
    this.bgmInterval = window.setInterval(() => {
      if (!this.enabled || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const note = notes[step % notes.length];
      step++;

      const pulseOsc = this.ctx.createOscillator();
      const pulseGain = this.ctx.createGain();
      pulseOsc.type = 'sine';
      pulseOsc.frequency.setValueAtTime(note, t);

      pulseGain.gain.setValueAtTime(0.0001, t);
      pulseGain.gain.linearRampToValueAtTime(0.018, t + 0.15);
      pulseGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);

      pulseOsc.connect(pulseGain);
      pulseGain.connect(this.masterGain);
      pulseOsc.start(t);
      pulseOsc.stop(t + 1.9);
    }, 2400);
  }

  public stopAmbientMusic(): void {
    this.bgmRunning = false;
    if (this.bgmInterval !== null) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.bgmNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore cleanup errors
      }
    });
    this.bgmNodes = [];
    if (this.bgmGain) {
      this.bgmGain.disconnect();
      this.bgmGain = null;
    }
  }
}

export const soundEngine = new SoundEngine();
