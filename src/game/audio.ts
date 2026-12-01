class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private musicPlaying = false;
  private musicTimer: number | null = null;
  private step = 0;

  // D Hijaz (Persian mystical scale): D4, Eb4, F#4, G4, A4, Bb4, C#5, D5
  private readonly hijazScale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 554.37, 587.33];
  private readonly melodyPattern = [0, 2, 4, 3, 2, 1, 0, -1, 4, 5, 7, 6, 4, 3, 2, 0];

  public init(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);

      // Gentle ambient echo for Persian oud/chime warmth
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.32;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.28;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;
      this.delayNode.connect(lp);
      lp.connect(fb);
      fb.connect(this.delayNode);
      lp.connect(this.musicGain);

      // Pre-bake 1s white noise buffer for wind/whoosh/fire SFX
      const sampleRate = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public startMusic(): void {
    this.init();
    if (!this.ctx || this.musicPlaying) return;
    this.musicPlaying = true;
    this.step = 0;

    const tick = () => {
      if (!this.musicPlaying || !this.ctx || !this.musicGain) return;
      if (this.ctx.state === 'running' && !this.muted) {
        const now = this.ctx.currentTime;
        const idx = this.step % this.melodyPattern.length;
        const noteIdx = this.melodyPattern[idx];

        // Warm drone pad every 8 steps
        if (this.step % 8 === 0) {
          this.playPadChord(now, this.step % 16 === 0 ? 146.83 : 110.0);
        }

        // Soft frame drum / darabuka pulse
        if (this.step % 4 === 0) {
          this.playSoftDrum(now, 74, 0.14);
        } else if (this.step % 4 === 2) {
          this.playSoftDrum(now, 118, 0.07);
        }

        // Mystical plucked oud / santoor note
        if (noteIdx >= 0) {
          const freq = this.hijazScale[noteIdx];
          this.playOudPluck(now, freq, 0.14);
        }

        // Upper sparkle harmonic every 8 steps
        if (this.step % 8 === 6) {
          this.playOudPluck(now + 0.12, this.hijazScale[4] * 2, 0.07);
        }
      }
      this.step++;
      this.musicTimer = window.setTimeout(tick, 310);
    };

    tick();
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playPadChord(now: number, rootFreq: number): void {
    if (!this.ctx || !this.musicGain) return;
    [rootFreq, rootFreq * 1.5].forEach((f) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  private playOudPluck(now: number, freq: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.5);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    if (this.delayNode) gain.connect(this.delayNode);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.65);
    osc2.stop(now + 0.65);
  }

  private playSoftDrum(now: number, freq: number, vol: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.14);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private playNoise(duration: number, filterFreq: number, q: number, vol: number, sweepTo?: number): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, now + duration);
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    vol: number,
    delaySec = 0
  ): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(isDouble: boolean): void {
    this.init();
    if (isDouble) {
      this.playTone(360, 720, 0.18, 'sine', 0.22);
      this.playTone(720, 1180, 0.22, 'triangle', 0.14, 0.03);
    } else {
      this.playTone(210, 440, 0.14, 'sine', 0.18);
    }
  }

  public playSword(buffed: boolean): void {
    this.init();
    this.playNoise(0.14, buffed ? 1600 : 1200, 1.4, 0.26, 420);
    this.playTone(buffed ? 620 : 480, 190, 0.14, 'triangle', 0.19);
  }

  public playBow(): void {
    this.init();
    this.playTone(540, 260, 0.1, 'triangle', 0.2);
    this.playNoise(0.12, 2400, 2.5, 0.14, 900);
  }

  public playRoll(): void {
    this.init();
    this.playNoise(0.22, 680, 1.0, 0.2, 280);
  }

  public playShieldDeflect(): void {
    this.init();
    this.playTone(880, 1320, 0.14, 'triangle', 0.24);
    this.playTone(1320, 1760, 0.18, 'sine', 0.16, 0.02);
  }

  public playCoin(combo = 1): void {
    this.init();
    const mult = Math.min(1.45, 1 + (combo - 1) * 0.06);
    this.playTone(987.77 * mult, 987.77 * mult, 0.12, 'sine', 0.22);
    this.playTone(1318.51 * mult, 1318.51 * mult, 0.2, 'sine', 0.18, 0.055);
  }

  public playKey(): void {
    this.init();
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      this.playTone(f, f, 0.28, 'sine', 0.18, i * 0.055);
    });
  }

  public playItem(): void {
    this.init();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f * 1.02, 0.26, 'triangle', 0.18, i * 0.06);
    });
  }

  public playChest(isLocked: boolean): void {
    this.init();
    this.playNoise(0.16, 520, 1.1, 0.24, 180);
    const notes = isLocked ? [587.33, 739.99, 880, 1174.66, 1479.98] : [587.33, 880, 1174.66];
    notes.forEach((f, i) => {
      this.playTone(f, f, 0.22, 'sine', 0.16, 0.05 + i * 0.045);
    });
  }

  public playLockedChest(): void {
    this.init();
    this.playTone(210, 165, 0.12, 'triangle', 0.22);
    this.playTone(175, 140, 0.14, 'triangle', 0.18, 0.09);
  }

  public playHitEnemy(combo = 1): void {
    this.init();
    const pitchBoost = Math.min(1.5, 1 + (combo - 1) * 0.08);
    this.playTone(170, 65, 0.14, 'sawtooth', 0.2);
    this.playTone(620 * pitchBoost, 940 * pitchBoost, 0.14, 'sine', 0.15);
  }

  public playKillDragon(slowMo: boolean): void {
    this.init();
    this.playNoise(0.38, 760, 0.8, 0.34, 140);
    this.playTone(180, 48, 0.36, 'sawtooth', 0.26);
    if (slowMo) {
      this.playTone(110, 38, 0.55, 'sine', 0.32);
      this.playTone(880, 1320, 0.34, 'sine', 0.18, 0.04);
    }
  }

  public playHurt(): void {
    this.init();
    this.playTone(165, 62, 0.24, 'sawtooth', 0.28);
    this.playNoise(0.18, 360, 1.0, 0.22, 120);
  }

  public playCheckpoint(): void {
    this.init();
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      this.playTone(f, f, 0.32, 'sine', 0.16, i * 0.07);
    });
  }

  public playAngelRescue(): void {
    this.init();
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => {
      this.playTone(f, f, 0.45, 'sine', 0.16, i * 0.09);
    });
  }

  public playBossRoar(): void {
    this.init();
    this.playTone(135, 52, 0.65, 'sawtooth', 0.3);
    this.playTone(190, 76, 0.58, 'triangle', 0.24, 0.04);
    this.playNoise(0.5, 420, 1.2, 0.28, 120);
  }

  public playFireball(): void {
    this.init();
    this.playNoise(0.2, 950, 1.5, 0.2, 320);
    this.playTone(340, 140, 0.16, 'sine', 0.15);
  }

  public playVictory(): void {
    this.init();
    const fanfare = [587.33, 739.99, 880, 1174.66, 987.77, 1174.66, 1479.98];
    fanfare.forEach((f, i) => {
      this.playTone(f, f, i === fanfare.length - 1 ? 0.85 : 0.25, 'triangle', 0.22, i * 0.12);
    });
  }

  public playDefeat(): void {
    this.init();
    [392, 349.23, 311.13, 293.66].forEach((f, i) => {
      this.playTone(f, f * 0.96, 0.45, 'triangle', 0.2, i * 0.16);
    });
  }

  public playPlatePress(): void {
    this.init();
    this.playTone(190, 110, 0.08, 'triangle', 0.24);
    this.playTone(420, 310, 0.09, 'sine', 0.14, 0.02);
  }

  public playGateMove(): void {
    this.init();
    this.playNoise(0.24, 340, 1.4, 0.22, 160);
    this.playTone(130, 88, 0.22, 'sawtooth', 0.14);
  }

  public playCrumble(): void {
    this.init();
    this.playNoise(0.22, 480, 0.9, 0.26, 140);
    this.playTone(145, 70, 0.18, 'triangle', 0.18);
  }

  public playPoison(): void {
    this.init();
    this.playTone(310, 95, 0.28, 'sawtooth', 0.22);
    this.playTone(230, 75, 0.28, 'square', 0.12, 0.04);
  }

  public playSwordFound(): void {
    this.init();
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      this.playTone(f, f * 1.01, i === 4 ? 0.55 : 0.2, 'triangle', 0.2, i * 0.07);
    });
  }

  public playMouseSqueak(): void {
    this.init();
    this.playTone(1320, 1860, 0.07, 'sine', 0.16);
    this.playTone(1480, 2100, 0.08, 'sine', 0.14, 0.09);
  }

  public playLevelClear(): void {
    this.init();
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      this.playTone(f, f, i === 3 ? 0.55 : 0.22, 'triangle', 0.2, i * 0.09);
    });
  }

  public playSkeletonCollapse(): void {
    this.init();
    this.playNoise(0.18, 920, 2.2, 0.24, 380);
    this.playTone(320, 140, 0.14, 'triangle', 0.16);
  }

  public playGuillotineClang(): void {
    this.init();
    this.playNoise(0.12, 2200, 3.0, 0.2, 600);
    this.playTone(760, 240, 0.11, 'sawtooth', 0.14);
  }

  public playMirrorChime(): void {
    this.init();
    [659.25, 880, 1174.66, 1567.98].forEach((f, i) => {
      this.playTone(f, f * 1.02, 0.42, 'sine', 0.16, i * 0.06);
    });
  }

  public playSandFocus(): void {
    this.init();
    this.playTone(540, 190, 0.35, 'sine', 0.2);
    this.playNoise(0.28, 700, 1.4, 0.12, 220);
  }

  public playTargetHit(): void {
    this.init();
    this.playTone(880, 1320, 0.16, 'triangle', 0.2);
    this.playTone(1320, 1760, 0.2, 'sine', 0.15, 0.05);
  }

  public playParryClang(): void {
    this.init();
    this.playTone(1180, 1980, 0.12, 'triangle', 0.28);
    this.playTone(1760, 2640, 0.22, 'sine', 0.22, 0.02);
    this.playNoise(0.09, 2600, 3.2, 0.18, 1200);
  }

  public playHardLanding(): void {
    this.init();
    this.playTone(135, 52, 0.22, 'sawtooth', 0.24);
    this.playNoise(0.16, 320, 1.1, 0.24, 110);
  }

  public playSecretReveal(): void {
    this.init();
    this.playNoise(0.24, 520, 1.0, 0.22, 160);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f * 1.01, 0.34, 'sine', 0.16, 0.04 + i * 0.07);
    });
  }

  public playDartSnap(): void {
    this.init();
    this.playNoise(0.08, 2200, 2.5, 0.14, 950);
    this.playTone(640, 320, 0.07, 'triangle', 0.14);
  }

  public playStoneSlam(): void {
    this.init();
    this.playTone(98, 42, 0.28, 'triangle', 0.28);
    this.playNoise(0.22, 260, 0.9, 0.26, 90);
  }

  public playSheatheToggle(drawn: boolean): void {
    this.init();
    if (drawn) {
      this.playNoise(0.14, 2400, 3.0, 0.2, 3400);
      this.playTone(720, 1280, 0.12, 'triangle', 0.16);
    } else {
      this.playNoise(0.12, 1800, 2.6, 0.18, 900);
      this.playTone(920, 440, 0.11, 'triangle', 0.14);
    }
  }

  public playBladeClash(): void {
    this.init();
    this.playTone(1360, 920, 0.12, 'triangle', 0.26);
    this.playTone(1940, 1420, 0.15, 'sine', 0.2, 0.015);
    this.playNoise(0.08, 2800, 3.4, 0.16, 1300);
  }

  public playArchEnter(): void {
    this.init();
    this.playNoise(0.18, 600, 1.2, 0.16, 260);
    [440, 587.33, 880].forEach((f, i) => {
      this.playTone(f, f * 1.02, 0.28, 'sine', 0.14, i * 0.055);
    });
  }

  public playVaseBreak(): void {
    this.init();
    this.playNoise(0.14, 2400, 1.8, 0.24, 1000);
    this.playTone(980, 420, 0.09, 'triangle', 0.16);
    this.playTone(1340, 720, 0.08, 'sine', 0.12, 0.03);
  }

  public playCritterAmbush(): void {
    this.init();
    this.playNoise(0.16, 3200, 2.2, 0.18, 1200);
    this.playTone(480, 860, 0.12, 'sawtooth', 0.11);
    this.playTone(720, 340, 0.14, 'square', 0.08, 0.06);
  }

  public playCritterHit(): void {
    this.init();
    this.playNoise(0.08, 1400, 1.5, 0.18, 400);
    this.playTone(320, 130, 0.11, 'triangle', 0.16);
  }

  public playSackRustle(): void {
    this.init();
    this.playNoise(0.24, 980, 1.1, 0.22, 340);
    this.playTone(185, 110, 0.14, 'triangle', 0.12);
  }

  public playGearUnlock(): void {
    this.init();
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this.playTone(f, f * 1.02, i === 4 ? 0.5 : 0.2, 'triangle', 0.2, i * 0.065);
    });
  }

  public playMagicCast(kind: 'fire_wave' | 'frost_nova' | 'sand_slow' | 'lightning'): void {
    this.init();
    if (kind === 'fire_wave') {
      this.playNoise(0.32, 1350, 1.4, 0.28, 320);
      this.playTone(320, 140, 0.28, 'sawtooth', 0.2);
    } else if (kind === 'frost_nova') {
      [987.77, 1318.51, 1760].forEach((f, i) => {
        this.playTone(f, f * 1.06, 0.34, 'sine', 0.16, i * 0.035);
      });
      this.playNoise(0.22, 3600, 3.0, 0.16, 1500);
    } else if (kind === 'sand_slow') {
      this.playTone(620, 210, 0.42, 'sine', 0.22);
      this.playNoise(0.34, 850, 1.6, 0.16, 220);
    } else {
      this.playNoise(0.26, 2800, 1.1, 0.32, 420);
      this.playTone(1480, 180, 0.22, 'sawtooth', 0.24);
      this.playTone(980, 90, 0.26, 'square', 0.14, 0.03);
    }
  }
}

export const soundEngine = new SoundEngine();

