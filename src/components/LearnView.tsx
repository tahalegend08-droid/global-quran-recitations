import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  ArrowLeft,
  Check,
  Repeat,
  Eye,
  EyeOff,
  Loader2,
  BookOpen,
  RotateCcw,
  Volume2,
  Square,
} from 'lucide-react';
import type {
  ArabicLetter,
  LearnProgress,
  LearnSurahData,
  TajweedLesson,
  TeacherEditionId,
} from '../types/quran';
import {
  ALL_JUZ_AMMA_NUMBERS,
  ARABIC_ALPHABET,
  JUZ_AMMA_GROUPS,
  TAJWEED_LESSONS,
  TEACHER_RECITERS,
  VOWEL_SIGNS,
} from '../data/learningBasics';
import { SURAH_MAP } from '../data/surahs';
import { fetchAyahAudioUrl, fetchLearnSurahData } from '../services/quranApi';
import { fetchVoiceIllustrationUrl } from '../services/voiceService';
import { ARCH_IMAGES, GeometricMark } from './GeometricMark';

interface LearnViewProps {
  progress: LearnProgress;
  onUpdateProgress: (updater: (prev: LearnProgress) => LearnProgress) => void;
  onPauseGlobalAudio: () => void;
}

type LearnSection = 'juz-amma' | 'alphabet' | 'tajweed';
type RepeatCountOption = 1 | 3 | 5 | 0; // 0 = continuous loop

export const LearnView: React.FC<LearnViewProps> = ({
  progress,
  onUpdateProgress,
  onPauseGlobalAudio,
}) => {
  const [section, setSection] = useState<LearnSection>('juz-amma');
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Alphabet vowel interactive preview
  const [activeVowelId, setActiveVowelId] = useState(VOWEL_SIGNS[0].id);

  // Juz' Amma verse-by-verse trainer state
  const ayahAudioRef = useRef<HTMLAudioElement | null>(null);
  const repeatDoneRef = useRef<number>(0);
  const [teacher, setTeacher] = useState<TeacherEditionId>('ar.husary');
  const [surahData, setSurahData] = useState<LearnSurahData | null>(null);
  const [isLoadingSurah, setIsLoadingSurah] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeAyahIdx, setActiveAyahIdx] = useState<number | null>(null);
  const [isPlayingAyah, setIsPlayingAyah] = useState(false);
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const [repeatCount, setRepeatCount] = useState<RepeatCountOption>(3);
  const [currentRepeatNum, setCurrentRepeatNum] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [showArabic, setShowArabic] = useState(true);
  const [showTranslit, setShowTranslit] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [audioErr, setAudioErr] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  // Voice illustration state (Alphabet, Vowels, Example Words, Tajweed Rules & Quran clips)
  const illustrationAudioRef = useRef<HTMLAudioElement | null>(null);
  const alphabetSeqActiveRef = useRef<boolean>(false);
  const alphabetSeqIndexRef = useRef<number>(0);
  const [activeVoiceKey, setActiveVoiceKey] = useState<string | null>(null);
  const [loadingVoiceKey, setLoadingVoiceKey] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isPlayingAllLetters, setIsPlayingAllLetters] = useState(false);

  const learnedSurahSet = useMemo(
    () => new Set(progress.learnedSurahs),
    [progress.learnedSurahs]
  );
  const learnedLetterSet = useMemo(
    () => new Set(progress.learnedLetters),
    [progress.learnedLetters]
  );

  const activeVowel = useMemo(
    () => VOWEL_SIGNS.find((v) => v.id === activeVowelId) || VOWEL_SIGNS[0],
    [activeVowelId]
  );

  const stopTrainerAudio = useCallback(() => {
    const el = ayahAudioRef.current;
    if (el) {
      el.pause();
    }
    setIsPlayingAyah(false);
    setIsPlayingSequence(false);
    repeatDoneRef.current = 0;
    setCurrentRepeatNum(0);
  }, []);

  // Load verse-by-verse edition when opening a surah or switching teacher
  useEffect(() => {
    if (selectedSurahNum === null) return;
    let cancelled = false;
    stopTrainerAudio();
    setActiveAyahIdx(null);
    setIsLoadingSurah(true);
    setLoadError(null);
    setAudioErr(null);

    fetchLearnSurahData(selectedSurahNum, teacher)
      .then((data) => {
        if (!cancelled) {
          setSurahData(data);
          setIsLoadingSurah(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(
            'Could not load verse-by-verse learning data. Please check your connection and try again.'
          );
          setIsLoadingSurah(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSurahNum, teacher, retryTick, stopTrainerAudio]);

  // Sync trainer playback speed
  useEffect(() => {
    if (ayahAudioRef.current) {
      ayahAudioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const stopIllustrationAudio = useCallback(() => {
    alphabetSeqActiveRef.current = false;
    setIsPlayingAllLetters(false);
    const el = illustrationAudioRef.current;
    if (el) {
      el.pause();
    }
    setActiveVoiceKey(null);
    setLoadingVoiceKey(null);
  }, []);

  // Pause audio on unmount
  useEffect(() => {
    return () => {
      ayahAudioRef.current?.pause();
      illustrationAudioRef.current?.pause();
      alphabetSeqActiveRef.current = false;
    };
  }, []);

  const playIllustrationSource = useCallback(
    async (key: string, loader: () => Promise<string>, fromSequence = false) => {
      // Stop same clip if clicked again
      if (!fromSequence && activeVoiceKey === key && illustrationAudioRef.current && !illustrationAudioRef.current.paused) {
        stopIllustrationAudio();
        return;
      }

      onPauseGlobalAudio();
      stopTrainerAudio();
      if (!fromSequence) {
        alphabetSeqActiveRef.current = false;
        setIsPlayingAllLetters(false);
      }

      setVoiceError(null);
      setLoadingVoiceKey(key);
      setActiveVoiceKey(key);

      try {
        const url = await loader();
        const el = illustrationAudioRef.current;
        if (!el) return;
        // Abort if user clicked another item or stopped while fetching
        if (fromSequence && !alphabetSeqActiveRef.current) return;
        el.src = url;
        el.load();
        await el.play();
        setLoadingVoiceKey(null);
      } catch (err: unknown) {
        setLoadingVoiceKey(null);
        setActiveVoiceKey(null);
        alphabetSeqActiveRef.current = false;
        setIsPlayingAllLetters(false);
        setVoiceError(
          err instanceof Error
            ? err.message
            : 'Unable to play voice illustration right now.'
        );
      }
    },
    [activeVoiceKey, onPauseGlobalAudio, stopIllustrationAudio, stopTrainerAudio]
  );

  const playLetterVoice = useCallback(
    (letter: ArabicLetter, fromSequence = false) => {
      const displayGlyph =
        activeVowel.id === 'plain' ||
        (letter.id === 'alif' && activeVowel.id === 'sukoon')
          ? letter.glyph
          : `${letter.glyph}${activeVowel.mark}`;

      const promptText =
        activeVowel.id === 'plain'
          ? `${letter.arabicName}`
          : displayGlyph;

      const key = `letter:${letter.id}:${activeVowel.id}`;
      return playIllustrationSource(
        key,
        () =>
          fetchVoiceIllustrationUrl({
            text: promptText,
            language: 'ar-XA',
            voice: 'Charon',
            style:
              'Patient classical Arabic teacher pronouncing a single letter clearly, distinctly, and slowly once for a beginner student',
          }),
        fromSequence
      );
    },
    [activeVowel, playIllustrationSource]
  );

  const playExampleWordVoice = useCallback(
    (letter: ArabicLetter) => {
      const key = `word:${letter.id}`;
      return playIllustrationSource(key, () =>
        fetchVoiceIllustrationUrl({
          text: letter.exampleWord,
          language: 'ar-XA',
          voice: 'Charon',
          style:
            'Patient classical Arabic teacher pronouncing one Quranic word clearly with proper vowel sounds',
        })
      );
    },
    [playIllustrationSource]
  );

  const playVowelExplanation = useCallback(() => {
    const key = `vowel-guide:${activeVowel.id}`;
    const desc = `${activeVowel.label}. ${activeVowel.hint}. For example, the letter Ba becomes:`;
    const sampleGlyph = activeVowel.mark ? `ب${activeVowel.mark}` : 'بَاء';
    return playIllustrationSource(key, () =>
      fetchVoiceIllustrationUrl({
        text: `${desc} ${sampleGlyph}`,
        language: 'en-US',
        voice: 'Charon',
        style: 'Calm, encouraging Quran teacher explaining a vowel mark clearly',
      })
    );
  }, [activeVowel, playIllustrationSource]);

  const handleTogglePlayAllLetters = useCallback(() => {
    if (isPlayingAllLetters) {
      stopIllustrationAudio();
      return;
    }
    alphabetSeqActiveRef.current = true;
    alphabetSeqIndexRef.current = 0;
    setIsPlayingAllLetters(true);
    playLetterVoice(ARABIC_ALPHABET[0], true);
  }, [isPlayingAllLetters, playLetterVoice, stopIllustrationAudio]);

  const playTajweedExample = useCallback(
    (rule: TajweedLesson) => {
      const key = `tajweed-ayah:${rule.id}`;
      return playIllustrationSource(key, () =>
        fetchAyahAudioUrl(rule.surahNumber, rule.exampleAyahNumber, 'ar.husary')
      );
    },
    [playIllustrationSource]
  );

  const playTajweedExplanation = useCallback(
    (rule: TajweedLesson) => {
      const key = `tajweed-explain:${rule.id}`;
      return playIllustrationSource(key, () =>
        fetchVoiceIllustrationUrl({
          text: `${rule.title}. ${rule.summary}`,
          language: 'en-US',
          voice: 'Charon',
          style:
            'Warm, clear Quran teacher explaining a beginner Tajweed rule calmly and concisely',
        })
      );
    },
    [playIllustrationSource]
  );

  const handleIllustrationEnded = () => {
    if (alphabetSeqActiveRef.current) {
      const nextIdx = alphabetSeqIndexRef.current + 1;
      if (nextIdx < ARABIC_ALPHABET.length) {
        alphabetSeqIndexRef.current = nextIdx;
        window.setTimeout(() => {
          if (alphabetSeqActiveRef.current) {
            playLetterVoice(ARABIC_ALPHABET[nextIdx], true);
          }
        }, 380);
        return;
      }
    }
    alphabetSeqActiveRef.current = false;
    setIsPlayingAllLetters(false);
    setActiveVoiceKey(null);
  };

  const playAyahAtIndex = useCallback(
    (idx: number, sequenceMode: boolean) => {
      if (!surahData || !surahData.ayahs[idx]) return;
      const ayah = surahData.ayahs[idx];
      if (!ayah.audioUrl) {
        setAudioErr('Audio is not available for this verse.');
        return;
      }

      onPauseGlobalAudio();
      setAudioErr(null);
      setActiveAyahIdx(idx);
      setIsPlayingSequence(sequenceMode);
      repeatDoneRef.current = 1;
      setCurrentRepeatNum(1);

      const audio = ayahAudioRef.current;
      if (audio) {
        audio.src = ayah.audioUrl;
        audio.playbackRate = playbackSpeed;
        audio.load();
        audio.play().catch(() => {
          setIsPlayingAyah(false);
          setAudioErr('Unable to play verse audio. Tap play to retry.');
        });
      }
    },
    [onPauseGlobalAudio, playbackSpeed, surahData]
  );

  const handleToggleAyahPlay = (idx: number) => {
    const audio = ayahAudioRef.current;
    if (activeAyahIdx === idx && audio && !audio.paused) {
      audio.pause();
      setIsPlayingAyah(false);
      setIsPlayingSequence(false);
      return;
    }
    if (activeAyahIdx === idx && audio && audio.src) {
      onPauseGlobalAudio();
      audio.play().catch(() => {});
      return;
    }
    playAyahAtIndex(idx, false);
  };

  const handleAyahEnded = () => {
    const audio = ayahAudioRef.current;
    if (!audio || activeAyahIdx === null || !surahData) return;

    // Continuous loop on single verse
    if (repeatCount === 0) {
      repeatDoneRef.current += 1;
      setCurrentRepeatNum(repeatDoneRef.current);
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    // Repeat current verse N times
    if (repeatDoneRef.current < repeatCount) {
      repeatDoneRef.current += 1;
      setCurrentRepeatNum(repeatDoneRef.current);
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    // Advance if in sequential practice mode
    if (isPlayingSequence && activeAyahIdx + 1 < surahData.ayahs.length) {
      playAyahAtIndex(activeAyahIdx + 1, true);
      return;
    }

    setIsPlayingAyah(false);
    setIsPlayingSequence(false);
    setCurrentRepeatNum(0);
  };

  const toggleSurahLearned = (surahNum: number) => {
    onUpdateProgress((prev) => {
      const exists = prev.learnedSurahs.includes(surahNum);
      return {
        ...prev,
        learnedSurahs: exists
          ? prev.learnedSurahs.filter((n) => n !== surahNum)
          : [...prev.learnedSurahs, surahNum],
      };
    });
  };

  const toggleAyahChecked = (surahNum: number, ayahNum: number) => {
    onUpdateProgress((prev) => {
      const list = prev.checkedAyahs[surahNum] || [];
      const exists = list.includes(ayahNum);
      const nextList = exists
        ? list.filter((n) => n !== ayahNum)
        : [...list, ayahNum];
      return {
        ...prev,
        checkedAyahs: { ...prev.checkedAyahs, [surahNum]: nextList },
      };
    });
  };

  const toggleLetterLearned = (letterId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.learnedLetters.includes(letterId);
      return {
        ...prev,
        learnedLetters: exists
          ? prev.learnedLetters.filter((id) => id !== letterId)
          : [...prev.learnedLetters, letterId],
      };
    });
  };

  const learnedJuzAmmaCount = useMemo(
    () => ALL_JUZ_AMMA_NUMBERS.filter((n) => learnedSurahSet.has(n)).length,
    [learnedSurahSet]
  );

  const openSurahTrainer = (num: number) => {
    setSection('juz-amma');
    setSelectedSurahNum(num);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentSurahMeta =
    selectedSurahNum !== null ? SURAH_MAP[selectedSurahNum] : null;
  const checkedForSelected =
    selectedSurahNum !== null ? progress.checkedAyahs[selectedSurahNum] || [] : [];

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-8 lg:px-10 lg:pt-12">
      {/* Hidden verse-by-verse teacher audio player */}
      <audio
        ref={ayahAudioRef}
        preload="none"
        onPlay={() => {
          stopIllustrationAudio();
          setIsPlayingAyah(true);
        }}
        onPause={() => setIsPlayingAyah(false)}
        onEnded={handleAyahEnded}
        onError={() => {
          setIsPlayingAyah(false);
          setAudioErr('Could not stream this verse right now. Please try another teacher or retry.');
        }}
      />

      {/* Hidden voice illustration player (Alphabet, Vowels & Tajweed) */}
      <audio
        ref={illustrationAudioRef}
        preload="none"
        onEnded={handleIllustrationEnded}
        onError={() => {
          setLoadingVoiceKey(null);
          setActiveVoiceKey(null);
          alphabetSeqActiveRef.current = false;
          setIsPlayingAllLetters(false);
          setVoiceError('Could not play this audio clip. Please tap again to retry.');
        }}
      />

      {selectedSurahNum !== null && currentSurahMeta ? (
        /* Verse-by-Verse Juz' Amma Memorization Trainer */
        <div>
          <button
            type="button"
            onClick={() => {
              stopTrainerAudio();
              setSelectedSurahNum(null);
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#645e56] transition-colors hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Juz&apos; Amma
          </button>

          <section className="mt-6 flex flex-col gap-6 border-b border-[#e4dfd4] pb-8 lg:flex-row lg:items-end lg:justify-between dark:border-[#252a28]">
            <div>
              <p className="text-xs text-[#645e56] dark:text-[#9a958c]">
                Surah <span className="tabular-nums">{currentSurahMeta.number}</span> ·{' '}
                {currentSurahMeta.revelationType} ·{' '}
                <span className="tabular-nums">{currentSurahMeta.ayahCount}</span> ayahs
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-4">
                <h1 className="font-display text-4xl font-medium tracking-tight text-[#181615] sm:text-5xl dark:text-[#f2efe9]">
                  {currentSurahMeta.name}
                </h1>
                <span className="font-arabic text-4xl text-[#181615] dark:text-[#f2efe9]">
                  {currentSurahMeta.arabicName}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#645e56] dark:text-[#9a958c]">
                {currentSurahMeta.englishName} · Tap any verse to listen, repeat, and practice recall.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (isPlayingSequence && isPlayingAyah) {
                    stopTrainerAudio();
                  } else {
                    playAyahAtIndex(activeAyahIdx ?? 0, true);
                  }
                }}
                disabled={!surahData}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f5132] px-5 py-2.5 text-sm font-semibold text-[#f8f6f1] transition-colors hover:bg-[#0a3b24] disabled:opacity-50 dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlayingSequence && isPlayingAyah ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pause Practice
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    Practice All Verses
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleSurahLearned(currentSurahMeta.number)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  learnedSurahSet.has(currentSurahMeta.number)
                    ? 'border-[#0f5132] bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876] dark:bg-[#192b23] dark:text-[#34a876]'
                    : 'border-[#d6cebe] text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9]'
                }`}
              >
                <Check className="h-4 w-4" />
                {learnedSurahSet.has(currentSurahMeta.number)
                  ? 'Surah Learned'
                  : 'Mark Learned'}
              </button>
            </div>
          </section>

          {/* Study Controls Toolbar */}
          <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[#e4dfd4] bg-white p-4 sm:p-5 dark:border-[#252a28] dark:bg-[#151817]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Teacher Reciter Choice */}
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                <label
                  htmlFor="teacher-select"
                  className="text-xs font-medium text-[#645e56] dark:text-[#9a958c] whitespace-nowrap"
                >
                  Teacher Reciter
                </label>
                <select
                  id="teacher-select"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value as TeacherEditionId)}
                  className="rounded-lg border border-[#d6cebe] bg-[#f8f6f1] px-3 py-1.5 text-xs font-medium text-[#181615] focus:border-[#0f5132] focus:outline-none dark:border-[#2d3330] dark:bg-[#1a1e1c] dark:text-[#f2efe9]"
                >
                  {TEACHER_RECITERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} — {t.note}
                    </option>
                  ))}
                </select>
              </div>

              {/* Repeat & Speed Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1f2422]">
                  <span className="px-2 text-[11px] font-medium text-[#645e56] dark:text-[#9a958c] flex items-center gap-1">
                    <Repeat className="h-3 w-3" />
                    Repeat
                  </span>
                  {([1, 3, 5, 0] as RepeatCountOption[]).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setRepeatCount(count)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        repeatCount === count
                          ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2c3330] dark:text-[#f2efe9]'
                          : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c]'
                      }`}
                    >
                      {count === 0 ? '∞' : `${count}×`}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1f2422]">
                  {[0.75, 1, 1.25].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        playbackSpeed === spd
                          ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2c3330] dark:text-[#f2efe9]'
                          : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c]'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Recall Visibility Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ece7dc] pt-3.5 dark:border-[#252a28]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#645e56] dark:text-[#9a958c] mr-1">
                  Display:
                </span>
                <button
                  type="button"
                  onClick={() => setShowArabic((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    showArabic
                      ? 'border-[#0f5132]/40 bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876]/40 dark:bg-[#192b23] dark:text-[#34a876]'
                      : 'border-[#d6cebe] text-[#645e56] dark:border-[#2d3330] dark:text-[#9a958c]'
                  }`}
                >
                  {showArabic ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  Arabic
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslit((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    showTranslit
                      ? 'border-[#0f5132]/40 bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876]/40 dark:bg-[#192b23] dark:text-[#34a876]'
                      : 'border-[#d6cebe] text-[#645e56] dark:border-[#2d3330] dark:text-[#9a958c]'
                  }`}
                >
                  {showTranslit ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  Transliteration
                </button>
                <button
                  type="button"
                  onClick={() => setShowEnglish((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    showEnglish
                      ? 'border-[#0f5132]/40 bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876]/40 dark:bg-[#192b23] dark:text-[#34a876]'
                      : 'border-[#d6cebe] text-[#645e56] dark:border-[#2d3330] dark:text-[#9a958c]'
                  }`}
                >
                  {showEnglish ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  Translation
                </button>
              </div>

              <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
                {checkedForSelected.length} of {currentSurahMeta.ayahCount} verses memorized
              </span>
            </div>
          </div>

          {audioErr && (
            <div className="mt-4 rounded-lg border border-[#f5c2b8] bg-[#fef2f0] px-4 py-2.5 text-xs text-[#9a3412] dark:border-[#4b2a22] dark:bg-[#231410] dark:text-[#f6a693]">
              {audioErr}
            </div>
          )}

          {/* Verse-by-Verse Study Cards */}
          {isLoadingSurah ? (
            <div className="flex items-center justify-center gap-3 py-20 text-sm text-[#645e56] dark:text-[#9a958c]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0f5132] dark:text-[#34a876]" />
              Preparing verse-by-verse recitation and transliteration...
            </div>
          ) : loadError ? (
            <div className="py-16 text-center">
              <p className="text-sm text-[#645e56] dark:text-[#9a958c]">{loadError}</p>
              <button
                type="button"
                onClick={() => setRetryTick((n) => n + 1)}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0f5132] underline underline-offset-4 dark:text-[#34a876] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {currentSurahMeta.number !== 1 && currentSurahMeta.number !== 9 && (
                <p className="py-4 text-center font-arabic text-3xl text-[#181615] sm:text-4xl dark:text-[#f2efe9]">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              )}

              {surahData?.ayahs.map((ayah, idx) => {
                const isActive = activeAyahIdx === idx;
                const isChecked = checkedForSelected.includes(ayah.numberInSurah);

                return (
                  <article
                    key={ayah.numberInSurah}
                    className={`rounded-xl border p-5 transition-colors sm:p-6 ${
                      isActive
                        ? 'border-[#0f5132] bg-[#ecf5f0]/55 dark:border-[#34a876] dark:bg-[#192b23]/45'
                        : 'border-[#e4dfd4] bg-white dark:border-[#252a28] dark:bg-[#151817]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleAyahPlay(idx)}
                          aria-label={
                            isActive && isPlayingAyah
                              ? `Pause verse ${ayah.numberInSurah}`
                              : `Play verse ${ayah.numberInSurah}`
                          }
                          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
                            isActive && isPlayingAyah
                              ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                              : 'bg-[#f0ece3] text-[#181615] hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010]'
                          }`}
                        >
                          {isActive && isPlayingAyah ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current translate-x-[0.5px]" />
                          )}
                        </button>

                        <div className="text-xs">
                          <p className="font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
                            {currentSurahMeta.number}:{ayah.numberInSurah}
                          </p>
                          {isActive && currentRepeatNum > 0 && (
                            <p className="text-[11px] text-[#0f5132] tabular-nums dark:text-[#34a876]">
                              Pass {currentRepeatNum}
                              {repeatCount > 0 ? `/${repeatCount}` : ''}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          toggleAyahChecked(currentSurahMeta.number, ayah.numberInSurah)
                        }
                        aria-label={
                          isChecked
                            ? `Unmark verse ${ayah.numberInSurah} as memorized`
                            : `Mark verse ${ayah.numberInSurah} as memorized`
                        }
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isChecked
                            ? 'border-[#0f5132] bg-[#0f5132] text-[#f8f6f1] dark:border-[#34a876] dark:bg-[#34a876] dark:text-[#0e1010]'
                            : 'border-[#d6cebe] text-[#645e56] hover:border-[#0f5132] hover:text-[#181615] dark:border-[#2d3330] dark:text-[#9a958c]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        {isChecked ? 'Memorized' : 'Check off'}
                      </button>
                    </div>

                    {/* Arabic Verse */}
                    {showArabic ? (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="mt-5 text-right font-arabic text-3xl leading-[2.1] text-[#181615] sm:text-[2.15rem] dark:text-[#f2efe9]"
                      >
                        {ayah.arabic}
                      </p>
                    ) : (
                      <p className="mt-5 text-right text-xs italic text-[#8c857a] dark:text-[#6f6b63]">
                        Arabic hidden for recall practice — toggle Arabic above to verify.
                      </p>
                    )}

                    {/* Transliteration */}
                    {showTranslit && (
                      <p className="mt-4 text-sm font-medium leading-relaxed text-[#0f5132] dark:text-[#6bc99d]">
                        {ayah.transliteration}
                      </p>
                    )}

                    {/* English Meaning */}
                    {showEnglish && (
                      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#555049] dark:text-[#b5afa5]">
                        {ayah.english}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Learning Studio Landing View */
        <div>
          <section className="grid grid-cols-1 items-stretch gap-8 border-b border-[#e4dfd4] pb-10 lg:grid-cols-12 dark:border-[#252a28]">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-xs font-medium tracking-widest text-[#645e56] dark:text-[#9a958c]">
                  Guided Foundations
                </p>
                <h1 className="mt-3 font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#181615] text-balance sm:text-5xl dark:text-[#f2efe9]">
                  Learn the Quran &amp; Juz&apos; Amma
                </h1>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#645e56] dark:text-[#9a958c]">
                  Designed for beginners and learners of every age: practice the 28 Arabic
                  letters and vowels, master foundational Tajweed rules, and memorize Juz&apos;
                  Amma verse by verse with transliteration and audio repetition.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 pt-6 border-t border-[#e4dfd4] dark:border-[#252a28]">
                <div>
                  <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
                    {learnedJuzAmmaCount} / {ALL_JUZ_AMMA_NUMBERS.length}
                  </p>
                  <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                    Juz&apos; Amma chapters learned
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
                    {learnedLetterSet.size} / 28
                  </p>
                  <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                    Arabic letters mastered
                  </p>
                </div>
                <div className="hidden sm:block">
                  <p className="font-display text-2xl font-semibold text-[#181615] tabular-nums dark:text-[#f2efe9]">
                    6
                  </p>
                  <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                    Core Tajweed lessons
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-56 w-full overflow-hidden rounded-xl bg-[#e9e4d9] lg:h-full lg:min-h-[260px] dark:bg-[#1a1e1c]">
                {!heroImgFailed ? (
                  <img
                    src={ARCH_IMAGES.manuscriptDesk}
                    alt="Carved wooden lectern holding an open classical manuscript beside a lattice window"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#ece7dc] dark:bg-[#1a1e1c]">
                    <GeometricMark size={48} className="text-[#0f5132]/40" />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Learning Section Switcher */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Learning modules"
              className="inline-flex items-center gap-1 rounded-lg bg-[#ece7dc] p-1 dark:bg-[#1a1e1c]"
            >
              {(
                [
                  { id: 'juz-amma', label: "Juz' Amma (30th Juz)" },
                  { id: 'alphabet', label: 'Alphabet & Vowels' },
                  { id: 'tajweed', label: 'Tajweed Basics' },
                ] as { id: LearnSection; label: string }[]
              ).map((tab) => {
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSection(tab.id)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#181615] shadow-xs dark:bg-[#2a312e] dark:text-[#f2efe9]'
                        : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 1: Juz' Amma Progressive Curriculum */}
          {section === 'juz-amma' && (
            <div className="mt-10 space-y-12">
              {JUZ_AMMA_GROUPS.map((group) => (
                <section key={group.id}>
                  <div className="border-b border-[#e4dfd4] pb-3 dark:border-[#252a28]">
                    <h2 className="font-display text-2xl font-medium text-[#181615] sm:text-3xl dark:text-[#f2efe9]">
                      {group.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#645e56] dark:text-[#9a958c]">
                      {group.description}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {group.surahNumbers.map((num) => {
                      const s = SURAH_MAP[num];
                      if (!s) return null;
                      const isDone = learnedSurahSet.has(num);
                      const checkedCount = (progress.checkedAyahs[num] || []).length;

                      return (
                        <div
                          key={num}
                          className={`group flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                            isDone
                              ? 'border-[#0f5132]/50 bg-[#ecf5f0]/50 dark:border-[#34a876]/50 dark:bg-[#192b23]/40'
                              : 'border-[#e4dfd4] bg-white hover:border-[#bfb6a4] dark:border-[#252a28] dark:bg-[#151817] dark:hover:border-[#3b423f]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => openSurahTrainer(num)}
                            className="block w-full text-left cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
                                Surah {s.number} · {s.ayahCount} ayahs
                              </span>
                              <span className="font-arabic text-2xl leading-none text-[#181615] dark:text-[#f2efe9]">
                                {s.arabicName}
                              </span>
                            </div>

                            <h3 className="mt-2 font-display text-2xl font-medium text-[#181615] group-hover:text-[#0f5132] transition-colors dark:text-[#f2efe9] dark:group-hover:text-[#34a876]">
                              {s.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#645e56] dark:text-[#9a958c]">
                              {s.englishName} · {s.revelationType}
                            </p>
                          </button>

                          <div className="mt-5 flex items-center justify-between border-t border-[#ece7dc] pt-3.5 dark:border-[#222725]">
                            <button
                              type="button"
                              onClick={() => openSurahTrainer(num)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f5132] hover:opacity-75 dark:text-[#34a876] cursor-pointer whitespace-nowrap"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              {checkedCount > 0 && !isDone
                                ? `Continue (${checkedCount}/${s.ayahCount})`
                                : 'Start Lesson'}
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleSurahLearned(num)}
                              aria-label={
                                isDone
                                  ? `Unmark ${s.name} as learned`
                                  : `Mark ${s.name} as learned`
                              }
                              className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer transition-colors ${
                                isDone
                                  ? 'text-[#0f5132] dark:text-[#34a876]'
                                  : 'text-[#8c857a] hover:text-[#181615] dark:hover:text-[#f2efe9]'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                              {isDone ? 'Learned' : 'Mark'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Section 2: Arabic Alphabet & Interactive Harakaat (Vowels) */}
          {section === 'alphabet' && (
            <div className="mt-10">
              <div className="flex flex-col gap-4 border-b border-[#e4dfd4] pb-6 dark:border-[#252a28]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-display text-3xl font-medium text-[#181615] dark:text-[#f2efe9]">
                      Arabic Alphabet &amp; Vowel Marks (Harakaat)
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm text-[#645e56] dark:text-[#9a958c]">
                      Tap the speaker on any letter or example word to hear clear teacher
                      pronunciation with the selected vowel mark.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleTogglePlayAllLetters}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isPlayingAllLetters
                        ? 'bg-[#9a3412] text-[#f8f6f1] hover:bg-[#7f2a0e]'
                        : 'bg-[#0f5132] text-[#f8f6f1] hover:bg-[#0a3b24] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63]'
                    }`}
                  >
                    {isPlayingAllLetters ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        Stop Sequence
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Listen All 28 Letters
                      </>
                    )}
                  </button>
                </div>

                {/* Interactive Vowel Selector */}
                <div className="flex flex-wrap items-center gap-2">
                  {VOWEL_SIGNS.map((v) => {
                    const active = activeVowelId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          stopIllustrationAudio();
                          setActiveVowelId(v.id);
                        }}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#0f5132] bg-[#0f5132] text-[#f8f6f1] dark:border-[#34a876] dark:bg-[#34a876] dark:text-[#0e1010]'
                            : 'border-[#d6cebe] bg-white text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:bg-[#151817] dark:text-[#f2efe9]'
                        }`}
                      >
                        <span className="font-arabic text-base mr-1.5">
                          {v.mark ? `ب${v.mark}` : 'ب'}
                        </span>
                        {v.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#645e56] dark:text-[#9a958c]">
                    Active mark:{' '}
                    <strong className="text-[#181615] dark:text-[#f2efe9]">
                      {activeVowel.label}
                    </strong>{' '}
                    ({activeVowel.arabicName}) — {activeVowel.hint}
                  </p>

                  <button
                    type="button"
                    onClick={playVowelExplanation}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f5132] underline underline-offset-4 hover:opacity-75 dark:text-[#34a876] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {loadingVoiceKey === `vowel-guide:${activeVowel.id}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    Hear vowel example
                  </button>
                </div>

                {voiceError && (
                  <div className="rounded-lg border border-[#f5c2b8] bg-[#fef2f0] px-4 py-2.5 text-xs text-[#9a3412] dark:border-[#4b2a22] dark:bg-[#231410] dark:text-[#f6a693]">
                    {voiceError}
                  </div>
                )}
              </div>

              <div
                dir="rtl"
                className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7"
              >
                {ARABIC_ALPHABET.map((letter) => {
                  const mastered = learnedLetterSet.has(letter.id);
                  const letterKey = `letter:${letter.id}:${activeVowel.id}`;
                  const wordKey = `word:${letter.id}`;
                  const isPlayingLetter = activeVoiceKey === letterKey;
                  const isLoadingLetter = loadingVoiceKey === letterKey;
                  const isPlayingWord = activeVoiceKey === wordKey;
                  const isLoadingWord = loadingVoiceKey === wordKey;

                  const displayGlyph =
                    activeVowel.id === 'plain' ||
                    (letter.id === 'alif' && activeVowel.id === 'sukoon')
                      ? letter.glyph
                      : `${letter.glyph}${activeVowel.mark}`;
                  const phonetic =
                    activeVowel.id === 'plain'
                      ? letter.name
                      : activeVowel.id === 'sukoon'
                      ? `${letter.sound}`
                      : activeVowel.id === 'tanween'
                      ? `${letter.sound}an`
                      : `${letter.sound}${activeVowel.suffix.split(' ')[0]}`;

                  return (
                    <div
                      key={letter.id}
                      dir="ltr"
                      className={`group flex flex-col items-center justify-between rounded-xl border p-4 text-center transition-colors ${
                        isPlayingLetter
                          ? 'border-[#0f5132] bg-[#ecf5f0] dark:border-[#34a876] dark:bg-[#192b23]'
                          : mastered
                          ? 'border-[#0f5132]/45 bg-[#ecf5f0]/40 dark:border-[#34a876]/45 dark:bg-[#192b23]/30'
                          : 'border-[#e4dfd4] bg-white hover:border-[#bfb6a4] dark:border-[#252a28] dark:bg-[#151817]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <button
                          type="button"
                          onClick={() => playLetterVoice(letter)}
                          aria-label={`Hear pronunciation of ${letter.name} (${activeVowel.label})`}
                          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                            isPlayingLetter
                              ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                              : 'bg-[#f0ece3] text-[#181615] hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010]'
                          }`}
                        >
                          {isLoadingLetter ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleLetterLearned(letter.id)}
                          aria-label={
                            mastered
                              ? `Unmark ${letter.name} as mastered`
                              : `Mark ${letter.name} as mastered`
                          }
                          className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                            mastered
                              ? 'border-[#0f5132] bg-[#0f5132] text-[#f8f6f1] dark:border-[#34a876] dark:bg-[#34a876] dark:text-[#0e1010]'
                              : 'border-[#d6cebe] text-[#8c857a] hover:border-[#0f5132] dark:border-[#2d3330]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => playLetterVoice(letter)}
                        className="mt-1 flex flex-col items-center cursor-pointer"
                      >
                        <span className="font-arabic text-5xl leading-relaxed text-[#181615] dark:text-[#f2efe9]">
                          {displayGlyph}
                        </span>
                        <p className="text-sm font-semibold text-[#181615] dark:text-[#f2efe9]">
                          {phonetic}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#645e56] dark:text-[#9a958c]">
                          {letter.makhraj}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => playExampleWordVoice(letter)}
                        aria-label={`Hear example word ${letter.exampleReading}`}
                        className={`mt-3 pt-2.5 w-full border-t border-[#ece7dc] dark:border-[#252a28] flex items-center justify-between text-[11px] cursor-pointer transition-colors hover:text-[#0f5132] dark:hover:text-[#34a876] ${
                          isPlayingWord
                            ? 'text-[#0f5132] font-semibold dark:text-[#34a876]'
                            : 'text-[#645e56] dark:text-[#9a958c]'
                        }`}
                      >
                        <span className="font-arabic text-base text-[#181615] dark:text-[#f2efe9]">
                          {letter.exampleWord}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {isLoadingWord ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                          {letter.exampleReading}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 3: Essential Tajweed Rules */}
          {section === 'tajweed' && (
            <div className="mt-10">
              <div className="border-b border-[#e4dfd4] pb-5 dark:border-[#252a28]">
                <h2 className="font-display text-3xl font-medium text-[#181615] dark:text-[#f2efe9]">
                  Essential Tajweed Foundations
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-[#645e56] dark:text-[#9a958c]">
                  Six core pronunciation rules you will hear across Juz&apos; Amma. Listen to
                  authentic Sheikh Al-Husary verse examples or hear each rule explained aloud.
                </p>

                {voiceError && (
                  <div className="mt-4 rounded-lg border border-[#f5c2b8] bg-[#fef2f0] px-4 py-2.5 text-xs text-[#9a3412] dark:border-[#4b2a22] dark:bg-[#231410] dark:text-[#f6a693]">
                    {voiceError}
                  </div>
                )}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                {TAJWEED_LESSONS.map((rule, idx) => {
                  const ayahKey = `tajweed-ayah:${rule.id}`;
                  const explainKey = `tajweed-explain:${rule.id}`;
                  const isPlayingExample = activeVoiceKey === ayahKey;
                  const isLoadingExample = loadingVoiceKey === ayahKey;
                  const isPlayingExplain = activeVoiceKey === explainKey;
                  const isLoadingExplain = loadingVoiceKey === explainKey;

                  return (
                    <article
                      key={rule.id}
                      className="flex flex-col justify-between rounded-xl border border-[#e4dfd4] bg-white p-6 dark:border-[#252a28] dark:bg-[#151817]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-xs text-[#645e56] tabular-nums dark:text-[#9a958c]">
                            Lesson {String(idx + 1).padStart(2, '0')}
                            {rule.letters ? ` · ${rule.letters}` : ''}
                          </span>
                          <span className="font-arabic text-2xl text-[#0f5132] dark:text-[#34a876]">
                            {rule.arabicTitle}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-2xl font-medium text-[#181615] dark:text-[#f2efe9]">
                          {rule.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#645e56] dark:text-[#9a958c]">
                          {rule.summary}
                        </p>

                        <div className="mt-5 rounded-lg bg-[#f8f6f1] px-4 py-3.5 dark:bg-[#1a1e1c]">
                          <p
                            dir="rtl"
                            lang="ar"
                            className="text-right font-arabic text-2xl leading-loose text-[#181615] dark:text-[#f2efe9]"
                          >
                            {rule.exampleArabic}
                          </p>
                          <p className="mt-1 text-xs font-medium text-[#0f5132] dark:text-[#6bc99d]">
                            {rule.exampleTranslit}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#645e56] dark:text-[#9a958c]">
                            {rule.exampleRef} · Recited by Sheikh Al-Husary
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece7dc] pt-4 dark:border-[#222725]">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => playTajweedExample(rule)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isPlayingExample
                                ? 'bg-[#0f5132] text-[#f8f6f1] dark:bg-[#34a876] dark:text-[#0e1010]'
                                : 'bg-[#f0ece3] text-[#181615] hover:bg-[#0f5132] hover:text-[#f8f6f1] dark:bg-[#1f2422] dark:text-[#f2efe9] dark:hover:bg-[#34a876] dark:hover:text-[#0e1010]'
                            }`}
                          >
                            {isLoadingExample ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : isPlayingExample ? (
                              <Pause className="h-3.5 w-3.5 fill-current" />
                            ) : (
                              <Play className="h-3.5 w-3.5 fill-current" />
                            )}
                            {isPlayingExample ? 'Pause Verse' : 'Hear Verse'}
                          </button>

                          <button
                            type="button"
                            onClick={() => playTajweedExplanation(rule)}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isPlayingExplain
                                ? 'border-[#0f5132] bg-[#ecf5f0] text-[#0f5132] dark:border-[#34a876] dark:bg-[#192b23] dark:text-[#34a876]'
                                : 'border-[#d6cebe] text-[#181615] hover:border-[#0f5132] dark:border-[#2d3330] dark:text-[#f2efe9]'
                            }`}
                          >
                            {isLoadingExplain ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                            {isPlayingExplain ? 'Stop Guide' : 'Explain'}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openSurahTrainer(rule.surahNumber)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f5132] underline underline-offset-4 hover:opacity-75 dark:text-[#34a876] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Practice Surah {rule.surahNumber}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
