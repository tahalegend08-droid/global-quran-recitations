import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type {
  ActiveTrack,
  AthkarProgress,
  FavoriteRecording,
  HistoryEntry,
  LearnProgress,
  Moshaf,
  NavTab,
  Reciter,
  RepeatMode,
  SleepTimerOption,
} from './types/quran';
import { buildAudioUrl, fetchAllReciters } from './services/quranApi';
import { storage } from './utils/storage';
import { TopBar } from './components/TopBar';
import { RecitersView } from './components/RecitersView';
import { ReciterDetailView } from './components/ReciterDetailView';
import { SurahsView } from './components/SurahsView';
import { LearnView } from './components/LearnView';
import { AthkarView } from './components/AthkarView';
import { ListeningView } from './components/ListeningView';
import { FavoritesView } from './components/FavoritesView';
import { AudioPlayerBar } from './components/AudioPlayerBar';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];
const SLEEP_OPTIONS: SleepTimerOption[] = [0, 15, 30, 45, 60, -1];

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function recordingKey(reciterId: number, moshafId: number, surahNumber: number): string {
  return `${reciterId}:${moshafId}:${surahNumber}`;
}

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lastSavedSecRef = useRef<number>(0);

  // Catalog state
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [isLoadingReciters, setIsLoadingReciters] = useState(true);
  const [isFallbackCatalog, setIsFallbackCatalog] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  // Navigation & view state
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const requestedTab = new URLSearchParams(window.location.search).get('tab');
    return ['reciters', 'surahs', 'learn', 'athkar', 'listening', 'favorites'].includes(
      requestedTab || ''
    )
      ? (requestedTab as NavTab)
      : 'reciters';
  });
  const [selectedReciter, setSelectedReciter] = useState<Reciter | null>(null);
  const [surahsTabReciter, setSurahsTabReciter] = useState<Reciter | null>(null);

  // Theme & reading preferences
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storage.getTheme());
  const [showTranslation, setShowTranslation] = useState<boolean>(() =>
    storage.getShowTranslation()
  );
  const [arabicFontSize, setArabicFontSize] = useState<number>(() =>
    storage.getArabicFontSize()
  );

  // Personal library persistence
  const [favoriteReciterIds, setFavoriteReciterIds] = useState<number[]>(() =>
    storage.getFavoriteReciterIds()
  );
  const [favoriteRecordings, setFavoriteRecordings] = useState<FavoriteRecording[]>(() =>
    storage.getFavoriteRecordings()
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() => storage.getHistory());
  const [learnProgress, setLearnProgress] = useState<LearnProgress>(() =>
    storage.getLearnProgress()
  );
  const [athkarProgress, setAthkarProgress] = useState<AthkarProgress>(() =>
    storage.getAthkarProgress()
  );

  // Audio playback state
  const [activeTrack, setActiveTrack] = useState<ActiveTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('auto');
  const [sleepOption, setSleepOption] = useState<SleepTimerOption>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    storage.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    storage.setShowTranslation(showTranslation);
  }, [showTranslation]);

  useEffect(() => {
    storage.setArabicFontSize(arabicFontSize);
  }, [arabicFontSize]);

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);

  const installApp = useCallback(async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') setInstallPrompt(null);
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    window.alert(
      isIos
        ? 'To install Tilawah, tap Share in Safari, then choose “Add to Home Screen”.'
        : 'To install Tilawah, open your browser menu and choose “Install app” or “Add to Home screen”.'
    );
  }, [installPrompt]);

  // Load live reciters directory
  useEffect(() => {
    let active = true;
    fetchAllReciters().then(({ reciters: list, isFallback }) => {
      if (!active) return;
      setReciters(list);
      setIsFallbackCatalog(isFallback);
      setIsLoadingReciters(false);
      if (list.length > 0) {
        setSurahsTabReciter((prev) => prev || list[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist favorites & history
  const favoriteReciterSet = useMemo(() => new Set(favoriteReciterIds), [favoriteReciterIds]);
  const favoriteRecordingKeySet = useMemo(
    () => new Set(favoriteRecordings.map((f) => f.key)),
    [favoriteRecordings]
  );

  const updateLearnProgress = useCallback(
    (updater: (prev: LearnProgress) => LearnProgress) => {
      setLearnProgress((prev) => {
        const next = updater(prev);
        storage.setLearnProgress(next);
        return next;
      });
    },
    []
  );

  const updateAthkarProgress = useCallback(
    (updater: (prev: AthkarProgress) => AthkarProgress) => {
      setAthkarProgress((prev) => {
        const next = updater(prev);
        storage.setAthkarProgress(next);
        return next;
      });
    },
    []
  );

  const pauseGlobalAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
  }, []);

  const toggleFavoriteReciter = useCallback((reciterId: number) => {
    setFavoriteReciterIds((prev) => {
      const next = prev.includes(reciterId)
        ? prev.filter((id) => id !== reciterId)
        : [reciterId, ...prev];
      storage.setFavoriteReciterIds(next);
      return next;
    });
  }, []);

  const toggleFavoriteRecording = useCallback(
    (
      reciterId: number,
      reciterName: string,
      reciterArabicName: string,
      moshafId: number,
      moshafName: string,
      surahNumber: number,
      audioUrl: string
    ) => {
      const key = recordingKey(reciterId, moshafId, surahNumber);
      setFavoriteRecordings((prev) => {
        const exists = prev.some((item) => item.key === key);
        const next = exists
          ? prev.filter((item) => item.key !== key)
          : [
              {
                key,
                reciterId,
                reciterName,
                reciterArabicName,
                moshafId,
                moshafName,
                surahNumber,
                audioUrl,
                addedAt: Date.now(),
              },
              ...prev,
            ];
        storage.setFavoriteRecordings(next);
        return next;
      });
    },
    []
  );

  const recordHistory = useCallback((track: ActiveTrack, time: number, dur: number) => {
    const key = recordingKey(track.reciterId, track.moshafId, track.surahNumber);
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.key !== key);
      const next: HistoryEntry[] = [
        {
          key,
          reciterId: track.reciterId,
          reciterName: track.reciterName,
          reciterArabicName: track.reciterArabicName,
          moshafId: track.moshafId,
          moshafName: track.moshafName,
          surahNumber: track.surahNumber,
          audioUrl: track.audioUrl,
          lastTime: time,
          duration: dur,
          updatedAt: Date.now(),
        },
        ...filtered,
      ].slice(0, 20);
      storage.setHistory(next);
      return next;
    });
  }, []);

  const startTrack = useCallback(
    (track: ActiveTrack, seekTo: number = 0, openSanctuary: boolean = false) => {
      setAudioError(null);
      setIsBuffering(true);
      setCurrentTime(seekTo);
      setDuration(0);
      pendingSeekRef.current = seekTo > 0 ? seekTo : null;
      lastSavedSecRef.current = 0;

      const isSameUrl = activeTrack?.audioUrl === track.audioUrl;
      setActiveTrack(track);
      recordHistory(track, seekTo, 0);

      if (openSanctuary) {
        setSelectedReciter(null);
        setActiveTab('listening');
      }

      const audio = audioRef.current;
      if (audio) {
        if (isSameUrl) {
          if (seekTo > 0) audio.currentTime = seekTo;
          audio.play().catch(() => {
            setIsPlaying(false);
            setIsBuffering(false);
          });
        } else {
          audio.src = track.audioUrl;
          audio.playbackRate = playbackRate;
          audio.volume = isMuted ? 0 : volume;
          audio.load();
          audio.play().catch(() => {
            setIsPlaying(false);
            setIsBuffering(false);
          });
        }
      }
    },
    [activeTrack?.audioUrl, isMuted, playbackRate, recordHistory, volume]
  );

  const playFromReciter = useCallback(
    (reciter: Reciter, moshaf: Moshaf, surahNumber: number, openSanctuary = false) => {
      const audioUrl = buildAudioUrl(moshaf.server, surahNumber);
      startTrack(
        {
          reciterId: reciter.id,
          reciterName: reciter.name,
          reciterArabicName: reciter.arabicName,
          moshafId: moshaf.id,
          moshafName: moshaf.name,
          surahNumber,
          audioUrl,
          availableSurahs: moshaf.surahList,
        },
        0,
        openSanctuary
      );
    },
    [startTrack]
  );

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    if (audio.paused) {
      setAudioError(null);
      audio.play().catch(() => {
        setAudioError('Could not start playback. Please tap play again.');
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [activeTrack]);

  const handleSkipSurah = useCallback(
    (direction: 1 | -1) => {
      if (!activeTrack) return;
      const list =
        activeTrack.availableSurahs.length > 0
          ? activeTrack.availableSurahs
          : Array.from({ length: 114 }, (_, i) => i + 1);
      const idx = list.indexOf(activeTrack.surahNumber);
      const nextIdx =
        idx === -1 ? 0 : (idx + direction + list.length) % list.length;
      const nextSurah = list[nextIdx];

      // Replace the 3-digit MP3 filename cleanly
      const nextUrl = activeTrack.audioUrl.replace(
        /\/\d{3}\.mp3(\?.*)?$/i,
        `/${String(nextSurah).padStart(3, '0')}.mp3`
      );
      startTrack({
        ...activeTrack,
        surahNumber: nextSurah,
        audioUrl: nextUrl,
      });
    },
    [activeTrack, startTrack]
  );

  // Sleep timer countdown
  useEffect(() => {
    if (sleepOption <= 0 || !isPlaying) {
      if (sleepOption === 0 || sleepOption === -1) {
        setSleepRemainingSec(null);
      }
      return;
    }
    const interval = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return sleepOption * 60;
        if (prev <= 1) {
          audioRef.current?.pause();
          setSleepOption(0);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sleepOption, isPlaying]);

  // Sync volume & playback rate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Audio element events
  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    setCurrentTime(audio.currentTime);
    if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    if (Math.abs(audio.currentTime - lastSavedSecRef.current) >= 10) {
      lastSavedSecRef.current = audio.currentTime;
      recordHistory(activeTrack, audio.currentTime, audio.duration || 0);
    }
  };

  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    if (pendingSeekRef.current !== null && pendingSeekRef.current < audio.duration) {
      audio.currentTime = pendingSeekRef.current;
      pendingSeekRef.current = null;
    }
  };

  const handleEnded = () => {
    if (sleepOption === -1) {
      setSleepOption(0);
      setIsPlaying(false);
      return;
    }
    if (repeatMode === 'one') {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
      return;
    }
    if (repeatMode === 'auto') {
      handleSkipSurah(1);
    } else {
      setIsPlaying(false);
    }
  };

  const handleSeek = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate);
    setPlaybackRate(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]);
  };

  const handleCycleRepeat = () => {
    const order: RepeatMode[] = ['auto', 'one', 'off'];
    setRepeatMode(order[(order.indexOf(repeatMode) + 1) % order.length]);
  };

  const handleCycleSleepTimer = () => {
    const nextIdx = (SLEEP_OPTIONS.indexOf(sleepOption) + 1) % SLEEP_OPTIONS.length;
    const next = SLEEP_OPTIONS[nextIdx];
    setSleepOption(next);
    setSleepRemainingSec(next > 0 ? next * 60 : null);
  };

  const handleResumeHistory = (entry: HistoryEntry) => {
    const matchedReciter = reciters.find((r) => r.id === entry.reciterId);
    const matchedMoshaf = matchedReciter?.moshafs.find((m) => m.id === entry.moshafId);
    const available =
      matchedMoshaf?.surahList || Array.from({ length: 114 }, (_, i) => i + 1);
    startTrack(
      {
        reciterId: entry.reciterId,
        reciterName: entry.reciterName,
        reciterArabicName: entry.reciterArabicName,
        moshafId: entry.moshafId,
        moshafName: entry.moshafName,
        surahNumber: entry.surahNumber,
        audioUrl: entry.audioUrl,
        availableSurahs: available,
      },
      entry.lastTime > 5 ? entry.lastTime : 0,
      true
    );
  };

  const handlePrimaryHeaderAction = () => {
    if (activeTrack) {
      setSelectedReciter(null);
      setActiveTab('listening');
      return;
    }
    if (history.length > 0) {
      handleResumeHistory(history[0]);
      return;
    }
    const first = reciters[0];
    if (first && first.moshafs[0]) {
      playFromReciter(first, first.moshafs[0], 1, true);
    }
  };

  const handleSelectTab = (tab: NavTab) => {
    setSelectedReciter(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const favoriteRecitersList = useMemo(
    () => reciters.filter((r) => favoriteReciterSet.has(r.id)),
    [reciters, favoriteReciterSet]
  );

  const isActiveTrackFavorite = activeTrack
    ? favoriteRecordingKeySet.has(
        recordingKey(
          activeTrack.reciterId,
          activeTrack.moshafId,
          activeTrack.surahNumber
        )
      )
    : false;

  const handleToggleActiveFavorite = () => {
    if (!activeTrack) return;
    toggleFavoriteRecording(
      activeTrack.reciterId,
      activeTrack.reciterName,
      activeTrack.reciterArabicName,
      activeTrack.moshafId,
      activeTrack.moshafName,
      activeTrack.surahNumber,
      activeTrack.audioUrl
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f6f1] text-[#181615] dark:bg-[#0e1010] dark:text-[#f2efe9]">
      {/* Hidden global streaming audio engine */}
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={() => {
          setIsBuffering(false);
          setIsPlaying(false);
          setAudioError(
            'Unable to stream this recording right now. Please try another narration or sheikh.'
          );
        }}
      />

      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        hasResumeTarget={Boolean(activeTrack || history.length > 0)}
        onPrimaryAction={handlePrimaryHeaderAction}
        isInstallAvailable={Boolean(installPrompt)}
        onInstall={installApp}
      />

      <main className={`flex-1 ${activeTrack ? 'pb-24' : ''}`}>
        {selectedReciter ? (
          <ReciterDetailView
            reciter={selectedReciter}
            activeTrack={activeTrack}
            isPlaying={isPlaying}
            isFavoriteReciter={favoriteReciterSet.has(selectedReciter.id)}
            favoriteRecordingKeys={favoriteRecordingKeySet}
            onBack={() => setSelectedReciter(null)}
            onToggleFavoriteReciter={() => toggleFavoriteReciter(selectedReciter.id)}
            onPlaySurah={(r, m, s) => playFromReciter(r, m, s, false)}
            onToggleFavoriteRecording={(r, m, s) =>
              toggleFavoriteRecording(
                r.id,
                r.name,
                r.arabicName,
                m.id,
                m.name,
                s,
                buildAudioUrl(m.server, s)
              )
            }
          />
        ) : activeTab === 'reciters' ? (
          <RecitersView
            reciters={reciters}
            isLoading={isLoadingReciters}
            isFallback={isFallbackCatalog}
            favoriteReciterIds={favoriteReciterSet}
            activeReciterId={activeTrack?.reciterId ?? null}
            isPlaying={isPlaying}
            onSelectReciter={(reciter) => {
              setSelectedReciter(reciter);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onQuickPlayReciter={(r, m, s) => playFromReciter(r, m, s, false)}
            onToggleFavoriteReciter={toggleFavoriteReciter}
            onExploreSurahs={() => handleSelectTab('surahs')}
          />
        ) : activeTab === 'surahs' ? (
          <SurahsView
            reciters={reciters}
            selectedReciter={surahsTabReciter}
            activeTrack={activeTrack}
            isPlaying={isPlaying}
            onSelectReciterForSurahs={setSurahsTabReciter}
            onPlaySurah={(r, m, s) => playFromReciter(r, m, s, true)}
          />
        ) : activeTab === 'learn' ? (
          <LearnView
            progress={learnProgress}
            onUpdateProgress={updateLearnProgress}
            onPauseGlobalAudio={pauseGlobalAudio}
          />
        ) : activeTab === 'athkar' ? (
          <AthkarView
            progress={athkarProgress}
            onUpdateProgress={updateAthkarProgress}
            onPauseGlobalAudio={pauseGlobalAudio}
          />
        ) : activeTab === 'listening' ? (
          <ListeningView
            track={activeTrack}
            reciters={reciters}
            isPlaying={isPlaying}
            isBuffering={isBuffering}
            audioError={audioError}
            currentTime={currentTime}
            duration={duration}
            playbackRate={playbackRate}
            repeatMode={repeatMode}
            sleepOption={sleepOption}
            sleepRemainingSec={sleepRemainingSec}
            isFavorite={isActiveTrackFavorite}
            showTranslation={showTranslation}
            arabicFontSize={arabicFontSize}
            onTogglePlay={handleTogglePlay}
            onPrev={() => handleSkipSurah(-1)}
            onNext={() => handleSkipSurah(1)}
            onSeek={handleSeek}
            onCycleSpeed={handleCycleSpeed}
            onCycleRepeat={handleCycleRepeat}
            onCycleSleepTimer={handleCycleSleepTimer}
            onToggleFavorite={handleToggleActiveFavorite}
            onToggleTranslation={() => setShowTranslation((prev) => !prev)}
            onChangeArabicFontSize={setArabicFontSize}
            onSwitchReciter={(r, m, s) => playFromReciter(r, m, s, false)}
            onBrowseReciters={() => handleSelectTab('reciters')}
          />
        ) : (
          <FavoritesView
            favoriteReciters={favoriteRecitersList}
            favoriteRecordings={favoriteRecordings}
            history={history}
            onSelectReciter={(reciter) => {
              setSelectedReciter(reciter);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRemoveFavoriteReciter={toggleFavoriteReciter}
            onPlayRecording={(item) => {
              const matched = reciters.find((r) => r.id === item.reciterId);
              const moshaf = matched?.moshafs.find((m) => m.id === item.moshafId);
              startTrack(
                {
                  reciterId: item.reciterId,
                  reciterName: item.reciterName,
                  reciterArabicName: item.reciterArabicName,
                  moshafId: item.moshafId,
                  moshafName: item.moshafName,
                  surahNumber: item.surahNumber,
                  audioUrl: item.audioUrl,
                  availableSurahs:
                    moshaf?.surahList || Array.from({ length: 114 }, (_, i) => i + 1),
                },
                0,
                true
              );
            }}
            onRemoveRecording={(key) => {
              setFavoriteRecordings((prev) => {
                const next = prev.filter((item) => item.key !== key);
                storage.setFavoriteRecordings(next);
                return next;
              });
            }}
            onResumeHistory={handleResumeHistory}
            onClearHistory={() => {
              setHistory([]);
              storage.setHistory([]);
            }}
            onBrowseReciters={() => handleSelectTab('reciters')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer with Light/Dark Mode Switch */}
      <footer
        className={`border-t border-[#e4dfd4] bg-[#f8f6f1] dark:border-[#252a28] dark:bg-[#0e1010] ${
          activeTrack ? 'pb-24' : ''
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center lg:px-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#645e56] dark:text-[#9a958c]">
            <span className="font-display text-lg font-semibold text-[#181615] dark:text-[#f2efe9]">
              Tilawah
            </span>
            <span aria-hidden="true">·</span>
            <span>Complete audio streams via MP3Quran Archive</span>
            <span aria-hidden="true">·</span>
            <span>Script & translation via Al-Quran Cloud</span>
          </div>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Switch to night mode' : 'Switch to light mode'}
            className="inline-flex items-center gap-2 rounded-lg border border-[#d6cebe] px-3 py-1.5 text-xs font-medium text-[#181615] transition-colors hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9] dark:hover:border-[#34a876] cursor-pointer whitespace-nowrap shrink-0"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5" />
                Night mode
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" />
                Light mode
              </>
            )}
          </button>
        </div>
      </footer>

      <AudioPlayerBar
        track={activeTrack}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        audioError={audioError}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        playbackRate={playbackRate}
        repeatMode={repeatMode}
        sleepRemainingSec={sleepRemainingSec}
        sleepOption={sleepOption}
        isFavorite={isActiveTrackFavorite}
        onTogglePlay={handleTogglePlay}
        onPrev={() => handleSkipSurah(-1)}
        onNext={() => handleSkipSurah(1)}
        onSeek={handleSeek}
        onVolumeChange={(v) => {
          setVolume(v);
          if (v > 0 && isMuted) setIsMuted(false);
        }}
        onToggleMute={() => setIsMuted((m) => !m)}
        onCycleSpeed={handleCycleSpeed}
        onCycleRepeat={handleCycleRepeat}
        onCycleSleepTimer={handleCycleSleepTimer}
        onToggleFavorite={handleToggleActiveFavorite}
        onOpenListeningView={() => {
          setSelectedReciter(null);
          setActiveTab('listening');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
