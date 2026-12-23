import type {
  AthkarProgress,
  FavoriteRecording,
  HistoryEntry,
  LearnProgress,
} from '../types/quran';

const KEYS = {
  favoriteReciters: 'tilawah:fav_reciters:v1',
  favoriteRecordings: 'tilawah:fav_recordings:v1',
  history: 'tilawah:history:v1',
  theme: 'tilawah:theme:v1',
  showTranslation: 'tilawah:show_translation:v1',
  arabicFontSize: 'tilawah:arabic_size:v1',
  learnProgress: 'tilawah:learn_progress:v1',
  athkarProgress: 'tilawah:athkar_progress:v1',
};

const DEFAULT_LEARN_PROGRESS: LearnProgress = {
  learnedSurahs: [],
  checkedAyahs: {},
  learnedLetters: [],
};

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const storage = {
  getFavoriteReciterIds: (): number[] => safeRead(KEYS.favoriteReciters, []),
  setFavoriteReciterIds: (ids: number[]) => safeWrite(KEYS.favoriteReciters, ids),

  getFavoriteRecordings: (): FavoriteRecording[] => safeRead(KEYS.favoriteRecordings, []),
  setFavoriteRecordings: (items: FavoriteRecording[]) => safeWrite(KEYS.favoriteRecordings, items),

  getHistory: (): HistoryEntry[] => safeRead(KEYS.history, []),
  setHistory: (items: HistoryEntry[]) => safeWrite(KEYS.history, items.slice(0, 24)),

  getTheme: (): 'light' | 'dark' => {
    const stored = safeRead<'light' | 'dark' | null>(KEYS.theme, null);
    if (stored === 'light' || stored === 'dark') return stored;
    return 'light';
  },
  setTheme: (theme: 'light' | 'dark') => safeWrite(KEYS.theme, theme),

  getShowTranslation: (): boolean => safeRead(KEYS.showTranslation, true),
  setShowTranslation: (val: boolean) => safeWrite(KEYS.showTranslation, val),

  getArabicFontSize: (): number => safeRead(KEYS.arabicFontSize, 32),
  setArabicFontSize: (val: number) => safeWrite(KEYS.arabicFontSize, val),

  getLearnProgress: (): LearnProgress =>
    safeRead<LearnProgress>(KEYS.learnProgress, DEFAULT_LEARN_PROGRESS),
  setLearnProgress: (val: LearnProgress) => safeWrite(KEYS.learnProgress, val),

  getAthkarProgress: (): AthkarProgress => {
    const today = todayDateKey();
    const stored = safeRead<AthkarProgress | null>(KEYS.athkarProgress, null);
    if (!stored) {
      return { dateKey: today, counts: {}, savedNames: [] };
    }
    if (stored.dateKey !== today) {
      return { dateKey: today, counts: {}, savedNames: stored.savedNames || [] };
    }
    return {
      dateKey: today,
      counts: stored.counts || {},
      savedNames: stored.savedNames || [],
    };
  },
  setAthkarProgress: (val: AthkarProgress) => safeWrite(KEYS.athkarProgress, val),
};

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
