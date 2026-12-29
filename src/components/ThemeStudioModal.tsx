import React, { useEffect } from 'react';
import { X, Check, RotateCcw, Palette, Sparkles } from 'lucide-react';
import { DEFAULT_THEME, PortfolioTheme, useTheme } from '../context/ThemeContext';

interface ThemeStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ThemeCardOption {
  id: PortfolioTheme;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  swatches: string[];
  previewBg: string;
  previewAccent: string;
  previewBadge: string;
}

const THEME_OPTIONS: ThemeCardOption[] = [
  {
    id: 'christmas',
    name: 'Christmas',
    emoji: '🎄',
    tagline: 'Red • Green • White • Gold',
    description: 'Falling snowflakes, warm Christmas lights, and festive golden glow.',
    swatches: ['#dc2626', '#15803d', '#f8fafc', '#fbbf24'],
    previewBg: 'linear-gradient(135deg, #0b1a12 0%, #1c1014 55%, #0a1f16 100%)',
    previewAccent: 'linear-gradient(90deg, #ef4444, #fbbf24, #22c55e)',
    previewBadge: 'Festive Snow & Lights',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    emoji: '🌌',
    tagline: 'Deep Purple • Navy • Black',
    description: 'Twinkling starfield, cosmic nebula gradients, and soft lavender glow.',
    swatches: ['#7c3aed', '#1e1b4b', '#07070b', '#c4b5fd'],
    previewBg: 'linear-gradient(135deg, #07070b 0%, #181036 55%, #090e24 100%)',
    previewAccent: 'linear-gradient(90deg, #a78bfa, #8b5cf6, #f472b6)',
    previewBadge: 'Default Cosmic Theme',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    emoji: '⚡',
    tagline: 'Black • Electric Blue • Purple • Neon Pink',
    description: 'Animated neon lighting, subtle glitch motion, and futuristic HUD aura.',
    swatches: ['#05050a', '#00f0ff', '#9333ea', '#ff007f'],
    previewBg: 'linear-gradient(135deg, #05050a 0%, #140826 55%, #041c2c 100%)',
    previewAccent: 'linear-gradient(90deg, #00f0ff, #a855f7, #ff007f)',
    previewBadge: 'Neon & Glitch Mode',
  },
];

export const ThemeStudioModal: React.FC<ThemeStudioModalProps> = ({ isOpen, onClose }) => {
  const { theme, setTheme, resetTheme, isDefaultTheme } = useTheme();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Theme Studio"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0d0d1c]/95 border border-white/15 p-5 sm:p-8 shadow-2xl z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-lavender-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Theme Studio</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
                Choose Portfolio Atmosphere
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Theme Studio"
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Theme Preview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {THEME_OPTIONS.map((option) => {
            const isSelected = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                aria-pressed={isSelected}
                className={`group relative text-left rounded-2xl p-4 border transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white/10 border-white/50 shadow-xl scale-[1.01]'
                    : 'bg-black/40 border-white/10 hover:border-white/30 hover:bg-white/[0.06]'
                }`}
              >
                <div>
                  {/* Mini Live Preview Banner */}
                  <div
                    className="relative h-24 w-full rounded-xl overflow-hidden border border-white/15 mb-3.5 p-3 flex flex-col justify-between"
                    style={{ background: option.previewBg }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg leading-none" aria-hidden="true">
                        {option.emoji}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-black text-[10px] font-mono font-bold shadow">
                          <Check className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>

                    <div>
                      <div
                        className="h-2 w-3/4 rounded-full mb-1.5"
                        style={{ background: option.previewAccent }}
                      />
                      <div className="text-[10px] font-mono text-white/80">
                        {option.previewBadge}
                      </div>
                    </div>
                  </div>

                  {/* Theme Title & Tagline */}
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-base font-display font-bold text-white">
                      {option.name} {option.emoji}
                    </h3>
                  </div>

                  <div className="text-[10px] font-mono text-slate-400 mb-2">
                    {option.tagline}
                  </div>

                  <p className="text-xs text-slate-300 font-light leading-relaxed mb-3">
                    {option.description}
                  </p>
                </div>

                {/* Color Swatches */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-white/10">
                  {option.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-4 h-4 rounded-full border border-white/25"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer: Default Theme / Reset + Done */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={resetTheme}
            disabled={isDefaultTheme}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 border border-white/10 text-xs font-mono font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {isDefaultTheme
                ? `Default Theme Active (${DEFAULT_THEME.toUpperCase()})`
                : 'Reset to Default Theme (Galaxy)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white text-xs font-mono font-semibold transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
