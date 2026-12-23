export interface Moshaf {
  id: number;
  name: string;
  server: string;
  surahTotal: number;
  moshafType: number;
  surahList: number[];
  rewayahCategory: 'hafs' | 'warsh' | 'qaloon' | 'mujawwad' | 'teacher' | 'other';
  styleLabel: string;
}

export interface Reciter {
  id: number;
  name: string;
  arabicName: string;
  letter: string;
  moshafs: Moshaf[];
  featuredRank?: number;
  origin?: string;
  era?: string;
  bio?: string;
}

export interface SurahMeta {
  number: number;
  name: string; // Transliteration e.g. Al-Fatihah
  arabicName: string;
  englishName: string; // Meaning e.g. The Opening
  revelationType: 'Makkan' | 'Madinan';
  ayahCount: number;
  juzStart: number;
}

export interface AyahText {
  numberInSurah: number;
  arabic: string;
  english: string;
  juz: number;
  page: number;
}

export interface SurahContent {
  surahNumber: number;
  ayahs: AyahText[];
}

export interface ActiveTrack {
  reciterId: number;
  reciterName: string;
  reciterArabicName: string;
  moshafId: number;
  moshafName: string;
  surahNumber: number;
  audioUrl: string;
  availableSurahs: number[];
}

export interface FavoriteRecording {
  key: string; // `${reciterId}:${moshafId}:${surahNumber}`
  reciterId: number;
  reciterName: string;
  reciterArabicName: string;
  moshafId: number;
  moshafName: string;
  surahNumber: number;
  audioUrl: string;
  addedAt: number;
}

export interface HistoryEntry {
  key: string;
  reciterId: number;
  reciterName: string;
  reciterArabicName: string;
  moshafId: number;
  moshafName: string;
  surahNumber: number;
  audioUrl: string;
  lastTime: number;
  duration: number;
  updatedAt: number;
}

export type RepeatMode = 'auto' | 'one' | 'off';

export type NavTab = 'reciters' | 'surahs' | 'learn' | 'athkar' | 'listening' | 'favorites';

export type SleepTimerOption = 0 | 15 | 30 | 45 | 60 | -1; // -1 = end of surah

export type TeacherEditionId = 'ar.husary' | 'ar.alafasy' | 'ar.minshawi';

export interface LearnAyah {
  number: number; // global ayah number
  numberInSurah: number;
  arabic: string;
  transliteration: string;
  english: string;
  audioUrl: string;
}

export interface LearnSurahData {
  surahNumber: number;
  teacherEdition: TeacherEditionId;
  ayahs: LearnAyah[];
}

export interface ArabicLetter {
  id: string;
  glyph: string;
  name: string;
  arabicName: string;
  sound: string;
  makhraj: string; // articulation point
  exampleWord: string;
  exampleReading: string;
}

export interface VowelSign {
  id: 'plain' | 'fathah' | 'kasrah' | 'dammah' | 'sukoon' | 'shaddah' | 'tanween';
  label: string;
  arabicName: string;
  mark: string;
  hint: string;
  suffix: string;
}

export interface TajweedLesson {
  id: string;
  title: string;
  arabicTitle: string;
  summary: string;
  letters?: string;
  exampleArabic: string;
  exampleTranslit: string;
  exampleRef: string;
  surahNumber: number;
  exampleAyahNumber: number;
}

export interface LearnProgress {
  learnedSurahs: number[];
  checkedAyahs: Record<number, number[]>; // surahNumber -> numberInSurah[]
  learnedLetters: string[];
}

export type DhikrCategory = 'morning' | 'evening' | 'prayer' | 'daily';

export interface DhikrItem {
  id: string;
  category: DhikrCategory;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  targetCount: number;
  source: string;
  benefit?: string;
  quranAudio?: {
    surahNumber: number;
    ayahNumber: number;
  };
}

export interface AllahName {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export interface AthkarProgress {
  dateKey: string; // YYYY-MM-DD so daily counts reset cleanly each day
  counts: Record<string, number>;
  savedNames: number[];
}
