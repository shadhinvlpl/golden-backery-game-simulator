/**
 * Procedural Web Audio synthesizer for Golden Bakery.
 * Zero external audio assets — all feedback sounds & ambience synthesized locally.
 */
export class BakeryAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private ambienceGain: GainNode | null = null;
  private ambienceStarted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ambienceGain && this.ctx) {
      const target = muted ? 0.0001 : 0.022;
      this.ambienceGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.startAmbience();
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  /** Soft filtered noise + warm low hum simulating a cozy busy bakery interior */
  private startAmbience(): void {
    if (this.ambienceStarted || !this.ctx) return;
    this.ambienceStarted = true;
    const ctx = this.ctx;

    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 2;
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // Soft brown-ish noise for warm air & gentle distant oven hum
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 2.2;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0.0001 : 0.022;
    this.ambienceGain = gain;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(duration: number, freq: number, volume: number, q = 1.4): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playCoin(): void {
    // Classic warm cash register ka-ching!
    this.playTone(987.77, 1046.5, 0.09, 'triangle', 0.14, 0);
    this.playTone(1318.51, 1396.91, 0.26, 'sine', 0.16, 0.07);
    this.playTone(1975.53, 1975.53, 0.22, 'sine', 0.07, 0.09);
  }

  /** Soft brass entrance door bell chime when walk-in customers enter */
  public playDoorBell(): void {
    this.playTone(1568, 1568, 0.28, 'sine', 0.055, 0);
    this.playTone(1174.66, 1174.66, 0.36, 'sine', 0.05, 0.14);
  }

  /** Crisp cold-drinks fridge suction pop + faint chilled air puff */
  public playFridgePop(): void {
    this.playTone(190, 95, 0.08, 'triangle', 0.11, 0);
    this.playNoiseBurst(0.09, 2600, 0.055, 2.2);
  }

  public playClick(): void {
    this.playTone(520, 410, 0.055, 'triangle', 0.06);
  }

  public playStartAction(): void {
    this.playTone(330, 440, 0.09, 'triangle', 0.09, 0);
    this.playTone(440, 523.25, 0.11, 'sine', 0.08, 0.05);
  }

  public playOvenDing(): void {
    this.playTone(1046.5, 1046.5, 0.36, 'sine', 0.14, 0);
    this.playTone(2093, 2093, 0.28, 'sine', 0.06, 0);
  }

  public playFrost(): void {
    this.playTone(460, 690, 0.12, 'sine', 0.09, 0);
    this.playTone(690, 880, 0.12, 'triangle', 0.06, 0.06);
  }

  public playHatch(): void {
    this.playTone(240, 180, 0.09, 'triangle', 0.09, 0);
    this.playTone(620, 740, 0.1, 'sine', 0.07, 0.05);
  }

  /** Subtle cloth wipe / broom sweep paired with gentle ceramic clink */
  public playPlateClear(): void {
    this.playNoiseBurst(0.14, 1500, 0.04, 1.2);
    this.playTone(1480, 1200, 0.07, 'sine', 0.06, 0.03);
    this.playTone(1760, 1680, 0.12, 'sine', 0.06, 0.08);
  }

  public playRestock(): void {
    this.playTone(392, 523.25, 0.08, 'triangle', 0.09, 0);
    this.playTone(523.25, 659.25, 0.12, 'triangle', 0.08, 0.06);
  }

  public playWarning(): void {
    this.playTone(220, 175, 0.14, 'sawtooth', 0.05, 0);
  }

  public playMiss(): void {
    this.playTone(280, 190, 0.18, 'triangle', 0.09, 0);
    this.playTone(190, 130, 0.22, 'triangle', 0.07, 0.1);
  }

  public playUpgrade(): void {
    this.playTone(523.25, 523.25, 0.1, 'triangle', 0.11, 0);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.11, 0.08);
    this.playTone(783.99, 783.99, 0.12, 'triangle', 0.12, 0.16);
    this.playTone(1046.5, 1046.5, 0.28, 'sine', 0.14, 0.24);
  }

  public playDayEnd(): void {
    this.playTone(523.25, 523.25, 0.18, 'sine', 0.11, 0);
    this.playTone(659.25, 659.25, 0.18, 'sine', 0.11, 0.14);
    this.playTone(783.99, 783.99, 0.22, 'sine', 0.12, 0.28);
    this.playTone(1046.5, 1046.5, 0.48, 'triangle', 0.13, 0.42);
  }
}
