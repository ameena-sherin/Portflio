import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/* ============================================================================
   1. CHRISTMAS WONDERLAND 🎄
   - Continuous snowfall at varied speeds and sizes
   - Snow-covered & glowing Christmas trees, festive lights, ornaments, gifts
   - Santa Claus in sleigh pulled by reindeer travelling smoothly RIGHT -> LEFT
   - Magical sparkling trail behind Santa's sleigh
   ============================================================================ */
const ChristmasEnvironment: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const isMobile = width < 768;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const flakeCount = isMobile ? 60 : 145;
    const flakes = Array.from({ length: flakeCount }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.0 + depth * 2.8,
        speedY: 0.4 + depth * 1.15,
        wind: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + depth * 0.55,
        tint:
          Math.random() < 0.14
            ? '#fde68a'
            : Math.random() < 0.35
              ? '#dbeafe'
              : '#ffffff',
      };
    });

    // Santa & Reindeer Sleigh state (travelling RIGHT -> LEFT)
    let santaX = width + 220;
    const trail: Array<{ x: number; y: number; r: number; alpha: number; vx: number; vy: number }> = [];

    const drawReindeerLeft = (rx: number, ry: number, phase: number, isLead: boolean) => {
      ctx.save();
      ctx.translate(rx, ry);
      const bob = Math.sin(phase) * 2.2;
      ctx.translate(0, bob);
      // Mirror horizontally so reindeer face left
      ctx.scale(-1, 1);

      ctx.fillStyle = 'rgba(229, 193, 88, 0.88)';
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.85)';
      ctx.lineWidth = 1.2;

      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 5.5, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Neck & Head
      ctx.beginPath();
      ctx.moveTo(8, -2);
      ctx.lineTo(15, -10);
      ctx.lineTo(20, -9);
      ctx.lineTo(17, -4);
      ctx.lineTo(11, 2);
      ctx.closePath();
      ctx.fill();

      // Antlers
      ctx.beginPath();
      ctx.moveTo(15, -10);
      ctx.lineTo(13, -17);
      ctx.moveTo(14, -14);
      ctx.lineTo(18, -16);
      ctx.stroke();

      // Legs
      const legSwing = Math.sin(phase * 1.4) * 5;
      ctx.beginPath();
      ctx.moveTo(-8, 4);
      ctx.lineTo(-12 - legSwing * 0.6, 11);
      ctx.moveTo(7, 4);
      ctx.lineTo(12 + legSwing * 0.6, 10);
      ctx.stroke();

      if (isLead) {
        ctx.beginPath();
        ctx.arc(20.5, -8.5, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#ff3b3b';
        ctx.shadowColor = '#ff3b3b';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    };

    const drawSantaSleighLeft = (sx: number, sy: number, t: number) => {
      ctx.save();

      // Reins connecting sleigh to reindeer (facing left)
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 18, sy - 4);
      ctx.lineTo(sx - 92, sy - 10);
      ctx.stroke();

      // Two Reindeer ahead (to the left)
      drawReindeerLeft(sx - 58, sy - 7, t * 0.008, false);
      drawReindeerLeft(sx - 92, sy - 10, t * 0.008 + 0.9, true);

      // Sleigh facing left
      ctx.translate(sx, sy);
      ctx.scale(-1, 1);
      ctx.fillStyle = '#c81e2b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;

      // Runner
      ctx.beginPath();
      ctx.moveTo(-24, 11);
      ctx.quadraticCurveTo(0, 13, 22, 9);
      ctx.quadraticCurveTo(28, 7, 26, 2);
      ctx.stroke();

      // Sleigh hull
      ctx.beginPath();
      ctx.moveTo(-20, 7);
      ctx.lineTo(18, 7);
      ctx.quadraticCurveTo(24, -2, 16, -5);
      ctx.lineTo(-4, -3);
      ctx.quadraticCurveTo(-14, -12, -22, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Santa & Hat
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-4, -9, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(-3, -15, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-7, -17);
      ctx.lineTo(-1, -24);
      ctx.lineTo(1, -17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-1, -24, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Snowfall
      for (const f of flakes) {
        if (!prefersReducedMotion) {
          f.y += f.speedY;
          f.x += f.wind + Math.sin(f.y * 0.012 + f.phase) * 0.35;
          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
          if (f.x < -8) f.x = width + 8;
          if (f.x > width + 8) f.x = -8;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.tint;
        ctx.globalAlpha = f.alpha;
        ctx.fill();
      }

      // 2. Santa & Reindeer Sleigh (Right -> Left) + Magical Sparkling Trail
      if (!prefersReducedMotion) {
        santaX -= isMobile ? 0.95 : 1.35;
        if (santaX < -240) {
          santaX = width + 240;
        }
        const santaBaseY = Math.min(height * 0.2, 168) + Math.sin(santaX * 0.008) * 18;

        if (Math.random() < 0.8) {
          trail.push({
            x: santaX + 24,
            y: santaBaseY + (Math.random() - 0.5) * 10,
            r: Math.random() * 2.3 + 0.8,
            alpha: 0.9,
            vx: 0.5 + Math.random() * 0.65,
            vy: (Math.random() - 0.5) * 0.35,
          });
        }

        for (let i = trail.length - 1; i >= 0; i--) {
          const p = trail[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.018;
          if (p.alpha <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#fde047';
          ctx.globalAlpha = p.alpha;
          ctx.fill();
        }

        ctx.globalAlpha = 0.92;
        drawSantaSleighLeft(santaX, santaBaseY, time);
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const fairyLights = [
    '#ef4444', '#fbbf24', '#22c55e', '#f8fafc', '#ef4444', '#fbbf24',
    '#22c55e', '#f8fafc', '#ef4444', '#fbbf24', '#22c55e', '#f8fafc',
  ];

  const treePositions = [65, 145, 230, 390, 560, 880, 1050, 1210, 1300, 1375];

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Winter Sky & Luxury Christmas Ambient Lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(186, 230, 253, 0.14) 0%, rgba(6, 20, 13, 0.92) 55%, #040d08 100%)',
        }}
      />
      <div className="absolute top-[-12%] left-[-8%] w-[52vw] h-[52vw] rounded-full bg-red-700/15 blur-[130px] animate-pulse-subtle" />
      <div
        className="absolute top-[28%] right-[-10%] w-[48vw] h-[48vw] rounded-full bg-emerald-600/16 blur-[140px] animate-pulse-subtle"
        style={{ animationDelay: '1.8s' }}
      />
      <div
        className="absolute bottom-[-12%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-amber-400/12 blur-[150px] animate-pulse-subtle"
        style={{ animationDelay: '3.2s' }}
      />

      {/* Glowing Christmas Lights Garland across Top */}
      <div className="absolute top-0 left-0 right-0 flex justify-around items-start px-3 pt-0.5 opacity-85">
        {fairyLights.map((color, idx) => (
          <span
            key={idx}
            className="w-2 h-2.5 rounded-full animate-pulse"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 12px 3px ${color}`,
              animationDelay: `${(idx % 4) * 0.4}s`,
            }}
          />
        ))}
      </div>

      {/* Subtle Golden Stars */}
      <div className="hidden sm:block absolute top-20 left-[12%] text-amber-300/45 text-sm animate-pulse">✦</div>
      <div className="hidden sm:block absolute top-32 right-[16%] text-amber-200/40 text-xs animate-pulse" style={{ animationDelay: '1s' }}>✦</div>
      <div className="hidden md:block absolute top-48 left-[28%] text-sky-200/35 text-xs animate-pulse" style={{ animationDelay: '1.7s' }}>✦</div>

      {/* Snowy Horizon + Snow-Covered Glowing Christmas Trees & Gift Boxes */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-32 sm:h-44 opacity-50"
      >
        <defs>
          <linearGradient id="snowHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#06140d" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M0,155 Q260,110 540,150 T1080,145 T1440,155 L1440,220 L0,220 Z"
          fill="url(#snowHill)"
        />
        {treePositions.map((tx, i) => {
          const scale = i % 3 === 1 ? 1.1 : i % 2 === 0 ? 0.85 : 0.72;
          const baseY = i >= 3 && i <= 6 ? 186 : 178;
          return (
            <g key={`tree-${tx}`} transform={`translate(${tx}, ${baseY}) scale(${scale})`}>
              <polygon points="0,-78 -26,-32 26,-32" fill="#0f3d24" />
              <polygon points="0,-78 -14,-54 14,-54" fill="#e2e8f0" fillOpacity="0.45" />
              <polygon points="0,-58 -32,-12 32,-12" fill="#0b2e1b" />
              <polygon points="0,-36 -38,10 38,10" fill="#082415" />
              <rect x="-5" y="10" width="10" height="14" fill="#451a03" />
              <circle cx="0" cy="-82" r="4" fill="#fde047" />
              <circle cx="-10" cy="-42" r="2.6" fill="#ef4444" />
              <circle cx="12" cy="-22" r="2.6" fill="#fbbf24" />
              <circle cx="-14" cy="-2" r="2.6" fill="#f8fafc" />
            </g>
          );
        })}
        <g transform="translate(178, 174)">
          <rect x="0" y="0" width="22" height="18" rx="2" fill="#b91c1c" />
          <rect x="9" y="0" width="4" height="18" fill="#fde047" />
          <rect x="0" y="7" width="22" height="4" fill="#fde047" />
        </g>
        <g transform="translate(1258, 174)">
          <rect x="0" y="0" width="22" height="18" rx="2" fill="#15803d" />
          <rect x="9" y="0" width="4" height="18" fill="#fde047" />
          <rect x="0" y="7" width="22" height="4" fill="#fde047" />
        </g>
      </svg>

      {/* Snowfall & Santa Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

/* ============================================================================
   2. GALAXY UNIVERSE 🌌 (Default)
   - Deep midnight blue, black & purple galaxy
   - Large glowing spiral nebula & slow-moving cosmic clouds
   - Dense twinkling starfield + shooting stars + rotating planets
   ============================================================================ */
const GalaxyEnvironment: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const isMobile = width < 768;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotion || !parallaxRef.current) return;
      const dx = (e.clientX / window.innerWidth - 0.5) * 18;
      const dy = (e.clientY / window.innerHeight - 0.5) * 14;
      parallaxRef.current.style.transform = `translate3d(${-dx}px, ${-dy}px, 0)`;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const starCount = isMobile ? 380 : 1000;
    const starPalette = ['#ffffff', '#e2e8f0', '#ddd6fe', '#c4b5fd', '#93c5fd'];
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() < 0.88 ? Math.random() * 1.1 + 0.35 : Math.random() * 1.9 + 1.0,
      baseAlpha: Math.random() * 0.65 + 0.15,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      twinklePhase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.08,
      driftY: (Math.random() - 0.5) * 0.08,
      color: starPalette[Math.floor(Math.random() * starPalette.length)],
    }));

    const shootingStars: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      len: number;
      alpha: number;
    }> = [];
    let nextShootTime = performance.now() + 2600;

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x += s.driftX;
          s.y += s.driftY;
          s.twinklePhase += s.twinkleSpeed;
          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;
        }
        const twinkle = prefersReducedMotion ? 1 : 0.6 + 0.4 * Math.sin(s.twinklePhase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        if (time > nextShootTime) {
          shootingStars.push({
            x: Math.random() * width * 0.75,
            y: Math.random() * height * 0.35,
            vx: 9 + Math.random() * 4,
            vy: 4.5 + Math.random() * 2.5,
            len: 90 + Math.random() * 50,
            alpha: 0.95,
          });
          nextShootTime = time + 4200 + Math.random() * 4500;
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          st.x += st.vx;
          st.y += st.vy;
          st.alpha -= 0.022;
          if (st.alpha <= 0) {
            shootingStars.splice(i, 1);
            continue;
          }
          const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * 0.5);
          grad.addColorStop(0, `rgba(255,255,255,${st.alpha})`);
          grad.addColorStop(0.4, `rgba(196,181,253,${st.alpha * 0.6})`);
          grad.addColorStop(1, 'rgba(139,92,246,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(st.x - st.len, st.y - st.len * 0.5);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 70% 25%, rgba(88, 28, 135, 0.25) 0%, rgba(15, 23, 42, 0.72) 45%, #04040a 100%)',
        }}
      />

      <div ref={parallaxRef} className="absolute inset-0 transition-transform duration-300 ease-out">
        <div
          className="absolute top-[8%] right-[6%] w-[52vw] max-w-[680px] aspect-square rounded-full opacity-35 blur-[80px] animate-spin-slow"
          style={{
            background:
              'conic-gradient(from 40deg, rgba(139,92,246,0.45), rgba(30,58,138,0.25), rgba(236,72,153,0.3), rgba(139,92,246,0.45))',
          }}
        />
        <div className="absolute bottom-[-10%] left-[-8%] w-[46vw] h-[46vw] rounded-full bg-indigo-700/18 blur-[130px] animate-pulse-subtle" />

        <div className="hidden sm:block absolute top-24 right-[10%] w-20 h-20 opacity-45">
          <div className="w-12 h-12 mx-auto mt-4 rounded-full bg-gradient-to-br from-slate-200 via-purple-400 to-indigo-950 shadow-lg shadow-purple-500/30 animate-float-slow" />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-6 rounded-full border border-lavender-300/45"
            style={{ transform: 'translate(-50%, -50%) rotate(-18deg)' }}
          />
        </div>

        <div
          className="hidden md:block absolute bottom-24 left-[8%] w-12 h-12 rounded-full opacity-35 bg-gradient-to-tr from-indigo-950 via-purple-500/60 to-slate-200 shadow-lg shadow-indigo-500/20 animate-float-slow"
          style={{ animationDelay: '2s' }}
        />
      </div>

      <div className="absolute inset-0 bg-grid-pattern opacity-35" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

/* ============================================================================
   3. ROMANTIC DREAMLAND 💗
   - Dreamy blush pink, rose, deep romantic red, soft white & champagne gold
   - Continuous falling hearts (pink, red, rose, white + sparkling hearts)
   - Floating rose petals & tiny glowing champagne sparkles
   - Pink & red heart-shaped balloons with strings floating upwards along edges
   ============================================================================ */
const RomanticEnvironment: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const isMobile = width < 768;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const drawHeart = (
      x: number,
      y: number,
      size: number,
      rot: number,
      color: string,
      alpha: number,
      sparkle: boolean
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      if (sparkle) {
        ctx.shadowColor = '#f3d58d';
        ctx.shadowBlur = 10;
      }
      const s = size * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.45);
      ctx.bezierCurveTo(s * 0.1, -s * 0.35, s * 1.15, -s * 0.35, s * 1.15, s * 0.35);
      ctx.bezierCurveTo(s * 1.15, s * 0.9, s * 0.3, s * 1.3, 0, s * 1.65);
      ctx.bezierCurveTo(-s * 0.3, s * 1.3, -s * 1.15, s * 0.9, -s * 1.15, s * 0.35);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.35, -s * 0.1, -s * 0.35, 0, s * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawBalloon = (
      x: number,
      y: number,
      size: number,
      sway: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;

      // Delicate swaying string
      ctx.strokeStyle = 'rgba(243, 213, 141, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.85);
      ctx.quadraticCurveTo(sway * 10, size * 1.6, sway * 4, size * 2.4);
      ctx.stroke();

      // Heart balloon body
      drawHeart(0, -size * 0.15, size, sway * 0.12, color, alpha, false);

      // Soft highlight sheen on balloon
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-size * 0.24, -size * 0.05, size * 0.1, size * 0.18, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const heartColors = ['#f9a8d4', '#fb7185', '#e11d48', '#fff1f2', '#f472b6'];
    const heartCount = isMobile ? 36 : 75;
    const fallingHearts = Array.from({ length: heartCount }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: 6 + depth * 9,
        speedY: 0.45 + depth * 1.0,
        driftX: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.45,
        alpha: 0.28 + depth * 0.48,
        color: heartColors[Math.floor(Math.random() * heartColors.length)],
        sparkle: Math.random() < 0.2,
      };
    });

    // Rose petals
    const petalCount = isMobile ? 14 : 28;
    const petals = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3 + Math.random() * 3.5,
      speedY: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      alpha: 0.22 + Math.random() * 0.32,
      color: Math.random() < 0.5 ? '#fb7185' : '#fda4af',
    }));

    // Floating heart balloons placed along left & right edges (never over center text)
    const balloonCount = isMobile ? 4 : 8;
    const balloons = Array.from({ length: balloonCount }, (_, i) => {
      const onLeft = i % 2 === 0;
      const edgeBand = isMobile ? width * 0.12 : width * 0.16;
      const x = onLeft
        ? 18 + Math.random() * edgeBand
        : width - 18 - Math.random() * edgeBand;
      return {
        x,
        y: height + 60 + Math.random() * height,
        size: 16 + Math.random() * 14,
        speedY: 0.35 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? '#f472b6' : '#e11d48',
        alpha: 0.36 + Math.random() * 0.22,
        onLeft,
      };
    });

    // Champagne sparkles
    const sparkleCount = isMobile ? 22 : 45;
    const sparkles = Array.from({ length: sparkleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.03,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Soft champagne & rose sparkles
      for (const sp of sparkles) {
        if (!prefersReducedMotion) sp.phase += sp.speed;
        const a = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(sp.phase));
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = '#f3d58d';
        ctx.globalAlpha = a;
        ctx.fill();
      }

      // 2. Rose petals
      for (const pt of petals) {
        if (!prefersReducedMotion) {
          pt.y += pt.speedY;
          pt.x += Math.sin(pt.y * 0.015 + pt.phase) * 0.5;
          pt.rot += 0.01;
          if (pt.y > height + 10) {
            pt.y = -10;
            pt.x = Math.random() * width;
          }
        }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.r, pt.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Falling Hearts (top -> bottom)
      for (const h of fallingHearts) {
        if (!prefersReducedMotion) {
          h.y += h.speedY;
          h.x += h.driftX + Math.sin(h.y * 0.012 + h.phase) * 0.4;
          if (h.y > height + 16) {
            h.y = -16;
            h.x = Math.random() * width;
          }
          if (h.x < -16) h.x = width + 16;
          if (h.x > width + 16) h.x = -16;
        }
        drawHeart(h.x, h.y, h.size, h.rot, h.color, h.alpha, h.sparkle);
      }

      // 4. Floating Heart Balloons (bottom -> top along outer edges)
      for (const b of balloons) {
        if (!prefersReducedMotion) {
          b.y -= b.speedY;
          b.phase += 0.018;
          if (b.y < -90) {
            b.y = height + 70 + Math.random() * 120;
            const edgeBand = isMobile ? width * 0.12 : width * 0.16;
            b.x = b.onLeft
              ? 18 + Math.random() * edgeBand
              : width - 18 - Math.random() * edgeBand;
          }
        }
        const sway = Math.sin(b.phase);
        drawBalloon(b.x + sway * 10, b.y, b.size, sway, b.color, b.alpha);
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Dreamy Blush, Rose & Champagne-Gold Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 30% 15%, rgba(244, 114, 182, 0.2) 0%, rgba(45, 16, 34, 0.92) 52%, #180712 100%)',
        }}
      />
      <div className="absolute top-[-12%] left-[-8%] w-[52vw] h-[52vw] rounded-full bg-pink-400/18 blur-[130px] animate-pulse-subtle" />
      <div
        className="absolute top-[30%] right-[-10%] w-[48vw] h-[48vw] rounded-full bg-rose-600/18 blur-[140px] animate-pulse-subtle"
        style={{ animationDelay: '1.8s' }}
      />
      <div
        className="absolute bottom-[-12%] left-[22%] w-[50vw] h-[50vw] rounded-full bg-amber-300/12 blur-[150px] animate-pulse-subtle"
        style={{ animationDelay: '3.2s' }}
      />

      {/* Subtle Corner Rose & Sparkle Accents */}
      <div className="hidden sm:block absolute top-24 left-8 text-rose-300/35 text-lg animate-float-slow">❀</div>
      <div className="hidden sm:block absolute top-36 right-10 text-pink-200/35 text-base animate-float-slow" style={{ animationDelay: '1.5s' }}>✦</div>
      <div className="hidden md:block absolute bottom-20 right-12 text-rose-300/30 text-lg animate-float-slow" style={{ animationDelay: '2.5s' }}>❀</div>

      {/* Falling Hearts, Rose Petals, Sparkles & Heart Balloons Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

export const BackgroundEffects: React.FC = () => {
  const { theme } = useTheme();

  if (theme === 'christmas') {
    return <ChristmasEnvironment key="christmas" />;
  }
  if (theme === 'romantic') {
    return <RomanticEnvironment key="romantic" />;
  }
  return <GalaxyEnvironment key="galaxy" />;
};
