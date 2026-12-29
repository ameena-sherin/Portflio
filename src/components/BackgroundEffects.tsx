import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/* ============================================================================
   1. CHRISTMAS WONDERLAND 🎄
   - Realistic multi-depth snowfall (icy-blue, snow-white, champagne gold)
   - Animated Santa Claus in Sleigh pulled by Reindeer + magical stardust trail
   - Decorated Christmas trees, glowing lights, ornaments & gift boxes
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

    const flakeCount = isMobile ? 55 : 135;
    const flakes = Array.from({ length: flakeCount }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.0 + depth * 2.8,
        speedY: 0.4 + depth * 1.15,
        wind: (Math.random() - 0.35) * 0.4,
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

    // Santa & Reindeer Sleigh state
    let santaX = -260;
    const trail: Array<{ x: number; y: number; r: number; alpha: number; vx: number; vy: number }> = [];

    const drawReindeer = (rx: number, ry: number, phase: number, isLead: boolean) => {
      ctx.save();
      ctx.translate(rx, ry);
      const bob = Math.sin(phase) * 2.2;
      ctx.translate(0, bob);

      ctx.fillStyle = 'rgba(229, 193, 88, 0.85)';
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.8)';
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

      // Legs (gallop)
      const legSwing = Math.sin(phase * 1.4) * 5;
      ctx.beginPath();
      ctx.moveTo(-8, 4);
      ctx.lineTo(-12 - legSwing * 0.6, 11);
      ctx.moveTo(7, 4);
      ctx.lineTo(12 + legSwing * 0.6, 10);
      ctx.stroke();

      // Glowing Rudolph nose on lead reindeer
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

    const drawSantaSleigh = (sx: number, sy: number, t: number) => {
      ctx.save();

      // Reins connecting sleigh to reindeer
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 18, sy - 4);
      ctx.lineTo(sx + 92, sy - 10);
      ctx.stroke();

      // Two Reindeer
      drawReindeer(sx + 58, sy - 7, t * 0.008, false);
      drawReindeer(sx + 92, sy - 10, t * 0.008 + 0.9, true);

      // Sleigh body
      ctx.translate(sx, sy);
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

      // Santa silhouette & hat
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

      // 2. Santa & Reindeer Sleigh + Magical Trail
      if (!prefersReducedMotion) {
        santaX += isMobile ? 0.95 : 1.35;
        if (santaX > width + 240) {
          santaX = -260;
        }
        const santaBaseY = Math.min(height * 0.2, 170) + Math.sin(santaX * 0.008) * 18;

        // Spawn magical champagne-gold trail particles behind sleigh
        if (Math.random() < 0.75) {
          trail.push({
            x: santaX - 22,
            y: santaBaseY + (Math.random() - 0.5) * 10,
            r: Math.random() * 2.2 + 0.8,
            alpha: 0.85,
            vx: -0.5 - Math.random() * 0.6,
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

        ctx.globalAlpha = 0.9;
        drawSantaSleigh(santaX, santaBaseY, time);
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

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Winter Sky & Luxury Christmas Ambient Lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(186, 230, 253, 0.12) 0%, rgba(6, 20, 13, 0.92) 55%, #040d08 100%)',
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
      <div className="hidden sm:block absolute top-20 left-[12%] text-amber-300/40 text-sm animate-pulse">✦</div>
      <div className="hidden sm:block absolute top-32 right-[16%] text-amber-200/35 text-xs animate-pulse" style={{ animationDelay: '1s' }}>✦</div>
      <div className="hidden md:block absolute top-48 left-[28%] text-sky-200/30 text-xs animate-pulse" style={{ animationDelay: '1.7s' }}>✦</div>

      {/* Snowy Horizon + Decorated Christmas Trees & Gift Boxes Silhouette (Bottom Edges) */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-32 sm:h-44 opacity-45"
      >
        <defs>
          <linearGradient id="snowHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#06140d" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        {/* Rolling Snow Hills */}
        <path
          d="M0,155 Q260,110 540,150 T1080,145 T1440,155 L1440,220 L0,220 Z"
          fill="url(#snowHill)"
        />
        {/* Left Decorated Trees */}
        {[70, 145, 220].map((tx, i) => {
          const scale = i === 1 ? 1.15 : 0.85;
          const baseY = 178;
          return (
            <g key={`lt-${tx}`} transform={`translate(${tx}, ${baseY}) scale(${scale})`}>
              <polygon points="0,-78 -26,-32 26,-32" fill="#0f3d24" />
              <polygon points="0,-58 -32,-12 32,-12" fill="#0b2e1b" />
              <polygon points="0,-36 -38,10 38,10" fill="#082415" />
              <rect x="-5" y="10" width="10" height="14" fill="#451a03" />
              <circle cx="0" cy="-82" r="4" fill="#fde047" />
              <circle cx="-10" cy="-42" r="2.8" fill="#ef4444" />
              <circle cx="12" cy="-22" r="2.8" fill="#fbbf24" />
              <circle cx="-14" cy="-2" r="2.8" fill="#f8fafc" />
            </g>
          );
        })}
        {/* Right Decorated Trees */}
        {[1220, 1300, 1375].map((tx, i) => {
          const scale = i === 1 ? 1.2 : 0.88;
          const baseY = 178;
          return (
            <g key={`rt-${tx}`} transform={`translate(${tx}, ${baseY}) scale(${scale})`}>
              <polygon points="0,-78 -26,-32 26,-32" fill="#0f3d24" />
              <polygon points="0,-58 -32,-12 32,-12" fill="#0b2e1b" />
              <polygon points="0,-36 -38,10 38,10" fill="#082415" />
              <rect x="-5" y="10" width="10" height="14" fill="#451a03" />
              <circle cx="0" cy="-82" r="4" fill="#fde047" />
              <circle cx="11" cy="-40" r="2.8" fill="#ef4444" />
              <circle cx="-12" cy="-18" r="2.8" fill="#fbbf24" />
              <circle cx="15" cy="0" r="2.8" fill="#f8fafc" />
            </g>
          );
        })}
        {/* Gift Boxes (Left & Right) */}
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
   - Deep space navy/black/purple/cosmic blue gradients
   - Large glowing spiral galaxy / nebula
   - Dense multi-brightness twinkling starfield + moving cosmic dust
   - Occasional shooting stars + rotating planets + subtle mouse/scroll parallax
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

    // Mouse & scroll parallax
    const handleMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotion || !parallaxRef.current) return;
      const dx = (e.clientX / window.innerWidth - 0.5) * 18;
      const dy = (e.clientY / window.innerHeight - 0.5) * 14;
      parallaxRef.current.style.transform = `translate3d(${-dx}px, ${-dy}px, 0)`;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Dense twinkling starfield (scaled cleanly for mobile)
    const starCount = isMobile ? 360 : 950;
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

    // Shooting stars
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

      // Stars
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

      // Occasional Shooting Stars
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
      {/* Deep Space Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 70% 25%, rgba(88, 28, 135, 0.25) 0%, rgba(15, 23, 42, 0.72) 45%, #04040a 100%)',
        }}
      />

      {/* Parallax Nebula & Rotating Celestial Planets */}
      <div ref={parallaxRef} className="absolute inset-0 transition-transform duration-300 ease-out">
        {/* Large Glowing Spiral Nebula */}
        <div
          className="absolute top-[8%] right-[6%] w-[52vw] max-w-[680px] aspect-square rounded-full opacity-35 blur-[80px] animate-spin-slow"
          style={{
            background:
              'conic-gradient(from 40deg, rgba(139,92,246,0.45), rgba(30,58,138,0.25), rgba(236,72,153,0.3), rgba(139,92,246,0.45))',
          }}
        />
        <div className="absolute bottom-[-10%] left-[-8%] w-[46vw] h-[46vw] rounded-full bg-indigo-700/18 blur-[130px] animate-pulse-subtle" />

        {/* Subtle Ringed Planet (Upper Right) */}
        <div className="hidden sm:block absolute top-24 right-[10%] w-20 h-20 opacity-45">
          <div className="w-12 h-12 mx-auto mt-4 rounded-full bg-gradient-to-br from-slate-200 via-purple-400 to-indigo-950 shadow-lg shadow-purple-500/30 animate-float-slow" />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-6 rounded-full border border-lavender-300/45"
            style={{ transform: 'translate(-50%, -50%) rotate(-18deg)' }}
          />
        </div>

        {/* Subtle Silver-Violet Moon (Lower Left) */}
        <div
          className="hidden md:block absolute bottom-24 left-[8%] w-12 h-12 rounded-full opacity-35 bg-gradient-to-tr from-indigo-950 via-purple-500/60 to-slate-200 shadow-lg shadow-indigo-500/20 animate-float-slow"
          style={{ animationDelay: '2s' }}
        />
      </div>

      {/* Subtle Cosmic Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-35" />

      {/* Starfield & Shooting Stars Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

/* ============================================================================
   3. CYBERPUNK HACKER WORLD 💻
   - Dark black & deep forest-green background
   - Matrix-inspired falling binary digits (0s and 1s) glowing in emerald green
   - Futuristic grid lines, terminal code patterns & digital scanning line
   - Large stylish white theatrical Joker-style hacker mask with green rim & glitch
   ============================================================================ */
const CyberpunkEnvironment: React.FC = () => {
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

    const createStreams = (w: number, h: number) => {
      const spacing = isMobile ? 28 : 20;
      const count = Math.ceil(w / spacing);
      return Array.from({ length: count }, (_, i) => ({
        x: i * spacing + (Math.random() * 6 - 3),
        y: Math.random() * h,
        speed: 1.4 + Math.random() * 2.6,
        fontSize: isMobile ? 12 : 11 + Math.floor(Math.random() * 6),
        alpha: 0.22 + Math.random() * 0.45,
        length: 8 + Math.floor(Math.random() * 12),
      }));
    };

    let streams = createStreams(width, height);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      streams = createStreams(width, height);
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      // Soft trail fade for Matrix digital rain
      ctx.fillStyle = 'rgba(3, 7, 5, 0.22)';
      ctx.fillRect(0, 0, width, height);

      for (const s of streams) {
        if (!prefersReducedMotion) {
          s.y += s.speed;
          if (s.y - s.length * s.fontSize > height) {
            s.y = -s.fontSize;
            s.speed = 1.4 + Math.random() * 2.6;
          }
        }

        ctx.font = `600 ${s.fontSize}px "JetBrains Mono", monospace`;

        for (let k = 0; k < s.length; k++) {
          const charY = s.y - k * s.fontSize;
          if (charY < -s.fontSize || charY > height + s.fontSize) continue;

          const bit = ((Math.floor(s.y / 14) + k + Math.floor(s.x)) & 1) === 0 ? '0' : '1';
          const fade = 1 - k / s.length;

          if (k === 0) {
            ctx.fillStyle = `rgba(209, 250, 229, ${Math.min(0.9, s.alpha + 0.35)})`;
          } else {
            ctx.fillStyle = `rgba(16, 185, 129, ${s.alpha * fade})`;
          }
          ctx.fillText(bit, s.x, charY);
        }
      }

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
      {/* Deep Black & Forest-Green Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 65% 35%, rgba(6, 78, 59, 0.25) 0%, rgba(3, 10, 6, 0.92) 55%, #020403 100%)',
        }}
      />

      {/* Futuristic Cyber Grid & Scanlines */}
      <div className="cyber-grid absolute inset-0 opacity-35" />
      <div className="cyber-scanlines absolute inset-0 opacity-30" />
      <div className="cyber-scan-beam" />

      {/* Matrix Falling Binary Digits (0s & 1s) Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-75" />

      {/* Subtle Terminal Code Patterns in Background */}
      <div className="hidden lg:block absolute top-28 left-8 font-mono text-[10px] leading-relaxed text-emerald-400/20 select-none">
        <div>// SYS_KERNEL :: 0x7F9A_ROOT</div>
        <div>AUTH_CIPHER :: AES-256-GCM [ACTIVE]</div>
        <div>NET_STREAM :: 10110010 01101101</div>
      </div>

      {/* Large Stylish White Theatrical Joker-Style Hacker Mask (Decorative Background Visual) */}
      <div className="cyber-mask-float absolute right-[-30px] sm:right-6 lg:right-14 top-20 sm:top-24 w-64 sm:w-80 lg:w-[400px] opacity-[0.16] sm:opacity-[0.2] select-none">
        <svg viewBox="0 0 320 380" className="w-full h-auto drop-shadow-[0_0_28px_rgba(16,185,129,0.55)]">
          <defs>
            <linearGradient id="maskShell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="maskEmerald" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Theatrical Jester/Mask Outer Silhouette */}
          <path
            d="M160 22 C226 22 272 72 272 146 C272 222 238 296 196 336 C178 354 168 360 160 360 C152 360 142 354 124 336 C82 296 48 222 48 146 C48 72 94 22 160 22 Z"
            fill="url(#maskShell)"
            stroke="#10b981"
            strokeWidth="2.5"
          />

          {/* Sculpted Cheek & Forehead Contour Lines */}
          <path
            d="M160 38 L160 105 M76 155 Q110 198 122 260 M244 155 Q210 198 198 260"
            stroke="#64748b"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            fill="none"
          />

          {/* Theatrical Diamond Brows & Cheek Accents */}
          <polygon points="108,108 118,122 108,136 98,122" fill="url(#maskEmerald)" />
          <polygon points="212,108 222,122 212,136 202,122" fill="url(#maskEmerald)" />

          {/* Piercing Mask Eyes */}
          <path d="M84 154 Q112 138 138 158 Q114 176 84 154 Z" fill="#030705" stroke="#10b981" strokeWidth="1.8" />
          <path d="M236 154 Q208 138 182 158 Q206 176 236 154 Z" fill="#030705" stroke="#10b981" strokeWidth="1.8" />
          <circle cx="112" cy="156" r="4.5" fill="#00ff88" />
          <circle cx="208" cy="156" r="4.5" fill="#00ff88" />

          {/* Stylized Nose Bridge */}
          <path d="M160 152 L149 208 L160 216 L171 208 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />

          {/* Mysterious Theatrical Joker Smile */}
          <path
            d="M92 240 Q160 302 228 240 Q196 276 160 278 Q124 276 92 240 Z"
            fill="#030705"
            stroke="#10b981"
            strokeWidth="2"
          />
          <path
            d="M84 234 Q90 242 96 244 M236 234 Q230 242 224 244"
            stroke="#10b981"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

export const BackgroundEffects: React.FC = () => {
  const { theme } = useTheme();

  if (theme === 'christmas') {
    return <ChristmasEnvironment key="christmas" />;
  }
  if (theme === 'cyberpunk') {
    return <CyberpunkEnvironment key="cyberpunk" />;
  }
  return <GalaxyEnvironment key="galaxy" />;
};
