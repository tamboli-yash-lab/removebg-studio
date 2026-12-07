import React, { useEffect, useRef } from 'react';

const FLAKE_COUNT = 42;

function createFlake(width, height, randomY = false) {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -10 - Math.random() * 40,
    size: 2 + Math.random() * 4, // 2px–6px
    opacity: 0.35 + Math.random() * 0.5, // 0.35–0.85
    speedY: 0.45 + Math.random() * 0.85,
    swayAmp: 0.3 + Math.random() * 0.6,
    swayFreq: 0.008 + Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
  };
}

export default function SnowfallOverlay({ active, theme = 'light' }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (!active) return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let tick = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const flakes = Array.from({ length: FLAKE_COUNT }, () =>
      createFlake(width, height, true)
    );

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === 'dark';

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;

        if (f.y > height + 10) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        const radius = f.size / 2;

        if (isDark) {
          // Crisp pure white snowflakes against dark obsidian canvas
          ctx.beginPath();
          ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, f.opacity + 0.1)})`;
          ctx.fill();
        } else {
          // Soft frosted ice-slate halo + subtle white highlight in Light Mode
          ctx.beginPath();
          ctx.arc(f.x, f.y, radius + 0.7, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(148, 163, 184, ${f.opacity * 0.55})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      if (animId !== null) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-500 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
