export type EaseName =
  | 'linear'
  | 'power2.out'
  | 'power2.in'
  | 'power2.inOut'
  | 'power3.out'
  | 'power3.inOut'
  | 'back.out'
  | 'elastic.out'
  | 'sine.inOut';

export function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function wrapNum(v: number, max: number, min = 0): number {
  const span = max - min;
  if (span <= 0) return min;
  return ((((v - min) % span) + span) % span) + min;
}

export function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function evalEase(name: EaseName, rawT: number): number {
  const t = clampNum(rawT, 0, 1);
  switch (name) {
    case 'linear':
      return t;
    case 'power2.in':
      return t * t;
    case 'power2.out':
      return 1 - (1 - t) * (1 - t);
    case 'power2.inOut':
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    case 'power3.out':
      return 1 - Math.pow(1 - t, 3);
    case 'power3.inOut':
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'sine.inOut':
      return -(Math.cos(Math.PI * t) - 1) / 2;
    case 'back.out': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    case 'elastic.out': {
      if (t === 0 || t === 1) return t;
      const c4 = (2 * Math.PI) / 3.2;
      return Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }
  }
}

interface ActivePropTween {
  target: Record<string, number>;
  props: { key: string; from: number; to: number }[];
  startMs: number;
  durationMs: number;
  ease: EaseName;
  onUpdate?: () => void;
  onComplete?: () => void;
  cancelled: boolean;
}

interface ScheduledCall {
  fireAtMs: number;
  fn: () => void;
  cancelled: boolean;
}

const RESERVED_KEYS = new Set([
  'duration',
  'delay',
  'ease',
  'onUpdate',
  'onComplete',
  'overwrite',
]);

const activeTweens = new Set<ActivePropTween>();
const activeCalls = new Set<ScheduledCall>();
let rafHandle = 0;

function ensureLoop() {
  if (rafHandle || typeof requestAnimationFrame === 'undefined') return;
  const tick = (now: number) => {
    rafHandle = 0;

    if (activeCalls.size > 0) {
      const due: ScheduledCall[] = [];
      for (const call of activeCalls) {
        if (call.cancelled) {
          activeCalls.delete(call);
          continue;
        }
        if (now >= call.fireAtMs) {
          activeCalls.delete(call);
          due.push(call);
        }
      }
      for (const call of due) {
        if (!call.cancelled) call.fn();
      }
    }

    if (activeTweens.size > 0) {
      const finished: ActivePropTween[] = [];
      for (const tw of activeTweens) {
        if (tw.cancelled) {
          activeTweens.delete(tw);
          continue;
        }
        if (now < tw.startMs) continue;
        const elapsed = now - tw.startMs;
        const rawT = tw.durationMs <= 0 ? 1 : clampNum(elapsed / tw.durationMs, 0, 1);
        const eased = evalEase(tw.ease, rawT);
        for (const prop of tw.props) {
          tw.target[prop.key] = prop.from + (prop.to - prop.from) * eased;
        }
        tw.onUpdate?.();
        if (rawT >= 1) {
          activeTweens.delete(tw);
          finished.push(tw);
        }
      }
      for (const tw of finished) {
        if (!tw.cancelled) tw.onComplete?.();
      }
    }

    if (activeTweens.size > 0 || activeCalls.size > 0) {
      rafHandle = requestAnimationFrame(tick);
    }
  };
  rafHandle = requestAnimationFrame(tick);
}

export interface TweenOptions {
  duration: number;
  delay?: number;
  ease?: EaseName;
  onUpdate?: () => void;
  onComplete?: () => void;
  [key: string]: unknown;
}

export function tweenTo(target: object, opts: TweenOptions): () => void {
  const record = target as Record<string, number>;
  const propKeys: string[] = [];
  for (const key of Object.keys(opts)) {
    if (RESERVED_KEYS.has(key)) continue;
    if (typeof opts[key] === 'number') propKeys.push(key);
  }

  for (const existing of activeTweens) {
    if (existing.target !== record) continue;
    existing.props = existing.props.filter((p) => !propKeys.includes(p.key));
    if (existing.props.length === 0) {
      existing.cancelled = true;
      activeTweens.delete(existing);
    }
  }

  const props = propKeys.map((key) => ({
    key,
    from: typeof record[key] === 'number' ? record[key] : 0,
    to: opts[key] as number,
  }));

  const delayMs = Math.max(0, (opts.delay ?? 0) * 1000);
  const durationMs = Math.max(0, opts.duration * 1000);

  if (delayMs === 0 && durationMs === 0) {
    for (const p of props) record[p.key] = p.to;
    opts.onUpdate?.();
    opts.onComplete?.();
    return () => {};
  }

  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const tw: ActivePropTween = {
    target: record,
    props,
    startMs: now + delayMs,
    durationMs,
    ease: opts.ease ?? 'power2.out',
    onUpdate: opts.onUpdate,
    onComplete: opts.onComplete,
    cancelled: false,
  };
  activeTweens.add(tw);
  ensureLoop();

  return () => {
    tw.cancelled = true;
    activeTweens.delete(tw);
  };
}

export function killTweensOf(target: unknown): void {
  for (const tw of activeTweens) {
    if (tw.target === target) {
      tw.cancelled = true;
      activeTweens.delete(tw);
    }
  }
}

export function delayCall(delaySec: number, fn: () => void): () => void {
  if (delaySec <= 0) {
    fn();
    return () => {};
  }
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const call: ScheduledCall = {
    fireAtMs: now + delaySec * 1000,
    fn,
    cancelled: false,
  };
  activeCalls.add(call);
  ensureLoop();
  return () => {
    call.cancelled = true;
    activeCalls.delete(call);
  };
}
