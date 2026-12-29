import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export const BackgroundEffects: React.FC = () => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    if (theme === 'christmas') {
      // Animated falling snowflakes (white & warm gold shimmer)
      const flakeCount = Math.min(Math.floor(width / 22), 70);
      const flakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.4 + 1.0,
        speedY: Math.random() * 0.85 + 0.35,
        drift: (Math.random() - 0.5) * 0.45,
        alpha: Math.random() * 0.55 + 0.3,
        isGold: Math.random() < 0.16,
      }));

      const renderSnow = () => {
        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
          f.y += f.speedY;
          f.x += f.drift + Math.sin(f.y * 0.015) * 0.25;

          if (f.y > height + 6) {
            f.y = -6;
            f.x = Math.random() * width;
          }
          if (f.x < -6) f.x = width + 6;
          if (f.x > width + 6) f.x = -6;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = f.isGold ? '#fde68a' : '#ffffff';
          ctx.globalAlpha = f.alpha;
          ctx.fill();
        }
        animationFrameId = requestAnimationFrame(renderSnow);
      };

      renderSnow();
    } else if (theme === 'cyberpunk') {
      // Animated neon streaks & glowing particles (electric blue, purple, neon pink)
      const count = Math.min(Math.floor(width / 30), 50);
      const neonColors = ['#00f0ff', '#ff007f', '#a855f7', '#38bdf8'];
      const nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        radius: Math.random() * 1.8 + 0.8,
        alpha: Math.random() * 0.5 + 0.25,
        color: neonColors[Math.floor(Math.random() * neonColors.length)],
      }));

      const renderCyber = () => {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0) n.x = width;
          if (n.x > width) n.x = 0;
          if (n.y < 0) n.y = height;
          if (n.y > height) n.y = 0;

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fillStyle = n.color;
          ctx.globalAlpha = n.alpha;
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const n2 = nodes[j];
            const dx = n.x - n2.x;
            const dy = n.y - n2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(n2.x, n2.y);
              ctx.strokeStyle = i % 2 === 0 ? '#00f0ff' : '#ff007f';
              ctx.globalAlpha = (1 - dist / 120) * 0.12;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
        animationFrameId = requestAnimationFrame(renderCyber);
      };

      renderCyber();
    } else {
      // Galaxy: Twinkling stars & cosmic particles
      const starCount = Math.min(Math.floor(width / 24), 65);
      const colors = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ec4899', '#6366f1', '#ffffff'];
      const stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        radius: Math.random() * 1.6 + 0.5,
        baseAlpha: Math.random() * 0.4 + 0.2,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));

      let tick = 0;
      const renderGalaxy = () => {
        tick += 0.03;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          s.x += s.vx;
          s.y += s.vy;

          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;

          const twinkle = 0.65 + 0.35 * Math.sin(tick + s.twinkleOffset);
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.globalAlpha = s.baseAlpha * twinkle;
          ctx.fill();

          for (let j = i + 1; j < stars.length; j++) {
            const s2 = stars[j];
            const dx = s.x - s2.x;
            const dy = s.y - s2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 110) {
              ctx.beginPath();
              ctx.moveTo(s.x, s.y);
              ctx.lineTo(s2.x, s2.y);
              ctx.strokeStyle = '#a78bfa';
              ctx.globalAlpha = (1 - dist / 110) * 0.08;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }

        animationFrameId = requestAnimationFrame(renderGalaxy);
      };

      renderGalaxy();
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  const christmasLights = [
    '#ef4444', '#22c55e', '#fbbf24', '#ffffff', '#ef4444', '#22c55e', '#fbbf24',
    '#ffffff', '#ef4444', '#22c55e', '#fbbf24', '#ffffff', '#ef4444', '#22c55e',
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Theme-specific Nebula / Warm / Neon Gradient Meshes */}
      {theme === 'christmas' && (
        <>
          <div className="absolute top-[-12%] left-[-8%] w-[52vw] h-[52vw] rounded-full bg-red-600/15 blur-[130px] animate-pulse-subtle" />
          <div className="absolute top-[30%] right-[-10%] w-[48vw] h-[48vw] rounded-full bg-emerald-600/15 blur-[140px] animate-pulse-subtle" style={{ animationDelay: '1.8s' }} />
          <div className="absolute bottom-[-12%] left-[22%] w-[50vw] h-[50vw] rounded-full bg-amber-400/12 blur-[150px] animate-pulse-subtle" style={{ animationDelay: '3.2s' }} />
          {/* Subtle Top Christmas Fairy Lights */}
          <div className="absolute top-0 left-0 right-0 flex justify-around items-start px-4 pt-0.5 opacity-80">
            {christmasLights.map((color, idx) => (
              <span
                key={idx}
                className="w-2 h-2.5 rounded-full animate-pulse"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 10px 2px ${color}`,
                  animationDelay: `${(idx % 5) * 0.35}s`,
                }}
              />
            ))}
          </div>
        </>
      )}

      {theme === 'galaxy' && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-lavender-700/15 blur-[130px] animate-pulse-subtle" />
          <div className="absolute top-[35%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-accentPink-500/10 blur-[140px] animate-pulse-subtle" style={{ animationDelay: '2s' }} />
          <div className="absolute bottom-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-indigo-600/15 blur-[150px] animate-pulse-subtle" style={{ animationDelay: '4s' }} />
        </>
      )}

      {theme === 'cyberpunk' && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[52vw] h-[52vw] rounded-full bg-cyan-400/15 blur-[130px] animate-pulse-subtle" />
          <div className="absolute top-[30%] right-[-10%] w-[48vw] h-[48vw] rounded-full bg-pink-600/15 blur-[140px] animate-pulse-subtle" style={{ animationDelay: '1.5s' }} />
          <div className="absolute bottom-[-10%] left-[22%] w-[50vw] h-[50vw] rounded-full bg-purple-600/15 blur-[150px] animate-pulse-subtle" style={{ animationDelay: '3s' }} />
          <div className="cyber-scanlines absolute inset-0 opacity-25" />
        </>
      )}

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40" />

      {/* Interactive canvas particles / snowflakes */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-75" />
    </div>
  );
};
