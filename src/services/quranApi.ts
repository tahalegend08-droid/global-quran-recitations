import type {
  LearnAyah,
  LearnSurahData,
  Moshaf,
  Reciter,
  SurahContent,
  TeacherEditionId,
} from '../types/quran';

interface RawMoshaf {
  id: number;
  name: string;
  server: string;
  surah_total: number;
  moshaf_type: number;
  surah_list: string;
}

interface RawReciter {
  id: number;
  name: string;
  letter: string;
  moshaf: RawMoshaf[];
}

interface CuratedMeta {
  match: string[];
  rank: number;
  origin: string;
  era: string;
  bio: string;
}

const CURATED_MASTERS: CuratedMeta[] = [
  {
    match: ['abdulbasit', 'abdul basit'],
    rank: 1,
    origin: 'Egypt',
    era: '1927–1988',
    bio: 'Revered for extraordinary breath control and soaring melodic mastery across both Murattal and Mujawwad recordings.',
  },
  {
    match: ['mishary', 'alafasy'],
    rank: 2,
    origin: 'Kuwait',
    era: 'Grand Mosque of Kuwait',
    bio: 'Celebrated worldwide for his clear, deeply moving tone and measured cadence suited for daily listening and reflection.',
  },
  {
    match: ['al-husary', 'al-hussary', 'husary'],
    rank: 3,
    origin: 'Egypt',
    era: '1917–1980',
    bio: 'The golden standard of precise Tajweed, preserving multiple classical narrations including Hafs, Warsh, and Qaloon.',
  },
  {
    match: ['minshawi'],
    rank: 4,
    origin: 'Egypt',
    era: '1920–1969',
    bio: 'Beloved for his humble, tearful resonance and deeply spiritual delivery that moves hearts across generations.',
  },
  {
    match: ['al-sudais', 'sudais'],
    rank: 5,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Recognized immediately across the globe for his commanding, unmistakable voice in Makkah.',
  },
  {
    match: ['al-muaiqly', 'muaiqly', 'maher'],
    rank: 6,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Praised for his composed, serene pacing and radiant clarity in the sacred precincts of Makkah.',
  },
  {
    match: ['al-dosari', 'yasser al-dosari', 'dosari'],
    rank: 7,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Known for emotionally resonant, dynamic recitations that bring vivid reflection to each verse.',
  },
  {
    match: ['al-shuraim', 'shuraim'],
    rank: 8,
    origin: 'Saudi Arabia',
    era: 'Masjid al-Haram',
    bio: 'Distinguished by steady eloquence and poetic emphasis across decades of Taraweeh recordings.',
  },
  {
    match: ['al-ghamdi', 'ghamdi'],
    rank: 9,
    origin: 'Saudi Arabia',
    era: 'Al-Masjid an-Nabawi',
    bio: 'Warm, even-tempered recitation cherished for calm study, memorization, and peaceful evening listening.',
  },
  {
    match: ['al-qatami', 'qatami'],
    rank: 10,
    origin: 'Saudi Arabia',
    era: 'Riyadh',
    bio: 'Acclaimed for a rich, deeply contemplative vocal texture filled with gentle reverence.',
  },
  {
    match: ['ali jaber'],
    rank: 11,
    origin: 'Saudi Arabia',
    era: '1953–2005 · Masjid al-Haram',
    bio: 'Historic Imam of Makkah whose austere, majestic style remains treasured throughout the Muslim world.',
  },
  {
    match: ['al-shatri', 'shatri'],
    rank: 12,
    origin: 'Saudi Arabia',
    era: 'Jeddah',
    bio: 'Intimate, heartfelt intonation that invites stillness and deep focus during long listening sessions.',
  },
  {
    match: ['idris abkar'],
    rank: 13,
    origin: 'Saudi Arabia',
    era: 'Jeddah',
    bio: 'Remarkable melodic sensitivity and crisp articulation beloved by listeners across continents.',
  },
  {
    match: ['mustafa ismail'],
    rank: 14,
    origin: 'Egypt',
    era: '1905–1978',
    bio: 'Pioneering master of classical Arabic maqamat with unmatched improvisational beauty.',
  },
  {
    match: ['al-ajmi', 'al-ajamy', 'ajmi'],
    rank: 15,
    origin: 'Saudi Arabia',
    era: 'Khobar',
    bio: 'Expressive, resonant voice widely cherished for clear articulation and devotion.',
  },
  {
    match: ['bandar baleela', 'baleela'],
    rank: 16,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Crisp, majestic recitation marked by graceful pauses and unwavering poise.',
  },
  {
    match: ['fares abbad'],
    rank: 17,
    origin: 'Yemen',
    era: 'Sana\'a',
    bio: 'Fluid, melodious reading with unmistakable warmth and soulful phrasing.',
  },
  {
    match: ['al-rifai', 'hani ar-rifai', 'rifai'],
    rank: 18,
    origin: 'Saudi Arabia',
    era: 'Jeddah',
    bio: 'Tender, contemplative vocal presence celebrated for late-night prayer recitations.',
  },
  {
    match: ['khalid al-jalil', 'jalil'],
    rank: 19,
    origin: 'Saudi Arabia',
    era: 'Riyadh',
    bio: 'Distinctive hushed reverence and expansive breath that evokes deep awe.',
  },
  {
    match: ['al-juhany', 'juhany', 'johany'],
    rank: 20,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Deep, poised Hijazi cadence echoing timeless traditions of the Grand Mosque.',
  },
  {
    match: ['salah bukhatir', 'bukhatir'],
    rank: 21,
    origin: 'United Arab Emirates',
    era: 'Sharjah',
    bio: 'Crystal-clear, gentle articulation favored by students and families worldwide.',
  },
  {
    match: ['muhammad jibril', 'jibril'],
    rank: 22,
    origin: 'Egypt',
    era: 'Cairo',
    bio: 'Renowned across Cairo and beyond for luminous spiritual energy and moving supplications.',
  },
  {
    match: ['omar al-qazabri', 'qazabri'],
    rank: 23,
    origin: 'Morocco',
    era: 'Hassan II Mosque',
    bio: 'Master of the Warsh narration, uniting Maghribi melody with extraordinary power.',
  },
  {
    match: ['hazza al-balushi', 'balushi'],
    rank: 24,
    origin: 'Oman',
    era: 'Muscat',
    bio: 'Quiet, airy tranquility cherished by younger generations for calm reflection.',
  },
];

// Curated verified fallback records in case the directory endpoint is temporarily unreachable
const FALLBACK_RECITERS: Reciter[] = [
  {
    id: 53,
    name: 'Abdulbasit Abdulsamad',
    arabicName: 'عبد الباسط عبد الصمد',
    letter: 'A',
    featuredRank: 1,
    origin: 'Egypt',
    era: '1927–1988',
    bio: 'Revered for extraordinary breath control and soaring melodic mastery across both Murattal and Mujawwad recordings.',
    moshafs: [
      {
        id: 531,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server7.mp3quran.net/basit/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
      {
        id: 532,
        name: 'Rewayat Hafs A\'n Assem - Almusshaf Al Mojawwad',
        server: 'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/',
        surahTotal: 114,
        moshafType: 12,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'mujawwad',
        styleLabel: 'Hafs · Mujawwad',
      },
    ],
  },
  {
    id: 123,
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    letter: 'M',
    featuredRank: 2,
    origin: 'Kuwait',
    era: 'Grand Mosque of Kuwait',
    bio: 'Celebrated worldwide for his clear, deeply moving tone and measured cadence suited for daily listening and reflection.',
    moshafs: [
      {
        id: 1231,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server8.mp3quran.net/afs/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
  {
    id: 118,
    name: 'Mahmoud Khalil Al-Hussary',
    arabicName: 'محمود خليل الحصري',
    letter: 'M',
    featuredRank: 3,
    origin: 'Egypt',
    era: '1917–1980',
    bio: 'The golden standard of precise Tajweed, preserving multiple classical narrations including Hafs, Warsh, and Qaloon.',
    moshafs: [
      {
        id: 1181,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server13.mp3quran.net/husr/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
      {
        id: 1182,
        name: 'Rewayat Hafs A\'n Assem - Almusshaf Al Mojawwad',
        server: 'https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad/',
        surahTotal: 114,
        moshafType: 12,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'mujawwad',
        styleLabel: 'Hafs · Mujawwad',
      },
    ],
  },
  {
    id: 112,
    name: 'Mohammed Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    letter: 'M',
    featuredRank: 4,
    origin: 'Egypt',
    era: '1920–1969',
    bio: 'Beloved for his humble, tearful resonance and deeply spiritual delivery that moves hearts across generations.',
    moshafs: [
      {
        id: 1121,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server10.mp3quran.net/minsh/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
      {
        id: 1122,
        name: 'Rewayat Hafs A\'n Assem - Almusshaf Al Mojawwad',
        server: 'https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/',
        surahTotal: 114,
        moshafType: 12,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'mujawwad',
        styleLabel: 'Hafs · Mujawwad',
      },
    ],
  },
  {
    id: 54,
    name: 'Abdurrahman Al-Sudais',
    arabicName: 'عبد الرحمن السديس',
    letter: 'A',
    featuredRank: 5,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Recognized immediately across the globe for his commanding, unmistakable voice in Makkah.',
    moshafs: [
      {
        id: 541,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server11.mp3quran.net/sds/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
  {
    id: 102,
    name: 'Maher Al Meaqli',
    arabicName: 'ماهر المعيقلي',
    letter: 'M',
    featuredRank: 6,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Praised for his composed, serene pacing and radiant clarity in the sacred precincts of Makkah.',
    moshafs: [
      {
        id: 1021,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server12.mp3quran.net/maher/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
  {
    id: 92,
    name: 'Yasser Al-Dosari',
    arabicName: 'ياسر الدوسري',
    letter: 'Y',
    featuredRank: 7,
    origin: 'Saudi Arabia',
    era: 'Imam of Masjid al-Haram',
    bio: 'Known for emotionally resonant, dynamic recitations that bring vivid reflection to each verse.',
    moshafs: [
      {
        id: 921,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server11.mp3quran.net/yasser/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
  {
    id: 31,
    name: 'Saud Al-Shuraim',
    arabicName: 'سعود الشريم',
    letter: 'S',
    featuredRank: 8,
    origin: 'Saudi Arabia',
    era: 'Masjid al-Haram',
    bio: 'Distinguished by steady eloquence and poetic emphasis across decades of Taraweeh recordings.',
    moshafs: [
      {
        id: 311,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server7.mp3quran.net/shur/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
  {
    id: 30,
    name: 'Saad Al-Ghamdi',
    arabicName: 'سعد الغامدي',
    letter: 'S',
    featuredRank: 9,
    origin: 'Saudi Arabia',
    era: 'Al-Masjid an-Nabawi',
    bio: 'Warm, even-tempered recitation cherished for calm study, memorization, and peaceful evening listening.',
    moshafs: [
      {
        id: 301,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server7.mp3quran.net/s_gmd/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
  {
    id: 40,
    name: 'Nasser Alqatami',
    arabicName: 'ناصر القطامي',
    letter: 'N',
    featuredRank: 10,
    origin: 'Saudi Arabia',
    era: 'Riyadh',
    bio: 'Acclaimed for a rich, deeply contemplative vocal texture filled with gentle reverence.',
    moshafs: [
      {
        id: 401,
        name: 'Rewayat Hafs A\'n Assem - Murattal',
        server: 'https://server6.mp3quran.net/qtm/',
        surahTotal: 114,
        moshafType: 11,
        surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        rewayahCategory: 'hafs',
        styleLabel: 'Hafs · Murattal',
      },
    ],
  },
];

function classifyMoshaf(name: string): { category: Moshaf['rewayahCategory']; styleLabel: string } {
  const lower = name.toLowerCase();
  if (lower.includes('muallim') || lower.includes('teacher') || lower.includes('moallem')) {
    return { category: 'teacher', styleLabel: 'Teacher · Muallim' };
  }
  if (lower.includes('mojawwad') || lower.includes('mujawwad')) {
    return { category: 'mujawwad', styleLabel: 'Hafs · Mujawwad' };
  }
  if (lower.includes('warsh')) {
    return { category: 'warsh', styleLabel: 'Warsh an Nafi' };
  }
  if (lower.includes('qaloon') || lower.includes('qalon')) {
    return { category: 'qaloon', styleLabel: 'Qaloon an Nafi' };
  }
  if (lower.includes('hafs')) {
    return { category: 'hafs', styleLabel: 'Hafs · Murattal' };
  }
  const cleaned = name
    .replace(/^Rewayat\s+/i, '')
    .replace(/\s*-\s*Murattal/i, ' · Murattal')
    .trim();
  return { category: 'other', styleLabel: cleaned || 'Classical' };
}

function normalizeServer(server: string): string {
  const secure = server.replace(/^http:\/\//i, 'https://');
  return secure.endsWith('/') ? secure : `${secure}/`;
}

export function buildAudioUrl(server: string, surahNumber: number): string {
  const padded = String(surahNumber).padStart(3, '0');
  return `${normalizeServer(server)}${padded}.mp3`;
}

function parseSurahList(raw: string): number[] {
  return raw
    .split(',')
    .map((part) => parseInt(part.trim(), 10))
    .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 114)
    .sort((a, b) => a - b);
}

function findCuratedMeta(englishName: string): CuratedMeta | undefined {
  const lower = englishName.toLowerCase();
  return CURATED_MASTERS.find((entry) => entry.match.some((m) => lower.includes(m)));
}

let recitersCache: Reciter[] | null = null;
const surahContentCache = new Map<number, SurahContent>();

export async function fetchAllReciters(): Promise<{ reciters: Reciter[]; isFallback: boolean }> {
  if (recitersCache) {
    return { reciters: recitersCache, isFallback: false };
  }

  try {
    const [enRes, arRes] = await Promise.all([
      fetch('https://www.mp3quran.net/api/v3/reciters?language=en'),
      fetch('https://www.mp3quran.net/api/v3/reciters?language=ar').catch(() => null),
    ]);

    if (!enRes.ok) {
      throw new Error(`Reciters API failed: ${enRes.status}`);
    }

    const enData = (await enRes.json()) as { reciters: RawReciter[] };
    const arMap = new Map<number, string>();

    if (arRes && arRes.ok) {
      const arData = (await arRes.json()) as { reciters: RawReciter[] };
      for (const r of arData.reciters || []) {
        arMap.set(r.id, r.name);
      }
    }

    const mapped: Reciter[] = [];
    for (const raw of enData.reciters || []) {
      const moshafs: Moshaf[] = (raw.moshaf || [])
        .map((m) => {
          const surahList = parseSurahList(m.surah_list || '');
          const { category, styleLabel } = classifyMoshaf(m.name || '');
          return {
            id: m.id,
            name: m.name || 'Hafs A\'n Assem - Murattal',
            server: normalizeServer(m.server || ''),
            surahTotal: surahList.length || m.surah_total || 0,
            moshafType: m.moshaf_type,
            surahList,
            rewayahCategory: category,
            styleLabel,
          };
        })
        .filter((m) => m.server && m.surahList.length > 0);

      if (moshafs.length === 0) continue;

      const meta = findCuratedMeta(raw.name);
      mapped.push({
        id: raw.id,
        name: raw.name.trim(),
        arabicName: arMap.get(raw.id) || raw.name.trim(),
        letter: (raw.letter || raw.name.charAt(0) || 'A').toUpperCase(),
        moshafs: moshafs.sort((a, b) => b.surahTotal - a.surahTotal),
        featuredRank: meta?.rank,
        origin: meta?.origin,
        era: meta?.era,
        bio: meta?.bio,
      });
    }

    // Sort: curated masters first by rank, then reciters with complete 114 surahs, then alphabetically
    mapped.sort((a, b) => {
      const rankA = a.featuredRank ?? 9999;
      const rankB = b.featuredRank ?? 9999;
      if (rankA !== rankB) return rankA - rankB;
      const fullA = a.moshafs[0]?.surahTotal === 114 ? 0 : 1;
      const fullB = b.moshafs[0]?.surahTotal === 114 ? 0 : 1;
      if (fullA !== fullB) return fullA - fullB;
      return a.name.localeCompare(b.name);
    });

    if (mapped.length === 0) {
      return { reciters: FALLBACK_RECITERS, isFallback: true };
    }

    recitersCache = mapped;
    return { reciters: mapped, isFallback: false };
  } catch {
    return { reciters: FALLBACK_RECITERS, isFallback: true };
  }
}

export async function fetchSurahText(surahNumber: number): Promise<SurahContent> {
  const cached = surahContentCache.get(surahNumber);
  if (cached) return cached;

  const res = await fetch(
    `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.sahih`
  );
  if (!res.ok) {
    throw new Error(`Surah text request failed (${res.status})`);
  }

  const json = await res.json();
  const editions = json?.data;
  if (!Array.isArray(editions) || editions.length < 2) {
    throw new Error('Unexpected surah response format');
  }

  const arabicEdition = editions[0];
  const englishEdition = editions[1];

  const ayahs = (arabicEdition.ayahs || []).map(
    (
      ayah: { numberInSurah: number; text: string; juz: number; page: number },
      idx: number
    ) => {
      let cleanArabic = ayah.text || '';
      // Remove duplicate Bismillah prefix on ayah 1 for surahs 2..114 (except At-Tawbah #9)
      if (surahNumber !== 1 && surahNumber !== 9 && ayah.numberInSurah === 1) {
        cleanArabic = cleanArabic
          .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/u, '')
          .trim();
      }
      return {
        numberInSurah: ayah.numberInSurah,
        arabic: cleanArabic,
        english: englishEdition.ayahs?.[idx]?.text || '',
        juz: ayah.juz,
        page: ayah.page,
      };
    }
  );

  const result: SurahContent = { surahNumber, ayahs };
  surahContentCache.set(surahNumber, result);
  return result;
}

const learnSurahCache = new Map<string, LearnSurahData>();

export async function fetchLearnSurahData(
  surahNumber: number,
  teacherEdition: TeacherEditionId
): Promise<LearnSurahData> {
  const cacheKey = `${surahNumber}:${teacherEdition}`;
  const cached = learnSurahCache.get(cacheKey);
  if (cached) return cached;

  const res = await fetch(
    `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.transliteration,en.sahih,${teacherEdition}`
  );
  if (!res.ok) {
    throw new Error(`Learning edition request failed (${res.status})`);
  }

  const json = await res.json();
  const editions = json?.data;
  if (!Array.isArray(editions) || editions.length < 4) {
    throw new Error('Unexpected learning edition response format');
  }

  const arabicEd = editions[0];
  const translitEd = editions[1];
  const englishEd = editions[2];
  const audioEd = editions[3];

  const ayahs: LearnAyah[] = (arabicEd.ayahs || []).map(
    (ayah: { number: number; numberInSurah: number; text: string }, idx: number) => {
      let cleanArabic = ayah.text || '';
      if (surahNumber !== 1 && surahNumber !== 9 && ayah.numberInSurah === 1) {
        cleanArabic = cleanArabic
          .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/u, '')
          .trim();
      }
      const rawAudio: string =
        audioEd.ayahs?.[idx]?.audio ||
        audioEd.ayahs?.[idx]?.audioSecondary?.[0] ||
        '';
      return {
        number: ayah.number,
        numberInSurah: ayah.numberInSurah,
        arabic: cleanArabic,
        transliteration: translitEd.ayahs?.[idx]?.text || '',
        english: englishEd.ayahs?.[idx]?.text || '',
        audioUrl: rawAudio.replace(/^http:\/\//i, 'https://'),
      };
    }
  );

  const result: LearnSurahData = { surahNumber, teacherEdition, ayahs };
  learnSurahCache.set(cacheKey, result);
  return result;
}

const ayahAudioCache = new Map<string, string>();

export async function fetchAyahAudioUrl(
  surahNumber: number,
  ayahNumber: number,
  edition: TeacherEditionId = 'ar.husary'
): Promise<string> {
  const key = `${surahNumber}:${ayahNumber}:${edition}`;
  const cached = ayahAudioCache.get(key);
  if (cached) return cached;

  const res = await fetch(
    `https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}/${edition}`
  );
  if (!res.ok) {
    throw new Error(`Could not load verse audio (${res.status})`);
  }
  const json = await res.json();
  const raw: string =
    json?.data?.audio || json?.data?.audioSecondary?.[0] || '';
  if (!raw) {
    throw new Error('No audio URL found for this verse.');
  }
  const secure = raw.replace(/^http:\/\//i, 'https://');
  ayahAudioCache.set(key, secure);
  return secure;
}


