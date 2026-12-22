import React, { useState } from 'react';
import { Play, Heart, Clock, Trash2 } from 'lucide-react';
import type { FavoriteRecording, HistoryEntry, Reciter } from '../types/quran';
import { SURAH_MAP } from '../data/surahs';
import { formatTime } from '../utils/storage';
import { ARCH_IMAGES, GeometricMark } from './GeometricMark';

interface FavoritesViewProps {
  favoriteReciters: Reciter[];
  favoriteRecordings: FavoriteRecording[];
  history: HistoryEntry[];
  onSelectReciter: (reciter: Reciter) => void;
  onRemoveFavoriteReciter: (reciterId: number) => void;
  onPlayRecording: (item: FavoriteRecording) => void;
  onRemoveRecording: (key: string) => void;
  onResumeHistory: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
  onBrowseReciters: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteReciters,
  favoriteRecordings,
  history,
  onSelectReciter,
  onRemoveFavoriteReciter,
  onPlayRecording,
  onRemoveRecording,
  onResumeHistory,
  onClearHistory,
  onBrowseReciters,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isEmpty =
    favoriteReciters.length === 0 &&
    favoriteRecordings.length === 0 &&
    history.length === 0;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:px-10 lg:pt-12">
      {/* Header Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 border-b border-[#e4dfd4] pb-10 lg:grid-cols-12 dark:border-[#252a28]">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-medium tracking-widest text-[#645e56] dark:text-[#9a958c]">
            Personal Library
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-[#181615] sm:text-5xl dark:text-[#f2efe9]">
            Favorites & Listening History
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#645e56] dark:text-[#9a958c]">
            Your saved sheikhs, bookmarked Surah recordings, and recently played positions
            are stored privately on this device for instant continuation.
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-44 w-full overflow-hidden rounded-xl bg-[#e9e4d9] lg:h-full lg:min-h-[180px] dark:bg-[#1a1e1c]">
            {!imgFailed ? (
              <img
                src={ARCH_IMAGES.manuscriptDesk}
                alt="Traditional carved wooden lectern holding an open manuscript by a sunlit lattice window"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#ece7dc] dark:bg-[#1a1e1c]">
                <GeometricMark size={40} className="text-[#0f5132]/40" />
              </div>
            )}
          </div>
        </div>
      </section>

      {isEmpty ? (
        <div className="py-20 text-center">
          <GeometricMark
            size={42}
            className="mx-auto text-[#8c857a]/60 dark:text-[#6f6b63]"
          />
          <h2 className="mt-5 font-display text-3xl text-[#181615] dark:text-[#f2efe9]">
            Your personal library is quiet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#645e56] dark:text-[#9a958c]">
            Tap the heart icon on any sheikh or Surah recording to keep your favorite
            recitations close at hand.
          </p>
          <button
            type="button"
            onClick={onBrowseReciters}
            className="mt-6 rounded-lg bg-[#0f5132] px-5 py-2.5 text-sm font-semibold text-[#f8f6f1] transition-colors hover:bg-[#0a3b24] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] cursor-pointer"
          >
            Explore Reciters
          </button>
        </div>
      ) : (
        <div className="mt-12 space-y-16">
          {/* Saved Sheikhs */}
          {favoriteReciters.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between border-b border-[#e4dfd4] pb-3 dark:border-[#252a28]">
                <h2 className="font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
                  Saved Reciters
                </h2>
                <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
                  {favoriteReciters.length} saved
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteReciters.map((reciter) => (
                  <div
                    key={reciter.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#e4dfd4] bg-white p-5 dark:border-[#252a28] dark:bg-[#151817]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectReciter(reciter)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="font-arabic text-xl text-[#181615] dark:text-[#f2efe9] truncate">
                        {reciter.arabicName}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#181615] dark:text-[#f2efe9] truncate">
                        {reciter.name}
                      </p>
                      <p className="mt-1 text-xs text-[#645e56] dark:text-[#9a958c]">
                        {reciter.moshafs.length}{' '}
                        {reciter.moshafs.length === 1 ? 'edition' : 'editions'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFavoriteReciter(reciter.id)}
                      aria-label={`Remove ${reciter.name}`}
                      className="p-2 text-[#0f5132] hover:opacity-75 dark:text-[#34a876] cursor-pointer"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Saved Surah Recordings */}
          {favoriteRecordings.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between border-b border-[#e4dfd4] pb-3 dark:border-[#252a28]">
                <h2 className="font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
                  Saved Surah Recordings
                </h2>
                <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
                  {favoriteRecordings.length} recordings
                </span>
              </div>

              <div className="mt-4 divide-y divide-[#e4dfd4] dark:divide-[#252a28]">
                {favoriteRecordings.map((item) => {
                  const surah = SURAH_MAP[item.surahNumber];
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <button
                        type="button"
                        onClick={() => onPlayRecording(item)}
                        className="flex min-w-0 flex-1 items-center gap-4 text-left cursor-pointer group"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#f0ece3] text-[#181615] transition-colors group-hover:bg-[#0f5132] group-hover:text-[#f8f6f1] dark:bg-[#1c201e] dark:text-[#f2efe9] dark:group-hover:bg-[#34a876] dark:group-hover:text-[#0e1010]">
                          <Play className="h-3.5 w-3.5 fill-current translate-x-[0.5px]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#181615] dark:text-[#f2efe9] truncate">
                            {surah ? `${surah.name} — ${surah.englishName}` : `Surah ${item.surahNumber}`}
                          </p>
                          <p className="text-xs text-[#645e56] dark:text-[#9a958c] truncate">
                            {item.reciterName} · {item.moshafName.replace(/^Rewayat\s+/i, '')}
                          </p>
                        </div>
                        {surah && (
                          <span className="hidden sm:inline font-arabic text-xl text-[#181615] dark:text-[#f2efe9]">
                            {surah.arabicName}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveRecording(item.key)}
                        aria-label="Remove recording from favorites"
                        className="p-2 text-[#0f5132] hover:opacity-75 dark:text-[#34a876] cursor-pointer"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Recently Played History */}
          {history.length > 0 && (
            <section>
              <div className="flex items-center justify-between border-b border-[#e4dfd4] pb-3 dark:border-[#252a28]">
                <h2 className="font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
                  Recently Played
                </h2>
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear history
                </button>
              </div>

              <div className="mt-4 divide-y divide-[#e4dfd4] dark:divide-[#252a28]">
                {history.map((entry) => {
                  const surah = SURAH_MAP[entry.surahNumber];
                  return (
                    <button
                      key={`${entry.key}-${entry.updatedAt}`}
                      type="button"
                      onClick={() => onResumeHistory(entry)}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:opacity-80 cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <Clock className="h-4 w-4 shrink-0 text-[#8c857a]" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#181615] dark:text-[#f2efe9] truncate">
                            {surah ? surah.name : `Surah ${entry.surahNumber}`}
                          </p>
                          <p className="text-xs text-[#645e56] dark:text-[#9a958c] truncate">
                            {entry.reciterName}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-medium text-[#0f5132] tabular-nums dark:text-[#34a876]">
                          Resume {formatTime(entry.lastTime)}
                        </p>
                        {entry.duration > 0 && (
                          <p className="text-[11px] text-[#8c857a] tabular-nums">
                            of {formatTime(entry.duration)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
