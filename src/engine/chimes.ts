class SoundSynth {
  enabled = false;
  ctx: AudioContext | null = null;
  out!: GainNode;
  bus!: GainNode;
  recent: number[] = [];
  noteIdx = 2;

  wake() {
    if (!this.enabled) return;
    try {
      if (!this.ctx) this.init();
      if (this.ctx!.state === 'suspended') void this.ctx!.resume();
    } catch {
      this.ctx = null;
    }
  }

  set(on: boolean) {
    this.enabled = on;
    if (on) this.wake();
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.03);
  }

  private init() {
    const ctx = (this.ctx = new AudioContext({ latencyHint: 'interactive' }));
    this.bus = ctx.createGain();
    this.out = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5800;
    this.bus.gain.value = 0.55;
    this.bus.connect(lp);
    lp.connect(this.out);
    this.out.connect(ctx.destination);
  }

  private slot(dur: number): number | null {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return null;
    const t = ctx.currentTime + 0.004;
    this.recent = this.recent.filter((end) => end > t);
    if (this.recent.length > 8) return null;
    this.recent.push(t + dur);
    return t;
  }

  private tone(baseT: number, f0: number, f1: number, dur: number, peak: number, type: OscillatorType = 'sine', delay = 0) {
    const ctx = this.ctx!;
    const t = baseT + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.75);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  poke(scale = 1) {
    const t = this.slot(0.18);
    if (t === null) return;
    const p = Math.max(scale, 0.35) ** -0.45;
    this.tone(t, 210 * p, 96 * p, 0.14, 0.25);
  }

  boing(strength: number, scale = 1) {
    const t = this.slot(0.42);
    if (t === null) return;
    const p = Math.max(scale, 0.35) ** -0.45;
    const f = (120 + 48 * strength) * p;
    this.tone(t, f * 1.45, f, 0.26 + 0.14 * strength, 0.22, 'triangle');
  }

  pop(scale = 1) {
    const t = this.slot(0.16);
    if (t === null) return;
    const p = Math.max(scale, 0.35) ** -0.45;
    this.tone(t, 280 * p, 640 * p, 0.09, 0.22);
  }

  morph(scale = 1) {
    const t = this.slot(0.38);
    if (t === null) return;
    const p = Math.max(scale, 0.35) ** -0.45;
    this.tone(t, 220 * p, 440 * p, 0.16, 0.16, 'sine', 0.03);
    this.tone(t, 440 * p, 587 * p, 0.18, 0.14, 'triangle', 0.14);
  }

  gulp(scale = 1) {
    const t = this.slot(0.25);
    if (t === null) return;
    const p = Math.max(scale, 0.35) ** -0.45;
    this.tone(t, 460 * p, 160 * p, 0.12, 0.2);
    this.tone(t, 160 * p, 240 * p, 0.11, 0.15, 'sine', 0.09);
  }

  done() {
    const t = this.slot(0.45);
    if (t === null) return;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(t, f, f * 1.01, 0.2, 0.12, 'triangle', i * 0.07));
  }

  type() {
    const t = this.slot(0.1);
    if (t === null) return;
    const notes = [0, 2, 4, 7, 9, 12];
    this.noteIdx = Math.max(0, Math.min(notes.length - 1, this.noteIdx + (Math.random() < 0.5 ? -1 : 1)));
    const f = 330 * 2 ** (notes[this.noteIdx] / 12);
    this.tone(t, f, f * 1.25, 0.065, 0.09);
  }
}

export const sound = new SoundSynth();
