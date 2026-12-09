"use client";

const MUTE_STORAGE_KEY = "yo_sound_muted";
const MAX_ACTIVE_VOICES = 5;

type AudioCtxCtor = typeof AudioContext;

function getAudioContextCtor(): AudioCtxCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: AudioCtxCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

class WebSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private initializedFromStorage = false;
  private autoArmBound = false;
  private activeVoices = 0;

  private lastBrushAt = 0;
  private lastTapAt = 0;
  private lastHoverCardAt = 0;
  private listeners = new Set<() => void>();

  private readInitialMute() {
    if (this.initializedFromStorage || typeof window === "undefined") return;
    this.initializedFromStorage = true;
    try {
      this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === "1";
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    this.readInitialMute();
    return this.muted;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(fromUserGesture: boolean): AudioContext | null {
    if (typeof window === "undefined") return null;
    this.readInitialMute();
    if (this.muted) return null;

    if (!this.ctx) {
      if (!fromUserGesture) return null;
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;

      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.9, ctx.currentTime);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.noiseBuffer = this.buildSilkNoiseBuffer(ctx);
      this.startAmbienceNodes(ctx, master);
    }

    if (this.ctx.state === "suspended" && fromUserGesture) {
      void this.ctx.resume().then(() => {
        if (!this.muted) this.fadeAmbientTo(1, 1.0);
      });
    }

    return this.ctx;
  }

  /**
   * Generates one reusable 1.5s organic noise buffer for wind, silk brush, snaps, and thwip.
   */
  private buildSilkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 1.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = clamp(
        (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11,
        -1,
        1,
      );
      b6 = white * 0.115926;
    }

    return buffer;
  }

  /**
   * Midnight skyline night air + subtle breathing breeze across high silk threads (no continuous synth drone).
   */
  private startAmbienceNodes(ctx: AudioContext, master: GainNode) {
    if (this.ambientNodes.length > 0 || !this.noiseBuffer) return;

    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    ambGain.connect(master);
    this.ambientGain = ambGain;

    // 1. Deep nocturnal rooftop air (pure low-passed organic air, zero oscillator hum)
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.noiseBuffer;
    airSrc.loop = true;

    const airLowpass = ctx.createBiquadFilter();
    airLowpass.type = "lowpass";
    airLowpass.frequency.setValueAtTime(165, ctx.currentTime);
    airLowpass.Q.setValueAtTime(0.7, ctx.currentTime);

    const airLevel = ctx.createGain();
    airLevel.gain.setValueAtTime(0.16, ctx.currentTime);

    airSrc.connect(airLowpass);
    airLowpass.connect(airLevel);
    airLevel.connect(ambGain);

    // 2. Faint high-altitude silk tension whisper drifting gently in the dark
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.noiseBuffer;
    windSrc.loop = true;
    windSrc.playbackRate.setValueAtTime(0.92, ctx.currentTime);

    const windBp = ctx.createBiquadFilter();
    windBp.type = "bandpass";
    windBp.frequency.setValueAtTime(520, ctx.currentTime);
    windBp.Q.setValueAtTime(3.6, ctx.currentTime);

    const windLfo = ctx.createOscillator();
    windLfo.type = "sine";
    windLfo.frequency.setValueAtTime(0.06, ctx.currentTime);
    const windDepth = ctx.createGain();
    windDepth.gain.setValueAtTime(160, ctx.currentTime);
    windLfo.connect(windDepth);
    windDepth.connect(windBp.frequency);

    const windLevel = ctx.createGain();
    windLevel.gain.setValueAtTime(0.042, ctx.currentTime);

    windSrc.connect(windBp);
    windBp.connect(windLevel);
    windLevel.connect(ambGain);

    airSrc.start();
    windSrc.start();
    windLfo.start();

    this.ambientNodes = [
      airSrc,
      airLowpass,
      airLevel,
      windSrc,
      windBp,
      windLfo,
      windDepth,
      windLevel,
    ];

    this.fadeAmbientTo(1, 2.0);
  }

  private fadeAmbientTo(target: number, durationSec: number) {
    if (!this.ctx || !this.ambientGain) return;
    const t = this.ctx.currentTime;
    const gain = this.ambientGain.gain;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(Math.max(0.0001, gain.value), t);
    gain.linearRampToValueAtTime(Math.max(0.0001, target), t + durationSec);
  }

  public initAutoArm() {
    if (typeof window === "undefined" || this.autoArmBound) return;
    this.autoArmBound = true;
    this.readInitialMute();

    const onFirstGesture = (event: Event) => {
      if (!event.isTrusted) return;
      if (!this.muted) {
        this.ensureContext(true);
      }
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };

    const onVisibility = () => {
      if (!this.ctx) return;
      if (document.hidden) {
        void this.ctx.suspend();
      } else if (!this.muted && this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
    };

    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
  }

  public toggleMute(): boolean {
    this.readInitialMute();
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? "1" : "0");
    } catch {
      // Ignore private-mode storage restrictions.
    }

    if (this.muted) {
      if (this.ctx) {
        this.fadeAmbientTo(0.0001, 0.14);
        window.setTimeout(() => {
          if (this.muted && this.ctx?.state === "running") {
            void this.ctx.suspend();
          }
        }, 170);
      }
    } else {
      const ctx = this.ensureContext(true);
      if (ctx) {
        this.fadeAmbientTo(1, 0.7);
        this.playUiTap(true);
      }
    }

    this.emit();
    return this.muted;
  }

  private claimVoice(durationMs: number): boolean {
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return false;
    this.activeVoices += 1;
    window.setTimeout(() => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    }, durationMs + 35);
    return true;
  }

  private panNode(ctx: AudioContext, normX: number): AudioNode {
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(
        clamp((normX - 0.5) * 1.15, -0.6, 0.6),
        ctx.currentTime,
      );
      return panner;
    }
    return ctx.createGain();
  }

  /**
   * Karplus-Strong physical string resonator: turns a short silk-noise impulse
   * into a realistic, dark taut spider-silk cord vibration (cleanly disconnected after decay).
   */
  private triggerSilkCord(
    ctx: AudioContext,
    dest: AudioNode,
    delaySec: number,
    lowpassHz: number,
    feedbackAmt: number,
    volume: number,
    durationSec: number,
  ) {
    if (!this.noiseBuffer) return;
    const t = ctx.currentTime;

    const impulse = ctx.createBufferSource();
    impulse.buffer = this.noiseBuffer;
    const offset = Math.random() * 0.8;

    const preBp = ctx.createBiquadFilter();
    preBp.type = "bandpass";
    preBp.frequency.setValueAtTime(1600, t);
    preBp.Q.setValueAtTime(1.1, t);

    const impGain = ctx.createGain();
    impGain.gain.setValueAtTime(volume, t);
    impGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);

    const delay = ctx.createDelay(0.05);
    delay.delayTime.setValueAtTime(clamp(delaySec, 0.0042, 0.014), t);

    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.setValueAtTime(lowpassHz, t);

    const fb = ctx.createGain();
    fb.gain.setValueAtTime(clamp(feedbackAmt, 0.2, 0.84), t);

    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(1, t);
    outGain.gain.setValueAtTime(1, t + Math.max(0.02, durationSec - 0.06));
    outGain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    impulse.connect(preBp);
    preBp.connect(impGain);
    impGain.connect(delay);

    delay.connect(damp);
    damp.connect(fb);
    fb.connect(delay);

    delay.connect(outGain);
    outGain.connect(dest);

    impulse.start(t, offset, 0.02);

    window.setTimeout(() => {
      try {
        fb.gain.value = 0;
        impulse.disconnect();
        preBp.disconnect();
        impGain.disconnect();
        delay.disconnect();
        damp.disconnect();
        fb.disconnect();
        outGain.disconnect();
      } catch {
        // Ignore already-collected audio nodes.
      }
    }, Math.round((durationSec + 0.09) * 1000));
  }

  /**
   * Snaring/trapping web hover sound: sticky silk adhesion catches,
   * tightening fiber strain, and a deep muted trapped-web shudder.
   */
  public playWebBrush(normX: number, speedPx: number) {
    if (
      this.muted ||
      !this.ctx ||
      this.ctx.state !== "running" ||
      !this.masterGain ||
      !this.noiseBuffer
    ) {
      return;
    }

    const nowMs = performance.now();
    if (nowMs - this.lastBrushAt < 155 || speedPx < 5.5) return;
    if (!this.claimVoice(240)) return;
    this.lastBrushAt = nowMs;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const intensity = clamp((speedPx - 5.5) / 36, 0.28, 1);
    const out = this.panNode(ctx, normX);
    out.connect(this.masterGain);

    // 1. Sticky adhesion double-catch ("chk-tck" — micro strands latching onto cursor)
    for (let k = 0; k < 2; k++) {
      const onset = t + k * 0.022;
      const catchSrc = ctx.createBufferSource();
      catchSrc.buffer = this.noiseBuffer;

      const catchBp = ctx.createBiquadFilter();
      catchBp.type = "bandpass";
      catchBp.frequency.setValueAtTime(
        (k === 0 ? 2250 : 3250) + (normX - 0.5) * 450,
        onset,
      );
      catchBp.Q.setValueAtTime(5.4, onset);

      const catchGain = ctx.createGain();
      catchGain.gain.setValueAtTime(0.0001, onset);
      catchGain.gain.linearRampToValueAtTime(
        (k === 0 ? 0.14 : 0.1) * intensity,
        onset + 0.003,
      );
      catchGain.gain.exponentialRampToValueAtTime(0.0001, onset + 0.02);

      catchSrc.connect(catchBp);
      catchBp.connect(catchGain);
      catchGain.connect(out);
      catchSrc.start(onset, Math.random() * 0.7, 0.028);
    }

    // 2. Tightening silk wrap strain (low-mid fibers cinching inward)
    const strainSrc = ctx.createBufferSource();
    strainSrc.buffer = this.noiseBuffer;

    const strainBp = ctx.createBiquadFilter();
    strainBp.type = "bandpass";
    strainBp.frequency.setValueAtTime(280, t + 0.01);
    strainBp.frequency.exponentialRampToValueAtTime(640, t + 0.16);
    strainBp.Q.setValueAtTime(4.6, t + 0.01);

    const strainGain = ctx.createGain();
    strainGain.gain.setValueAtTime(0.0001, t);
    strainGain.gain.linearRampToValueAtTime(0.14 * intensity, t + 0.055);
    strainGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.175);

    strainSrc.connect(strainBp);
    strainBp.connect(strainGain);
    strainGain.connect(out);
    strainSrc.start(t + 0.01, Math.random() * 0.65, 0.18);

    // 3. Heavy muted web-cord shudder (deep thick tension vibration under load)
    const delaySec =
      0.0112 - clamp(normX, 0, 1) * 0.002 + (Math.random() - 0.5) * 0.0005;
    this.triggerSilkCord(
      ctx,
      out,
      delaySec,
      540 + intensity * 180,
      0.76,
      1.15 * intensity,
      0.21,
    );
  }

  /**
   * Short snare lock when pointer hovers onto a hanging card & its thread.
   */
  public playThreadHover(normX = 0.5) {
    if (
      this.muted ||
      !this.ctx ||
      this.ctx.state !== "running" ||
      !this.masterGain ||
      !this.noiseBuffer
    ) {
      return;
    }

    const nowMs = performance.now();
    if (nowMs - this.lastHoverCardAt < 140) return;
    if (!this.claimVoice(130)) return;
    this.lastHoverCardAt = nowMs;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const out = this.panNode(ctx, normX);
    out.connect(this.masterGain);

    // Tiny sticky catch + quick inward tension cinch
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2550, t);
    bp.frequency.exponentialRampToValueAtTime(720, t + 0.08);
    bp.Q.setValueAtTime(4.0, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.095, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.092);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(out);
    src.start(t, Math.random() * 0.7, 0.1);
  }

  /**
   * Dry tactile tension grip when pressing down onto the background web.
   */
  public playWebGrab(normX = 0.5) {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const nowMs = performance.now();
    if (nowMs - this.lastTapAt < 50) return;
    if (!this.claimVoice(120)) return;
    this.lastTapAt = nowMs;

    const t = ctx.currentTime;
    const out = this.panNode(ctx, normX);
    out.connect(this.masterGain);

    // Tight leather-silk pinch
    const pinch = ctx.createBufferSource();
    pinch.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1150, t);
    bp.Q.setValueAtTime(2.6, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

    pinch.connect(bp);
    bp.connect(gain);
    gain.connect(out);
    pinch.start(t, Math.random() * 0.7, 0.055);
  }

  /**
   * Taut silk cable snap & physical low recoil vibration on web release/tap.
   */
  public playWebSnap(normX = 0.5, strength = 1) {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    if (!this.claimVoice(300)) return;

    const t = ctx.currentTime;
    const amp = clamp(strength, 0.5, 1.15);
    const out = this.panNode(ctx, normX);
    out.connect(this.masterGain);

    // 1. Sharp snap crack transient
    const crack = ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const crackBp = ctx.createBiquadFilter();
    crackBp.type = "bandpass";
    crackBp.frequency.setValueAtTime(2600, t);
    crackBp.Q.setValueAtTime(1.8, t);

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.0001, t);
    crackGain.gain.linearRampToValueAtTime(0.24 * amp, t + 0.003);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

    crack.connect(crackBp);
    crackBp.connect(crackGain);
    crackGain.connect(out);
    crack.start(t, Math.random() * 0.7, 0.048);

    // 2. Low dry punch (non-tonal thump < 95Hz)
    const thump = ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(98, t);
    thump.frequency.exponentialRampToValueAtTime(38, t + 0.085);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, t);
    thumpGain.gain.linearRampToValueAtTime(0.16 * amp, t + 0.004);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

    thump.connect(thumpGain);
    thumpGain.connect(out);
    thump.start(t);
    thump.stop(t + 0.12);

    // 3. Real vibrating taut cable recoil via Karplus-Strong
    this.triggerSilkCord(ctx, out, 0.0076, 1180, 0.82, 2.2 * amp, 0.28);
  }

  /**
   * Pressurized mechanical web-shooter THWIP + high-speed silk shoot on card launch.
   */
  public playCardThwip() {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    if (!this.claimVoice(290)) return;

    const t = ctx.currentTime;

    // 1. Mechanical wrist-valve click ("chk-")
    const valve = ctx.createBufferSource();
    valve.buffer = this.noiseBuffer;
    const valveHp = ctx.createBiquadFilter();
    valveHp.type = "bandpass";
    valveHp.frequency.setValueAtTime(4200, t);
    valveHp.Q.setValueAtTime(3.2, t);
    const valveGain = ctx.createGain();
    valveGain.gain.setValueAtTime(0.24, t);
    valveGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);

    valve.connect(valveHp);
    valveHp.connect(valveGain);
    valveGain.connect(this.masterGain);
    valve.start(t, 0.12, 0.025);

    // 2. Pressurized aerodynamic silk whip ("-THWIP!")
    const whip = ctx.createBufferSource();
    whip.buffer = this.noiseBuffer;
    const whipBp = ctx.createBiquadFilter();
    whipBp.type = "bandpass";
    whipBp.frequency.setValueAtTime(980, t + 0.008);
    whipBp.frequency.exponentialRampToValueAtTime(3200, t + 0.075);
    whipBp.frequency.exponentialRampToValueAtTime(1400, t + 0.21);
    whipBp.Q.setValueAtTime(1.5, t);

    const whipGain = ctx.createGain();
    whipGain.gain.setValueAtTime(0.0001, t);
    whipGain.gain.linearRampToValueAtTime(0.45, t + 0.014);
    whipGain.gain.exponentialRampToValueAtTime(0.085, t + 0.11);
    whipGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.23);

    whip.connect(whipBp);
    whipBp.connect(whipGain);
    whipGain.connect(this.masterGain);
    whip.start(t + 0.006, 0.25, 0.24);

    // 3. Tight mechanical kick thump
    const kick = ctx.createOscillator();
    kick.type = "sine";
    kick.frequency.setValueAtTime(118, t + 0.006);
    kick.frequency.exponentialRampToValueAtTime(42, t + 0.065);
    const kickGain = ctx.createGain();
    kickGain.gain.setValueAtTime(0.14, t + 0.006);
    kickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    kick.connect(kickGain);
    kickGain.connect(this.masterGain);
    kick.start(t + 0.006);
    kick.stop(t + 0.085);
  }

  /**
   * Subtle matte latch click for board swaps and navigation buttons (zero tonal boop).
   */
  public playUiTap(forceFromGesture = true) {
    const ctx = this.ensureContext(forceFromGesture);
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const nowMs = performance.now();
    if (nowMs - this.lastTapAt < 45) return;
    if (!this.claimVoice(65)) return;
    this.lastTapAt = nowMs;

    const t = ctx.currentTime;
    const tick = ctx.createBufferSource();
    tick.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2100, t);
    bp.Q.setValueAtTime(3.4, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

    tick.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    tick.start(t, Math.random() * 0.7, 0.03);
  }
}

export const webAudio = new WebSoundEngine();
