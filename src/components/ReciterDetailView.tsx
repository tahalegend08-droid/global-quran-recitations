import React, { useMemo, useState } from 'react';
import { ArrowLeft, Heart, Play, Pause, Search, Download } from 'lucide-react';
import type { ActiveTrack, Moshaf, Reciter } from '../types/quran';
import { SURAHS } from '../data/surahs';
import { buildAudioUrl } from '../services/quranApi';
import { ARCH_IMAGES, GeometricMark } from './GeometricMark';

interface ReciterDetailViewProps {
  reciter: Reciter;
  activeTrack: ActiveTrack | null;
  isPlaying: boolean;
  isFavoriteReciter: boolean;
  favoriteRecordingKeys: Set<string>;
  onBack: () => void;
  onToggleFavoriteReciter: () => void;
  onPlaySurah: (reciter: Reciter, moshaf: Moshaf, surahNumber: number) => void;
  onToggleFavoriteRecording: (reciter: Reciter, moshaf: Moshaf, surahNumber: number) => void;
}

export const ReciterDetailView: React.FC<ReciterDetailViewProps> = ({
  reciter,
  activeTrack,
  isPlaying,
  isFavoriteReciter,
  favoriteRecordingKeys,
  onBack,
  onToggleFavoriteReciter,
  onPlaySurah,
  onToggleFavoriteRecording,
}) => {
  const [selectedMoshafId, setSelectedMoshafId] = useState<number>(
    reciter.moshafs[0]?.id ?? 0
  );
  const [surahQuery, setSurahQuery] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const activeMoshaf = useMemo(
    () => reciter.moshafs.find((m) => m.id === selectedMoshafId) || reciter.moshafs[0],
    [reciter.moshafs, selectedMoshafId]
  );

  const availableSurahs = useMemo(() => {
    if (!activeMoshaf) return [];
    const availableSet = new Set(activeMoshaf.surahList);
    const q = surahQuery.trim().toLowerCase();
    return SURAHS.filter((s) => {
      if (!availableSet.has(s.number)) return false;
      if (!q) return true;
      return (
        String(s.number).includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.arabicName.includes(q) ||
        s.englishName.toLowerCase().includes(q)
      );
    });
  }, [activeMoshaf, surahQuery]);

  if (!activeMoshaf) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:px-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#645e56] transition-colors hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to reciters
      </button>

      {/* Reciter Profile Split Header */}
      <section className="mt-6 grid grid-cols-1 items-stretch gap-8 border-b border-[#e4dfd4] pb-10 lg:grid-cols-12 dark:border-[#252a28]">
        <div className="lg:col-span-4">
          <div className="relative h-56 w-full overflow-hidden rounded-xl bg-[#e9e4d9] lg:h-full lg:min-h-[240px] dark:bg-[#1a1e1c]">
            {!imgFailed ? (
              <img
                src={ARCH_IMAGES.haramDawn}
                alt="Carved travertine stone arches bathed in sunrise light"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#ece7dc] dark:bg-[#1a1e1c]">
                <GeometricMark size={48} className="text-[#0f5132]/40" />
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 text-[#f8f6f1]">
              <p className="font-arabic text-3xl leading-snug">{reciter.arabicName}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#645e56] dark:text-[#9a958c]">
              {reciter.origin && (
                <>
                  <span>{reciter.origin}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              {reciter.era && (
                <>
                  <span>{reciter.era}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="tabular-nums">
                {reciter.moshafs.length}{' '}
                {reciter.moshafs.length === 1 ? 'edition' : 'editions'}
              </span>
            </div>

            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-[#181615] sm:text-5xl dark:text-[#f2efe9]">
              {reciter.name}
            </h1>

            {reciter.bio && (
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#645e56] dark:text-[#9a958c]">
                {reciter.bio}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onPlaySurah(reciter, activeMoshaf, activeMoshaf.surahList[0] || 1)
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f5132] px-5 py-2.5 text-sm font-semibold text-[#f8f6f1] transition-colors hover:bg-[#0a3b24] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              Play from Al-Fatihah
            </button>

            <button
              type="button"
              onClick={onToggleFavoriteReciter}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isFavoriteReciter
                  ? 'border-[#0f5132] text-[#0f5132] bg-[#ecf5f0] dark:border-[#34a876] dark:text-[#34a876] dark:bg-[#192b23]'
                  : 'border-[#d6cebe] text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] dark:hover:border-[#34a876]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavoriteReciter ? 'fill-current' : ''}`} />
              {isFavoriteReciter ? 'Saved Reciter' : 'Save Reciter'}
            </button>
          </div>
        </div>
      </section>

      {/* Mushaf / Narration Edition Switcher + Search */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1a1e1c]">
          {reciter.moshafs.map((m) => {
            const active = m.id === activeMoshaf.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMoshafId(m.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2a312e] dark:text-[#f2efe9]'
                    : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
                }`}
              >
                {m.styleLabel} ({m.surahTotal})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c857a]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={surahQuery}
            onChange={(e) => setSurahQuery(e.target.value)}
            placeholder="Filter surahs..."
            className="w-full rounded-lg border border-[#d6cebe] bg-white py-2 pl-9 pr-4 text-sm text-[#181615] placeholder:text-[#8c857a] focus:border-[#0f5132] focus:outline-none dark:border-[#2d3330] dark:bg-[#151817] dark:text-[#f2efe9] dark:focus:border-[#34a876]"
          />
        </div>
      </div>

      {/* Surah List */}
      <div className="mt-6 grid grid-cols-1 gap-x-8 md:grid-cols-2">
        {availableSurahs.map((surah) => {
          const recordingKey = `${reciter.id}:${activeMoshaf.id}:${surah.number}`;
          const isCurrent =
            activeTrack?.reciterId === reciter.id &&
            activeTrack?.moshafId === activeMoshaf.id &&
            activeTrack?.surahNumber === surah.number;
          const isFav = favoriteRecordingKeys.has(recordingKey);
          const mp3Url = buildAudioUrl(activeMoshaf.server, surah.number);

          return (
            <div
              key={surah.number}
              className={`group flex items-center justify-between gap-4 border-b border-[#e4dfd4] py-3.5 transition-colors dark:border-[#252a28] ${
                isCurrent ? 'bg-[#ecf5f0]/60 -mx-3 px-3 rounded-lg dark:bg-[#192b23]/50' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onPlaySurah(reciter, activeMoshaf, surah.number)}
                className="flex min-w-0 flex-1 items-center gap-4 text-left cursor-pointer"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-xs font-semibold tabular-nums transition-colors ${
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

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#181615] group-hover:text-[#0f5132] dark:text-[#f2efe9] dark:group-hover:text-[#34a876] truncate">
                    {surah.name}
                  </p>
                  <p className="text-xs text-[#645e56] dark:text-[#9a958c] truncate">
                    {surah.englishName} · {surah.revelationType} ·{' '}
                    <span className="tabular-nums">{surah.ayahCount} ayahs</span>
                  </p>
                </div>

                <span className="font-arabic text-xl text-[#181615] dark:text-[#f2efe9] shrink-0">
                  {surah.arabicName}
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onToggleFavoriteRecording(reciter, activeMoshaf, surah.number)
                  }
                  aria-label={isFav ? 'Remove saved recording' : 'Save recording'}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                    isFav
                      ? 'text-[#0f5132] dark:text-[#34a876]'
                      : 'text-[#8c857a] hover:text-[#181615] dark:hover:text-[#f2efe9]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
                <a
                  href={mp3Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  aria-label={`Download ${surah.name}`}
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md text-[#8c857a] transition-colors hover:text-[#181615] dark:hover:text-[#f2efe9]"
                >
                  <Download className="h-4 w-4" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
