import { useEffect, useRef } from 'react';

export default function LuxurySnowfall({
  count = 75,
  scope = 'viewport',
  repelRadius = 130,
  repelForce = 0.9,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationId;

    const getSize = () => {
      if (scope === 'container' && canvas.parentElement) {
        return {
          width: canvas.parentElement.clientWidth,
          height: canvas.parentElement.clientHeight,
        };
      }
      return {
        width: window.innerWidth,
        height: window.innerHeight,
      };
    };

    let { width, height } = getSize();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const applyCanvasSize = () => {
      const size = getSize();
      width = size.width;
      height = size.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    applyCanvasSize();
    window.addEventListener('resize', applyCanvasSize);

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      pointer.vx = nx - pointer.x;
      pointer.vy = ny - pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    // 0 — снежинка-кристалл с тонкими лучиками, 1 — мягкий пушистый снежок
    const createFlake = (spawnAtTop = false) => {
      const kind = Math.random() < 0.35 ? 0 : 1;
      const r = kind === 0 ? 2.4 + Math.random() * 2.2 : 1.3 + Math.random() * 2.6;
      const arms = 6;
      const armScales = Array.from({ length: arms }, () => 0.72 + Math.random() * 0.45);
      const puffs = 7;
      const puffOffsets = Array.from({ length: puffs }, () => 0.75 + Math.random() * 0.4);

      return {
        x: Math.random() * width,
        y: spawnAtTop ? -20 - Math.random() * 40 : Math.random() * height,
        vx: 0,
        vy: 0,
        r,
        kind,
        arms,
        armScales,
        puffs,
        puffOffsets,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        fallSpeed: 0.45 + Math.random() * 0.65,
        drift: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.01 + Math.random() * 0.014,
        alpha: kind === 0 ? 0.55 + Math.random() * 0.3 : 0.45 + Math.random() * 0.38,
      };
    };

    const flakes = Array.from({ length: count }, () => createFlake(false));

    const drawCrystalSnowflake = (f, alpha) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = Math.max(0.7, f.r * 0.24);
      ctx.lineCap = 'round';

      for (let i = 0; i < f.arms; i++) {
        const angle = (i * Math.PI * 2) / f.arms;
        const len = f.r * 1.45 * f.armScales[i];
        const dx = Math.cos(angle) * len;
        const dy = Math.sin(angle) * len;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dx, dy);
        ctx.stroke();

        // Крошечные веточки на концах лучей
        const branchPos = len * 0.62;
        const bx = Math.cos(angle) * branchPos;
        const by = Math.sin(angle) * branchPos;
        const branchLen = len * 0.32;

        for (const sign of [-1, 1]) {
          const bAngle = angle + sign * 0.55;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(bAngle) * branchLen, by + Math.sin(bAngle) * branchLen);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const drawSoftSnowFlake = (f, alpha) => {
      const step = (Math.PI * 2) / f.puffs;
      const pts = [];

      for (let i = 0; i < f.puffs; i++) {
        const angle = i * step + f.rotation;
        const rad = f.r * f.puffOffsets[i];
        pts.push({
          x: f.x + Math.cos(angle) * rad,
          y: f.y + Math.sin(angle) * rad,
        });
      }

      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();

      for (let i = 0; i < pts.length; i++) {
        const curr = pts[i];
        const next = pts[(i + 1) % pts.length];
        const midX = (curr.x + next.x) * 0.5;
        const midY = (curr.y + next.y) * 0.5;

        if (i === 0) {
          const prev = pts[pts.length - 1];
          ctx.moveTo((prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
        }
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }

      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      pointer.vx *= 0.82;
      pointer.vy *= 0.82;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.phaseSpeed;
        f.rotation += f.rotSpeed;

        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < repelRadius && dist > 0.001) {
            const strength = Math.pow(1 - dist / repelRadius, 1.5);
            const nx = dx / dist;
            const ny = dy / dist;
            const swirlX = -ny * 0.3;
            const swirlY = nx * 0.3;

            f.vx += (nx + swirlX) * strength * repelForce + pointer.vx * strength * 0.03;
            f.vy += (ny + swirlY) * strength * repelForce + pointer.vy * strength * 0.03;
          }
        }

        f.vx *= 0.93;
        f.vy *= 0.93;

        f.x += f.drift + Math.sin(f.phase) * 0.32 + f.vx;
        f.y += f.fallSpeed + f.vy;

        if (f.y > height + 24) {
          flakes[i] = createFlake(true);
          continue;
        }
        if (f.y < -30) f.y = height + 18;
        if (f.x > width + 24) f.x = -20;
        if (f.x < -24) f.x = width + 20;

        const twinkle = 0.8 + 0.2 * Math.sin(f.phase * 1.8);
        const alpha = Math.min(0.9, f.alpha * twinkle);

        if (f.kind === 0) {
          drawCrystalSnowflake(f, alpha);
        } else {
          drawSoftSnowFlake(f, alpha);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', applyCanvasSize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [count, scope, repelRadius, repelForce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: scope === 'container' ? 'absolute' : 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: scope === 'container' ? 3 : 40,
        // Едва заметный холодный контур, чтобы белый снег не терялся на светлом фоне, но оставался белым
        filter: 'drop-shadow(0 0 1.5px rgba(92, 122, 119, 0.38))',
      }}
    />
  );
}