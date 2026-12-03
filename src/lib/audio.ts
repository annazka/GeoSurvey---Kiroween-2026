// Synthesized Web Audio Engine for GeoSurvey World Tour
// Features:
// 1. Dynamic Background Music (Happy travel BGM -> Creepy -> Full Horror BGM + Silence Dread Drops)
// 2. 7 INSTANT, ULTRA-LOUD, Distinct Vocal-Formant Horror Screams (0ms attack!)
// 3. Psychological Horror FX (approaching footsteps, close eerie breath, ghostly hum, subliminal thud)

const BACKGROUND_MUSIC_GAIN = 2;

export type MusicMode = 'off' | 'happy' | 'creepy' | 'horror';

export type ScreamType =
  | 'asylum_shriek'
  | 'tv_banshee'
  | 'mirror_wail'
  | 'closet_roar'
  | 'corridor_screech'
  | 'finale_correct'
  | 'finale_wrong';

function makeDistortionCurve(amount = 450): Float32Array<ArrayBuffer> {
  const k = amount;
  const nSamples = 44100;
  const curve = new Float32Array(new ArrayBuffer(nSamples * 4));
  const deg = Math.PI / 180;
  for (let i = 0; i < nSamples; i++) {
    const x = (i * 2) / nSamples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private silenceResumeTimer: ReturnType<typeof setTimeout> | null = null;
  private currentMusicMode: MusicMode = 'off';
  private silencedForDread = false;
  private preDreadVolume = 0;
  private musicStep = 0;
  private enabled = true;

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (this.musicGain) this.musicGain.gain.value = on ? BACKGROUND_MUSIC_GAIN : 0;
    if (!on) {
      this.stopAmbience();
      this.stopMusicLoop();
    } else if (this.currentMusicMode !== 'off') {
      this.startMusicLoop(this.currentMusicMode);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.enabled ? BACKGROUND_MUSIC_GAIN : 0;
    this.musicGain.connect(this.ctx.destination);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 185;
    this.droneGain.connect(filter);
    filter.connect(this.ctx.destination);

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sawtooth';
    this.droneOsc1.frequency.value = 44;
    this.droneOsc1.connect(this.droneGain);
    this.droneOsc1.start();

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.value = 66.5;
    this.droneOsc2.connect(this.droneGain);
    this.droneOsc2.start();
  }

  public async resumeAudio(): Promise<boolean> {
    if (!this.enabled) return false;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    return this.enabled && ctx.state === 'running';
  }

  public stopAmbience() {
    if (this.silenceResumeTimer) {
      clearTimeout(this.silenceResumeTimer);
      this.silenceResumeTimer = null;
    }
    this.silencedForDread = false;
    this.preDreadVolume = 0;
    if (this.ctx && this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    }
    this.stopHeartbeat();
    this.stopMusicLoop();
  }

  // Psychological horror: abruptly cuts BGM & drone into vacuum silence for durationMs
  public dropToSilence(durationMs = 3400) {
    if (!this.ctx || !this.droneGain || !this.enabled) return;
    if (this.silenceResumeTimer) clearTimeout(this.silenceResumeTimer);

    const prevVol = this.silencedForDread ? this.preDreadVolume : this.droneGain.gain.value;
    this.preDreadVolume = prevVol;
    this.silencedForDread = true;
    this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);

    this.silenceResumeTimer = setTimeout(() => {
      this.silencedForDread = false;
      if (this.ctx && this.droneGain && this.enabled && prevVol > 0.005) {
        this.droneGain.gain.setTargetAtTime(prevVol, this.ctx.currentTime, 0.5);
      }
      this.preDreadVolume = 0;
      this.silenceResumeTimer = null;
    }, durationMs);
  }

  public cancelDreadSilence() {
    if (this.silenceResumeTimer) {
      clearTimeout(this.silenceResumeTimer);
      this.silenceResumeTimer = null;
    }
    if (!this.silencedForDread) return;

    this.silencedForDread = false;
    const restoreVolume = this.preDreadVolume;
    this.preDreadVolume = 0;
    if (this.ctx && this.droneGain && this.enabled && restoreVolume > 0.005) {
      this.droneGain.gain.setTargetAtTime(restoreVolume, this.ctx.currentTime, 0.35);
    }
  }

  public setHauntAmbience(level: number, active: boolean) {
    if (!this.ctx || !this.droneGain || !this.droneOsc1 || !this.droneOsc2) return;
    const now = this.ctx.currentTime;

    if (!this.enabled || !active) {
      this.droneGain.gain.setTargetAtTime(0, now, 0.2);
      this.stopHeartbeat();
      this.setMusicMode('off');
      return;
    }

    if (level === 0) {
      this.droneGain.gain.setTargetAtTime(0, now, 0.25);
      this.stopHeartbeat();
      this.setMusicMode('happy');
      return;
    }

    const volumes = [0, 0.02, 0.048, 0.075, 0.11];
    const freqs = [55, 51, 45, 39.5, 34.5];
    const clamped = Math.min(4, Math.max(0, level));

    if (!this.silencedForDread) {
      this.droneGain.gain.setTargetAtTime(volumes[clamped], now, 0.45);
    }
    this.droneOsc1.frequency.setTargetAtTime(freqs[clamped], now, 0.5);
    this.droneOsc2.frequency.setTargetAtTime(freqs[clamped] * 1.498, now, 0.5);

    if (clamped >= 3) {
      this.setMusicMode('horror');
    } else {
      this.setMusicMode('creepy');
    }

    if (clamped >= 4) {
      this.startHeartbeat(730);
    } else if (clamped === 3) {
      this.startHeartbeat(1080);
    } else {
      this.stopHeartbeat();
    }
  }

  // ==================== CONTINUOUS BACKGROUND MUSIC SEQUENCER ====================
  public setMusicMode(mode: MusicMode) {
    if (this.currentMusicMode === mode && (mode === 'off' || this.musicTimer !== null)) {
      return;
    }
    this.currentMusicMode = mode;
    this.stopMusicLoop();
    if (mode !== 'off' && this.enabled) {
      this.startMusicLoop(mode);
    }
  }

  private stopMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop(mode: Exclude<MusicMode, 'off'>) {
    this.stopMusicLoop();
    const musicGain = this.musicGain;
    if (!musicGain) return;
    this.musicStep = 0;

    if (mode === 'happy') {
      const melody = [
        523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
        523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 0,
        587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
        440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
      ];
      const bassRoots = [130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 196.0];
      const padChords = [
        [261.63, 329.63, 392.0],
        [196.0, 246.94, 293.66],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
      ];

      this.musicTimer = setInterval(() => {
        if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
        const step = this.musicStep % melody.length;
        const now = this.ctx.currentTime;

        const note = melody[step];
        if (note > 0) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(note, now);
          g.gain.setValueAtTime(0.055, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(g);
          g.connect(musicGain);
          osc.start(now);
          osc.stop(now + 0.26);
        }

        if (step % 2 === 0) {
          const bassFreq = bassRoots[Math.floor(step / 4) % bassRoots.length];
          const bOsc = this.ctx.createOscillator();
          const bG = this.ctx.createGain();
          bOsc.type = 'sine';
          bOsc.frequency.setValueAtTime(bassFreq, now);
          bG.gain.setValueAtTime(step % 4 === 0 ? 0.065 : 0.035, now);
          bG.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
          bOsc.connect(bG);
          bG.connect(musicGain);
          bOsc.start(now);
          bOsc.stop(now + 0.34);
        }

        if (step % 8 === 0) {
          const chord = padChords[Math.floor(step / 8) % padChords.length];
          chord.forEach((f) => {
            if (!this.ctx) return;
            const pOsc = this.ctx.createOscillator();
            const pG = this.ctx.createGain();
            pOsc.type = 'sine';
            pOsc.frequency.setValueAtTime(f, now);
            pG.gain.setValueAtTime(0.001, now);
            pG.gain.linearRampToValueAtTime(0.018, now + 0.25);
            pG.gain.exponentialRampToValueAtTime(0.001, now + 1.75);
            pOsc.connect(pG);
            pG.connect(musicGain);
            pOsc.start(now);
            pOsc.stop(now + 1.8);
          });
        }

        this.musicStep++;
      }, 225);
      return;
    }

    if (mode === 'creepy') {
      const eerieNotes = [329.63, 0, 311.13, 0, 0, 293.66, 0, 246.94, 0, 233.08, 0, 0];
      this.musicTimer = setInterval(() => {
        if (!this.ctx || !this.enabled || this.silencedForDread || this.ctx.state !== 'running')
          return;
        const note = eerieNotes[this.musicStep % eerieNotes.length];
        const now = this.ctx.currentTime;
        if (note > 0) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(note * 0.992, now);
          osc.frequency.linearRampToValueAtTime(note * 0.975, now + 1.4);
          g.gain.setValueAtTime(0.04, now);
          g.gain.exponentialRampToValueAtTime(0.0008, now + 1.6);
          osc.connect(g);
          g.connect(musicGain);
          osc.start(now);
          osc.stop(now + 1.65);
        }
        this.musicStep++;
      }, 880);
      return;
    }

    // FULL HORROR BGM (Maps 4 & 5)
    const hauntedBox = [
      440, 0, 466.16, 0, 415.3, 0, 0, 311.13,
      329.63, 0, 0, 293.66, 277.18, 0, 0, 0,
    ];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || !this.enabled || this.silencedForDread || this.ctx.state !== 'running')
        return;
      const step = this.musicStep % hauntedBox.length;
      const now = this.ctx.currentTime;

      const note = hauntedBox[step];
      if (note > 0) {
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        overtone.type = 'triangle';
        const detune = 0.985 + Math.random() * 0.025;
        osc.frequency.setValueAtTime(note * detune, now);
        overtone.frequency.setValueAtTime(note * detune * 2.01, now);

        g.gain.setValueAtTime(0.042, now);
        g.gain.exponentialRampToValueAtTime(0.0007, now + 1.7);

        const og = this.ctx.createGain();
        og.gain.value = 0.25;

        osc.connect(g);
        overtone.connect(og);
        og.connect(g);
        g.connect(musicGain);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 1.75);
        overtone.stop(now + 1.75);
      }

      if (step % 8 === 0) {
        const freqs = step === 0 ? [110, 116.54, 155.56] : [98, 103.83, 138.59];
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(360, now);
        bp.frequency.linearRampToValueAtTime(720, now + 3.2);
        bp.Q.value = 2.5;
        bp.connect(musicGain);

        freqs.forEach((f) => {
          if (!this.ctx) return;
          const sOsc = this.ctx.createOscillator();
          const sG = this.ctx.createGain();
          sOsc.type = 'sawtooth';
          sOsc.frequency.setValueAtTime(f, now);
          sOsc.frequency.linearRampToValueAtTime(f * 0.96, now + 4.2);
          sG.gain.setValueAtTime(0.0008, now);
          sG.gain.linearRampToValueAtTime(0.024, now + 1.8);
          sG.gain.exponentialRampToValueAtTime(0.0008, now + 4.3);
          sOsc.connect(sG);
          sG.connect(bp);
          sOsc.start(now);
          sOsc.stop(now + 4.4);
        });
      }

      this.musicStep++;
    }, 640);
  }

  private startHeartbeat(intervalMs: number) {
    this.stopHeartbeat();
    if (!this.enabled) return;
    this.heartbeatTimer = setInterval(() => {
      if (!this.enabled || this.silencedForDread) return;
      this.playThump(58, 0.16);
      setTimeout(() => this.playThump(45, 0.11), 170);
    }, intervalMs);
  }

  public stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private playThump(freq: number, vol: number) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + 0.18);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // ==================== PSYCHOLOGICAL HORROR FX ====================
  // 1. Cold exhaling breath right behind the player's ear
  public playEerieBreath() {
    if (!this.ctx || !this.enabled) return;
    const dur = 1.35;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.sin(t * Math.PI) * (1 - t * 0.35);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, this.ctx.currentTime);
    bp.frequency.exponentialRampToValueAtTime(420, this.ctx.currentTime + dur);
    bp.Q.value = 3.6;

    const g = this.ctx.createGain();
    g.gain.value = 0.22;
    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start();
  }

  // 2. Four slow wooden footsteps approaching closer, then stopping dead behind you
  public playApproachingFootsteps() {
    if (!this.ctx || !this.enabled) return;
    [0, 520, 1020, 1490].forEach((delayMs, idx) => {
      setTimeout(() => {
        if (!this.ctx || !this.enabled) return;
        const now = this.ctx.currentTime;
        const vol = 0.08 + idx * 0.07;

        // Heavy heel thud
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110 - idx * 6, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);

        // Creaking wood plank squeak
        const creak = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        creak.type = 'sawtooth';
        creak.frequency.setValueAtTime(280 + idx * 25, now + 0.04);
        creak.frequency.linearRampToValueAtTime(195, now + 0.18);
        cg.gain.setValueAtTime(vol * 0.16, now + 0.04);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        creak.connect(cg);
        cg.connect(this.ctx.destination);
        creak.start(now + 0.04);
        creak.stop(now + 0.22);
      }, delayMs);
    });
  }

  // 3. Eerie faint ghostly hum (minor descending lullaby)
  public playGhostlyHum() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 369.99, 349.23, 311.13];
    notes.forEach((f, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.62;
      const osc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibG = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      vib.frequency.value = 5.4;
      vibG.gain.value = 6.5;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      bp.type = 'bandpass';
      bp.frequency.value = 740;
      bp.Q.value = 2.8;

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      vib.start(t);
      osc.stop(t + 0.6);
      vib.stop(t + 0.6);
    });
  }

  // 4. Subtle unsettling low pulse for 120ms subliminal apparition flashes
  public playSubliminalThud() {
    if (!this.ctx || !this.enabled) return;
    this.playThump(72, 0.26);
    this.playStaticBurst(0.11, 0.11);
  }

  // ==================== STANDARD GAME FX ====================
  public playHappyPinDrop() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.11);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playHappyChime() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playEerieClueFound() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(311, now);
    osc.frequency.exponentialRampToValueAtTime(466, now + 0.24);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  public playSafeClick(kind: 'wheel' | 'release' | 'blocked') {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const duration = kind === 'wheel' ? 0.04 : 0.14;
    const frequency = { wheel: 720, release: 360, blocked: 140 }[kind];
    const click = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(frequency, now);
    click.frequency.exponentialRampToValueAtTime(frequency / 3, now + duration);
    gain.gain.setValueAtTime(kind === 'wheel' ? 0.035 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    click.connect(gain).connect(this.ctx.destination);
    click.start(now);
    click.stop(now + duration);
  }

  public playKeyPickup() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    [1318, 1760, 2349].forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playDoorCreak() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(240, now + 0.14);
    osc.frequency.linearRampToValueAtTime(135, now + 0.36);
    filter.type = 'bandpass';
    filter.frequency.value = 680;
    filter.Q.value = 6;
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  public playDoorSlam() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.35);
    g.gain.setValueAtTime(0.85, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    sub.connect(g);
    g.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.48);
    this.playStaticBurst(0.24, 0.36);
  }

  public playGhostKnock() {
    if (!this.ctx || !this.enabled) return;
    [0, 220, 440].forEach((delayMs, idx) => {
      setTimeout(() => {
        if (!this.ctx || !this.enabled) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150 - idx * 8, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      }, delayMs);
    });
  }

  public playMusicBox() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const melody = [659.25, 622.25, 659.25, 493.88, 587.33, 523.25, 440];
    melody.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.24;
      osc.frequency.setValueAtTime(freq * (i === 5 ? 0.97 : 1), t);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playStaticBurst(duration = 0.24, vol = 0.12) {
    if (!this.ctx || !this.enabled) return;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buf = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.65));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1650;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start();
  }

  public playClockToll() {
    this.playGrandfatherClockDingDong();
  }

  // Massive booming Grandfather Clock "DING... DONG..." with heavy wood resonance!
  public playGrandfatherClockDingDong() {
    if (!this.ctx || !this.enabled) return;
    const strikes = [
      { delayMs: 0, baseHz: 220, label: 'DING' },
      { delayMs: 1120, baseHz: 174.61, label: 'DONG' },
    ];

    strikes.forEach(({ delayMs, baseHz }) => {
      setTimeout(() => {
        if (!this.ctx || !this.enabled) return;
        const now = this.ctx.currentTime;

        // Heavy hammer strike transient
        this.playThump(baseHz * 0.45, 0.55);

        // Rich resonant cathedral/grandfather brass chime partials
        const partials = [
          { mult: 0.5, vol: 0.28, dur: 3.1 },
          { mult: 1.0, vol: 0.42, dur: 2.8 },
          { mult: 2.004, vol: 0.24, dur: 2.2 },
          { mult: 2.995, vol: 0.14, dur: 1.7 },
          { mult: 4.12, vol: 0.08, dur: 1.1 },
        ];

        partials.forEach((p) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = p.mult <= 1 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(baseHz * p.mult, now);
          osc.frequency.linearRampToValueAtTime(baseHz * p.mult * 0.994, now + p.dur);

          g.gain.setValueAtTime(p.vol, now);
          g.gain.exponentialRampToValueAtTime(0.0008, now + p.dur);

          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + p.dur + 0.05);
        });
      }, delayMs);
    });
  }

  // Booming, rolling thunderclap with sharp overhead lightning crack + echoing sub rumble
  public playThunderclap() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const dur = 3.4;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);

    // Sculpted rolling thunder envelope (instant crack + secondary rumble swells)
    for (let i = 0; i < len; i++) {
      const t = i / this.ctx.sampleRate;
      const crack = t < 0.18 ? Math.exp(-t * 14) * 1.4 : 0;
      const boom1 = Math.exp(-Math.pow((t - 0.24) / 0.42, 2)) * 1.0;
      const boom2 = Math.exp(-Math.pow((t - 0.92) / 0.65, 2)) * 0.68;
      const tail = Math.exp(-t * 0.85) * 0.45;
      ch[i] = (Math.random() * 2 - 1) * Math.min(1.5, crack + boom1 + boom2 + tail);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.55);
    lp.frequency.linearRampToValueAtTime(120, now + dur);

    const dist = this.ctx.createWaveShaper();
    dist.curve = makeDistortionCurve(140);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.95, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(lp);
    lp.connect(dist);
    dist.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);

    // Deep sub-bass thunder chest thump
    this.playThump(52, 0.72);
    setTimeout(() => this.playThump(38, 0.45), 260);
  }

  // Murky wet surfacing sound when Clara's drowned head rises from the bathtub
  public playWaterRiseSplash() {
    if (!this.ctx || !this.enabled) return;
    const dur = 2.6;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const wave = 0.5 + 0.5 * Math.sin(t * Math.PI * 14);
      const env = Math.sin(t * Math.PI) * (0.4 + 0.6 * wave);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, this.ctx.currentTime);
    bp.frequency.exponentialRampToValueAtTime(1150, this.ctx.currentTime + 1.5);
    bp.frequency.exponentialRampToValueAtTime(480, this.ctx.currentTime + dur);
    bp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.value = 0.34;
    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start();

    // Creepy hollow water drips
    [350, 920, 1480, 2100].forEach((ms, idx) => {
      setTimeout(() => {
        if (!this.ctx || !this.enabled) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620 + idx * 90, now);
        osc.frequency.exponentialRampToValueAtTime(1180 + idx * 60, now + 0.08);
        dg.gain.setValueAtTime(0.09, now);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(dg);
        dg.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      }, ms);
    });
  }

  // Demonic power refusing to let the player open the map before finding all clues
  public playDemonicSealBlock() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const dist = this.ctx.createWaveShaper();
    dist.curve = makeDistortionCurve(420);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    dist.connect(lp);
    lp.connect(this.ctx.destination);

    [68, 73.4, 96].forEach((hz) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.linearRampToValueAtTime(hz * 0.72, now + 0.65);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc.connect(g);
      g.connect(dist);
      osc.start(now);
      osc.stop(now + 0.72);
    });
    this.playThump(55, 0.52);
  }

  // Demonic seal shattering when all clues are uncovered
  public playDemonicSealBreak() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    this.playThump(92, 0.65);
    this.playStaticBurst(0.35, 0.28);
    [1318, 1760, 2217, 2793, 3520].forEach((hz, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.035;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, t);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.62, t + 0.45);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  // Sharp psychological violin/screech sting when the Blackwood family photo mutates into horror!
  public playPhotoCorruptSting() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const dist = this.ctx.createWaveShaper();
    dist.curve = makeDistortionCurve(520);
    const gMaster = this.ctx.createGain();
    gMaster.gain.value = 0.85;
    dist.connect(gMaster);
    gMaster.connect(this.ctx.destination);

    // Dissonant Psycho-style horror string shriek + sub slam
    this.playThump(130, 0.9);
    this.addLoudNoiseBlast(gMaster, now, 0.16, 0.72, 2900);
    [880, 932.3, 1244.5, 1864.7].forEach((hz) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.exponentialRampToValueAtTime(hz * 1.14, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.86, now + 0.95);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
      osc.connect(g);
      g.connect(dist);
      osc.start(now);
      osc.stop(now + 1.02);
    });
  }

  // ==================== 7 INSTANT, ULTRA-LOUD, DISTINCT HORROR SCREAMS ====================
  private createVocalScreamBus(
    masterBoost: AudioNode,
    delay: AudioNode,
    formant1Hz: number,
    formant2Hz: number,
    distAmount: number
  ) {
    if (!this.ctx) return null;
    const dist = this.ctx.createWaveShaper();
    dist.curve = makeDistortionCurve(distAmount);

    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = formant1Hz;
    f1.Q.value = 2.4;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = formant2Hz;
    f2.Q.value = 3.0;

    // Raw direct harsh scream path blended alongside formants for maximum loudness & shock!
    const rawGain = this.ctx.createGain();
    rawGain.gain.value = 0.55;

    dist.connect(f1);
    dist.connect(f2);
    dist.connect(rawGain);

    f1.connect(masterBoost);
    f2.connect(masterBoost);
    rawGain.connect(masterBoost);

    f1.connect(delay);
    f2.connect(delay);

    return { input: dist, f1, f2 };
  }

  private addLoudNoiseBlast(target: AudioNode, startTime: number, dur: number, vol: number, bpFreq: number) {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      // INSTANT 0ms full-amplitude attack!
      const env = Math.exp(-i / (len * 0.78));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(bpFreq, startTime);
    bp.Q.value = 1.0;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(bp);
    bp.connect(g);
    g.connect(target);
    src.start(startTime);
  }

  public async playScream(type: ScreamType) {
    if (!(await this.resumeAudio())) return;
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const now = ctx.currentTime;

    // Hot brickwall master boost + hard limiter for MAXIMUM sudden scare loudness!
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 4;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.08;
    limiter.connect(ctx.destination);

    const masterBoost = ctx.createGain();
    masterBoost.gain.value = type === 'finale_wrong' ? 2.15 : 1.75;
    masterBoost.connect(limiter);

    const delay = ctx.createDelay();
    delay.delayTime.value = type === 'finale_wrong' ? 0.085 : 0.068;
    const fb = ctx.createGain();
    fb.gain.value = type === 'finale_wrong' ? 0.52 : 0.4;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(masterBoost);

    // INSTANT 0ms shock-transient crack (makes players physically jump!)
    const triggerShockSlam = (offset: number, startHz: number, vol: number, dur = 1.0) => {
      if (!this.enabled || ctx.state !== 'running') return;
      const t = now + offset;
      const sub = ctx.createOscillator();
      const g = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(startHz, t);
      sub.frequency.exponentialRampToValueAtTime(22, t + dur * 0.72);
      g.gain.setValueAtTime(vol, t); // 0ms instant peak!
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      sub.connect(g);
      g.connect(masterBoost);
      sub.start(t);
      sub.stop(t + dur + 0.04);

      // Sharp white-noise slap transient (65ms)
      this.addLoudNoiseBlast(masterBoost, t, 0.09, 0.95, 3200);
    };

    const addInstantVocal = (
      busInput: AudioNode,
      startTime: number,
      dur: number,
      startHz: number,
      midHz: number,
      endHz: number,
      vibRate: number,
      vibDepth: number,
      vol: number,
      wave: OscillatorType = 'sawtooth'
    ) => {
      if (!this.enabled || ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      const g = ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(startHz, startTime);
      osc.frequency.exponentialRampToValueAtTime(midHz, startTime + dur * 0.34);
      osc.frequency.exponentialRampToValueAtTime(endHz, startTime + dur * 0.95);

      lfo.frequency.value = vibRate;
      lfoG.gain.value = vibDepth;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);

      // ZERO ramp latency — instantaneous full-volume screech!
      g.gain.setValueAtTime(vol, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

      osc.connect(g);
      g.connect(busInput);

      osc.start(startTime);
      lfo.start(startTime);
      osc.stop(startTime + dur + 0.04);
      lfo.stop(startTime + dur + 0.04);
    };

    switch (type) {
      case 'asylum_shriek': {
        // 1. Ear-splitting rising asylum banshee shriek (Map 4 mirror)
        triggerShockSlam(0, 175, 1.0, 1.0);
        const bus = this.createVocalScreamBus(masterBoost, delay, 1150, 2750, 520);
        if (!bus) return;
        addInstantVocal(bus.input, now, 1.15, 680, 1580, 1340, 42, 95, 0.72, 'sawtooth');
        addInstantVocal(bus.input, now, 1.1, 1080, 2240, 1680, 56, 140, 0.62, 'square');
        this.addLoudNoiseBlast(bus.input, now, 1.1, 0.95, 2500);
        break;
      }

      case 'tv_banshee': {
        // 2. Violent screaming VHS static screech (Map 5 TV)
        triggerShockSlam(0, 195, 0.95, 0.95);
        const bus = this.createVocalScreamBus(masterBoost, delay, 1550, 3300, 680);
        if (!bus) return;
        addInstantVocal(bus.input, now, 1.2, 1340, 2450, 860, 78, 210, 0.7, 'square');
        addInstantVocal(bus.input, now, 1.15, 490, 1020, 380, 58, 105, 0.62, 'sawtooth');
        this.addLoudNoiseBlast(masterBoost, now, 1.2, 0.92, 3000);
        break;
      }

      case 'mirror_wail': {
        // 3. Shattering glass slam + piercing ghostly female shriek (Map 5 Bathroom Mirror)
        triggerShockSlam(0, 165, 1.05, 1.2);
        const bus = this.createVocalScreamBus(masterBoost, delay, 980, 2550, 550);
        if (!bus) return;
        [3150, 4120, 5050].forEach((hz, idx) => {
          addInstantVocal(masterBoost, now + idx * 0.015, 0.28, hz, hz * 0.82, hz * 0.58, 90, 150, 0.34, 'triangle');
        });
        addInstantVocal(bus.input, now, 1.28, 1740, 1260, 580, 34, 85, 0.78, 'sawtooth');
        addInstantVocal(bus.input, now, 1.24, 890, 1540, 460, 40, 74, 0.68, 'square');
        this.addLoudNoiseBlast(bus.input, now, 1.22, 0.95, 2200);
        break;
      }

      case 'closet_roar': {
        // 4. Deafening monstrous demonic roar + guttural snarl (Map 5 Wardrobe)
        triggerShockSlam(0, 185, 1.15, 1.3);
        const bus = this.createVocalScreamBus(masterBoost, delay, 560, 1550, 720);
        if (!bus) return;
        addInstantVocal(bus.input, now, 1.32, 190, 122, 48, 28, 34, 0.85, 'sawtooth');
        addInstantVocal(bus.input, now, 1.25, 360, 255, 105, 44, 58, 0.75, 'square');
        addInstantVocal(bus.input, now, 1.18, 860, 1220, 440, 52, 95, 0.58, 'sawtooth');
        this.addLoudNoiseBlast(bus.input, now, 1.28, 1.0, 1300);
        break;
      }

      case 'corridor_screech': {
        // 5. Razor-sharp predatory ambush screech (Hallway / Stalker)
        triggerShockSlam(0, 175, 1.05, 1.05);
        const bus = this.createVocalScreamBus(masterBoost, delay, 1380, 3050, 600);
        if (!bus) return;
        addInstantVocal(bus.input, now, 1.12, 1020, 1780, 2120, 48, 120, 0.74, 'sawtooth');
        addInstantVocal(bus.input, now, 1.1, 1440, 1220, 1880, 62, 145, 0.68, 'square');
        this.addLoudNoiseBlast(bus.input, now, 1.05, 0.95, 2700);
        break;
      }

      case 'finale_correct': {
        // 6. Instant soul-rending cavernous phantom shriek (Map 5 Correct Guess)
        triggerShockSlam(0, 185, 1.15, 1.6);
        const bus = this.createVocalScreamBus(masterBoost, delay, 1050, 2680, 620);
        if (!bus) return;
        addInstantVocal(bus.input, now, 1.95, 820, 1940, 1420, 38, 115, 0.82, 'sawtooth');
        addInstantVocal(bus.input, now, 1.9, 1240, 2480, 980, 54, 155, 0.74, 'square');
        addInstantVocal(bus.input, now, 1.75, 340, 540, 195, 24, 42, 0.72, 'sawtooth');
        this.addLoudNoiseBlast(bus.input, now, 1.9, 1.0, 2400);
        break;
      }

      case 'finale_wrong': {
        // 7. EXTREME TWO-WAVE DEAFENING NIGHTMARE SCREAM (Map 5 Wrong / Far Guess!)
        triggerShockSlam(0, 195, 1.25, 1.45);
        triggerShockSlam(0.62, 180, 1.2, 1.65);

        const lowBus = this.createVocalScreamBus(masterBoost, delay, 580, 1650, 740);
        const highBus = this.createVocalScreamBus(masterBoost, delay, 1320, 3200, 680);
        if (!lowBus || !highBus) return;

        // Wave 1 (0ms!): Monstrous roar + banshee ambush
        addInstantVocal(lowBus.input, now, 1.45, 175, 98, 44, 30, 38, 0.88, 'sawtooth');
        addInstantVocal(highBus.input, now, 1.4, 880, 1980, 1120, 52, 145, 0.78, 'sawtooth');
        addInstantVocal(highBus.input, now, 1.35, 1380, 2620, 1680, 68, 175, 0.72, 'square');
        this.addLoudNoiseBlast(lowBus.input, now, 1.45, 1.0, 1600);

        // Wave 2 (0.62s): Even louder unhinged overlapping shriek swarm!
        addInstantVocal(highBus.input, now + 0.62, 1.85, 1120, 2750, 1840, 62, 190, 0.84, 'sawtooth');
        addInstantVocal(highBus.input, now + 0.64, 1.8, 1640, 3120, 1280, 78, 210, 0.76, 'square');
        addInstantVocal(lowBus.input, now + 0.62, 1.85, 245, 135, 52, 34, 42, 0.84, 'sawtooth');
        this.addLoudNoiseBlast(highBus.input, now + 0.62, 1.85, 1.05, 2650);
        break;
      }
    }
  }
}

export const soundEngine = new SoundEngine();
