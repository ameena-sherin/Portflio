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
    name: 'Christmas Wonderland',
    emoji: '🎄',
    tagline: 'Deep Green • Red • Snow White • Gold',
    description:
      'Realistic snowfall, decorated trees, glowing lights, ornaments, and Santa’s sleigh flying across the winter sky.',
    swatches: ['#0a2e1a', '#c81e2b', '#f8fafc', '#e5c158'],
    previewBg: 'linear-gradient(135deg, #06140d 0%, #1d1014 52%, #0b2618 100%)',
    previewAccent: 'linear-gradient(90deg, #dc2626, #e5c158, #16a34a)',
    previewBadge: 'Snowfall & Santa Sleigh',
  },
  {
    id: 'galaxy',
    name: 'Galaxy Universe',
    emoji: '🌌',
    tagline: 'Midnight Navy • Purple • Silver • Black',
    description:
      'Deep-space nebula, twinkling starfield, shooting stars, rotating planets, and cosmic parallax depth.',
    swatches: ['#04040a', '#1e1b4b', '#7c3aed', '#cbd5e1'],
    previewBg: 'linear-gradient(135deg, #04040a 0%, #170d33 55%, #09122b 100%)',
    previewAccent: 'linear-gradient(90deg, #a78bfa, #6366f1, #e2e8f0)',
    previewBadge: 'Default • Nebula & Stars',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Hacker World',
    emoji: '💻',
    tagline: 'Deep Black • Emerald Green • Silver',
    description:
      'Matrix binary rain (0s & 1s), futuristic grid, terminal patterns, scanlines, and a floating hacker mask.',
    swatches: ['#030504', '#062814', '#10b981', '#cbd5e1'],
    previewBg: 'linear-gradient(135deg, #020403 0%, #051d10 55%, #07120c 100%)',
    previewAccent: 'linear-gradient(90deg, #00ff88, #10b981, #cbd5e1)',
    previewBadge: 'Binary Rain & Mask',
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

      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0b0d16]/95 border border-white/15 p-5 sm:p-8 shadow-2xl z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-lavender-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Theme Studio</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
                Select Portfolio Universe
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
                    ? 'bg-white/10 border-white/55 shadow-xl scale-[1.01]'
                    : 'bg-black/45 border-white/10 hover:border-white/30 hover:bg-white/[0.06]'
                }`}
              >
                <div>
                  {/* Mini Live Preview Banner */}
                  <div
                    className="relative h-28 w-full rounded-xl overflow-hidden border border-white/15 mb-3.5 p-3 flex flex-col justify-between"
                    style={{ background: option.previewBg }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl leading-none" aria-hidden="true">
                        {option.emoji}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-black text-[10px] font-mono font-bold shadow">
                          <Check className="w-3 h-3" />
                          Selected
                        </span>
                      )}
                    </div>

                    <div>
                      <div
                        className="h-2 w-4/5 rounded-full mb-1.5"
                        style={{ background: option.previewAccent }}
                      />
                      <div className="text-[10px] font-mono text-white/85">
                        {option.previewBadge}
                      </div>
                    </div>
                  </div>

                  <h3 className="text-base font-display font-bold text-white mb-1">
                    {option.name} {option.emoji}
                  </h3>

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
                ? `Default Theme Active (Galaxy Universe)`
                : `Reset to Default (${DEFAULT_THEME === 'galaxy' ? 'Galaxy Universe' : DEFAULT_THEME})`}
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
