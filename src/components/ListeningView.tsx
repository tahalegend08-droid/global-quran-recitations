import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Download,
  Repeat,
  Repeat1,
  Moon,
  Loader2,
  Minus,
  Plus,
} from 'lucide-react';
import type {
  ActiveTrack,
  Moshaf,
  Reciter,
  RepeatMode,
  SleepTimerOption,
  SurahContent,
} from '../types/quran';
import { SURAH_MAP } from '../data/surahs';
import { fetchSurahText } from '../services/quranApi';
import { formatTime } from '../utils/storage';
import { ARCH_IMAGES, GeometricMark } from './GeometricMark';

interface ListeningViewProps {
  track: ActiveTrack | null;
  reciters: Reciter[];
  isPlaying: boolean;
  isBuffering: boolean;
  audioError: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  repeatMode: RepeatMode;
  sleepOption: SleepTimerOption;
  sleepRemainingSec: number | null;
  isFavorite: boolean;
  showTranslation: boolean;
  arabicFontSize: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onCycleSpeed: () => void;
  onCycleRepeat: () => void;
  onCycleSleepTimer: () => void;
  onToggleFavorite: () => void;
  onToggleTranslation: () => void;
  onChangeArabicFontSize: (size: number) => void;
  onSwitchReciter: (reciter: Reciter, moshaf: Moshaf, surahNumber: number) => void;
  onBrowseReciters: () => void;
}

export const ListeningView: React.FC<ListeningViewProps> = ({
  track,
  reciters,
  isPlaying,
  isBuffering,
  audioError,
  currentTime,
  duration,
  playbackRate,
  repeatMode,
  sleepOption,
  sleepRemainingSec,
  isFavorite,
  showTranslation,
  arabicFontSize,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onCycleSpeed,
  onCycleRepeat,
  onCycleSleepTimer,
  onToggleFavorite,
  onToggleTranslation,
  onChangeArabicFontSize,
  onSwitchReciter,
  onBrowseReciters,
}) => {
  const [content, setContent] = useState<SurahContent | null>(null);
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  const surahNumber = track?.surahNumber ?? 1;
  const surah = SURAH_MAP[surahNumber];

  useEffect(() => {
    if (!track) return;
    let cancelled = false;
    setTextLoading(true);
    setTextError(null);
    fetchSurahText(track.surahNumber)
      .then((data) => {
        if (!cancelled) {
          setContent(data);
          setTextLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTextError('Unable to load Quran text right now. Audio playback continues uninterrupted.');
          setTextLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [track?.surahNumber]);

  if (!track) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <GeometricMark
          size={44}
          className="mx-auto text-[#0f5132]/50 dark:text-[#34a876]/50"
        />
        <h1 className="mt-6 font-display text-4xl font-medium text-[#181615] dark:text-[#f2efe9]">
          Begin your listening session
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#645e56] dark:text-[#9a958c]">
          Select any world-famous sheikh or Surah to open the sanctuary player with Uthmani
          Arabic script and English translation.
        </p>
        <button
          type="button"
          onClick={onBrowseReciters}
          className="mt-8 rounded-lg bg-[#0f5132] px-6 py-2.5 text-sm font-semibold text-[#f8f6f1] transition-colors hover:bg-[#0a3b24] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] cursor-pointer"
        >
          Browse Reciters
        </button>
      </div>
    );
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-8 lg:px-10 lg:pt-10">
      {/* Sanctuary Player Header Card */}
      <section className="overflow-hidden rounded-2xl border border-[#e4dfd4] bg-white dark:border-[#252a28] dark:bg-[#151817]">
        <div className="relative h-52 w-full sm:h-64 bg-[#1c201e]">
          {!bannerFailed ? (
            <img
              src={ARCH_IMAGES.archiveHall}
              alt="Serene historic Islamic library interior with carved cedar arches and golden sunlight"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#18221e]">
              <GeometricMark size={56} className="text-[#34a876]/40" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10"
          />

          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6 text-[#f8f6f1] sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <p className="text-xs tracking-wide text-[#f8f6f1]/80">
                Surah <span className="tabular-nums">{surah.number}</span> ·{' '}
                {surah.revelationType} · <span className="tabular-nums">{surah.ayahCount}</span>{' '}
                Ayahs · Juz <span className="tabular-nums">{surah.juzStart}</span>
              </p>
              <h1 className="mt-1 font-display text-3xl font-medium sm:text-5xl">
                {surah.name}{' '}
                <span className="font-normal text-[#f8f6f1]/75 text-2xl sm:text-3xl">
                  — {surah.englishName}
                </span>
              </h1>
              <p className="mt-1 text-sm text-[#f8f6f1]/90">
                {track.reciterName} · {track.moshafName.replace(/^Rewayat\s+/i, '')}
              </p>
            </div>

            <p className="font-arabic text-4xl sm:text-5xl text-[#f8f6f1] shrink-0">
              {surah.arabicName}
            </p>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="p-6 sm:p-8">
          {audioError && (
            <div className="mb-5 rounded-lg border border-[#f5c2b8] bg-[#fef2f0] px-4 py-2.5 text-xs text-[#9a3412] dark:border-[#4b2a22] dark:bg-[#231410] dark:text-[#f6a693]">
              {audioError}
            </div>
          )}

          {/* Scrubber */}
          <div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Seek recitation"
              className="tilawah-range h-2 w-full rounded-full bg-[#e4dfd4] dark:bg-[#252a28]"
              style={{
                background: `linear-gradient(to right, #0f5132 ${progressPct}%, rgba(150,140,125,0.28) ${progressPct}%)`,
              }}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Primary Transport + Quick Switch Sheikh */}
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center justify-center gap-3 md:justify-start">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous surah"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6cebe] text-[#181615] transition-colors hover:border-[#0f5132] hover:text-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] dark:hover:border-[#34a876] cursor-pointer"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0f5132] text-[#f8f6f1] transition-colors hover:bg-[#0a3b24] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] cursor-pointer"
              >
                {isBuffering ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current translate-x-[1px]" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                aria-label="Next surah"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6cebe] text-[#181615] transition-colors hover:border-[#0f5132] hover:text-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] dark:hover:border-[#34a876] cursor-pointer"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-end">
              <button
                type="button"
                onClick={onCycleSpeed}
                className="rounded-md border border-[#d6cebe] px-3 py-1.5 text-xs font-medium tabular-nums text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] cursor-pointer whitespace-nowrap shrink-0"
              >
                {playbackRate}x Speed
              </button>

              <button
                type="button"
                onClick={onCycleRepeat}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  repeatMode !== 'off'
                    ? 'border-[#0f5132] bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876] dark:bg-[#192b23] dark:text-[#34a876]'
                    : 'border-[#d6cebe] text-[#181615] dark:border-[#2d3330] dark:text-[#f2efe9]'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-3.5 w-3.5" />
                ) : (
                  <Repeat className="h-3.5 w-3.5" />
                )}
                {repeatMode === 'auto'
                  ? 'Auto-Next'
                  : repeatMode === 'one'
                  ? 'Repeat Surah'
                  : 'Repeat Off'}
              </button>

              <button
                type="button"
                onClick={onCycleSleepTimer}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  sleepOption !== 0
                    ? 'border-[#0f5132] bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876] dark:bg-[#192b23] dark:text-[#34a876]'
                    : 'border-[#d6cebe] text-[#181615] dark:border-[#2d3330] dark:text-[#f2efe9]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                {sleepOption === -1
                  ? 'End of Surah'
                  : sleepOption > 0
                  ? sleepRemainingSec !== null
                    ? formatTime(sleepRemainingSec)
                    : `${sleepOption}m`
                  : 'Sleep Timer'}
              </button>

              <button
                type="button"
                onClick={onToggleFavorite}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isFavorite
                    ? 'border-[#0f5132] bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876] dark:bg-[#192b23] dark:text-[#34a876]'
                    : 'border-[#d6cebe] text-[#181615] dark:border-[#2d3330] dark:text-[#f2efe9]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Saved' : 'Save'}
              </button>

              <a
                href={track.audioUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-1.5 rounded-md border border-[#d6cebe] px-3 py-1.5 text-xs font-medium text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                MP3
              </a>
            </div>
          </div>

          {/* Compare Another Sheikh Reciting This Exact Surah */}
          {reciters.length > 0 && (
            <div className="mt-6 flex flex-col gap-2 border-t border-[#e4dfd4] pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#252a28]">
              <label
                htmlFor="compare-reciter-select"
                className="text-xs font-medium text-[#645e56] dark:text-[#9a958c]"
              >
                Listen to {surah.name} recited by another sheikh:
              </label>
              <select
                id="compare-reciter-select"
                value={track.reciterId}
                onChange={(e) => {
                  const chosen = reciters.find((r) => r.id === Number(e.target.value));
                  if (!chosen) return;
                  const matchingMoshaf =
                    chosen.moshafs.find((m) => m.surahList.includes(surah.number)) ||
                    chosen.moshafs[0];
                  if (matchingMoshaf) {
                    onSwitchReciter(chosen, matchingMoshaf, surah.number);
                  }
                }}
                className="rounded-lg border border-[#d6cebe] bg-[#f8f6f1] px-3 py-1.5 text-xs font-medium text-[#181615] focus:border-[#0f5132] focus:outline-none sm:min-w-[260px] dark:border-[#2d3330] dark:bg-[#1a1e1c] dark:text-[#f2efe9]"
              >
                {reciters
                  .filter((r) => r.moshafs.some((m) => m.surahList.includes(surah.number)))
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.arabicName})
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Reading Companion Controls */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#e4dfd4] pb-4 dark:border-[#252a28]">
        <h2 className="font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
          Read Along — Uthmani Script
        </h2>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleTranslation}
            className="text-xs font-medium text-[#0f5132] underline underline-offset-4 dark:text-[#34a876] cursor-pointer whitespace-nowrap shrink-0"
          >
            {showTranslation ? 'Hide translation' : 'Show translation'}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeArabicFontSize(Math.max(22, arabicFontSize - 4))}
              aria-label="Decrease Arabic font size"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#d6cebe] text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-xs tabular-nums text-[#645e56] dark:text-[#9a958c]">
              {arabicFontSize}
            </span>
            <button
              type="button"
              onClick={() => onChangeArabicFontSize(Math.min(52, arabicFontSize + 4))}
              aria-label="Increase Arabic font size"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#d6cebe] text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Authentic Quran Text Display */}
      <article className="mx-auto mt-8 max-w-3xl">
        {textLoading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-[#645e56] dark:text-[#9a958c]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0f5132] dark:text-[#34a876]" />
            Loading Arabic script and English translation...
          </div>
        ) : textError ? (
          <p className="py-12 text-center text-sm text-[#645e56] dark:text-[#9a958c]">
            {textError}
          </p>
        ) : (
          <>
            {/* Bismillah Header (omitted for Surah 9 At-Tawbah and already part of Surah 1 ayah 1) */}
            {surah.number !== 9 && surah.number !== 1 && (
              <p className="mb-10 text-center font-arabic text-3xl text-[#181615] sm:text-4xl dark:text-[#f2efe9]">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            )}

            <div className="divide-y divide-[#e4dfd4] dark:divide-[#252a28]">
              {content?.ayahs.map((ayah) => (
                <div key={ayah.numberInSurah} className="py-7">
                  <div className="flex items-start justify-between gap-4">
                    <span className="mt-2 text-xs font-medium text-[#9a742b] tabular-nums shrink-0 dark:text-[#c79d4e]">
                      {surah.number}:{ayah.numberInSurah}
                    </span>
                    <p
                      dir="rtl"
                      lang="ar"
                      style={{ fontSize: `${arabicFontSize}px`, lineHeight: 2.05 }}
                      className="flex-1 text-right font-arabic text-[#181615] dark:text-[#f2efe9]"
                    >
                      {ayah.arabic}
                    </p>
                  </div>

                  {showTranslation && (
                    <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#555049] dark:text-[#b5afa5]">
                      {ayah.english}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </article>
    </div>
  );
};
