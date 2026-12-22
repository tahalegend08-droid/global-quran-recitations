import React, { useMemo, useState } from 'react';
import { Search, Play, Pause, X } from 'lucide-react';
import type { ActiveTrack, Moshaf, Reciter } from '../types/quran';
import { FEATURED_SURAH_NUMBERS, SURAHS } from '../data/surahs';

interface SurahsViewProps {
  reciters: Reciter[];
  selectedReciter: Reciter | null;
  activeTrack: ActiveTrack | null;
  isPlaying: boolean;
  onSelectReciterForSurahs: (reciter: Reciter) => void;
  onPlaySurah: (reciter: Reciter, moshaf: Moshaf, surahNumber: number) => void;
}

type RevelationFilter = 'all' | 'Makkan' | 'Madinan';

export const SurahsView: React.FC<SurahsViewProps> = ({
  reciters,
  selectedReciter,
  activeTrack,
  isPlaying,
  onSelectReciterForSurahs,
  onPlaySurah,
}) => {
  const [query, setQuery] = useState('');
  const [revelation, setRevelation] = useState<RevelationFilter>('all');

  const activeReciter = selectedReciter || reciters[0] || null;
  const activeMoshaf = activeReciter?.moshafs[0] || null;

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURAHS.filter((s) => {
      if (revelation !== 'all' && s.revelationType !== revelation) return false;
      if (!q) return true;
      return (
        String(s.number).includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.arabicName.includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        `juz ${s.juzStart}`.includes(q)
      );
    });
  }, [query, revelation]);

  const handlePlay = (surahNumber: number) => {
    if (!activeReciter) return;
    // Prefer a moshaf that includes this surah
    const matchingMoshaf =
      activeReciter.moshafs.find((m) => m.surahList.includes(surahNumber)) ||
      activeReciter.moshafs[0];
    if (matchingMoshaf) {
      onPlaySurah(activeReciter, matchingMoshaf, surahNumber);
    } else {
      // Fallback to first reciter that has this surah
      const fallback = reciters.find((r) =>
        r.moshafs.some((m) => m.surahList.includes(surahNumber))
      );
      const fm = fallback?.moshafs.find((m) => m.surahList.includes(surahNumber));
      if (fallback && fm) onPlaySurah(fallback, fm, surahNumber);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:px-10 lg:pt-12">
      <div className="flex flex-col gap-6 border-b border-[#e4dfd4] pb-8 lg:flex-row lg:items-end lg:justify-between dark:border-[#252a28]">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#645e56] dark:text-[#9a958c]">
            Index of Chapters
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-[#181615] sm:text-5xl dark:text-[#f2efe9]">
            All 114 Surahs
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#645e56] dark:text-[#9a958c]">
            Choose your preferred sheikh and stream any chapter with accompanying Uthmani
            Arabic script and English translation.
          </p>
        </div>

        {/* Active reciter picker */}
        {reciters.length > 0 && activeReciter && (
          <div className="flex flex-col gap-1.5 sm:min-w-[280px]">
            <label
              htmlFor="surah-reciter-select"
              className="text-xs font-medium text-[#645e56] dark:text-[#9a958c]"
            >
              Reciting Sheikh
            </label>
            <select
              id="surah-reciter-select"
              value={activeReciter.id}
              onChange={(e) => {
                const found = reciters.find((r) => r.id === Number(e.target.value));
                if (found) onSelectReciterForSurahs(found);
              }}
              className="rounded-lg border border-[#d6cebe] bg-white px-3 py-2 text-sm font-medium text-[#181615] focus:border-[#0f5132] focus:outline-none dark:border-[#2d3330] dark:bg-[#151817] dark:text-[#f2efe9] dark:focus:border-[#34a876]"
            >
              {reciters.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.arabicName})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Frequently Recited Shortcuts */}
      {!query && revelation === 'all' && (
        <section className="mt-8">
          <p className="text-xs font-medium text-[#645e56] dark:text-[#9a958c]">
            Frequently listened chapters
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {FEATURED_SURAH_NUMBERS.map((num) => {
              const s = SURAHS.find((item) => item.number === num);
              if (!s) return null;
              const isCurrent = activeTrack?.surahNumber === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handlePlay(num)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'border-[#0f5132] bg-[#0f5132] text-[#f8f6f1] dark:border-[#34a876] dark:bg-[#34a876] dark:text-[#0e1010]'
                      : 'border-[#d6cebe] bg-white text-[#181615] hover:border-[#0f5132] hover:text-[#0f5132] dark:border-[#2a302d] dark:bg-[#151817] dark:text-[#f2efe9] dark:hover:border-[#34a876]'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter by revelation period"
          className="inline-flex items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1a1e1c] w-fit"
        >
          {(['all', 'Makkan', 'Madinan'] as RevelationFilter[]).map((option) => {
            const active = revelation === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRevelation(option)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2a312e] dark:text-[#f2efe9]'
                    : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
                }`}
              >
                {option === 'all' ? 'All Chapters' : option}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c857a]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, number, or Juz..."
            className="w-full rounded-lg border border-[#d6cebe] bg-white py-2 pl-9 pr-9 text-sm text-[#181615] placeholder:text-[#8c857a] focus:border-[#0f5132] focus:outline-none dark:border-[#2d3330] dark:bg-[#151817] dark:text-[#f2efe9] dark:focus:border-[#34a876]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8c857a] hover:text-[#181615] dark:hover:text-[#f2efe9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Surah Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSurahs.map((surah) => {
          const isCurrent =
            activeTrack?.surahNumber === surah.number &&
            activeTrack?.reciterId === activeReciter?.id;
          const isAvailable =
            !activeMoshaf || activeMoshaf.surahList.includes(surah.number);

          return (
            <button
              key={surah.number}
              type="button"
              onClick={() => handlePlay(surah.number)}
              className={`group flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                isCurrent
                  ? 'border-[#0f5132] bg-[#ecf5f0]/70 dark:border-[#34a876] dark:bg-[#192b23]/70'
                  : 'border-[#e4dfd4] bg-white hover:border-[#bfb6a4] dark:border-[#252a28] dark:bg-[#151817] dark:hover:border-[#3b423f]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                      : 'bg-[#f0ece3] text-[#181615] group-hover:bg-[#0f5132] group-hover:text-[#f8f6f1] dark:bg-[#1c201e] dark:text-[#f2efe9] dark:group-hover:bg-[#34a876] dark:group-hover:text-[#0e1010]'
                  }`}
                >
                  {isCurrent && isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : isCurrent ? (
                    <Play className="h-3.5 w-3.5 fill-current translate-x-[0.5px]" />
                  ) : (
                    String(surah.number).padStart(2, '0')
                  )}
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#181615] truncate dark:text-[#f2efe9]">
                    {surah.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#645e56] truncate dark:text-[#9a958c]">
                    {surah.englishName} · <span className="tabular-nums">{surah.ayahCount}</span>{' '}
                    ayahs
                    {!isAvailable ? ' · Alt. reciter' : ''}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-arabic text-2xl leading-none text-[#181615] dark:text-[#f2efe9]">
                  {surah.arabicName}
                </p>
                <p className="mt-1 text-[11px] text-[#8c857a] dark:text-[#7c776f]">
                  {surah.revelationType} · Juz <span className="tabular-nums">{surah.juzStart}</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {filteredSurahs.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-display text-2xl text-[#181615] dark:text-[#f2efe9]">
            No surahs match your search
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRevelation('all');
            }}
            className="mt-3 text-sm font-medium text-[#0f5132] underline underline-offset-4 dark:text-[#34a876] cursor-pointer"
          >
            Reset search
          </button>
        </div>
      )}
    </div>
  );
};
