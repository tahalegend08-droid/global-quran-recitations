import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Loader2,
  Check,
  RotateCcw,
  Search,
  Square,
  X,
  Play,
  Pause,
} from 'lucide-react';
import type {
  AllahName,
  AthkarProgress,
  DhikrCategory,
  DhikrItem,
} from '../types/quran';
import { ATHKAR_LIST, DHIKR_CATEGORIES } from '../data/athkar';
import { ASMA_UL_HUSNA_FALLBACK, fetchAsmaUlHusna } from '../data/asmaUlHusna';
import { fetchAyahAudioUrl } from '../services/quranApi';
import { fetchVoiceIllustrationUrl } from '../services/voiceService';
import { ARCH_IMAGES, GeometricMark } from './GeometricMark';

interface AthkarViewProps {
  progress: AthkarProgress;
  onUpdateProgress: (updater: (prev: AthkarProgress) => AthkarProgress) => void;
  onPauseGlobalAudio: () => void;
}

type ActiveSection = DhikrCategory | 'names';

export const AthkarView: React.FC<AthkarViewProps> = ({
  progress,
  onUpdateProgress,
  onPauseGlobalAudio,
}) => {
  const [section, setSection] = useState<ActiveSection>('morning');
  const [names, setNames] = useState<AllahName[]>(ASMA_UL_HUSNA_FALLBACK);
  const [nameQuery, setNameQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Voice playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const seqActiveRef = useRef(false);
  const seqIndexRef = useRef(0);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [voiceErr, setVoiceErr] = useState<string | null>(null);
  const [isPlayingAllNames, setIsPlayingAllNames] = useState(false);

  // Fetch canonical 99 Names from AlAdhan API (gracefully keeps verified fallback)
  useEffect(() => {
    let active = true;
    fetchAsmaUlHusna().then((list) => {
      if (active && list.length === 99) {
        setNames(list);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const stopAudio = useCallback(() => {
    seqActiveRef.current = false;
    setIsPlayingAllNames(false);
    audioRef.current?.pause();
    setActiveKey(null);
    setLoadingKey(null);
  }, []);

  useEffect(() => {
    return () => {
      seqActiveRef.current = false;
      audioRef.current?.pause();
    };
  }, []);

  const playSource = useCallback(
    async (key: string, loader: () => Promise<string>, fromSequence = false) => {
      if (!fromSequence && activeKey === key && audioRef.current && !audioRef.current.paused) {
        stopAudio();
        return;
      }

      onPauseGlobalAudio();
      if (!fromSequence) {
        seqActiveRef.current = false;
        setIsPlayingAllNames(false);
      }

      setVoiceErr(null);
      setLoadingKey(key);
      setActiveKey(key);

      try {
        const url = await loader();
        const el = audioRef.current;
        if (!el) return;
        if (fromSequence && !seqActiveRef.current) return;
        el.src = url;
        el.load();
        await el.play();
        setLoadingKey(null);
      } catch (err: unknown) {
        setLoadingKey(null);
        setActiveKey(null);
        seqActiveRef.current = false;
        setIsPlayingAllNames(false);
        setVoiceErr(
          err instanceof Error
            ? err.message
            : 'Unable to play voice audio right now. Please try again.'
        );
      }
    },
    [activeKey, onPauseGlobalAudio, stopAudio]
  );

  const playDhikrVoice = useCallback(
    (item: DhikrItem) => {
      const key = `dhikr:${item.id}`;
      if (item.quranAudio) {
        return playSource(key, () =>
          fetchAyahAudioUrl(
            item.quranAudio!.surahNumber,
            item.quranAudio!.ayahNumber,
            'ar.husary'
          )
        );
      }
      return playSource(key, () =>
        fetchVoiceIllustrationUrl({
          text: item.arabic,
          language: 'ar-XA',
          voice: 'Charon',
          style:
            'Serene, measured, deeply reverent Arabic voice reciting daily remembrance slowly and clearly',
        })
      );
    },
    [playSource]
  );

  const playNameVoice = useCallback(
    (entry: AllahName, fromSequence = false) => {
      const key = `name:${entry.number}`;
      return playSource(
        key,
        () =>
          fetchVoiceIllustrationUrl({
            text: `${entry.arabic}`,
            language: 'ar-XA',
            voice: 'Charon',
            style:
              'Reverent, calm, crystal-clear classical Arabic voice pronouncing one Beautiful Name of Allah with dignified resonance',
          }),
        fromSequence
      );
    },
    [playSource]
  );

  const handleTogglePlayAllNames = useCallback(() => {
    if (isPlayingAllNames) {
      stopAudio();
      return;
    }
    seqActiveRef.current = true;
    seqIndexRef.current = 0;
    setIsPlayingAllNames(true);
    playNameVoice(names[0], true);
  }, [isPlayingAllNames, names, playNameVoice, stopAudio]);

  const handleAudioEnded = () => {
    if (seqActiveRef.current) {
      const nextIdx = seqIndexRef.current + 1;
      if (nextIdx < names.length) {
        seqIndexRef.current = nextIdx;
        window.setTimeout(() => {
          if (seqActiveRef.current) {
            playNameVoice(names[nextIdx], true);
          }
        }, 420);
        return;
      }
    }
    seqActiveRef.current = false;
    setIsPlayingAllNames(false);
    setActiveKey(null);
  };

  // Digital Tasbeeh Counter handlers
  const incrementDhikr = (item: DhikrItem) => {
    onUpdateProgress((prev) => {
      const current = prev.counts[item.id] || 0;
      if (current >= item.targetCount) return prev;
      return {
        ...prev,
        counts: { ...prev.counts, [item.id]: current + 1 },
      };
    });
  };

  const resetDhikr = (id: string) => {
    onUpdateProgress((prev) => {
      const next = { ...prev.counts };
      delete next[id];
      return { ...prev, counts: next };
    });
  };

  const resetAllToday = () => {
    onUpdateProgress((prev) => ({ ...prev, counts: {} }));
  };

  const toggleSavedName = (num: number) => {
    onUpdateProgress((prev) => {
      const exists = prev.savedNames.includes(num);
      return {
        ...prev,
        savedNames: exists
          ? prev.savedNames.filter((n) => n !== num)
          : [...prev.savedNames, num],
      };
    });
  };

  const savedNameSet = useMemo(
    () => new Set(progress.savedNames),
    [progress.savedNames]
  );

  const visibleAthkar = useMemo(
    () =>
      section === 'names'
        ? []
        : ATHKAR_LIST.filter((item) => item.category === section),
    [section]
  );

  const filteredNames = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    if (!q) return names;
    return names.filter(
      (n) =>
        String(n.number) === q ||
        n.transliteration.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q) ||
        n.arabic.includes(q)
    );
  }, [nameQuery, names]);

  const completedTodayCount = useMemo(
    () =>
      ATHKAR_LIST.filter(
        (item) => (progress.counts[item.id] || 0) >= item.targetCount
      ).length,
    [progress.counts]
  );

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-8 lg:px-10 lg:pt-12">
      <audio
        ref={audioRef}
        preload="none"
        onEnded={handleAudioEnded}
        onError={() => {
          setLoadingKey(null);
          setActiveKey(null);
          seqActiveRef.current = false;
          setIsPlayingAllNames(false);
          setVoiceErr('Unable to play this audio clip. Please tap again to retry.');
        }}
      />

      {/* Editorial Header Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 border-b border-[#e4dfd4] pb-10 lg:grid-cols-12 dark:border-[#252a28]">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#645e56] dark:text-[#9a958c]">
              Daily Remembrance &amp; Reflection
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#181615] text-balance sm:text-5xl dark:text-[#f2efe9]">
              Athkar &amp; the 99 Names of Allah
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#645e56] dark:text-[#9a958c]">
              Authentic morning, evening, post-prayer, and daily supplications with built-in
              Tasbeeh counters and voice pronunciation — alongside the complete Asma ul-Husna.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#e4dfd4] pt-6 sm:grid-cols-3 dark:border-[#252a28]">
            <div>
              <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
                {completedTodayCount} / {ATHKAR_LIST.length}
              </p>
              <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                Athkar completed today
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
                {savedNameSet.size} / 99
              </p>
              <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                Names reflected &amp; saved
              </p>
            </div>
            <div className="hidden sm:block">
              <p className="font-arabic text-2xl leading-none text-[#0f5132] dark:text-[#34a876]">
                وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ
              </p>
              <p className="mt-1.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                Al-A&apos;raf · 7:180
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-56 w-full overflow-hidden rounded-xl bg-[#e9e4d9] lg:h-full lg:min-h-[240px] dark:bg-[#1a1e1c]">
            {!heroImgFailed ? (
              <img
                src={ARCH_IMAGES.haramDawn}
                alt="Carved stone mosque arches illuminated by golden morning sunlight"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#ece7dc] dark:bg-[#1a1e1c]">
                <GeometricMark size={48} className="text-[#0f5132]/40" />
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 text-[#f8f6f1]">
              <p className="font-arabic text-2xl sm:text-3xl leading-snug">
                أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
              </p>
              <p className="mt-1 text-xs text-[#f8f6f1]/85">
                Surely in the remembrance of Allah do hearts find rest · 13:28
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Switcher: Morning / Evening / After Prayer / Sleep & Daily / 99 Names */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Remembrance sections"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1a1e1c]"
        >
          {DHIKR_CATEGORIES.map((cat) => {
            const active = section === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  stopAudio();
                  setSection(cat.id);
                }}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2a312e] dark:text-[#f2efe9]'
                    : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={section === 'names'}
            onClick={() => {
              stopAudio();
              setSection('names');
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              section === 'names'
                ? 'bg-white text-[#0f5132] shadow-xs dark:bg-[#2a312e] dark:text-[#34a876]'
                : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
            }`}
          >
            99 Names of Allah
          </button>
        </div>

        {section !== 'names' && completedTodayCount > 0 && (
          <button
            type="button"
            onClick={resetAllToday}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset today&apos;s counts
          </button>
        )}
      </div>

      {voiceErr && (
        <div className="mt-5 rounded-lg border border-[#f5c2b8] bg-[#fef2f0] px-4 py-2.5 text-xs text-[#9a3412] dark:border-[#4b2a22] dark:bg-[#231410] dark:text-[#f6a693]">
          {voiceErr}
        </div>
      )}

      {/* ATHKAR CARDS VIEW */}
      {section !== 'names' && (
        <div className="mt-8 space-y-5">
          {visibleAthkar.map((item) => {
            const count = progress.counts[item.id] || 0;
            const isComplete = count >= item.targetCount;
            const voiceKey = `dhikr:${item.id}`;
            const isPlayingItem = activeKey === voiceKey;
            const isLoadingItem = loadingKey === voiceKey;

            return (
              <article
                key={item.id}
                className={`rounded-xl border p-6 transition-colors sm:p-7 ${
                  isComplete
                    ? 'border-[#0f5132]/45 bg-[#ecf5f0]/45 dark:border-[#34a876]/45 dark:bg-[#192b23]/35'
                    : 'border-[#e4dfd4] bg-white dark:border-[#252a28] dark:bg-[#151817]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                      {item.source}
                      {item.quranAudio ? ' · Sheikh Al-Husary recitation' : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => playDhikrVoice(item)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isPlayingItem
                          ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                          : 'bg-[#f0ece3] text-[#181615] hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010]'
                      }`}
                    >
                      {isLoadingItem ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isPlayingItem ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : item.quranAudio ? (
                        <Play className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      {isPlayingItem ? 'Pause' : 'Listen'}
                    </button>
                  </div>
                </div>

                {/* Arabic Script */}
                <p
                  dir="rtl"
                  lang="ar"
                  className="mt-6 text-right font-arabic text-[1.85rem] leading-[2.15] text-[#181615] sm:text-[2.15rem] dark:text-[#f2efe9]"
                >
                  {item.arabic}
                </p>

                {/* Transliteration & Meaning */}
                <p className="mt-4 text-sm font-medium leading-relaxed text-[#0f5132] dark:text-[#6bc99d]">
                  {item.transliteration}
                </p>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#555049] dark:text-[#b5afa5]">
                  {item.translation}
                </p>

                {item.benefit && (
                  <p className="mt-3 text-xs italic text-[#645e56] dark:text-[#9a958c]">
                    {item.benefit}
                  </p>
                )}

                {/* Digital Tasbeeh Counter Bar */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece7dc] pt-4 dark:border-[#222725]">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => incrementDhikr(item)}
                      disabled={isComplete}
                      className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        isComplete
                          ? 'bg-[#0f5132] text-[#f8f6f1] cursor-default dark:bg-[#34a876] dark:text-[#0e1010]'
                          : 'bg-[#181615] text-[#f8f6f1] hover:bg-[#0f5132] active:scale-[0.98] dark:bg-[#f2efe9] dark:text-[#0e1010] dark:hover:bg-[#34a876]'
                      }`}
                    >
                      {isComplete ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Completed ({item.targetCount}/{item.targetCount})
                        </>
                      ) : (
                        <>
                          Count {count} / {item.targetCount}
                        </>
                      )}
                    </button>

                    {count > 0 && (
                      <button
                        type="button"
                        onClick={() => resetDhikr(item.id)}
                        aria-label={`Reset counter for ${item.title}`}
                        className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                      </button>
                    )}
                  </div>

                  {/* Subtle horizontal progress indicator */}
                  <div className="h-1.5 w-36 overflow-hidden rounded-full bg-[#e4dfd4] dark:bg-[#252a28]">
                    <div
                      className="h-full rounded-full bg-[#0f5132] transition-transform duration-150 origin-left dark:bg-[#34a876]"
                      style={{
                        width: `${Math.min(100, (count / item.targetCount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 99 NAMES OF ALLAH (ASMA UL-HUSNA) VIEW */}
      {section === 'names' && (
        <div className="mt-8">
          <div className="flex flex-col gap-4 border-b border-[#e4dfd4] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-[#252a28]">
            <div>
              <h2 className="font-display text-3xl font-medium text-[#181615] dark:text-[#f2efe9]">
                Asma ul-Husna — The 99 Names of Allah
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#645e56] dark:text-[#9a958c]">
                Tap any Name to hear its Arabic pronunciation, read its meaning, and mark the
                Names you have memorized or reflected upon.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c857a]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={nameQuery}
                  onChange={(e) => setNameQuery(e.target.value)}
                  placeholder="Search name, meaning, or #..."
                  className="w-full rounded-lg border border-[#d6cebe] bg-white py-2 pl-9 pr-8 text-sm text-[#181615] placeholder:text-[#8c857a] focus:border-[#0f5132] focus:outline-none dark:border-[#2d3330] dark:bg-[#151817] dark:text-[#f2efe9] dark:focus:border-[#34a876]"
                />
                {nameQuery && (
                  <button
                    type="button"
                    onClick={() => setNameQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#8c857a] hover:text-[#181615] dark:hover:text-[#f2efe9] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleTogglePlayAllNames}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isPlayingAllNames
                    ? 'bg-[#9a3412] text-[#f8f6f1] hover:bg-[#7f2a0e]'
                    : 'bg-[#0f5132] text-[#f8f6f1] hover:bg-[#0a3b24] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63]'
                }`}
              >
                {isPlayingAllNames ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Stop Sequence
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    Listen All 99
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNames.map((entry) => {
              const voiceKey = `name:${entry.number}`;
              const isPlayingName = activeKey === voiceKey;
              const isLoadingName = loadingKey === voiceKey;
              const isSaved = savedNameSet.has(entry.number);

              return (
                <article
                  key={entry.number}
                  className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                    isPlayingName
                      ? 'border-[#0f5132] bg-[#ecf5f0] dark:border-[#34a876] dark:bg-[#192b23]'
                      : isSaved
                      ? 'border-[#0f5132]/40 bg-[#ecf5f0]/35 dark:border-[#34a876]/40 dark:bg-[#192b23]/25'
                      : 'border-[#e4dfd4] bg-white hover:border-[#bfb6a4] dark:border-[#252a28] dark:bg-[#151817]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-medium text-[#9a742b] tabular-nums dark:text-[#c79d4e]">
                      {String(entry.number).padStart(2, '0')}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => playNameVoice(entry)}
                        aria-label={`Hear pronunciation of ${entry.transliteration}`}
                        className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                          isPlayingName
                            ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                            : 'bg-[#f0ece3] text-[#181615] hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010]'
                        }`}
                      >
                        {isLoadingName ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSavedName(entry.number)}
                        aria-label={
                          isSaved
                            ? `Unmark ${entry.transliteration}`
                            : `Mark ${entry.transliteration} as learned`
                        }
                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#0f5132] bg-[#0f5132] text-[#f8f6f1] dark:border-[#34a876] dark:bg-[#34a876] dark:text-[#0e1010]'
                            : 'border-[#d6cebe] text-[#8c857a] hover:border-[#0f5132] dark:border-[#2d3330]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => playNameVoice(entry)}
                    className="mt-3 block w-full text-center cursor-pointer"
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-4xl leading-snug text-[#181615] dark:text-[#f2efe9]"
                    >
                      {entry.arabic}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
                      {entry.transliteration}
                    </h3>
                    <p className="mt-1 text-xs text-[#645e56] dark:text-[#9a958c]">
                      {entry.meaning}
                    </p>
                  </button>
                </article>
              );
            })}
          </div>

          {filteredNames.length === 0 && (
            <div className="py-16 text-center">
              <p className="font-display text-2xl text-[#181615] dark:text-[#f2efe9]">
                No matching names found
              </p>
              <button
                type="button"
                onClick={() => setNameQuery('')}
                className="mt-3 text-sm font-medium text-[#0f5132] underline underline-offset-4 dark:text-[#34a876] cursor-pointer"
              >
                Show all 99 names
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
