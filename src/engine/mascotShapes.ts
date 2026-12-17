import type { MascotForm, PaletteSpec } from '../data/yuvexa';

export interface PlushRenderOpts {
  ctx: CanvasRenderingContext2D;
  cx: number;
  cy: number;
  r: number;
  form: MascotForm;
  glyph?: string;
  palette: PaletteSpec;
  time: number;
  hopFlip: number;
  tilt: number;
  look: [number, number];
  blink: number;
  happy: number;
  wave: number;
  bounceScale: number;
}

export type VexPose = 'stand' | 'jump' | 'laptop';

const spriteImages: Partial<Record<VexPose, HTMLImageElement>> = {};
const tintCache = new Map<string, HTMLCanvasElement>();
const loadListeners = new Set<() => void>();
let initStarted = false;

export function onSpritesLoad(fn: () => void): () => void {
  loadListeners.add(fn);
  return () => {
    loadListeners.delete(fn);
  };
}

function ensureSpritesLoaded() {
  if (initStarted || typeof Image === 'undefined') return;
  initStarted = true;
  (['stand', 'jump', 'laptop'] as VexPose[]).forEach((pose) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      for (const listener of loadListeners) listener();
    };
    img.src = `./vex/${pose}.png`;
    spriteImages[pose] = img;
  });
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Dynamically recolors ONLY Vex's deep emerald plumage/varsity wool pixels
 * to harmonize with non-default palette tracks while preserving cream sleeves,
 * gold V crest, gold Y chest letter, golden beak, eyes, and sneaker highlights.
 */
function getTintedSprite(pose: VexPose, img: HTMLImageElement, targetAccentHex: string): HTMLImageElement | HTMLCanvasElement {
  if (typeof document === 'undefined' || !img.complete || img.naturalWidth === 0) return img;
  const lower = targetAccentHex.toLowerCase();
  if (lower === '#154730' || lower === '#0a4d32') return img;

  const key = `${pose}:${lower}`;
  const existing = tintCache.get(key);
  if (existing) return existing;

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return img;

  octx.drawImage(img, 0, 0);
  const frame = octx.getImageData(0, 0, w, h);
  const data = frame.data;
  const [tr, tg, tb] = parseHexRgb(targetAccentHex);

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 8) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Identify cool emerald feathers & forest wool (strictly G dominant over R, moderate/low brightness)
    const lum = (r * 0.299 + g * 0.587 + b * 0.114);
    const isGreenPlumage = g > r + 5 && g >= b && lum < 145;
    if (isGreenPlumage) {
      // Preserve natural 3D light/fold shading value relative to emerald base (~70 lum max)
      const shadeScale = Math.min(1.55, lum / 42);
      const blendAmt = Math.min(1, (g - r) / 14);
      const nr = Math.min(255, Math.round(tr * shadeScale));
      const ng = Math.min(255, Math.round(tg * shadeScale));
      const nb = Math.min(255, Math.round(tb * shadeScale));
      data[i] = Math.round(r * (1 - blendAmt) + nr * blendAmt);
      data[i + 1] = Math.round(g * (1 - blendAmt) + ng * blendAmt);
      data[i + 2] = Math.round(b * (1 - blendAmt) + nb * blendAmt);
    }
  }

  octx.putImageData(frame, 0, 0);
  tintCache.set(key, off);
  return off;
}

export function poseForState(form: MascotForm, hopFlip: number, happy: number, wave: number): VexPose {
  if (hopFlip > 0.04 || happy > 0.32 || wave > 0.36) return 'jump';
  if (
    form === 'brackets' ||
    form === 'terminal' ||
    form === 'neural' ||
    form === 'bars' ||
    form === 'question' ||
    form === 'clock'
  ) {
    return 'laptop';
  }
  return 'stand';
}

/**
 * Renders Yuvexa's high-resolution 3D Vex figurine seamlessly into canvas
 * with pose state switching (stand / jump / laptop), smooth parallax lean,
 * ambient studio grounding shadow, and optional palette jacket harmonization.
 */
export function drawPlushMascot(opts: PlushRenderOpts) {
  const { ctx, cx, cy, r, form, palette, time, hopFlip, tilt, look, happy, wave, bounceScale } = opts;
  if (r < 4) return;

  ensureSpritesLoaded();
  const pose = poseForState(form, hopFlip, happy, wave);
  const img = spriteImages[pose];

  const breathe = 1 + Math.sin(time * 2.5 + cx * 0.01) * 0.018;
  const flipScaleX = hopFlip > 0 ? Math.max(0.16, Math.abs(Math.cos(hopFlip * Math.PI * 2))) : 1;
  const jumpLift = pose === 'jump' ? -r * (0.14 + Math.sin(hopFlip * Math.PI) * 0.42) : 0;

  // Target visual height proportional to stage radius r (spacious editorial presence!)
  const targetH = r * (pose === 'stand' ? 2.85 : pose === 'jump' ? 2.68 : 2.35);

  ctx.save();
  ctx.translate(cx + look[0] * r * 0.04, cy + jumpLift + look[1] * r * 0.03);

  // Studio ambient contact shadow tuned directly underneath sneakers
  ctx.save();
  const shScale = pose === 'jump' ? 0.68 : pose === 'laptop' ? 1.12 : 0.94;
  const shY = targetH * 0.48 - jumpLift;
  const shGrad = ctx.createRadialGradient(0, shY, 0, 0, shY, r * 0.98 * shScale);
  shGrad.addColorStop(0, 'rgba(12, 24, 18, 0.28)');
  shGrad.addColorStop(0.55, 'rgba(12, 24, 18, 0.1)');
  shGrad.addColorStop(1, 'rgba(12, 24, 18, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, shY, r * 0.98 * shScale, r * 0.2 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.rotate(tilt + look[0] * 0.035);
  ctx.scale(bounceScale * flipScaleX * breathe, bounceScale / breathe);

  if (img && img.complete && img.naturalWidth > 0) {
    const src = getTintedSprite(pose, img, palette.shadow);
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawH = targetH;
    const drawW = drawH * aspect;
    ctx.drawImage(src, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  }

  ctx.restore();
}
