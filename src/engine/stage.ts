import {
  BASE_BG,
  CORE_ID,
  MAX_PIECES,
  MascotForm,
  PALETTES,
  PaletteKey,
  PaletteSpec,
  RoleSpec,
  ROLES,
} from '../data/yuvexa';
import { sound } from './chimes';
import { drawPlushMascot } from './mascotShapes';
import { clampNum, delayCall, killTweensOf, lerpNum, tweenTo } from './tween';

export interface Vec2 {
  x: number;
  y: number;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function parseHex(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16) || 0;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function mixHex(aHex: string, bHex: string, t: number): string {
  const a = parseHex(aHex);
  const b = parseHex(bHex);
  const r = Math.round(lerpNum(a.r, b.r, t));
  const g = Math.round(lerpNum(a.g, b.g, t));
  const bl = Math.round(lerpNum(a.b, b.b, t));
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function mixPalette(from: PaletteSpec, to: PaletteSpec, t: number): PaletteSpec {
  if (t >= 0.999) return to;
  if (t <= 0.001) return from;
  return {
    accent: mixHex(from.accent, to.accent, t),
    bg: mixHex(from.bg, to.bg, t),
    ink: mixHex(from.ink, to.ink, t),
    word: mixHex(from.word, to.word, t),
    soft: mixHex(from.soft, to.soft, t),
    highlight: mixHex(from.highlight, to.highlight, t),
    shadow: mixHex(from.shadow, to.shadow, t),
  };
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'star' | 'dot' | 'diamond';
}

interface BackdropVeil {
  x: number;
  y: number;
  color: string;
  soft: string;
  progress: number;
  maxR: number;
}

interface ArcFlight {
  active: boolean;
  p0x: number;
  p0y: number;
  cpx: number;
  cpy: number;
  p1x: number;
  p1y: number;
  t: number;
  fromR: number;
  toR: number;
  fromAlpha: number;
  toAlpha: number;
}

export class PlushBuddy {
  readonly id: string;
  role: RoleSpec;
  form: MascotForm;
  paletteKey: PaletteKey;
  fromPalette: PaletteSpec;
  toPalette: PaletteSpec;
  paletteMix = 1;

  pos: Vec2 = { x: 0, y: 0 };
  vel: Vec2 = { x: 0, y: 0 };
  anchor: Vec2 = { x: 0, y: 0 };
  targetPos: Vec2 = { x: 0, y: 0 };
  hasTarget = false;

  r = 90;
  baseR = 90;
  alpha = 1;
  zIndex = 1;

  hopFlip = 0;
  hopLift = 0;
  bounceScale = 1;
  tilt = 0;
  look: [number, number] = [0, 0];
  blink = 0;
  happy = 0;
  wave = 0;

  blinkCooldown = 2 + Math.random() * 3;
  dragging = false;
  hovered = false;
  docked = false;
  isPiece = false;
  orbiting = false;
  orbitCancel?: () => void;
  arc: ArcFlight = {
    active: false,
    p0x: 0,
    p0y: 0,
    cpx: 0,
    cpy: 0,
    p1x: 0,
    p1y: 0,
    t: 0,
    fromR: 90,
    toR: 90,
    fromAlpha: 1,
    toAlpha: 1,
  };

  private flipSwapped = false;
  private pendingForm: MascotForm | null = null;
  private pendingGlyph: string | undefined;

  constructor(id: string, role: RoleSpec) {
    this.id = id;
    this.role = role;
    this.form = role.form;
    this.paletteKey = role.palette;
    this.fromPalette = PALETTES[role.palette];
    this.toPalette = PALETTES[role.palette];
  }

  get currentPalette(): PaletteSpec {
    return mixPalette(this.fromPalette, this.toPalette, this.paletteMix);
  }

  morphTo(role: RoleSpec) {
    const prev = this.currentPalette;
    this.role = role;
    this.paletteKey = role.palette;
    this.fromPalette = prev;
    this.toPalette = PALETTES[role.palette];
    this.paletteMix = 0;
    this.pendingForm = role.form;
    this.pendingGlyph = role.glyph;
    this.flipSwapped = false;

    killTweensOf(this);
    this.hopFlip = 0;
    this.hopLift = 0;

    tweenTo(this, {
      paletteMix: 1,
      duration: 0.56,
      ease: 'power2.inOut',
    });

    tweenTo(this, {
      hopFlip: 1,
      duration: 0.54,
      ease: 'power2.inOut',
      onUpdate: () => {
        this.hopLift = Math.sin(this.hopFlip * Math.PI) * 32;
        if (!this.flipSwapped && this.hopFlip >= 0.44 && this.pendingForm) {
          this.form = this.pendingForm;
          this.pendingForm = null;
          this.flipSwapped = true;
        }
      },
      onComplete: () => {
        if (this.pendingForm) {
          this.form = this.pendingForm;
          this.pendingForm = null;
        }
        this.hopFlip = 0;
        this.hopLift = 0;
      },
    });

    this.bounceScale = 0.86;
    tweenTo(this, {
      bounceScale: 1,
      duration: 0.56,
      ease: 'elastic.out',
    });

    this.wave = 1;
    tweenTo(this, {
      wave: 0,
      duration: 0.85,
      ease: 'power2.out',
    });

    this.happy = 1;
    tweenTo(this, {
      happy: 0,
      duration: 1.05,
      ease: 'power2.out',
    });
  }

  get effectiveGlyph(): string | undefined {
    return this.flipSwapped || !this.pendingForm ? this.role.glyph : this.pendingGlyph;
  }
}

export interface BackdropInfo {
  paletteKey: PaletteKey;
  word: string;
  form: MascotForm;
}

export class YuvexaStage {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private w = 1280;
  private h = 720;

  private buddies = new Map<string, PlushBuddy>();
  private sparkles: SparkleParticle[] = [];
  private veils: BackdropVeil[] = [];

  private bgHex = BASE_BG;
  private bgSoftHex = PALETTES.amber.soft;
  private pointer: Vec2 = { x: -9999, y: -9999 };
  private pointerActive = false;

  private dragged: PlushBuddy | null = null;
  private dragOffset: Vec2 = { x: 0, y: 0 };
  private dragMoved = false;
  private dragStart: Vec2 = { x: 0, y: 0 };
  private pinchReady = false;
  private mergeCandidate: PlushBuddy | null = null;

  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private destroyed = false;

  onBackdrop?: (info: BackdropInfo) => void;
  onPiecesChange?: (count: number) => void;
  onBuddyTap?: (buddy: PlushBuddy) => void;

  currentBackdrop: BackdropInfo = {
    paletteKey: 'amber',
    word: 'Meet Vex',
    form: 'squircle',
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('2D canvas context unavailable');
    }
    this.ctx = context;
    this.resize();
    this.bindEvents();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private resize = () => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
  };

  private bindEvents() {
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    for (const b of this.buddies.values()) {
      killTweensOf(b);
      b.orbitCancel?.();
    }
    this.buddies.clear();
  }

  private onPointerMove = (e: PointerEvent) => {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointerActive = true;

    if (this.dragged) {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 6) this.dragMoved = true;

      this.dragged.pos.x = e.clientX + this.dragOffset.x;
      this.dragged.pos.y = e.clientY + this.dragOffset.y;

      const core = this.buddies.get(CORE_ID);
      if (this.dragged === core) {
        const pullDist = Math.hypot(
          this.dragged.pos.x - this.dragged.anchor.x,
          this.dragged.pos.y - this.dragged.anchor.y
        );
        this.pinchReady = pullDist > this.dragged.r * 2.15 && this.countPieces() < MAX_PIECES;
      } else if (this.dragged.isPiece && core) {
        const nearCore = Math.hypot(
          this.dragged.pos.x - core.pos.x,
          this.dragged.pos.y - core.pos.y
        );
        this.mergeCandidate = nearCore < core.r * 1.15 ? core : null;
      }
      return;
    }

    const hit = this.hitAt(e.clientX, e.clientY);
    for (const b of this.buddies.values()) {
      b.hovered = b === hit;
    }
    this.canvas.style.cursor = hit ? 'grab' : '';
  };

  private onPointerDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest('button, a, input, textarea, select, [role="button"], .card, .prompt, .nav')
    ) {
      return;
    }

    sound.wake();
    const hit = this.hitAt(e.clientX, e.clientY);
    if (!hit) return;

    this.dragged = hit;
    hit.dragging = true;
    hit.anchor.x = hit.pos.x;
    hit.anchor.y = hit.pos.y;
    this.dragOffset.x = hit.pos.x - e.clientX;
    this.dragOffset.y = hit.pos.y - e.clientY;
    this.dragStart.x = e.clientX;
    this.dragStart.y = e.clientY;
    this.dragMoved = false;
    this.pinchReady = false;
    this.mergeCandidate = null;
    this.canvas.style.cursor = 'grabbing';
  };

  private onPointerUp = () => {
    if (!this.dragged) return;
    const b = this.dragged;
    b.dragging = false;
    this.dragged = null;
    this.canvas.style.cursor = '';

    const core = this.buddies.get(CORE_ID);

    if (!this.dragMoved) {
      this.cheer(b, 0.85);
      this.onBuddyTap?.(b);
    } else if (b === core && this.pinchReady) {
      this.spawnPieceAt(b.pos.x, b.pos.y);
      this.bounceBack(b, b.anchor);
    } else if (b.isPiece && this.mergeCandidate === core && core) {
      sound.gulp(1.0);
      this.emitSparkles(core.pos.x, core.pos.y, core.currentPalette, 12);
      this.cheer(core, 0.7);
      this.remove(b.id);
      this.onPiecesChange?.(this.countPieces());
    } else if (b.isPiece) {
      sound.boing(0.5, 1.25);
      b.bounceScale = 1.14;
      tweenTo(b, { bounceScale: 1, duration: 0.45, ease: 'elastic.out' });
    } else {
      this.bounceBack(b, b.hasTarget ? b.targetPos : b.anchor);
    }

    this.pinchReady = false;
    this.mergeCandidate = null;
  };

  private bounceBack(b: PlushBuddy, dest: Vec2) {
    sound.boing(0.65, 1.0);
    tweenTo(b.pos, {
      x: dest.x,
      y: dest.y,
      duration: 0.52,
      ease: 'elastic.out',
    });
    b.bounceScale = 1.1;
    tweenTo(b, {
      bounceScale: 1,
      duration: 0.46,
      ease: 'elastic.out',
    });
  }

  private spawnPieceAt(x: number, y: number) {
    const idx = this.countPieces() + 1;
    if (idx > MAX_PIECES) return;
    const rolePool = ROLES;
    const role = rolePool[(idx * 3) % rolePool.length];
    const id = `piece-${Date.now().toString(36)}-${idx}`;
    const piece = this.ensure(id, role, { x, y }, 38);
    piece.isPiece = true;
    piece.zIndex = 4;
    piece.bounceScale = 0.25;
    tweenTo(piece, {
      bounceScale: 1,
      duration: 0.55,
      ease: 'elastic.out',
    });
    piece.wave = 1;
    tweenTo(piece, { wave: 0, duration: 0.85, ease: 'power2.out' });
    sound.pop(1.1);
    this.emitSparkles(x, y, piece.currentPalette, 14);
    this.onPiecesChange?.(this.countPieces());
  }

  hitAt(x: number, y: number): PlushBuddy | null {
    const sorted = Array.from(this.buddies.values()).sort((a, b) => b.zIndex - a.zIndex);
    for (const b of sorted) {
      if (b.alpha < 0.2) continue;
      const dist = Math.hypot(x - b.pos.x, y - (b.pos.y - b.hopLift));
      if (dist <= b.r * 1.15) return b;
    }
    return null;
  }

  ensure(id: string, role: RoleSpec = ROLES[0], pos?: Vec2, r = 90): PlushBuddy {
    const existing = this.buddies.get(id);
    if (existing) {
      if (pos && !existing.dragging) {
        existing.pos.x = pos.x;
        existing.pos.y = pos.y;
        existing.anchor.x = pos.x;
        existing.anchor.y = pos.y;
      }
      existing.r = r;
      existing.baseR = r;
      return existing;
    }
    const buddy = new PlushBuddy(id, role);
    const startX = pos?.x ?? this.w * 0.5;
    const startY = pos?.y ?? this.h * 0.44;
    buddy.pos = { x: startX, y: startY };
    buddy.anchor = { x: startX, y: startY };
    buddy.targetPos = { x: startX, y: startY };
    buddy.r = r;
    buddy.baseR = r;
    this.buddies.set(id, buddy);
    return buddy;
  }

  get(id: string): PlushBuddy | undefined {
    return this.buddies.get(id);
  }

  remove(id: string) {
    const b = this.buddies.get(id);
    if (!b) return;
    killTweensOf(b);
    killTweensOf(b.pos);
    b.orbitCancel?.();
    this.buddies.delete(id);
  }

  allBuddies(): PlushBuddy[] {
    return Array.from(this.buddies.values());
  }

  countPieces(): number {
    let n = 0;
    for (const b of this.buddies.values()) {
      if (b.isPiece) n++;
    }
    return n;
  }

  clearPieces() {
    for (const b of this.buddies.values()) {
      if (b.isPiece) {
        this.emitSparkles(b.pos.x, b.pos.y, b.currentPalette, 6);
        this.remove(b.id);
      }
    }
    this.onPiecesChange?.(0);
  }

  become(
    buddy: PlushBuddy,
    role: RoleSpec,
    opts: { wave?: boolean; burst?: boolean; sound?: boolean } = {}
  ) {
    const sameForm = buddy.form === role.form && buddy.paletteKey === role.palette;
    if (!sameForm) {
      buddy.morphTo(role);
      if (opts.burst !== false) {
        this.emitSparkles(buddy.pos.x, buddy.pos.y - buddy.hopLift, PALETTES[role.palette], 14);
      }
      if (opts.sound !== false) {
        sound.morph(1.0);
      }
    } else if (opts.wave) {
      this.cheer(buddy, 0.55);
    }
  }

  cheer(buddy: PlushBuddy, strength = 0.8) {
    sound.poke(1.0 + (Math.random() - 0.5) * 0.12);
    buddy.bounceScale = 1 - 0.14 * strength;
    tweenTo(buddy, { bounceScale: 1, duration: 0.5, ease: 'elastic.out' });
    buddy.hopLift = 0;
    const hopApex = { v: 0 };
    tweenTo(hopApex, {
      v: Math.PI,
      duration: 0.36,
      ease: 'sine.inOut',
      onUpdate: () => {
        buddy.hopLift = Math.sin(hopApex.v) * 18 * strength;
      },
      onComplete: () => {
        buddy.hopLift = 0;
      },
    });
    buddy.happy = 1;
    tweenTo(buddy, { happy: 0, duration: 0.9, ease: 'power2.out' });
    buddy.wave = 1;
    tweenTo(buddy, { wave: 0, duration: 0.85, ease: 'power2.out' });
    this.emitSparkles(buddy.pos.x, buddy.pos.y - buddy.r * 0.2, buddy.currentPalette, 9);
  }

  hop(
    buddy: PlushBuddy,
    to: Vec2,
    opts: { duration?: number; arcHeight?: number; r?: number; alpha?: number; delay?: number; onDone?: () => void } = {}
  ) {
    const dur = opts.duration ?? 0.58;
    const arcH = opts.arcHeight ?? 58;
    const p0x = buddy.pos.x;
    const p0y = buddy.pos.y;
    const cpx = (p0x + to.x) * 0.5;
    const cpy = Math.min(p0y, to.y) - arcH;

    buddy.targetPos = { ...to };
    buddy.hasTarget = true;
    buddy.arc = {
      active: true,
      p0x,
      p0y,
      cpx,
      cpy,
      p1x: to.x,
      p1y: to.y,
      t: 0,
      fromR: buddy.r,
      toR: opts.r ?? buddy.r,
      fromAlpha: buddy.alpha,
      toAlpha: opts.alpha ?? buddy.alpha,
    };

    tweenTo(buddy.arc, {
      t: 1,
      duration: dur,
      delay: opts.delay ?? 0,
      ease: 'power2.inOut',
      onUpdate: () => {
        const t = buddy.arc.t;
        const u = 1 - t;
        buddy.pos.x = u * u * buddy.arc.p0x + 2 * u * t * buddy.arc.cpx + t * t * buddy.arc.p1x;
        buddy.pos.y = u * u * buddy.arc.p0y + 2 * u * t * buddy.arc.cpy + t * t * buddy.arc.p1y;
        buddy.r = lerpNum(buddy.arc.fromR, buddy.arc.toR, t);
        buddy.alpha = lerpNum(buddy.arc.fromAlpha, buddy.arc.toAlpha, t);
        buddy.tilt = Math.sin(t * Math.PI) * 0.14 * Math.sign(to.x - p0x || 1);
      },
      onComplete: () => {
        buddy.arc.active = false;
        buddy.pos.x = to.x;
        buddy.pos.y = to.y;
        buddy.anchor.x = to.x;
        buddy.anchor.y = to.y;
        buddy.r = opts.r ?? buddy.r;
        buddy.alpha = opts.alpha ?? buddy.alpha;
        buddy.tilt = 0;
        buddy.bounceScale = 0.88;
        tweenTo(buddy, { bounceScale: 1, duration: 0.42, ease: 'elastic.out' });
        opts.onDone?.();
      },
    });
  }

  split(
    origin: PlushBuddy,
    specs: { id: string; role: RoleSpec; to: Vec2; r: number }[],
    onLand?: (id: string, b: PlushBuddy) => void
  ): PlushBuddy[] {
    sound.morph(1.1);
    this.emitSparkles(origin.pos.x, origin.pos.y, origin.currentPalette, 16);
    const created: PlushBuddy[] = [];

    specs.forEach((spec, idx) => {
      const pod = this.ensure(spec.id, spec.role, { x: origin.pos.x, y: origin.pos.y }, origin.r * 0.55);
      pod.alpha = 0.95;
      pod.zIndex = 2 + idx;
      pod.wave = 1;
      tweenTo(pod, { wave: 0, duration: 1.0, delay: idx * 0.08, ease: 'power2.out' });
      this.hop(pod, spec.to, {
        duration: 0.62,
        arcHeight: 64 + (idx % 2) * 26,
        r: spec.r,
        alpha: 1,
        delay: idx * 0.075,
        onDone: () => {
          sound.pop(0.95 + idx * 0.08);
          this.emitSparkles(pod.pos.x, pod.pos.y, pod.currentPalette, 10);
          onLand?.(spec.id, pod);
        },
      });
      created.push(pod);
    });

    return created;
  }

  gather(into: PlushBuddy, buddies: PlushBuddy[], onDone?: () => void) {
    let remaining = buddies.length;
    if (remaining === 0) {
      onDone?.();
      return;
    }

    buddies.forEach((b, idx) => {
      this.hop(b, { x: into.pos.x, y: into.pos.y }, {
        duration: 0.48,
        arcHeight: 46,
        r: into.r * 0.45,
        alpha: 0.1,
        delay: idx * 0.05,
        onDone: () => {
          this.remove(b.id);
          remaining--;
          if (remaining === 0) {
            sound.gulp(1.05);
            this.emitSparkles(into.pos.x, into.pos.y, into.currentPalette, 16);
            into.bounceScale = 1.16;
            tweenTo(into, { bounceScale: 1, duration: 0.48, ease: 'elastic.out' });
            onDone?.();
          }
        },
      });
    });
  }

  whirl(
    buddy: PlushBuddy,
    cx: number,
    cy: number,
    radius: number,
    durSec = 0.86,
    onDone?: () => void
  ) {
    buddy.orbitCancel?.();
    buddy.orbiting = true;
    const state = { angle: -Math.PI * 0.5, scale: 0.72 };
    const cancel1 = tweenTo(state, {
      angle: Math.PI * 1.5,
      scale: 1,
      duration: durSec,
      ease: 'power2.inOut',
      onUpdate: () => {
        const taper = 1 - (state.angle + Math.PI * 0.5) / (Math.PI * 2);
        const rOrbit = radius * Math.max(0, taper);
        buddy.pos.x = cx + Math.cos(state.angle) * rOrbit;
        buddy.pos.y = cy + Math.sin(state.angle) * rOrbit * 0.78;
        buddy.bounceScale = state.scale;
        buddy.tilt = Math.cos(state.angle) * 0.14;
      },
      onComplete: () => {
        buddy.orbiting = false;
        buddy.pos.x = cx;
        buddy.pos.y = cy;
        buddy.anchor.x = cx;
        buddy.anchor.y = cy;
        buddy.tilt = 0;
        this.cheer(buddy, 0.75);
        onDone?.();
      },
    });
    buddy.orbitCancel = () => {
      cancel1();
      buddy.orbiting = false;
    };
  }

  backdrop(
    paletteKey: PaletteKey,
    word: string,
    form: MascotForm = 'squircle',
    origin?: Vec2
  ) {
    const pal = PALETTES[paletteKey] ?? PALETTES.amber;
    const prevKey = this.currentBackdrop.paletteKey;
    const changed = prevKey !== paletteKey || this.currentBackdrop.word !== word;

    this.currentBackdrop = { paletteKey, word, form };
    this.bgSoftHex = pal.soft;
    this.onBackdrop?.(this.currentBackdrop);

    if (!changed) return;

    const ox = origin?.x ?? this.w * 0.5;
    const oy = origin?.y ?? this.h * 0.44;
    const maxR = Math.hypot(
      Math.max(ox, this.w - ox),
      Math.max(oy, this.h - oy)
    );

    const veil: BackdropVeil = {
      x: ox,
      y: oy,
      color: pal.bg,
      soft: pal.soft,
      progress: 0,
      maxR: maxR * 1.15,
    };
    this.veils.push(veil);

    tweenTo(veil, {
      progress: 1,
      duration: 0.88,
      ease: 'power3.out',
      onComplete: () => {
        this.bgHex = veil.color;
        const idx = this.veils.indexOf(veil);
        if (idx >= 0) this.veils.splice(idx, 1);
      },
    });
  }

  backdropInstant(paletteKey: PaletteKey, word: string, form: MascotForm = 'squircle') {
    const pal = PALETTES[paletteKey] ?? PALETTES.amber;
    this.bgHex = pal.bg;
    this.bgSoftHex = pal.soft;
    this.veils = [];
    this.currentBackdrop = { paletteKey, word, form };
    this.onBackdrop?.(this.currentBackdrop);
  }

  emitSparkles(x: number, y: number, palette: PaletteSpec, count = 12) {
    const colors = ['#f5be2c', palette.accent, palette.highlight, '#ffffff', palette.word];
    const shapes: SparkleParticle['shape'][] = ['star', 'diamond', 'dot'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 65 + Math.random() * 145;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        size: 3.5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.34,
        color: colors[i % colors.length],
        shape: shapes[i % shapes.length],
      });
    }
  }

  private loop = (now: number) => {
    if (this.destroyed) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    this.stepPhysics(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  };

  private stepPhysics(dt: number) {
    for (const b of this.buddies.values()) {
      b.blinkCooldown -= dt;
      if (b.blinkCooldown <= 0) {
        b.blinkCooldown = 2.4 + Math.random() * 3.8;
        b.blink = 0;
        tweenTo(b, {
          blink: 1,
          duration: 0.09,
          ease: 'power2.out',
          onComplete: () => {
            tweenTo(b, { blink: 0, duration: 0.11, ease: 'power2.in' });
          },
        });
      }

      if (this.pointerActive) {
        const dx = this.pointer.x - b.pos.x;
        const dy = this.pointer.y - b.pos.y;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = clampNum(dist / 260, 0, 1);
        const tx = (dx / dist) * reach;
        const ty = (dy / dist) * reach;
        b.look[0] = lerpNum(b.look[0], tx, Math.min(1, dt * 10));
        b.look[1] = lerpNum(b.look[1], ty, Math.min(1, dt * 10));

        if (!b.dragging && !b.arc.active && !b.orbiting) {
          const pointerTilt = clampNum(dx / 920, -0.08, 0.08) * (dist < 420 ? 1 : 0.35);
          const motionTilt = clampNum(b.vel.x / 1350, -0.16, 0.16);
          const targetTilt = pointerTilt + motionTilt;
          b.tilt = lerpNum(b.tilt, targetTilt, Math.min(1, dt * 8));
        }
      } else if (!b.dragging && !b.arc.active && !b.orbiting) {
        const motionTilt = clampNum(b.vel.x / 1350, -0.16, 0.16);
        b.tilt = lerpNum(b.tilt, motionTilt, Math.min(1, dt * 8));
      }
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      p.vy += 170 * dt;
      p.vx *= Math.pow(0.28, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Base pastel backdrop
    ctx.fillStyle = this.bgHex;
    ctx.fillRect(0, 0, this.w, this.h);

    // Soft editorial ambient glow & floating stardust motes
    const ambient = ctx.createRadialGradient(
      this.w * 0.5,
      this.h * 0.42,
      20,
      this.w * 0.5,
      this.h * 0.45,
      Math.max(this.w, this.h) * 0.65
    );
    ambient.addColorStop(0, `${this.bgSoftHex}cc`);
    ambient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ambient;
    ctx.fillRect(0, 0, this.w, this.h);

    // 2. Feathered radial silk sweep veils
    for (const v of this.veils) {
      const radius = Math.max(1, v.progress * v.maxR);
      const innerR = Math.max(0, radius * 0.55 - 80);
      const grad = ctx.createRadialGradient(v.x, v.y, innerR, v.x, v.y, radius);
      grad.addColorStop(0, v.color);
      grad.addColorStop(0.74, v.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // Subtle drifting bokeh stardust
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const seed = i * 1.71;
      const mx = ((Math.sin(seed * 3.1 + this.elapsed * 0.14) * 0.5 + 0.5) * this.w);
      const my = ((Math.cos(seed * 2.3 - this.elapsed * 0.11) * 0.5 + 0.5) * this.h);
      const mr = 4 + (i % 4) * 3.5;
      ctx.globalAlpha = 0.08 + Math.sin(this.elapsed * 0.9 + seed) * 0.04;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : this.bgSoftHex;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Curved dotted pastel ribbon when pulling a cohort buddy out of Core
    const core = this.buddies.get(CORE_ID);
    if (core && core.dragging) {
      const dist = Math.hypot(core.pos.x - core.anchor.x, core.pos.y - core.anchor.y);
      if (dist > core.r * 0.72) {
        ctx.save();
        const midX = (core.anchor.x + core.pos.x) * 0.5;
        const midY = (core.anchor.y + core.pos.y) * 0.5 - Math.min(48, dist * 0.18);
        ctx.setLineDash([7, 9]);
        ctx.lineCap = 'round';
        ctx.lineWidth = this.pinchReady ? 3.5 : 2.5;
        ctx.strokeStyle = this.pinchReady
          ? core.currentPalette.accent
          : `${core.currentPalette.ink}44`;
        ctx.beginPath();
        ctx.moveTo(core.anchor.x, core.anchor.y);
        ctx.quadraticCurveTo(midX, midY, core.pos.x, core.pos.y);
        ctx.stroke();
        ctx.setLineDash([]);

        if (this.pinchReady) {
          ctx.fillStyle = `${core.currentPalette.highlight}55`;
          ctx.beginPath();
          ctx.arc(core.anchor.x, core.anchor.y, 14 + Math.sin(this.elapsed * 8) * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = core.currentPalette.accent;
          ctx.beginPath();
          ctx.arc(core.anchor.x, core.anchor.y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 3b. Bold solid Hero display typography behind Vex (matches poster silhouette!)
    const coreBuddy = this.buddies.get(CORE_ID);
    const scrollTop = typeof window !== 'undefined' ? window.scrollY : 0;
    if (scrollTop < this.h * 0.72 && this.currentBackdrop.word) {
      const heroAlpha = clampNum(1 - scrollTop / Math.max(260, this.h * 0.5), 0, 1);
      if (heroAlpha > 0.02) {
        const wordText = this.currentBackdrop.word;
        const lenScale = wordText.length > 10 ? 0.78 : wordText.length > 7 ? 0.9 : 1;
        const fontSize = Math.round(clampNum(this.w * 0.155 * lenScale, 58, 220));
        const wordY = coreBuddy ? coreBuddy.anchor.y + fontSize * 0.04 : this.h * 0.48;
        const pal = PALETTES[this.currentBackdrop.paletteKey] ?? PALETTES.amber;

        ctx.save();
        ctx.globalAlpha = heroAlpha * 0.96;
        ctx.fillStyle = pal.word;
        ctx.font = `800 ${fontSize}px "Bricolage Grotesque Variable", ui-rounded, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(wordText, this.w * 0.5, wordY, this.w * 0.92);
        ctx.restore();
      }
    }

    // 4. Render PlushBuddies sorted by zIndex
    const ordered = Array.from(this.buddies.values()).sort((a, b) => a.zIndex - b.zIndex);
    for (const b of ordered) {
      if (b.alpha <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = b.alpha;
      drawPlushMascot({
        ctx,
        cx: b.pos.x,
        cy: b.pos.y - b.hopLift,
        r: b.r,
        form: b.form,
        glyph: b.effectiveGlyph,
        palette: b.currentPalette,
        time: this.elapsed,
        hopFlip: b.hopFlip,
        tilt: b.tilt,
        look: b.look,
        blink: b.blink,
        happy: b.happy,
        wave: b.wave,
        bounceScale: b.bounceScale,
      });
      ctx.restore();
    }

    // 5. Render confetti & sparkle particles
    for (const p of this.sparkles) {
      const k = 1 - p.life / p.maxLife;
      const sz = p.size * (0.4 + 0.6 * k);
      ctx.save();
      ctx.globalAlpha = clampNum(k * 1.15, 0, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'dot') {
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.72, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        // 4-point cute twinkle star
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? sz : sz * 0.36;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

export function clearStageHelperTimers() {
  void delayCall;
}
