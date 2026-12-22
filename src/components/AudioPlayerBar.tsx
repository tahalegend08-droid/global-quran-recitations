import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  Heart,
  Download,
  BookOpen,
  Loader2,
  Moon,
} from 'lucide-react';
import type { ActiveTrack, RepeatMode, SleepTimerOption } from '../types/quran';
import { SURAH_MAP } from '../data/surahs';
import { formatTime } from '../utils/storage';

interface AudioPlayerBarProps {
  track: ActiveTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  audioError: string | null;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  sleepRemainingSec: number | null;
  sleepOption: SleepTimerOption;
  isFavorite: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onCycleRepeat: () => void;
  onCycleSleepTimer: () => void;
  onToggleFavorite: () => void;
  onOpenListeningView: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  track,
  isPlaying,
  isBuffering,
  audioError,
  currentTime,
  duration,
  volume,
  isMuted,
  playbackRate,
  repeatMode,
  sleepRemainingSec,
  sleepOption,
  isFavorite,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onCycleSpeed,
  onCycleRepeat,
  onCycleSleepTimer,
  onToggleFavorite,
  onOpenListeningView,
}) => {
  if (!track) return null;

  const surah = SURAH_MAP[track.surahNumber];
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <aside
      aria-label="Audio player"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e4dfd4] bg-[#f8f6f1]/97 backdrop-blur-lg dark:border-[#252a28] dark:bg-[#121514]/97"
    >
      {/* Top interactive scrub line */}
      <div className="relative flex h-2 items-center px-0">
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.5}
          value={Math.min(currentTime, duration || 100)}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Seek audio position"
          className="tilawah-range w-full h-2 absolute inset-0"
          style={{
            background: `linear-gradient(to right, currentColor ${progressPct}%, transparent ${progressPct}%)`,
          }}
        />
        <div className="pointer-events-none h-[2px] w-full bg-[#e4dfd4] dark:bg-[#252a28]">
          <div
            className="h-full bg-[#0f5132] dark:bg-[#34a876]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-10">
        {/* Track Identity */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenListeningView}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ece7dc] font-display text-base font-semibold text-[#181615] transition-colors hover:bg-[#e2dbcd] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#282e2c] cursor-pointer tabular-nums"
            title="Open listening & reading view"
          >
            {String(track.surahNumber).padStart(2, '0')}
          </button>

          <button
            type="button"
            onClick={onOpenListeningView}
            className="min-w-0 text-left cursor-pointer group"
          >
            <div className="flex items-baseline gap-2 truncate">
              <span className="text-sm font-semibold text-[#181615] group-hover:text-[#0f5132] dark:text-[#f2efe9] dark:group-hover:text-[#34a876] truncate">
                {surah ? `${surah.name}` : `Surah ${track.surahNumber}`}
              </span>
              {surah && (
                <span className="hidden sm:inline font-arabic text-base text-[#645e56] dark:text-[#9a958c]">
                  {surah.arabicName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#645e56] dark:text-[#9a958c] truncate">
              <span className="truncate">{track.reciterName}</span>
              {audioError ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9a3412] dark:text-[#f59e0b]">Stream unavailable</span>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline tabular-nums">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </>
              )}
            </div>
          </button>
        </div>

        {/* Center Transport Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous surah"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#645e56] transition-colors hover:bg-[#ece7dc] hover:text-[#181615] dark:text-[#9a958c] dark:hover:bg-[#1f2422] dark:hover:text-[#f2efe9] cursor-pointer"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0f5132] text-[#f8f6f1] transition-colors duration-150 hover:bg-[#0a3b24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f5132] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] cursor-pointer"
          >
            {isBuffering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current translate-x-[1px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next surah"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#645e56] transition-colors hover:bg-[#ece7dc] hover:text-[#181615] dark:text-[#9a958c] dark:hover:bg-[#1f2422] dark:hover:text-[#f2efe9] cursor-pointer"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        {/* Right Utility Controls */}
        <div className="hidden md:flex flex-1 items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onCycleSpeed}
            title="Playback speed"
            className="px-2 py-1 text-xs font-medium tabular-nums text-[#645e56] transition-colors hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            title={
              repeatMode === 'auto'
                ? 'Auto-advance to next surah'
                : repeatMode === 'one'
                ? 'Repeat current surah'
                : 'Stop at end of surah'
            }
            aria-label="Toggle repeat mode"
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
              repeatMode !== 'off'
                ? 'text-[#0f5132] bg-[#ecf5f0] dark:text-[#34a876] dark:bg-[#192b23]'
                : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
            }`}
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="h-4 w-4" />
            ) : (
              <Repeat className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCycleSleepTimer}
            title={
              sleepOption === -1
                ? 'Sleep timer: end of surah'
                : sleepOption > 0
                ? `Sleep timer: ${sleepRemainingSec ? formatTime(sleepRemainingSec) : `${sleepOption}m`}`
                : 'Set sleep timer'
            }
            aria-label="Cycle sleep timer"
            className={`flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              sleepOption !== 0
                ? 'text-[#0f5132] bg-[#ecf5f0] dark:text-[#34a876] dark:bg-[#192b23]'
                : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            {sleepOption === -1 ? (
              <span>End</span>
            ) : sleepOption > 0 ? (
              <span className="tabular-nums">
                {sleepRemainingSec !== null ? formatTime(sleepRemainingSec) : `${sleepOption}m`}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save recording to favorites'}
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
              isFavorite
                ? 'text-[#0f5132] dark:text-[#34a876]'
                : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          <a
            href={track.audioUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            title="Download MP3"
            aria-label="Download surah MP3"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#645e56] transition-colors hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]"
          >
            <Download className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onOpenListeningView}
            title="Read along"
            aria-label="Open reading view"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#645e56] transition-colors hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <div className="ml-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#645e56] transition-colors hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="tilawah-range w-20 bg-[#e4dfd4] dark:bg-[#252a28] rounded-full h-[3px]"
            />
          </div>
        </div>
      </div>
    </aside>
  );
};
