import type { ArabicLetter, TajweedLesson, TeacherEditionId, VowelSign } from '../types/quran';

export const TEACHER_RECITERS: {
  id: TeacherEditionId;
  name: string;
  arabicName: string;
  note: string;
}[] = [
  {
    id: 'ar.husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    note: 'Golden standard for clear, measured Tajweed',
  },
  {
    id: 'ar.alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    note: 'Clear tone & steady beginner-friendly cadence',
  },
  {
    id: 'ar.minshawi',
    name: 'Mohammed Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    note: 'Warm, contemplative pacing for memorization',
  },
];

// Al-Fatihah + complete Juz' Amma (Surahs 78–114) organized for learners
export const JUZ_AMMA_GROUPS: {
  id: string;
  title: string;
  description: string;
  surahNumbers: number[];
}[] = [
  {
    id: 'starter',
    title: 'Essential Starting Chapters',
    description:
      'Begin with Al-Fatihah and the concise closing surahs recited frequently in daily prayers.',
    surahNumbers: [1, 114, 113, 112, 111, 110, 109, 108, 107, 106, 105, 104, 103],
  },
  {
    id: 'foundations',
    title: 'Foundations of Juz\' Amma',
    description:
      'Short rhythmic chapters that build breath control, elongation (Madd), and confident recall.',
    surahNumbers: [102, 101, 100, 99, 98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88, 87],
  },
  {
    id: 'complete',
    title: 'Completing Juz\' Amma',
    description:
      'Deeper Meccan chapters from Surah An-Naba to At-Tariq to finish the entire 30th Juz.',
    surahNumbers: [86, 85, 84, 83, 82, 81, 80, 79, 78],
  },
];

export const ALL_JUZ_AMMA_NUMBERS: number[] = JUZ_AMMA_GROUPS.flatMap(
  (g) => g.surahNumbers
);

export const VOWEL_SIGNS: VowelSign[] = [
  {
    id: 'plain',
    label: 'Base Letter',
    arabicName: 'حرف',
    mark: '',
    hint: 'Isolated form',
    suffix: '',
  },
  {
    id: 'fathah',
    label: 'Fathah',
    arabicName: 'فَتْحَة',
    mark: '\u064E',
    hint: 'Short "a" sound above',
    suffix: 'a',
  },
  {
    id: 'kasrah',
    label: 'Kasrah',
    arabicName: 'كَسْرَة',
    mark: '\u0650',
    hint: 'Short "i" sound below',
    suffix: 'i',
  },
  {
    id: 'dammah',
    label: 'Dammah',
    arabicName: 'ضَمَّة',
    mark: '\u064F',
    hint: 'Short "u" sound above',
    suffix: 'u',
  },
  {
    id: 'sukoon',
    label: 'Sukoon',
    arabicName: 'سُكُون',
    mark: '\u0652',
    hint: 'Rest / stop on consonant',
    suffix: '',
  },
  {
    id: 'shaddah',
    label: 'Shaddah',
    arabicName: 'شَدَّة',
    mark: '\u0651\u064E',
    hint: 'Double / emphasize letter',
    suffix: 'a (doubled)',
  },
  {
    id: 'tanween',
    label: 'Tanween',
    arabicName: 'تَنْوِين',
    mark: '\u064B',
    hint: 'Add "-an" ending sound',
    suffix: 'an',
  },
];

export const ARABIC_ALPHABET: ArabicLetter[] = [
  { id: 'alif', glyph: 'ا', name: 'Alif', arabicName: 'أَلِف', sound: 'a', makhraj: 'Empty mouth / throat', exampleWord: 'أَحَدٌ', exampleReading: 'a-ha-dun' },
  { id: 'ba', glyph: 'ب', name: 'Ba', arabicName: 'بَاء', sound: 'b', makhraj: 'Both lips', exampleWord: 'بِسْمِ', exampleReading: 'bis-mi' },
  { id: 'ta', glyph: 'ت', name: 'Ta', arabicName: 'تَاء', sound: 't', makhraj: 'Tongue tip & upper gum', exampleWord: 'تَبَّتْ', exampleReading: 'tab-bat' },
  { id: 'tha', glyph: 'ث', name: 'Tha', arabicName: 'ثَاء', sound: 'th', makhraj: 'Tongue tip & upper teeth', exampleWord: 'ثُمَّ', exampleReading: 'thum-ma' },
  { id: 'jeem', glyph: 'ج', name: 'Jeem', arabicName: 'جِيم', sound: 'j', makhraj: 'Middle of tongue', exampleWord: 'جَمْعًا', exampleReading: 'jam-an' },
  { id: 'ha_soft', glyph: 'ح', name: 'Ha (soft)', arabicName: 'حَاء', sound: 'h', makhraj: 'Middle throat', exampleWord: 'حَمْدُ', exampleReading: 'ham-du' },
  { id: 'kha', glyph: 'خ', name: 'Kha', arabicName: 'خَاء', sound: 'kh', makhraj: 'Upper throat', exampleWord: 'خَلَقَ', exampleReading: 'kha-la-qa' },
  { id: 'dal', glyph: 'د', name: 'Dal', arabicName: 'دَال', sound: 'd', makhraj: 'Tongue tip & upper gum', exampleWord: 'دِينِ', exampleReading: 'dee-ni' },
  { id: 'dhal', glyph: 'ذ', name: 'Dhal', arabicName: 'ذَال', sound: 'dh', makhraj: 'Tongue tip & upper teeth', exampleWord: 'ذَٰلِكَ', exampleReading: 'dhaa-li-ka' },
  { id: 'ra', glyph: 'ر', name: 'Ra', arabicName: 'رَاء', sound: 'r', makhraj: 'Tip of tongue, light roll', exampleWord: 'رَبِّ', exampleReading: 'rab-bi' },
  { id: 'zay', glyph: 'ز', name: 'Zay', arabicName: 'زَاي', sound: 'z', makhraj: 'Tongue tip & lower teeth', exampleWord: 'زُرْتُمُ', exampleReading: 'zur-tu-mu' },
  { id: 'seen', glyph: 'س', name: 'Seen', arabicName: 'سِين', sound: 's', makhraj: 'Tongue tip & lower teeth', exampleWord: 'سُورَة', exampleReading: 'soo-rah' },
  { id: 'sheen', glyph: 'ش', name: 'Sheen', arabicName: 'شِين', sound: 'sh', makhraj: 'Middle of tongue', exampleWord: 'شَمْسِ', exampleReading: 'sham-si' },
  { id: 'sad', glyph: 'ص', name: 'Sad (heavy)', arabicName: 'صَاد', sound: 's', makhraj: 'Heavy tongue tip & teeth', exampleWord: 'صَمَدُ', exampleReading: 'sa-ma-du' },
  { id: 'dad', glyph: 'ض', name: 'Dad (heavy)', arabicName: 'ضَاد', sound: 'd', makhraj: 'Side of tongue & upper molars', exampleWord: 'ضُحَىٰ', exampleReading: 'du-haa' },
  { id: 'tta', glyph: 'ط', name: 'Ta (heavy)', arabicName: 'طَاء', sound: 't', makhraj: 'Heavy tongue tip & gum', exampleWord: 'طَارِقِ', exampleReading: 'taa-ri-qi' },
  { id: 'zza', glyph: 'ظ', name: 'Za (heavy)', arabicName: 'ظَاء', sound: 'z', makhraj: 'Heavy tongue tip & teeth', exampleWord: 'ظَهْرَكَ', exampleReading: 'zah-ra-ka' },
  { id: 'ayn', glyph: 'ع', name: 'Ayn', arabicName: 'عَيْن', sound: 'a', makhraj: 'Deep middle throat', exampleWord: 'عَصْرِ', exampleReading: 'as-ri' },
  { id: 'ghayn', glyph: 'غ', name: 'Ghayn', arabicName: 'غَيْن', sound: 'gh', makhraj: 'Upper throat', exampleWord: 'غَاسِقٍ', exampleReading: 'ghaa-si-qin' },
  { id: 'fa', glyph: 'ف', name: 'Fa', arabicName: 'فَاء', sound: 'f', makhraj: 'Upper teeth & lower lip', exampleWord: 'فَلَقِ', exampleReading: 'fa-la-qi' },
  { id: 'qaf', glyph: 'ق', name: 'Qaf (deep)', arabicName: 'قَاف', sound: 'q', makhraj: 'Back of tongue & soft palate', exampleWord: 'قُلْ', exampleReading: 'qul' },
  { id: 'kaf', glyph: 'ك', name: 'Kaf', arabicName: 'كَاف', sound: 'k', makhraj: 'Back of tongue & palate', exampleWord: 'كَوْثَرَ', exampleReading: 'kaw-tha-ra' },
  { id: 'lam', glyph: 'ل', name: 'Lam', arabicName: 'لَام', sound: 'l', makhraj: 'Front edge of tongue', exampleWord: 'لَيْلِ', exampleReading: 'lay-li' },
  { id: 'meem', glyph: 'م', name: 'Meem', arabicName: 'مِيم', sound: 'm', makhraj: 'Both lips & nasal cavity', exampleWord: 'مَلِكِ', exampleReading: 'ma-li-ki' },
  { id: 'noon', glyph: 'ن', name: 'Noon', arabicName: 'نُون', sound: 'n', makhraj: 'Tongue tip & nasal cavity', exampleWord: 'نَاسِ', exampleReading: 'naa-si' },
  { id: 'ha', glyph: 'ه', name: 'Ha (deep)', arabicName: 'هَاء', sound: 'h', makhraj: 'Lowest part of throat', exampleWord: 'هُوَ', exampleReading: 'hu-wa' },
  { id: 'waw', glyph: 'و', name: 'Waw', arabicName: 'وَاو', sound: 'w', makhraj: 'Rounding both lips', exampleWord: 'وَالْعَصْرِ', exampleReading: 'wal-as-ri' },
  { id: 'ya', glyph: 'ي', name: 'Ya', arabicName: 'يَاء', sound: 'y', makhraj: 'Middle of tongue', exampleWord: 'يَوْمِ', exampleReading: 'yaw-mi' },
];

export const TAJWEED_LESSONS: TajweedLesson[] = [
  {
    id: 'madd',
    title: 'Madd — Elongation',
    arabicTitle: 'الْمَدّ',
    summary:
      'Hold natural long vowels (Alif after Fathah, Waw after Dammah, Ya after Kasrah) for two steady beats. When followed by a Hamzah or Sukoon, extend longer (4–6 beats).',
    letters: 'ا · و · ي',
    exampleArabic: 'إِنَّا أَعْطَيْنَاكَ ٱلْكَوْثَرَ',
    exampleTranslit: 'Innaaa a\'taynaakal kawthar',
    exampleRef: 'Surah Al-Kawthar · 108:1',
    surahNumber: 108,
    exampleAyahNumber: 1,
  },
  {
    id: 'ghunnah',
    title: 'Ghunnah — Nasal Resonance',
    arabicTitle: 'الْغُنَّة',
    summary:
      'Whenever you see Noon or Meem with a Shaddah (نّ or مّ), let a gentle humming sound resonate from the nose for two counts before releasing the next vowel.',
    letters: 'نّ · مّ',
    exampleArabic: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ',
    exampleTranslit: 'Minal jinnati wan-naas',
    exampleRef: 'Surah An-Nas · 114:6',
    surahNumber: 114,
    exampleAyahNumber: 6,
  },
  {
    id: 'qalqalah',
    title: 'Qalqalah — Echoing Bounce',
    arabicTitle: 'الْقَلْقَلَة',
    summary:
      'When any of the five Qalqalah letters carries a Sukoon or appears at the end of a verse where you stop, release it with a light, crisp bouncing echo.',
    letters: 'ق · ط · ب · ج · د',
    exampleArabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ',
    exampleTranslit: 'Qul huwallaahu ahad',
    exampleRef: 'Surah Al-Ikhlas · 112:1',
    surahNumber: 112,
    exampleAyahNumber: 1,
  },
  {
    id: 'idgham',
    title: 'Idgham — Merging Sounds',
    arabicTitle: 'الْإِدْغَام',
    summary:
      'When Noon Sakinah (نْ) or Tanween precedes one of the six letters (ي ر م ل و ن), smoothly merge the "n" sound into the following letter.',
    letters: 'ي · ر · م · ل · و · ن',
    exampleArabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
    exampleTranslit: 'Wa lam yakul lahoo kufuwan ahad',
    exampleRef: 'Surah Al-Ikhlas · 112:4',
    surahNumber: 112,
    exampleAyahNumber: 4,
  },
  {
    id: 'ikhfa',
    title: 'Ikhfa — Gentle Concealment',
    arabicTitle: 'الْإِخْفَاء',
    summary:
      'Before the 15 concealment letters, neither fully pronounce nor completely drop the "n" sound — soften it into a gentle nasal blend while preparing for the next letter.',
    letters: 'ش · س · ق · ف · ك ...',
    exampleArabic: 'مِن شَرِّ مَا خَلَقَ',
    exampleTranslit: 'Min sharri maa khalaq',
    exampleRef: 'Surah Al-Falaq · 113:2',
    surahNumber: 113,
    exampleAyahNumber: 2,
  },
  {
    id: 'waqf',
    title: 'Waqf — Pausing Gracefully',
    arabicTitle: 'الْوَقْف',
    summary:
      'At the end of every ayah, stop calmly with a Sukoon on the final letter instead of pronouncing the short vowel ending (tanween "-an" becomes a soft long "-aa").',
    letters: 'Stop at verse ends',
    exampleArabic: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَٱسْتَغْفِرْهُ',
    exampleTranslit: 'Fasabbih bihamdi rabbika wastaghfirh',
    exampleRef: 'Surah An-Nasr · 110:3',
    surahNumber: 110,
    exampleAyahNumber: 3,
  },
];
