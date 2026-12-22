import React, { useMemo, useState } from 'react';
import { Search, Heart, Play, ArrowUpRight, Loader2, X } from 'lucide-react';
import type { Moshaf, Reciter } from '../types/quran';
import { ARCH_IMAGES, GeometricMark } from './GeometricMark';

interface RecitersViewProps {
  reciters: Reciter[];
  isLoading: boolean;
  isFallback: boolean;
  favoriteReciterIds: Set<number>;
  activeReciterId: number | null;
  isPlaying: boolean;
  onSelectReciter: (reciter: Reciter) => void;
  onQuickPlayReciter: (reciter: Reciter, moshaf: Moshaf, surahNumber: number) => void;
  onToggleFavoriteReciter: (reciterId: number) => void;
  onExploreSurahs: () => void;
}

type StyleFilter = 'all' | 'hafs' | 'mujawwad' | 'warsh' | 'qaloon' | 'teacher';

const STYLE_FILTERS: { id: StyleFilter; label: string }[] = [
  { id: 'all', label: 'All Styles' },
  { id: 'hafs', label: 'Hafs · Murattal' },
  { id: 'mujawwad', label: 'Mujawwad' },
  { id: 'warsh', label: 'Warsh' },
  { id: 'qaloon', label: 'Qaloon' },
  { id: 'teacher', label: 'Teacher' },
];

export const RecitersView: React.FC<RecitersViewProps> = ({
  reciters,
  isLoading,
  isFallback,
  favoriteReciterIds,
  activeReciterId,
  isPlaying,
  onSelectReciter,
  onQuickPlayReciter,
  onToggleFavoriteReciter,
  onExploreSurahs,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [styleFilter, setStyleFilter] = useState<StyleFilter>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState(36);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredMasters = useMemo(
    () => reciters.filter((r) => r.featuredRank !== undefined).slice(0, 12),
    [reciters]
  );

  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    reciters.forEach((r) => {
      const ch = r.name.charAt(0).toUpperCase();
      if (/[A-Z]/.test(ch)) letters.add(ch);
    });
    return ['ALL', ...Array.from(letters).sort()];
  }, [reciters]);

  const filteredReciters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reciters.filter((reciter) => {
      if (styleFilter !== 'all') {
        const hasStyle = reciter.moshafs.some((m) => m.rewayahCategory === styleFilter);
        if (!hasStyle) return false;
      }
      if (selectedLetter !== 'ALL' && !q) {
        if (reciter.name.charAt(0).toUpperCase() !== selectedLetter) return false;
      }
      if (q) {
        const matchName = reciter.name.toLowerCase().includes(q);
        const matchArabic = reciter.arabicName.toLowerCase().includes(q);
        const matchOrigin = reciter.origin?.toLowerCase().includes(q) ?? false;
        const matchMoshaf = reciter.moshafs.some((m) =>
          m.styleLabel.toLowerCase().includes(q)
        );
        if (!matchName && !matchArabic && !matchOrigin && !matchMoshaf) return false;
      }
      return true;
    });
  }, [reciters, searchQuery, styleFilter, selectedLetter]);

  const displayedDirectory = filteredReciters.slice(0, visibleCount);
  const totalMoshafs = useMemo(
    () => reciters.reduce((sum, r) => sum + r.moshafs.length, 0),
    [reciters]
  );

  const handleHeroPlay = () => {
    const first = featuredMasters[0] || reciters[0];
    if (first && first.moshafs[0]) {
      onQuickPlayReciter(first, first.moshafs[0], 1);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 pt-8 lg:px-10 lg:pt-12">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between py-2 lg:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#645e56] dark:text-[#9a958c]">
              Sacred Audio Archive
            </p>
            <h1 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#181615] text-balance sm:text-5xl lg:text-[3.5rem] dark:text-[#f2efe9]">
              Timeless voices of the Noble Quran
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#645e56] dark:text-[#9a958c]">
              Listen to complete recitations from renowned sheikhs across Egypt, the
              Haramayn, the Levant, and North Africa — paired with classical Uthmani
              script and translation.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleHeroPlay}
                disabled={reciters.length === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f5132] px-5 py-2.5 text-sm font-semibold text-[#f8f6f1] transition-colors duration-150 hover:bg-[#0a3b24] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f5132] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Play Al-Fatihah
              </button>
              <button
                type="button"
                onClick={onExploreSurahs}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#181615] underline decoration-[#d6cebe] underline-offset-4 transition-colors hover:text-[#0f5132] hover:decoration-[#0f5132] dark:text-[#f2efe9] dark:decoration-[#353b38] dark:hover:text-[#34a876] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse 114 Surahs
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#e4dfd4] dark:border-[#252a28] flex items-center justify-between text-xs text-[#645e56] dark:text-[#9a958c]">
            <span className="font-arabic text-base text-[#181615] dark:text-[#f2efe9]">
              وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
            </span>
            <span className="tabular-nums">Al-Muzzammil · 73:4</span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative h-72 w-full overflow-hidden rounded-xl bg-[#e9e4d9] sm:h-96 lg:h-full lg:min-h-[420px] dark:bg-[#1a1e1c]">
            {!heroImgFailed ? (
              <img
                src={ARCH_IMAGES.heroCourtyard}
                alt="Sunlit classical mosque marble courtyard and repeating limestone arches at dawn"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#e7e1d5] to-[#d9d2c4] p-8 text-center dark:from-[#1b201e] dark:to-[#121614]">
                <GeometricMark size={56} className="text-[#0f5132]/40 dark:text-[#34a876]/40" />
                <p className="mt-4 font-arabic text-3xl text-[#181615] dark:text-[#f2efe9]">
                  تلاوة
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-[#f8f6f1]">
              <div>
                <p className="text-xs tracking-wide text-[#f8f6f1]/80">
                  Featured Recitation
                </p>
                <p className="mt-0.5 font-display text-2xl font-medium">
                  {featuredMasters[0]?.name || 'Abdulbasit Abdulsamad'}
                </p>
              </div>
              <span className="hidden sm:inline font-arabic text-2xl text-[#f8f6f1]/95">
                {featuredMasters[0]?.arabicName || 'عبد الباسط عبد الصمد'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Clean 4-column unboxed archival overview strip */}
      <section
        aria-label="Library summary"
        className="mt-10 grid grid-cols-2 gap-6 border-y border-[#e4dfd4] py-6 sm:grid-cols-4 dark:border-[#252a28]"
      >
        <div>
          <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
            {isLoading ? '—' : `${reciters.length}`}
          </p>
          <p className="mt-1 text-xs text-[#645e56] dark:text-[#9a958c]">
            World reciters available
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
            {isLoading ? '—' : `${totalMoshafs}`}
          </p>
          <p className="mt-1 text-xs text-[#645e56] dark:text-[#9a958c]">
            Complete mushaf editions
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
            114
          </p>
          <p className="mt-1 text-xs text-[#645e56] dark:text-[#9a958c]">
            Surahs with script & translation
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold text-[#181615] dark:text-[#f2efe9]">
            Hafs · Warsh
          </p>
          <p className="mt-1 text-xs text-[#645e56] dark:text-[#9a958c]">
            Qaloon, Mujawwad & Teacher
          </p>
        </div>
      </section>

      {isFallback && (
        <div className="mt-6 rounded-lg border border-[#d6cebe] bg-[#f0ece3] px-4 py-3 text-xs text-[#645e56] dark:border-[#2c322f] dark:bg-[#171b19] dark:text-[#9a958c]">
          Showing the curated core collection of renowned sheikhs while the extended directory reconnects. Streaming remains active.
        </div>
      )}

      {/* Curated Masters Shelf */}
      <section className="mt-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#e4dfd4] pb-4 dark:border-[#252a28]">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#181615] dark:text-[#f2efe9]">
              Masters of Recitation
            </h2>
            <p className="mt-1 text-sm text-[#645e56] dark:text-[#9a958c]">
              Iconic voices preserved across classical traditions and sacred sanctuaries.
            </p>
          </div>
          <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
            {featuredMasters.length} featured editions
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-[#645e56] dark:text-[#9a958c]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0f5132] dark:text-[#34a876]" />
            Loading world reciters archive...
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredMasters.map((reciter, idx) => {
              const primaryMoshaf = reciter.moshafs[0];
              const isFav = favoriteReciterIds.has(reciter.id);
              const isActiveReciter = activeReciterId === reciter.id;

              return (
                <article
                  key={reciter.id}
                  className="group flex flex-col justify-between rounded-xl border border-[#e4dfd4] bg-white p-6 transition-colors duration-150 hover:border-[#bfb6a4] dark:border-[#252a28] dark:bg-[#151817] dark:hover:border-[#3b423f]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
                        {String(idx + 1).padStart(2, '0')}
                        {reciter.origin ? ` · ${reciter.origin}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavoriteReciter(reciter.id);
                        }}
                        aria-label={
                          isFav
                            ? `Remove ${reciter.name} from favorites`
                            : `Save ${reciter.name} to favorites`
                        }
                        className={`-m-1 p-1 transition-colors cursor-pointer ${
                          isFav
                            ? 'text-[#0f5132] dark:text-[#34a876]'
                            : 'text-[#8c857a] hover:text-[#181615] dark:text-[#6f6b63] dark:hover:text-[#f2efe9]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectReciter(reciter)}
                      className="mt-4 block w-full text-left cursor-pointer"
                    >
                      <p className="font-arabic text-2xl leading-snug text-[#181615] group-hover:text-[#0f5132] transition-colors dark:text-[#f2efe9] dark:group-hover:text-[#34a876]">
                        {reciter.arabicName}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#181615] dark:text-[#f2efe9]">
                        {reciter.name}
                      </h3>
                    </button>

                    <p className="mt-2 text-xs text-[#645e56] dark:text-[#9a958c]">
                      {reciter.era ? `${reciter.era} · ` : ''}
                      {primaryMoshaf?.styleLabel} ·{' '}
                      <span className="tabular-nums">{primaryMoshaf?.surahTotal} surahs</span>
                    </p>

                    {reciter.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-[#645e56] line-clamp-2 dark:text-[#9a958c]">
                        {reciter.bio}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#ece7dc] pt-4 dark:border-[#222725]">
                    <button
                      type="button"
                      onClick={() => onSelectReciter(reciter)}
                      className="text-xs font-semibold text-[#181615] transition-colors hover:text-[#0f5132] dark:text-[#f2efe9] dark:hover:text-[#34a876] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open archive ({reciter.moshafs.length}{' '}
                      {reciter.moshafs.length === 1 ? 'edition' : 'editions'})
                    </button>
                    {primaryMoshaf && (
                      <button
                        type="button"
                        onClick={() => onQuickPlayReciter(reciter, primaryMoshaf, 1)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActiveReciter && isPlaying
                            ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                            : 'bg-[#f0ece3] text-[#181615] hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010]'
                        }`}
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Listen
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Complete Searchable Directory of All World Reciters */}
      <section id="directory" className="mt-20">
        <div className="flex flex-col gap-4 border-b border-[#e4dfd4] pb-5 dark:border-[#252a28] lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#181615] dark:text-[#f2efe9]">
              Complete Reciters Directory
            </h2>
            <p className="mt-1 text-sm text-[#645e56] dark:text-[#9a958c]">
              Search by English or Arabic name, narration, or region across the full library.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c857a]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(36);
              }}
              placeholder="Search sheikhs or narration..."
              className="w-full rounded-lg border border-[#d6cebe] bg-white py-2 pl-9 pr-9 text-sm text-[#181615] placeholder:text-[#8c857a] focus:border-[#0f5132] focus:outline-none dark:border-[#2d3330] dark:bg-[#151817] dark:text-[#f2efe9] dark:focus:border-[#34a876]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8c857a] hover:text-[#181615] dark:hover:text-[#f2efe9] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Style Filter Segmented Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter by recitation style"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1a1e1c]"
          >
            {STYLE_FILTERS.map((filter) => {
              const active = styleFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStyleFilter(filter.id);
                    setVisibleCount(36);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2a312e] dark:text-[#f2efe9]'
                      : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
            Showing {Math.min(displayedDirectory.length, filteredReciters.length)} of{' '}
            {filteredReciters.length} reciters
          </span>
        </div>

        {/* Quiet Alphabet Index */}
        {!searchQuery && availableLetters.length > 2 && (
          <div className="mt-4 flex items-center gap-1 overflow-x-auto pb-1">
            {availableLetters.map((letter) => {
              const active = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    setSelectedLetter(letter);
                    setVisibleCount(36);
                  }}
                  className={`min-w-[28px] rounded px-1.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                      : 'text-[#645e56] hover:bg-[#ece7dc] hover:text-[#181615] dark:text-[#9a958c] dark:hover:bg-[#1f2422] dark:hover:text-[#f2efe9]'
                  }`}
                >
                  {letter === 'ALL' ? 'All' : letter}
                </button>
              );
            })}
          </div>
        )}

        {/* Directory Table-Style Rows (Clean hairlines, zero nested boxes) */}
        {filteredReciters.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-2xl text-[#181615] dark:text-[#f2efe9]">
              No matching reciters found
            </p>
            <p className="mt-2 text-sm text-[#645e56] dark:text-[#9a958c]">
              Try adjusting your search or selecting another narration style.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStyleFilter('all');
                setSelectedLetter('ALL');
              }}
              className="mt-4 text-sm font-medium text-[#0f5132] underline underline-offset-4 dark:text-[#34a876] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#e4dfd4] border-y border-[#e4dfd4] dark:divide-[#252a28] dark:border-[#252a28]">
            {displayedDirectory.map((reciter) => {
              const primaryMoshaf =
                styleFilter !== 'all'
                  ? reciter.moshafs.find((m) => m.rewayahCategory === styleFilter) ||
                    reciter.moshafs[0]
                  : reciter.moshafs[0];
              const isFav = favoriteReciterIds.has(reciter.id);
              return (
                <div
                  key={reciter.id}
                  className="group flex flex-col gap-2 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    onClick={() => onSelectReciter(reciter)}
                    className="flex min-w-0 flex-1 flex-col text-left sm:flex-row sm:items-baseline sm:gap-4 cursor-pointer"
                  >
                    <span className="font-medium text-[#181615] group-hover:text-[#0f5132] transition-colors truncate dark:text-[#f2efe9] dark:group-hover:text-[#34a876]">
                      {reciter.name}
                    </span>
                    <span className="font-arabic text-lg text-[#645e56] dark:text-[#9a958c] truncate">
                      {reciter.arabicName}
                    </span>
                  </button>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-xs text-[#645e56] dark:text-[#9a958c] truncate max-w-[220px]">
                      {primaryMoshaf?.styleLabel} ·{' '}
                      <span className="tabular-nums">{primaryMoshaf?.surahTotal} surahs</span>
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteReciter(reciter.id)}
                        aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                        className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                          isFav
                            ? 'text-[#0f5132] dark:text-[#34a876]'
                            : 'text-[#8c857a] hover:text-[#181615] dark:hover:text-[#f2efe9]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>

                      {primaryMoshaf && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickPlayReciter(
                              reciter,
                              primaryMoshaf,
                              primaryMoshaf.surahList[0] || 1
                            )
                          }
                          aria-label={`Play ${reciter.name}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#f0ece3] px-3 text-xs font-medium text-[#181615] transition-colors hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Play
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredReciters.length > visibleCount && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 48)}
              className="rounded-lg border border-[#d6cebe] px-6 py-2.5 text-sm font-medium text-[#181615] transition-colors hover:border-[#0f5132] hover:text-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] dark:hover:border-[#34a876] dark:hover:text-[#34a876] cursor-pointer whitespace-nowrap shrink-0"
            >
              Show more reciters ({filteredReciters.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
