/**
 * Procedural Web Audio synthesizer + Asset-First local audio clip loader for Golden Bakery.
 * - Zero browser TTS (speechSynthesis) or robotic voice fallbacks.
 * - Loads real human Malayalam audio clips strictly from /audio/ (public/audio/).
 * - Exterior Soundbox loops strictly outdoors and fades/mutes to 0 immediately indoors.
 */
export type CustomerVoiceSlot = 'cake' | 'parcel' | 'snacks' | 'waiting' | 'paid';

export type AudioClipSlot =
  | 'soundbox'
  | 'mgr_ask_staff'
  | 'staff_ok'
  | 'mgr_ask_food'
  | 'cust_paid'
  | 'cust_cake'
  | 'cust_parcel'
  | 'cust_snacks'
  | 'cust_waiting';

const CLIP_PATHS: Record<AudioClipSlot, string> = {
  soundbox: '/audio/soundbox_promo.mp3',
  mgr_ask_staff: '/audio/mgr_ask_staff.mp3',
  staff_ok: '/audio/staff_ok_1.mp3',
  mgr_ask_food: '/audio/mgr_ask_food.mp3',
  cust_paid: '/audio/cust_thanks_1.mp3',
  cust_cake: '/audio/cust_cake_1.mp3',
  cust_parcel: '/audio/cust_parcel_1.mp3',
  cust_snacks: '/audio/cust_snacks_1.mp3',
  cust_waiting: '/audio/cust_waiting_1.mp3',
};

const CLIP_ORDER: ReadonlyArray<AudioClipSlot> = [
  'soundbox',
  'mgr_ask_staff',
  'staff_ok',
  'mgr_ask_food',
  'cust_paid',
  'cust_cake',
  'cust_parcel',
  'cust_snacks',
  'cust_waiting',
];

const CUSTOMER_SLOT_MAP: Record<CustomerVoiceSlot, AudioClipSlot> = {
  cake: 'cust_cake',
  parcel: 'cust_parcel',
  snacks: 'cust_snacks',
  waiting: 'cust_waiting',
  paid: 'cust_paid',
};

const CAFE_CHORDS: ReadonlyArray<{ bass: number; chord: [number, number, number] }> = [
  // Cmaj7 -> G6 -> Am7 -> Fmaj7 -> Dm7 -> G7 -> Cmaj7 -> G7sus4 (warm breezy café loop)
  { bass: 130.81, chord: [261.63, 329.63, 392.0] },
  { bass: 196.0, chord: [293.66, 392.0, 493.88] },
  { bass: 110.0, chord: [261.63, 329.63, 440.0] },
  { bass: 174.61, chord: [261.63, 349.23, 440.0] },
  { bass: 146.83, chord: [261.63, 349.23, 440.0] },
  { bass: 196.0, chord: [293.66, 349.23, 493.88] },
  { bass: 130.81, chord: [261.63, 329.63, 493.88] },
  { bass: 196.0, chord: [261.63, 329.63, 392.0] },
];

// Cheerful 32-step café melody (null = gentle rest) in Hz
const CAFE_MELODY: ReadonlyArray<number | null> = [
  523.25, 659.25, 783.99, null, 659.25, 783.99, 880.0, null,
  783.99, 659.25, 587.33, null, 587.33, 659.25, 783.99, null,
  659.25, 523.25, 587.33, 659.25, 698.46, 659.25, 587.33, 523.25,
  587.33, null, 659.25, 587.33, 523.25, null, 392.0, null,
];

export class BakeryAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private soundboxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceStarted = false;
  private muted = false;
  private volume = 0.75;
  private voiceEnabled = true;

  // Asset-first local clip cache (null = confirmed missing/unplayable)
  private clipRawBytes = new Map<AudioClipSlot, ArrayBuffer | null>();
  private clipBuffers = new Map<AudioClipSlot, AudioBuffer | null>();
  private clipLoading = new Set<AudioClipSlot>();
  private clipDecoding = new Set<AudioClipSlot>();
  private probeStarted = false;

  // Active voice sources for overlap control & clean fade/stop
  private soundboxSource: AudioBufferSourceNode | null = null;
  private activeCustomerSource: AudioBufferSourceNode | null = null;
  private activeStaffSource: AudioBufferSourceNode | null = null;
  private activeSequenceKind: 'staff' | 'customer' | null = null;
  private lastCustomerVoiceAt = 0;
  private lastStaffVoiceAt = 0;
  private lastSoundboxProx = 0;

  // Background café melody lookahead sequencer
  private musicActive = false;
  private musicTimerId: number | null = null;
  private musicStep = 0;
  private nextNoteTime = 0;

  private updateMasterGain(immediate = false): void {
    if (!this.masterGain || !this.ctx) return;
    const effective = this.muted || this.volume <= 0.005 ? 0.0001 : this.volume;
    if (immediate) {
      this.masterGain.gain.setValueAtTime(effective, this.ctx.currentTime);
    } else {
      this.masterGain.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.06);
    }
  }

  private stopSource(src: AudioBufferSourceNode | null): void {
    if (!src) return;
    try {
      src.onended = null;
      src.stop();
      src.disconnect();
    } catch {
      // Source may already have ended
    }
  }

  private stopAllVoices(): void {
    this.stopSource(this.soundboxSource);
    this.soundboxSource = null;
    this.stopSource(this.activeCustomerSource);
    this.activeCustomerSource = null;
    this.stopSource(this.activeStaffSource);
    this.activeStaffSource = null;
    this.activeSequenceKind = null;
    if (this.soundboxGain && this.ctx) {
      this.soundboxGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.soundboxGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }

  private decodeClip(slot: AudioClipSlot): void {
    if (this.clipBuffers.has(slot) || this.clipDecoding.has(slot)) return;
    const ctx = this.ctx;
    const raw = this.clipRawBytes.get(slot);
    if (!ctx || !raw) return;
    this.clipDecoding.add(slot);
    ctx
      .decodeAudioData(raw.slice(0))
      .then((buf) => {
        this.clipBuffers.set(slot, buf);
      })
      .catch(() => {
        this.clipBuffers.set(slot, null);
      })
      .finally(() => {
        this.clipDecoding.delete(slot);
      });
  }

  private loadClip(slot: AudioClipSlot): void {
    if (this.clipRawBytes.has(slot) || this.clipLoading.has(slot)) {
      if (this.clipRawBytes.get(slot) && this.ctx) this.decodeClip(slot);
      return;
    }
    this.clipLoading.add(slot);
    const url = CLIP_PATHS[slot];
    fetch(url, { cache: 'default' })
      .then(async (res) => {
        if (!res.ok) {
          this.clipRawBytes.set(slot, null);
          this.clipBuffers.set(slot, null);
          return;
        }
        const ct = (res.headers.get('content-type') ?? '').toLowerCase();
        // Vite SPA fallback serves index.html (text/html) with HTTP 200 for missing files
        if (ct.includes('text/html') || ct.includes('application/json')) {
          this.clipRawBytes.set(slot, null);
          this.clipBuffers.set(slot, null);
          return;
        }
        const arr = await res.arrayBuffer();
        if (arr.byteLength < 64) {
          this.clipRawBytes.set(slot, null);
          this.clipBuffers.set(slot, null);
          return;
        }
        this.clipRawBytes.set(slot, arr);
        if (this.ctx) {
          this.decodeClip(slot);
        }
      })
      .catch(() => {
        this.clipRawBytes.set(slot, null);
        this.clipBuffers.set(slot, null);
      })
      .finally(() => {
        this.clipLoading.delete(slot);
      });
  }

  public probeLocalClips(): void {
    if (this.probeStarted) {
      if (this.ctx) {
        CLIP_ORDER.forEach((slot) => this.decodeClip(slot));
      }
      return;
    }
    this.probeStarted = true;
    CLIP_ORDER.forEach((slot) => this.loadClip(slot));
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.updateMasterGain(false);
    if (muted) this.stopAllVoices();
    this.syncMusicScheduler();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.75));
    this.volume = clamped;
    this.updateMasterGain(false);
    if (clamped <= 0.005) this.stopAllVoices();
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled) this.stopAllVoices();
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public setMusicActive(active: boolean): void {
    if (this.musicActive === active) return;
    this.musicActive = active;
    this.syncMusicScheduler();
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.updateMasterGain(true);
      this.masterGain.connect(this.ctx.destination);

      this.soundboxGain = this.ctx.createGain();
      this.soundboxGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.soundboxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.startAmbience();
    this.probeLocalClips();
    this.syncMusicScheduler();
  }

  public dispose(): void {
    this.musicActive = false;
    this.stopAllVoices();
    if (this.musicTimerId !== null) {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
    this.clipRawBytes.clear();
    this.clipBuffers.clear();
    this.clipLoading.clear();
    this.clipDecoding.clear();
    this.probeStarted = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.soundboxGain = null;
    this.ambienceGain = null;
    this.ambienceStarted = false;
  }

  private getCtx(): AudioContext | null {
    if (this.muted || this.volume <= 0.005) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  /** Soft filtered noise simulating warm bakery air & distant kitchen hum */
  private startAmbience(): void {
    if (this.ambienceStarted || !this.ctx || !this.masterGain) return;
    this.ambienceStarted = true;
    const ctx = this.ctx;

    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 2;
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 2.0;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    const gain = ctx.createGain();
    gain.gain.value = 0.018;
    this.ambienceGain = gain;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
  }

  private syncMusicScheduler(): void {
    const shouldPlay =
      this.musicActive && !this.muted && this.volume > 0.005 && Boolean(this.ctx) && Boolean(this.masterGain);
    if (!shouldPlay) {
      if (this.musicTimerId !== null) {
        window.clearInterval(this.musicTimerId);
        this.musicTimerId = null;
      }
      return;
    }
    if (this.musicTimerId !== null || !this.ctx) return;
    this.nextNoteTime = Math.max(this.ctx.currentTime + 0.05, this.nextNoteTime);
    this.musicTimerId = window.setInterval(this.scheduleMusicAhead, 160);
  }

  private scheduleMusicNote(
    freq: number,
    when: number,
    duration: number,
    type: OscillatorType,
    vol: number,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + duration + 0.02);
  }

  private scheduleMusicAhead = (): void => {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    if (!this.musicActive || this.muted || this.volume <= 0.005) return;

    const stepDur = 0.27; // Cheerful 111 BPM eighth-note café groove
    while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
      const step = this.musicStep % CAFE_MELODY.length;
      const bar = Math.floor(step / 4) % CAFE_CHORDS.length;
      const ch = CAFE_CHORDS[bar];

      // Gentle warm bass root on every 4th step (downbeat)
      if (step % 4 === 0) {
        this.scheduleMusicNote(ch.bass, this.nextNoteTime, 0.52, 'sine', 0.042);
      }
      // Soft Rhodes chord arpeggio accompaniment on off-beats
      if (step % 2 === 1) {
        const arpFreq = ch.chord[(step >> 1) % ch.chord.length];
        this.scheduleMusicNote(arpFreq, this.nextNoteTime, 0.34, 'triangle', 0.016);
      }
      // Cheerful café acoustic bell/marimba melody
      const melFreq = CAFE_MELODY[step];
      if (melFreq !== null) {
        this.scheduleMusicNote(melFreq, this.nextNoteTime, 0.28, 'sine', 0.028);
        this.scheduleMusicNote(melFreq * 2, this.nextNoteTime, 0.14, 'sine', 0.007);
      }

      this.nextNoteTime += stepDur;
      this.musicStep = (this.musicStep + 1) % CAFE_MELODY.length;
    }
  };

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const ctx = this.getCtx();
    if (!ctx || !this.masterGain) return;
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
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(duration: number, freq: number, volume: number, q = 1.4, delay = 0): void {
    const ctx = this.getCtx();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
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
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.008, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  /** Crisp mechanical cash register drawer pop + warm dual bell chime */
  public playCoin(): void {
    this.playNoiseBurst(0.045, 2200, 0.055, 1.8, 0);
    this.playTone(987.77, 1046.5, 0.09, 'triangle', 0.14, 0);
    this.playTone(1318.51, 1396.91, 0.28, 'sine', 0.17, 0.06);
    this.playTone(1975.53, 1975.53, 0.22, 'sine', 0.075, 0.08);
  }

  /** Gentle single digital timer beep when starting an oven/batch or pre-finish tick */
  public playOvenBeep(): void {
    this.playTone(1480, 1480, 0.075, 'sine', 0.075, 0);
  }

  /** Clear dual-tone commercial bakery oven finished beep + bell shimmer */
  public playOvenDing(): void {
    this.playTone(1318.51, 1318.51, 0.11, 'sine', 0.13, 0);
    this.playTone(1567.98, 1567.98, 0.24, 'sine', 0.14, 0.12);
    this.playTone(2637.02, 2637.02, 0.18, 'sine', 0.045, 0.12);
  }

  /** Soft natural heel/sole tap synced to manager walking stride */
  public playFootstep(onKitchenTile: boolean): void {
    const baseFreq = onKitchenTile ? 175 : 122;
    const bandFreq = onKitchenTile ? 1350 : 760;
    this.playTone(baseFreq, baseFreq * 0.62, 0.045, 'sine', 0.032, 0);
    this.playNoiseBurst(0.035, bandFreq, onKitchenTile ? 0.022 : 0.016, 1.5, 0);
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

  /**
   * Loops /audio/soundbox_promo.mp3 strictly when outside the bakery walls.
   * Immediately fades/mutes to 0 and stops when inside the bakery or muted.
   */
  public updateSoundboxLoop(proximityFactor: number): boolean {
    this.lastSoundboxProx = proximityFactor;
    const shouldPlay =
      !this.muted && this.voiceEnabled && this.volume > 0.005 && proximityFactor > 0.001;

    if (!shouldPlay) {
      if (this.soundboxGain && this.ctx) {
        this.soundboxGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.soundboxGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      }
      if (this.soundboxSource) {
        this.stopSource(this.soundboxSource);
        this.soundboxSource = null;
      }
      return false;
    }

    const ctx = this.getCtx();
    if (!ctx || !this.soundboxGain) return false;

    const targetGain = Math.max(0, Math.min(1, proximityFactor)) * 0.85;
    this.soundboxGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.08);

    if (this.soundboxSource) return true;

    if (!this.clipBuffers.has('soundbox')) {
      this.loadClip('soundbox');
      return false;
    }
    const buf = this.clipBuffers.get('soundbox');
    if (!buf) return false;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.soundboxGain);
    src.onended = () => {
      if (this.soundboxSource === src) this.soundboxSource = null;
      try {
        src.disconnect();
      } catch {
        // Ignore
      }
    };
    this.soundboxSource = src;
    src.start(0);
    return true;
  }

  public isSoundboxPlaying(): boolean {
    return this.soundboxSource !== null && this.lastSoundboxProx > 0.001;
  }

  /** Helper: play a clip once on the master bus and call `onEnded` strictly when finished. */
  private playSingleVoiceClip(
    slot: AudioClipSlot,
    gainLevel: number,
    assignRef: (src: AudioBufferSourceNode | null) => void,
    onEnded?: () => void,
  ): boolean {
    const ctx = this.getCtx();
    if (!ctx || !this.masterGain) return false;
    if (!this.clipBuffers.has(slot)) {
      this.loadClip(slot);
      return false;
    }
    const buf = this.clipBuffers.get(slot);
    if (!buf) return false;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.05, Math.min(1, gainLevel)), ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(gain);
    gain.connect(this.masterGain);
    src.onended = () => {
      assignRef(null);
      try {
        src.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
      if (!this.muted && this.voiceEnabled && this.volume > 0.005) {
        onEnded?.();
      }
    };
    assignRef(src);
    src.start(0);
    return true;
  }

  /**
   * Manager → Staff dialogue sequence:
   * Plays /audio/mgr_ask_staff.mp3 first, then /audio/staff_ok_1.mp3 immediately onended.
   */
  public playManagerToStaff(distanceFactor: number, force = false): boolean {
    if (this.muted || !this.voiceEnabled || this.volume <= 0.005 || distanceFactor <= 0.01) {
      return false;
    }
    const now = performance.now();
    if (!force && now - this.lastStaffVoiceAt < 7500) return false;
    if (this.activeSequenceKind || this.activeStaffSource || this.activeCustomerSource) {
      return false;
    }

    const vol = Math.min(1, distanceFactor * 0.9);
    const hasAsk = Boolean(this.clipBuffers.get('mgr_ask_staff'));
    const hasReply = Boolean(this.clipBuffers.get('staff_ok'));
    if (!hasAsk && !hasReply) {
      this.loadClip('mgr_ask_staff');
      this.loadClip('staff_ok');
      return false;
    }

    this.activeSequenceKind = 'staff';
    this.lastStaffVoiceAt = now;

    if (hasAsk) {
      const ok = this.playSingleVoiceClip(
        'mgr_ask_staff',
        vol,
        (s) => {
          this.activeStaffSource = s;
        },
        () => {
          const playedReply = this.playSingleVoiceClip(
            'staff_ok',
            vol,
            (s) => {
              this.activeStaffSource = s;
            },
            () => {
              if (this.activeSequenceKind === 'staff') this.activeSequenceKind = null;
            },
          );
          if (!playedReply && this.activeSequenceKind === 'staff') {
            this.activeSequenceKind = null;
          }
        },
      );
      if (!ok) {
        this.activeSequenceKind = null;
        return false;
      }
      return true;
    }

    // Fallback if only reply MP3 exists on disk
    const ok = this.playSingleVoiceClip(
      'staff_ok',
      vol,
      (s) => {
        this.activeStaffSource = s;
      },
      () => {
        if (this.activeSequenceKind === 'staff') this.activeSequenceKind = null;
      },
    );
    if (!ok) this.activeSequenceKind = null;
    return ok;
  }

  /**
   * Manager → Customer dining table dialogue sequence:
   * Plays /audio/mgr_ask_food.mp3 first, then /audio/cust_thanks_1.mp3 immediately onended.
   */
  public playManagerToCustomer(distanceFactor: number, force = false): boolean {
    if (this.muted || !this.voiceEnabled || this.volume <= 0.005 || distanceFactor <= 0.01) {
      return false;
    }
    const now = performance.now();
    if (!force && now - this.lastCustomerVoiceAt < 4000) return false;
    if (this.activeSequenceKind || this.activeCustomerSource || this.activeStaffSource) {
      return false;
    }

    const vol = Math.min(1, distanceFactor * 0.92);
    const hasAsk = Boolean(this.clipBuffers.get('mgr_ask_food'));
    const hasReply = Boolean(this.clipBuffers.get('cust_paid'));
    if (!hasAsk && !hasReply) {
      this.loadClip('mgr_ask_food');
      this.loadClip('cust_paid');
      return false;
    }

    this.activeSequenceKind = 'customer';
    this.lastCustomerVoiceAt = now;

    if (hasAsk) {
      const ok = this.playSingleVoiceClip(
        'mgr_ask_food',
        vol,
        (s) => {
          this.activeCustomerSource = s;
        },
        () => {
          const playedReply = this.playSingleVoiceClip(
            'cust_paid',
            vol,
            (s) => {
              this.activeCustomerSource = s;
            },
            () => {
              if (this.activeSequenceKind === 'customer') this.activeSequenceKind = null;
            },
          );
          if (!playedReply && this.activeSequenceKind === 'customer') {
            this.activeSequenceKind = null;
          }
        },
      );
      if (!ok) {
        this.activeSequenceKind = null;
        return false;
      }
      return true;
    }

    const ok = this.playSingleVoiceClip(
      'cust_paid',
      vol,
      (s) => {
        this.activeCustomerSource = s;
      },
      () => {
        if (this.activeSequenceKind === 'customer') this.activeSequenceKind = null;
      },
    );
    if (!ok) this.activeSequenceKind = null;
    return ok;
  }

  /**
   * Strict close-range customer human voice clip loaded from /audio/cust_*.mp3.
   * No TTS and no robotic chime fallbacks; missing files are skipped silently.
   */
  public playCustomerVoice(slot: CustomerVoiceSlot, distanceFactor: number): boolean {
    if (this.muted || !this.voiceEnabled || this.volume <= 0.005 || distanceFactor <= 0.01) {
      return false;
    }
    const now = performance.now();
    if (
      now - this.lastCustomerVoiceAt < 2800 ||
      this.activeSequenceKind ||
      this.activeCustomerSource ||
      this.activeStaffSource
    ) {
      return false;
    }
    const clipKey = CUSTOMER_SLOT_MAP[slot];
    const ok = this.playSingleVoiceClip(clipKey, Math.min(1, distanceFactor * 0.85), (s) => {
      this.activeCustomerSource = s;
    });
    if (ok) this.lastCustomerVoiceAt = now;
    return ok;
  }

  /**
   * Strict close-range staff crew check-in clip (delegates to Manager → Staff sequence).
   */
  public playStaffCheckIn(distanceFactor: number): boolean {
    return this.playManagerToStaff(distanceFactor, false);
  }
}
