import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Volume1, SlidersHorizontal, X } from 'lucide-react';
import { PortfolioTheme, useTheme } from '../context/ThemeContext';

interface TrackMeta {
  src: string;
  title: string;
  subtitle: string;
  emoji: string;
}

const THEME_TRACKS: Record<PortfolioTheme, TrackMeta> = {
  christmas: {
    src: './assets/audio/christmas.mp3',
    title: 'Christmas Wonderland',
    subtitle: 'Festive Ambience',
    emoji: '🎄',
  },
  galaxy: {
    src: './assets/audio/galaxy.mp3',
    title: 'Galaxy Universe',
    subtitle: 'Cosmic Soundscape',
    emoji: '🌌',
  },
  romantic: {
    src: './assets/audio/romantic.mp3',
    title: 'Romantic Dreamland',
    subtitle: 'Warm Acoustic',
    emoji: '💗',
  },
};

const AUDIO_STORAGE_KEY = 'ameena-portfolio-audio';
const DEFAULT_VOLUME = 0.45;

interface StoredAudioPrefs {
  volume: number;
  isMuted: boolean;
  enabled: boolean;
}

function readStoredPrefs(): StoredAudioPrefs {
  if (typeof window === 'undefined') {
    return { volume: DEFAULT_VOLUME, isMuted: true, enabled: false };
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) {
      return { volume: DEFAULT_VOLUME, isMuted: true, enabled: false };
    }
    const parsed = JSON.parse(raw) as Partial<StoredAudioPrefs>;
    const volume =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.min(1, Math.max(0, parsed.volume))
        : DEFAULT_VOLUME;
    const isMuted = typeof parsed.isMuted === 'boolean' ? parsed.isMuted : true;
    const enabled = typeof parsed.enabled === 'boolean' ? parsed.enabled : false;
    return { volume, isMuted, enabled };
  } catch {
    return { volume: DEFAULT_VOLUME, isMuted: true, enabled: false };
  }
}

function writeStoredPrefs(prefs: StoredAudioPrefs): void {
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage write errors
  }
}

const THEME_STYLES: Record<
  PortfolioTheme,
  {
    surface: string;
    accent: string;
    accentBg: string;
    accentText: string;
    barColor: string;
    sliderColor: string;
    badgeBorder: string;
    ring: string;
  }
> = {
  christmas: {
    surface: 'bg-[#071910]/85 border-[#e5c158]/30 shadow-[0_14px_40px_-10px_rgba(200,30,43,0.28)]',
    accent: 'from-red-600 via-amber-500 to-emerald-600',
    accentBg: 'bg-red-600/20 hover:bg-red-600/35 border-[#e5c158]/40 text-[#fef08a]',
    accentText: 'text-[#fde68a]',
    barColor: 'bg-[#e5c158]',
    sliderColor: '#e5c158',
    badgeBorder: 'border-[#e5c158]/25',
    ring: 'focus-visible:ring-[#e5c158]/60',
  },
  galaxy: {
    surface: 'bg-[#090916]/85 border-purple-400/25 shadow-[0_14px_40px_-10px_rgba(139,92,246,0.32)]',
    accent: 'from-purple-600 via-indigo-500 to-pink-500',
    accentBg: 'bg-purple-500/20 hover:bg-purple-500/35 border-purple-400/35 text-lavender-200',
    accentText: 'text-lavender-300',
    barColor: 'bg-purple-400',
    sliderColor: '#c084fc',
    badgeBorder: 'border-purple-400/20',
    ring: 'focus-visible:ring-purple-400/60',
  },
  romantic: {
    surface: 'bg-[#220a18]/85 border-pink-300/30 shadow-[0_14px_40px_-10px_rgba(244,114,182,0.3)]',
    accent: 'from-rose-600 via-pink-500 to-[#d4a359]',
    accentBg: 'bg-pink-500/20 hover:bg-pink-500/35 border-pink-300/40 text-pink-100',
    accentText: 'text-pink-200',
    barColor: 'bg-pink-300',
    sliderColor: '#f9a8d4',
    badgeBorder: 'border-pink-300/25',
    ring: 'focus-visible:ring-pink-300/60',
  },
};

export const ThemeAudioPlayer: React.FC = () => {
  const { theme } = useTheme();
  const track = THEME_TRACKS[theme];
  const palette = THEME_STYLES[theme];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string>('');
  const isPlayingRef = useRef<boolean>(false);
  const isMutedRef = useRef<boolean>(true);
  const volumeRef = useRef<number>(DEFAULT_VOLUME);
  const isSwitchingTrackRef = useRef<boolean>(false);

  // Restore saved volume & preference, while always starting muted/paused on initial load
  // to honor browser autoplay restrictions cleanly.
  const initialPrefs = useRef<StoredAudioPrefs>(readStoredPrefs());
  const [volume, setVolume] = useState<number>(initialPrefs.current.volume);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState<boolean>(false);
  const [hasSavedEnabled] = useState<boolean>(
    initialPrefs.current.enabled && !initialPrefs.current.isMuted
  );

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const persistPrefs = useCallback((nextVolume: number, nextMuted: boolean, nextEnabled: boolean) => {
    writeStoredPrefs({
      volume: nextVolume,
      isMuted: nextMuted,
      enabled: nextEnabled,
    });
  }, []);

  // Create a single shared HTMLAudioElement once (prevents simultaneous playback & leaks)
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = initialPrefs.current.volume;
    audio.muted = true;

    const handleError = () => {
      isSwitchingTrackRef.current = false;
      setAudioError('Audio unavailable');
      setIsPlaying(false);
    };
    const handleCanPlay = () => {
      setAudioError(null);
    };
    const handlePlayEvent = () => {
      isSwitchingTrackRef.current = false;
      setIsPlaying(true);
    };
    const handlePauseEvent = () => {
      if (isSwitchingTrackRef.current) return;
      setIsPlaying(false);
    };

    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('play', handlePlayEvent);
    audio.addEventListener('pause', handlePauseEvent);

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('play', handlePlayEvent);
      audio.removeEventListener('pause', handlePauseEvent);
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
      loadedSrcRef.current = '';
    };
  }, []);

  // Switch track only when the active theme's audio source actually changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextSrc = THEME_TRACKS[theme].src;
    if (loadedSrcRef.current === nextSrc) {
      return;
    }

    const shouldContinuePlaying = isPlayingRef.current;

    // Stop previous track completely before swapping source (guard pause event to avoid UI flicker)
    isSwitchingTrackRef.current = shouldContinuePlaying;
    audio.pause();
    audio.currentTime = 0;
    setAudioError(null);

    loadedSrcRef.current = nextSrc;
    audio.src = nextSrc;
    audio.loop = true;
    audio.volume = volumeRef.current;
    audio.muted = isMutedRef.current;
    audio.load();

    if (shouldContinuePlaying) {
      audio.play().catch(() => {
        isSwitchingTrackRef.current = false;
        setIsPlaying(false);
      });
    } else {
      isSwitchingTrackRef.current = false;
    }
  }, [theme]);

  // Keep element volume & muted state synchronized without restarting playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    setAudioError(null);

    if (isPlaying) {
      isSwitchingTrackRef.current = false;
      audio.pause();
      setIsPlaying(false);
      persistPrefs(volume, isMuted, false);
      return;
    }

    // If visitor hits Play while still muted, unmute with a sensible volume so they hear audio
    let targetMuted = isMuted;
    let targetVolume = volume;
    if (targetMuted) {
      targetMuted = false;
      if (targetVolume <= 0) {
        targetVolume = DEFAULT_VOLUME;
        setVolume(targetVolume);
        audio.volume = targetVolume;
      }
      setIsMuted(false);
      audio.muted = false;
    }

    try {
      await audio.play();
      setIsPlaying(true);
      persistPrefs(targetVolume, targetMuted, true);
    } catch {
      setIsPlaying(false);
      setAudioError('Click again to enable audio');
    }
  };

  const handleToggleMute = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    setAudioError(null);

    if (!isMuted) {
      audio.muted = true;
      setIsMuted(true);
      persistPrefs(volume, true, isPlaying);
      return;
    }

    // Unmuting enables audio and starts the selected track if it wasn't playing yet
    let targetVolume = volume;
    if (targetVolume <= 0) {
      targetVolume = DEFAULT_VOLUME;
      setVolume(targetVolume);
      audio.volume = targetVolume;
    }

    audio.muted = false;
    setIsMuted(false);

    if (!isPlaying) {
      try {
        await audio.play();
        setIsPlaying(true);
        persistPrefs(targetVolume, false, true);
      } catch {
        setIsPlaying(false);
        persistPrefs(targetVolume, false, false);
        setAudioError('Playback blocked — click Play');
      }
    } else {
      persistPrefs(targetVolume, false, true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Math.min(1, Math.max(0, parseFloat(e.target.value)));
    setVolume(nextVolume);

    const audio = audioRef.current;
    if (audio) {
      audio.volume = nextVolume;
    }

    // Dragging the slider above 0 while muted unmutes cleanly for intuitive feedback
    if (nextVolume > 0 && isMuted) {
      setIsMuted(false);
      if (audio) audio.muted = false;
      persistPrefs(nextVolume, false, isPlaying);
    } else if (nextVolume === 0 && !isMuted) {
      setIsMuted(true);
      if (audio) audio.muted = true;
      persistPrefs(0, true, isPlaying);
    } else {
      persistPrefs(nextVolume, isMuted, isPlaying);
    }
  };

  const isAudible = isPlaying && !isMuted && volume > 0;
  const volumePercent = Math.round((isMuted ? 0 : volume) * 100);

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const statusText = audioError
    ? audioError
    : isAudible
      ? 'Playing'
      : isPlaying && isMuted
        ? 'Muted'
        : !isMuted
          ? 'Paused'
          : hasSavedEnabled
            ? 'Muted · Tap to resume'
            : 'Muted · Enable audio';

  return (
    <div
      className="fixed bottom-5 right-3 sm:bottom-6 sm:right-6 z-30 pointer-events-auto flex flex-col items-end gap-2"
      role="region"
      aria-label="Theme audio player"
    >
      {/* Mobile Expanded Volume & Track Popover (opens upward so it never collides with Wave button) */}
      {isMobilePanelOpen && (
        <div
          className={`sm:hidden w-64 rounded-2xl border backdrop-blur-xl p-3.5 transition-all duration-300 animate-fadeIn ${palette.surface}`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base leading-none shrink-0" aria-hidden="true">
                {track.emoji}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-display font-semibold text-white truncate">
                  {track.title}
                </div>
                <div className={`text-[10px] font-mono truncate ${palette.accentText}`}>
                  {statusText}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsMobilePanelOpen(false)}
              aria-label="Close audio controls"
              className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className={`p-1.5 rounded-lg border transition-colors ${palette.accentBg}`}
            >
              <VolumeIcon className="w-3.5 h-3.5" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              aria-label="Audio volume"
              className="theme-volume-slider flex-1"
              style={
                {
                  '--slider-color': palette.sliderColor,
                  '--slider-percent': `${volumePercent}%`,
                } as React.CSSProperties
              }
            />
            <span className="text-[10px] font-mono text-slate-300 w-8 text-right tabular-nums">
              {volumePercent}%
            </span>
          </div>
        </div>
      )}

      {/* Main Floating Luxury Pill */}
      <div
        className={`flex items-center gap-2 rounded-2xl border backdrop-blur-xl px-2.5 py-2 sm:px-3.5 sm:py-2 transition-all duration-500 ${palette.surface}`}
      >
        {/* Play / Pause Button */}
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? `Pause ${track.title} music` : `Play ${track.title} music`}
          title={isPlaying ? 'Pause music' : 'Play music'}
          className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${palette.accent} text-white flex items-center justify-center shadow-md transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${palette.ring} shrink-0`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
        </button>

        {/* Desktop Track Info + Animated Equalizer */}
        <div className="hidden sm:flex items-center gap-2.5 pr-2 border-r border-white/10 min-w-[148px]">
          <div className="flex items-end gap-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true">
            <span
              className={`w-[3px] rounded-full transition-all ${palette.barColor} ${
                isAudible ? 'audio-eq-bar-1' : 'h-1 opacity-45'
              }`}
            />
            <span
              className={`w-[3px] rounded-full transition-all ${palette.barColor} ${
                isAudible ? 'audio-eq-bar-2' : 'h-2 opacity-45'
              }`}
            />
            <span
              className={`w-[3px] rounded-full transition-all ${palette.barColor} ${
                isAudible ? 'audio-eq-bar-3' : 'h-1.5 opacity-45'
              }`}
            />
          </div>

          <div className="min-w-0 leading-tight">
            <div className="text-[11px] font-display font-semibold text-white truncate max-w-[138px]">
              <span aria-hidden="true" className="mr-1">
                {track.emoji}
              </span>
              {track.title}
            </div>
            <div className={`text-[10px] font-mono truncate ${palette.accentText}`}>
              {statusText}
            </div>
          </div>
        </div>

        {/* Mute / Unmute Button */}
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Unmute theme music' : 'Mute theme music'}
          title={isMuted ? 'Enable audio' : 'Mute audio'}
          className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${palette.ring} ${palette.accentBg} shrink-0`}
        >
          <VolumeIcon className="w-3.5 h-3.5" />
        </button>

        {/* Desktop Volume Slider */}
        <div className="hidden sm:flex items-center gap-2 pl-0.5">
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            aria-label="Audio volume"
            className="theme-volume-slider w-20"
            style={
              {
                '--slider-color': palette.sliderColor,
                '--slider-percent': `${volumePercent}%`,
              } as React.CSSProperties
            }
          />
          <span className="text-[10px] font-mono text-slate-300/90 w-7 text-right tabular-nums">
            {volumePercent}%
          </span>
        </div>

        {/* Mobile Volume Toggle Button */}
        <button
          type="button"
          onClick={() => setIsMobilePanelOpen((prev) => !prev)}
          aria-label="Toggle audio volume controls"
          aria-expanded={isMobilePanelOpen}
          className={`sm:hidden w-7 h-8 rounded-lg border flex items-center justify-center text-slate-200 bg-white/5 hover:bg-white/10 ${palette.badgeBorder} transition-colors`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
