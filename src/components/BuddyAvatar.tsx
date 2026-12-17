import React, { useEffect, useRef } from 'react';
import { PALETTES, RoleSpec } from '../data/yuvexa';
import { drawPlushMascot, onSpritesLoad } from '../engine/mascotShapes';

interface BuddyAvatarProps {
  role: RoleSpec;
  active?: boolean;
  size?: number;
}

export const BuddyAvatar: React.FC<BuddyAvatarProps> = ({
  role,
  active = false,
  size = 112,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoveredRef = useRef<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const isHot = active || hoveredRef.current;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      drawPlushMascot({
        ctx,
        cx: size * 0.5,
        cy: size * 0.51,
        r: size * 0.3,
        form: role.form,
        glyph: role.glyph,
        palette: PALETTES[role.palette],
        time: t,
        hopFlip: 0,
        tilt: isHot ? Math.sin(t * 2.4) * 0.05 : 0,
        look: isHot ? [Math.sin(t * 1.4) * 0.35, -0.15] : [0, 0],
        blink: Math.sin(t * 1.9) > 0.96 ? 1 : 0,
        happy: isHot ? 0.85 : 0,
        wave: hoveredRef.current ? 0.8 : active ? 0.4 : 0,
        bounceScale: isHot ? 1 + Math.sin(t * 3.2) * 0.025 : 1,
      });

      ctx.restore();
      if (isHot) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw(performance.now());
    const unsubLoad = onSpritesLoad(() => draw(performance.now()));
    if (active) {
      raf = requestAnimationFrame(draw);
    }

    const onEnter = () => {
      hoveredRef.current = true;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    const onLeave = () => {
      hoveredRef.current = false;
      if (!active) {
        cancelAnimationFrame(raf);
        draw(performance.now());
      }
    };

    canvas.addEventListener('pointerenter', onEnter);
    canvas.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      unsubLoad();
      canvas.removeEventListener('pointerenter', onEnter);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [role, active, size]);

  return <canvas ref={canvasRef} className="buddy-avatar" aria-hidden="true" />;
};
