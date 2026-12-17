import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BASE_BG,
  CORE_ID,
  DAY_STORIES,
  DEFAULT_HERO_ROLE,
  interpretDemand,
  PALETTES,
  PaletteKey,
  RoleSpec,
  ROLES,
  SCENE_PRESETS,
  TEAM_PODS,
  VALIDATION_PROMPTS,
} from '../data/yuvexa';
import { sound } from './chimes';
import { BackdropInfo, PlushBuddy, YuvexaStage } from './stage';
import { clampNum, delayCall, lerpNum, tweenTo } from './tween';

export interface ReelState {
  index: number;
  setIndex: (idx: number) => void;
  step: (delta: number) => void;
}

interface YuvexaContextValue {
  stageRef: React.RefObject<HTMLCanvasElement | null>;
  activeRole: RoleSpec;
  backdrop: BackdropInfo;
  activeStop: string;
  wallWord: string;
  soundOn: boolean;
  pieceCount: number;
  activePodIdx: number;
  validationIdx: number;
  validationState: 'pending' | 'approved' | 'rejected';
  reel: ReelState;
  heroSubmitted: boolean;
  heroAutoPlay: boolean;
  toggleHeroAutoPlay: () => void;
  toggleSound: () => void;
  becomeRole: (
    role: RoleSpec,
    opts?: { fromPrompt?: boolean; silent?: boolean; origin?: { x: number; y: number } }
  ) => void;
  submitHeroPrompt: (raw: string) => boolean;
  selectReelRole: (idx: number, origin?: { x: number; y: number }) => void;
  cheerCore: () => void;
  cheerPod: (idx: number) => void;
  clearPieces: () => void;
  cycleValidation: (nextIdx?: number) => void;
  decideValidation: (decision: 'approved' | 'rejected') => void;
  scrollToStop: (stopId: string) => void;
  announceStop: (stopId: string) => void;
}

const YuvexaContext = createContext<YuvexaContextValue | null>(null);

function applyCssPalette(paletteKey: PaletteKey) {
  const pal = PALETTES[paletteKey] ?? PALETTES.emerald;
  const root = document.documentElement;
  root.style.setProperty('--bg', pal.bg);
  root.style.setProperty('--ink', pal.ink);
  root.style.setProperty('--accent', pal.accent);
  root.style.setProperty('--soft', pal.soft);
  root.style.setProperty('--word', pal.word);
  root.style.setProperty('--highlight', pal.highlight);
  root.style.setProperty('--shadow', pal.shadow);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', pal.bg);
}

export const YuvexaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const stageRef = useRef<HTMLCanvasElement | null>(null);
  const stageObjRef = useRef<YuvexaStage | null>(null);

  const [activeRole, setActiveRole] = useState<RoleSpec>(DEFAULT_HERO_ROLE);
  const [backdrop, setBackdrop] = useState<BackdropInfo>({
    paletteKey: DEFAULT_HERO_ROLE.palette,
    word: SCENE_PRESETS.be?.word ?? 'Yuvexa',
    form: DEFAULT_HERO_ROLE.form,
  });
  const [activeStop, setActiveStop] = useState<string>('be');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [pieceCount, setPieceCount] = useState<number>(0);
  const [activePodIdx, setActivePodIdx] = useState<number>(0);
  const [reelIdx, setReelIdx] = useState<number>(0);
  const [validationIdx, setValidationIdx] = useState<number>(0);
  const [validationState, setValidationState] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [heroSubmitted, setHeroSubmitted] = useState<boolean>(false);
  const [heroAutoPlay, setHeroAutoPlay] = useState<boolean>(true);

  const activeRoleRef = useRef<RoleSpec>(DEFAULT_HERO_ROLE);
  const activeStopRef = useRef<string>('be');
  const heroSubmittedRef = useRef<boolean>(false);
  const heroAutoPlayRef = useRef<boolean>(true);
  const manualHoldUntilRef = useRef<number>(0);
  const cycleCursorRef = useRef<number>(0);
  const validationIdxRef = useRef<number>(0);
  const validationStateRef = useRef<'pending' | 'approved' | 'rejected'>('pending');
  const teamSplitRef = useRef<boolean>(false);
  const podBuddiesRef = useRef<PlushBuddy[]>([]);
  const lastPodIdxRef = useRef<number>(-1);
  const targetCoreRef = useRef<{ x: number; y: number; r: number; alpha: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.41 : 300,
    r: 100,
    alpha: 1,
  });

  useEffect(() => {
    applyCssPalette(DEFAULT_HERO_ROLE.palette);
    document.documentElement.style.backgroundColor = BASE_BG;
  }, []);

  const syncBackdropForStop = useCallback((stopId: string) => {
    const st = stageObjRef.current;
    if (!st) return;
    const core = st.get(CORE_ID);

    if (stopId === 'be') {
      const r = activeRoleRef.current;
      st.backdrop(r.palette, r.word, r.form);
      applyCssPalette(r.palette);
      if (core) st.become(core, r, { burst: false, sound: false });
      return;
    }

    if (stopId === 'who') {
      const r = activeRoleRef.current;
      st.backdrop(r.palette, r.word, r.form);
      applyCssPalette(r.palette);
      if (core) st.become(core, r, { burst: false, sound: false });
      return;
    }

    if (stopId.startsWith('story-')) {
      const idx = Number(stopId.split('-')[1]) - 1;
      const story = DAY_STORIES[idx];
      if (story) {
        st.backdrop(story.role.palette, story.wallWord, story.role.form);
        applyCssPalette(story.role.palette);
        if (core) st.become(core, story.role, { wave: true });
      }
      return;
    }

    const preset = SCENE_PRESETS[stopId];
    if (preset) {
      st.backdrop(preset.palette, preset.word, preset.form);
      applyCssPalette(preset.palette);
      if (core) {
        const baseForPreset: RoleSpec = {
          id: `stop-${stopId}`,
          word: preset.word,
          form: preset.form,
          palette: preset.palette,
          does: preset.word,
          skills: [],
        };
        if (stopId === 'boss') {
          const vp = VALIDATION_PROMPTS[validationIdxRef.current] ?? VALIDATION_PROMPTS[0];
          const curDecision = validationStateRef.current;
          const form =
            curDecision === 'approved'
              ? vp.yes[2]
              : curDecision === 'rejected'
              ? vp.no[2]
              : preset.form;
          baseForPreset.form = form;
        }
        st.become(core, baseForPreset, { wave: stopId === 'get' });
      }
    }
  }, []);

  const computeLayoutTargets = useCallback(() => {
    const st = stageObjRef.current;
    if (!st) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const core = st.get(CORE_ID);
    if (!core) return;

    const stopNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'));
    let chosen = 'be';
    let bestScore = Infinity;

    for (const node of stopNodes) {
      const rect = node.getBoundingClientRect();
      const id = node.dataset.stop || 'be';
      if (id === 'team' && rect.top <= h * 0.45 && rect.bottom >= h * 0.45) {
        chosen = 'team';
        bestScore = -1;
        break;
      }
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - h * 0.46);
      if (rect.bottom > h * 0.12 && rect.top < h * 0.88 && dist < bestScore) {
        bestScore = dist;
        chosen = id;
      }
    }

    if (chosen !== activeStopRef.current) {
      activeStopRef.current = chosen;
      setActiveStop(chosen);
      syncBackdropForStop(chosen);
    }

    // Hero pieces gently fade away below Hero so they never clutter lower reading rows
    const heroFade = clampNum(1 - window.scrollY / Math.max(h * 0.65, 320), 0, 1);
    for (const b of st.allBuddies()) {
      if (b.isPiece && !b.dragging) {
        b.alpha = heroFade;
      }
    }

    // Team 330svh split/gather orchestration
    const teamEl = document.querySelector<HTMLElement>('[data-stop="team"]');
    if (teamEl) {
      const tRect = teamEl.getBoundingClientRect();
      const span = Math.max(1, tRect.height - h);
      const progress = clampNum(-tRect.top / span, 0, 1);
      const inSplitBand = tRect.top < h * 0.22 && tRect.bottom > h * 0.58;

      const stageIdx = clampNum(Math.floor(progress * TEAM_PODS.length), 0, TEAM_PODS.length - 1);
      if (stageIdx !== lastPodIdxRef.current && inSplitBand) {
        lastPodIdxRef.current = stageIdx;
        setActivePodIdx(stageIdx);
        const podBuddy = podBuddiesRef.current[stageIdx];
        if (podBuddy && !podBuddy.arc.active) {
          st.cheer(podBuddy, 0.65);
        }
      }

      if (inSplitBand && !teamSplitRef.current) {
        teamSplitRef.current = true;
        const podSpecs = TEAM_PODS.map((pod) => {
          const el = document.querySelector<HTMLElement>(`[data-pod="${pod.id}"]`);
          const r = el?.getBoundingClientRect();
          const x = r ? r.left + r.width * 0.5 : w * 0.5;
          const y = r ? r.top + r.height * 0.5 : h * 0.55;
          const radius = clampNum(Math.min(w, h) * 0.08, 48, 68);
          return { id: `pod-${pod.id}`, role: pod.role, to: { x, y }, r: radius };
        });
        podBuddiesRef.current = st.split(core, podSpecs);
        targetCoreRef.current.alpha = 0;
        core.alpha = 0;
      } else if (inSplitBand && teamSplitRef.current) {
        targetCoreRef.current.alpha = 0;
        core.alpha = 0;
        TEAM_PODS.forEach((pod, i) => {
          const el = document.querySelector<HTMLElement>(`[data-pod="${pod.id}"]`);
          const b = podBuddiesRef.current[i];
          if (el && b && !b.arc.active && !b.dragging) {
            const rect = el.getBoundingClientRect();
            b.pos.x = rect.left + rect.width * 0.5;
            b.pos.y = rect.top + rect.height * 0.5;
            b.anchor.x = b.pos.x;
            b.anchor.y = b.pos.y;
            b.r = clampNum(Math.min(w, h) * 0.08, 48, 68);
          }
        });
      } else if (!inSplitBand && teamSplitRef.current) {
        teamSplitRef.current = false;
        const existingPods = [...podBuddiesRef.current];
        podBuddiesRef.current = [];
        core.alpha = 1;
        targetCoreRef.current.alpha = 1;
        st.gather(core, existingPods);
      }
    }

    // Core target position anchored cleanly to current section anchor element
    if (!teamSplitRef.current) {
      targetCoreRef.current.alpha = 1;
      const anchorEl = document.querySelector<HTMLElement>(`[data-anchor="${chosen}"]`);
      if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        const padR =
          chosen === 'be'
            ? clampNum(Math.min(w, h) * 0.19, 108, 154)
            : chosen === 'who'
            ? clampNum(Math.min(w, h) * 0.068, 42, 56)
            : chosen === 'questions'
            ? clampNum(Math.min(w, h) * 0.115, 72, 104)
            : clampNum(Math.min(w, h) * 0.145, 86, 128);

        const nextX = r.left + r.width * 0.5;
        const nextY = r.top + r.height * 0.5;
        const lateralShift = Math.abs(nextX - targetCoreRef.current.x);

        if (lateralShift > 120 && !core.dragging && !core.orbiting) {
          const apex = { t: 0 };
          tweenTo(apex, {
            t: Math.PI,
            duration: 0.44,
            ease: 'sine.inOut',
            onUpdate: () => {
              core.hopLift = Math.sin(apex.t) * 28;
            },
            onComplete: () => {
              core.hopLift = 0;
              core.bounceScale = 0.9;
              tweenTo(core, { bounceScale: 1, duration: 0.36, ease: 'elastic.out' });
            },
          });
        }

        targetCoreRef.current = {
          x: nextX,
          y: nextY,
          r: padR,
          alpha: 1,
        };
      }
    }
  }, [syncBackdropForStop]);

  // Mount canvas & stage loop
  useEffect(() => {
    const canvas = stageRef.current;
    if (!canvas) return;

    const stage = new YuvexaStage(canvas);
    stageObjRef.current = stage;

    stage.onBackdrop = (info) => {
      setBackdrop({ ...info });
    };
    stage.onPiecesChange = (count) => {
      setPieceCount(count);
    };

    const w = window.innerWidth;
    const h = window.innerHeight;
    const heroR = clampNum(Math.min(w, h) * 0.19, 108, 154);
    const heroX = w * 0.5;
    const heroY = clampNum(h * 0.45, 220, h - 200);

    const core = stage.ensure(CORE_ID, DEFAULT_HERO_ROLE, { x: heroX, y: heroY }, heroR);
    core.zIndex = 10;
    stage.backdropInstant(
      DEFAULT_HERO_ROLE.palette,
      SCENE_PRESETS.be?.word ?? 'Yuvexa',
      DEFAULT_HERO_ROLE.form
    );
    targetCoreRef.current = { x: heroX, y: heroY, r: heroR, alpha: 1 };

    const cancelWhirl = delayCall(0.12, () => {
      stage.whirl(core, heroX, heroY, Math.min(heroR * 0.52, 54), 0.78);
    });

    let followRaf = 0;
    let lastFrameMs = performance.now();
    let lastSeenScrollY = window.scrollY;
    const springVel = { x: 0, y: 0, r: 0 };

    const followLoop = (now: number) => {
      const dt = clampNum((now - lastFrameMs) / 1000, 0.004, 0.032);
      lastFrameMs = now;

      if (window.scrollY !== lastSeenScrollY || teamSplitRef.current) {
        lastSeenScrollY = window.scrollY;
        computeLayoutTargets();
      }

      const b = stage.get(CORE_ID);
      if (b && !b.dragging && !b.orbiting && !b.arc.active) {
        const tgt = targetCoreRef.current;
        const stiffness = 132;
        const damping = 18.2;

        const ax = (tgt.x - b.pos.x) * stiffness - springVel.x * damping;
        const ay = (tgt.y - b.pos.y) * stiffness - springVel.y * damping;
        const ar = (tgt.r - b.r) * stiffness - springVel.r * damping;

        springVel.x += ax * dt;
        springVel.y += ay * dt;
        springVel.r += ar * dt;

        b.pos.x += springVel.x * dt;
        b.pos.y += springVel.y * dt;
        b.r += springVel.r * dt;
        b.vel.x = springVel.x;
        b.vel.y = springVel.y;

        b.anchor.x = b.pos.x;
        b.anchor.y = b.pos.y;
        b.alpha = lerpNum(b.alpha, tgt.alpha, 1 - Math.exp(-12 * dt));
      } else {
        springVel.x = 0;
        springVel.y = 0;
        springVel.r = 0;
      }
      followRaf = requestAnimationFrame(followLoop);
    };
    followRaf = requestAnimationFrame(followLoop);

    const onScrollOrResize = () => {
      computeLayoutTargets();
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    // Initial measurement after layout settles
    const initTimer = delayCall(0.05, computeLayoutTargets);

    // Interval Hero showcase cycle across key Yuvexa roles & palettes
    const heroCycleRoles: RoleSpec[] = [
      ROLES[0], // SOC Analyst
      ROLES[1], // Full-Stack Dev
      ROLES[2], // Data Analyst
      ROLES[3], // Cloud Associate
      ROLES[5], // Applied AI
      ROLES[6], // UI/UX Designer
      ROLES[10], // Campus Cohort
      DEFAULT_HERO_ROLE, // Meet Vex
    ];

    const intervalId = window.setInterval(() => {
      if (!heroAutoPlayRef.current) return;
      if (activeStopRef.current !== 'be') return;
      if (performance.now() < manualHoldUntilRef.current) return;

      const coreBuddy = stage.get(CORE_ID);
      if (!coreBuddy || coreBuddy.dragging || coreBuddy.orbiting) return;

      const next = heroCycleRoles[cycleCursorRef.current % heroCycleRoles.length];
      cycleCursorRef.current += 1;

      activeRoleRef.current = next;
      setActiveRole(next);
      stage.become(coreBuddy, next, { wave: true, burst: true, sound: false });
      stage.backdrop(next.palette, next.word, next.form);
      applyCssPalette(next.palette);
    }, 3000);

    return () => {
      cancelWhirl();
      initTimer();
      window.clearInterval(intervalId);
      cancelAnimationFrame(followRaf);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      stage.destroy();
      stageObjRef.current = null;
    };
  }, [computeLayoutTargets]);

  const becomeRole = useCallback(
    (
      role: RoleSpec,
      opts?: { fromPrompt?: boolean; silent?: boolean; origin?: { x: number; y: number } }
    ) => {
      activeRoleRef.current = role;
      setActiveRole(role);
      if (opts?.fromPrompt) {
        heroSubmittedRef.current = true;
        setHeroSubmitted(true);
        manualHoldUntilRef.current = performance.now() + 8500;
      }

      const st = stageObjRef.current;
      if (!st) return;
      const core = st.get(CORE_ID);
      if (core) {
        st.become(core, role, { wave: true, burst: true, sound: !opts?.silent });
      }
      st.backdrop(role.palette, role.word, role.form, opts?.origin);
      applyCssPalette(role.palette);
    },
    []
  );

  const toggleHeroAutoPlay = useCallback(() => {
    setHeroAutoPlay((prev) => {
      const next = !prev;
      heroAutoPlayRef.current = next;
      if (next) {
        manualHoldUntilRef.current = 0;
      }
      return next;
    });
  }, []);

  const submitHeroPrompt = useCallback(
    (raw: string): boolean => {
      const role = interpretDemand(raw, activeRoleRef.current.palette);
      if (!role) return false;
      becomeRole(role, { fromPrompt: true });
      return true;
    },
    [becomeRole]
  );

  const selectReelRole = useCallback(
    (idx: number, origin?: { x: number; y: number }) => {
      const clamped = ((idx % ROLES.length) + ROLES.length) % ROLES.length;
      setReelIdx(clamped);
      const role = ROLES[clamped];
      becomeRole(role, { origin });
    },
    [becomeRole]
  );

  const reel = useMemo<ReelState>(
    () => ({
      index: reelIdx,
      setIndex: (idx: number) => {
        const clamped = ((idx % ROLES.length) + ROLES.length) % ROLES.length;
        setReelIdx(clamped);
      },
      step: (delta: number) => {
        const next = ((reelIdx + delta) % ROLES.length + ROLES.length) % ROLES.length;
        setReelIdx(next);
        const role = ROLES[next];
        becomeRole(role);
      },
    }),
    [reelIdx, becomeRole]
  );

  const toggleSound = useCallback(() => {
    sound.wake();
    setSoundOn((prev) => {
      const next = !prev;
      sound.set(next);
      if (next) sound.poke(1.2);
      return next;
    });
  }, []);

  const cheerCore = useCallback(() => {
    const st = stageObjRef.current;
    const core = st?.get(CORE_ID);
    if (st && core) st.cheer(core, 0.9);
  }, []);

  const cheerPod = useCallback((idx: number) => {
    const clamped = clampNum(idx, 0, TEAM_PODS.length - 1);
    lastPodIdxRef.current = clamped;
    setActivePodIdx(clamped);
    const st = stageObjRef.current;
    const podBuddy = podBuddiesRef.current[clamped];
    if (st && podBuddy) {
      st.cheer(podBuddy, 0.85);
    }
  }, []);

  const clearPieces = useCallback(() => {
    stageObjRef.current?.clearPieces();
  }, []);

  const decideValidation = useCallback((decision: 'approved' | 'rejected') => {
    validationStateRef.current = decision;
    setValidationState(decision);
    const st = stageObjRef.current;
    const core = st?.get(CORE_ID);
    if (!st || !core) return;
    const vp = VALIDATION_PROMPTS[validationIdxRef.current];
    const form = decision === 'approved' ? vp.yes[2] : vp.no[2];
    const palette: PaletteKey = decision === 'approved' ? 'emerald' : 'coral';
    st.become(core, {
      id: `val-${decision}`,
      word: decision === 'approved' ? 'Shortlisted' : 'Holdback',
      form,
      palette,
      does: '',
      skills: [],
    });
    if (decision === 'approved') sound.done();
    else sound.poke(0.8);
    st.backdrop(palette, decision === 'approved' ? 'Shortlisted' : 'Recalibrate', form);
    applyCssPalette(palette);
  }, []);

  const cycleValidation = useCallback((nextIdx?: number) => {
    const next =
      typeof nextIdx === 'number'
        ? nextIdx % VALIDATION_PROMPTS.length
        : (validationIdxRef.current + 1) % VALIDATION_PROMPTS.length;
    validationIdxRef.current = next;
    validationStateRef.current = 'pending';
    setValidationIdx(next);
    setValidationState('pending');
    const st = stageObjRef.current;
    const core = st?.get(CORE_ID);
    if (!st || !core) return;
    st.become(core, {
      id: 'val-pending',
      word: 'Review',
      form: 'shield',
      palette: 'coral',
      does: '',
      skills: [],
    });
    st.backdrop('coral', 'Review', 'shield');
    applyCssPalette('coral');
  }, []);

  const scrollToStop = useCallback((stopId: string) => {
    const el = document.querySelector<HTMLElement>(`[data-stop="${stopId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const announceStop = useCallback((stopId: string) => {
    activeStopRef.current = stopId;
    setActiveStop(stopId);
    syncBackdropForStop(stopId);
  }, [syncBackdropForStop]);

  const value = useMemo<YuvexaContextValue>(
    () => ({
      stageRef,
      activeRole,
      backdrop,
      activeStop,
      wallWord: backdrop.word,
      soundOn,
      pieceCount,
      activePodIdx,
      validationIdx,
      validationState,
      reel,
      heroSubmitted,
      heroAutoPlay,
      toggleHeroAutoPlay,
      toggleSound,
      becomeRole,
      submitHeroPrompt,
      selectReelRole,
      cheerCore,
      cheerPod,
      clearPieces,
      cycleValidation,
      decideValidation,
      scrollToStop,
      announceStop,
    }),
    [
      activeRole,
      backdrop,
      activeStop,
      soundOn,
      pieceCount,
      activePodIdx,
      validationIdx,
      validationState,
      reel,
      heroSubmitted,
      heroAutoPlay,
      toggleHeroAutoPlay,
      toggleSound,
      becomeRole,
      submitHeroPrompt,
      selectReelRole,
      cheerCore,
      cheerPod,
      clearPieces,
      cycleValidation,
      decideValidation,
      scrollToStop,
      announceStop,
    ]
  );

  return <YuvexaContext.Provider value={value}>{children}</YuvexaContext.Provider>;
};

export function useYuvexa(): YuvexaContextValue {
  const ctx = useContext(YuvexaContext);
  if (!ctx) throw new Error('useYuvexa must be used inside YuvexaProvider');
  return ctx;
}
