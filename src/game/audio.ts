/**
 * Procedural Web Audio synthesizer for Golden Bakery.
 * Zero external audio assets — all feedback sounds synthesized locally.
 */
export class BakeryAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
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

  public playCoin(): void {
    // Classic warm cash register ka-ching!
    this.playTone(987.77, 1046.5, 0.09, 'triangle', 0.14, 0);
    this.playTone(1318.51, 1396.91, 0.26, 'sine', 0.16, 0.07);
    this.playTone(1975.53, 1975.53, 0.22, 'sine', 0.07, 0.09);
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

  public playPlateClear(): void {
    this.playTone(1480, 1200, 0.07, 'sine', 0.07, 0);
    this.playTone(1760, 1680, 0.12, 'sine', 0.07, 0.05);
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
