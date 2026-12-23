import type { DhikrCategory, DhikrItem } from '../types/quran';

export const DHIKR_CATEGORIES: { id: DhikrCategory; label: string; arabicLabel: string }[] = [
  { id: 'morning', label: 'Morning', arabicLabel: 'أذكار الصباح' },
  { id: 'evening', label: 'Evening', arabicLabel: 'أذكار المساء' },
  { id: 'prayer', label: 'After Prayer', arabicLabel: 'أذكار بعد الصلاة' },
  { id: 'daily', label: 'Sleep & Daily', arabicLabel: 'أذكار اليوم والنوم' },
];

export const ATHKAR_LIST: DhikrItem[] = [
  // Morning (Adhkar as-Sabah)
  {
    id: 'morning-kursi',
    category: 'morning',
    title: 'Ayat al-Kursi',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration:
      'Allahu la ilaha illa huwal-hayyul-qayyum. La ta\'khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ard...',
    translation:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.',
    targetCount: 1,
    source: 'Surah Al-Baqarah · 2:255',
    benefit: 'Protection throughout the day until evening.',
    quranAudio: { surahNumber: 2, ayahNumber: 255 },
  },
  {
    id: 'morning-ikhlas',
    category: 'morning',
    title: 'Surah Al-Ikhlas',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Qul huwallahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakun lahu kufuwan ahad.',
    translation:
      'Say, "He is Allah, the One; Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent."',
    targetCount: 3,
    source: 'Surah Al-Ikhlas · 112',
    benefit: 'Recited three times with Al-Falaq and An-Nas for sufficiency from all harm.',
  },
  {
    id: 'morning-sayyid',
    category: 'morning',
    title: 'Sayyid al-Istighfar',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration:
      'Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana \'abduk, wa ana \'ala \'ahdika wa wa\'dika mastata\'t, a\'udhu bika min sharri ma sana\'t, abu\'u laka bini\'matika \'alayya wa abu\'u bidhanbi faghfir li fa-innahu la yaghfirudh-dhunuba illa ant.',
    translation:
      'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant as best I can. I seek refuge in You from the evil of what I have done. Forgive me, for none forgives sins except You.',
    targetCount: 1,
    source: 'Sahih al-Bukhari',
    benefit: 'The master supplication for seeking forgiveness.',
  },
  {
    id: 'morning-asbahna',
    category: 'morning',
    title: 'Entering the Morning',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'Asbahna wa asbahal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir.',
    translation:
      'We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    targetCount: 1,
    source: 'Sahih Muslim',
  },
  {
    id: 'morning-bismillah',
    category: 'morning',
    title: 'Protection in the Name of Allah',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismillahilladhi la yadurru ma\'asmihi shay\'un fil-ardi wa la fis-sama\'i wa huwas-sami\'ul-\'alim.',
    translation:
      'In the Name of Allah, with whose Name nothing can cause harm on earth or in heaven, and He is the All-Hearing, the All-Knowing.',
    targetCount: 3,
    source: 'Abu Dawud & at-Tirmidhi',
  },
  {
    id: 'morning-raditu',
    category: 'morning',
    title: 'Contentment with Faith',
    arabic:
      'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration:
      'Raditu billahi rabba, wa bil-islami dina, wa bi-Muhammadin sallallahu \'alayhi wa sallama nabiyya.',
    translation:
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace be upon him) as my Prophet.',
    targetCount: 3,
    source: 'Abu Dawud & at-Tirmidhi',
  },
  {
    id: 'morning-hasbiya',
    category: 'morning',
    title: 'Allah Is Sufficient for Me',
    arabic:
      'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration:
      'Hasbiyallahu la ilaha illa huwa \'alayhi tawakkaltu wa huwa rabbul-\'arshil-\'azim.',
    translation:
      'Allah is sufficient for me; there is no deity except Him. Upon Him I rely, and He is the Lord of the Mighty Throne.',
    targetCount: 7,
    source: 'Surah At-Tawbah · 9:129',
  },
  {
    id: 'morning-tasbih',
    category: 'morning',
    title: 'SubhanAllahi wa Bihamdih',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subhanallahi wa bihamdih.',
    translation: 'Glory be to Allah and praise Him.',
    targetCount: 100,
    source: 'Sahih Muslim',
  },

  // Evening (Adhkar al-Masa)
  {
    id: 'evening-kursi',
    category: 'evening',
    title: 'Ayat al-Kursi',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration:
      'Allahu la ilaha illa huwal-hayyul-qayyum. La ta\'khudhuhu sinatun wa la nawm...',
    translation:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence.',
    targetCount: 1,
    source: 'Surah Al-Baqarah · 2:255',
    benefit: 'Protection throughout the night until morning.',
    quranAudio: { surahNumber: 2, ayahNumber: 255 },
  },
  {
    id: 'evening-amsayna',
    category: 'evening',
    title: 'Entering the Evening',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'Amsayna wa amsal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir.',
    translation:
      'We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner.',
    targetCount: 1,
    source: 'Sahih Muslim',
  },
  {
    id: 'evening-bika',
    category: 'evening',
    title: 'Entrusting the Night to Allah',
    arabic:
      'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    transliteration:
      'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir.',
    translation:
      'O Allah, by You we enter the evening, by You we enter the morning, by You we live, by You we die, and to You is the final return.',
    targetCount: 1,
    source: 'At-Tirmidhi',
  },
  {
    id: 'evening-kalimat',
    category: 'evening',
    title: 'Refuge in the Perfect Words',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A\'udhu bikalimatillahit-tammati min sharri ma khalaq.',
    translation:
      'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    targetCount: 3,
    source: 'Sahih Muslim',
  },
  {
    id: 'evening-afiyah',
    category: 'evening',
    title: 'Asking for Well-Being',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    transliteration: 'Allahumma inni as\'alukal-\'afwa wal-\'afiyata fid-dunya wal-akhirah.',
    translation:
      'O Allah, I ask You for pardon and well-being in this world and in the Hereafter.',
    targetCount: 1,
    source: 'Abu Dawud & Ibn Majah',
  },
  {
    id: 'evening-tasbih',
    category: 'evening',
    title: 'SubhanAllahi wa Bihamdih',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subhanallahi wa bihamdih.',
    translation: 'Glory be to Allah and praise Him.',
    targetCount: 100,
    source: 'Sahih Muslim',
  },

  // After Prayer (Adhkar ba'd as-Salah)
  {
    id: 'prayer-istighfar',
    category: 'prayer',
    title: 'Seeking Forgiveness',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullah.',
    translation: 'I seek the forgiveness of Allah.',
    targetCount: 3,
    source: 'Sahih Muslim',
  },
  {
    id: 'prayer-salam',
    category: 'prayer',
    title: 'Source of Peace',
    arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration:
      'Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram.',
    translation:
      'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honor.',
    targetCount: 1,
    source: 'Sahih Muslim',
  },
  {
    id: 'prayer-subhanallah',
    category: 'prayer',
    title: 'Tasbeeh — Glory to Allah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah.',
    translation: 'Glory be to Allah.',
    targetCount: 33,
    source: 'Sahih Muslim',
  },
  {
    id: 'prayer-alhamdulillah',
    category: 'prayer',
    title: 'Tahmeed — Praise to Allah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah.',
    translation: 'All praise is due to Allah.',
    targetCount: 33,
    source: 'Sahih Muslim',
  },
  {
    id: 'prayer-allahuakbar',
    category: 'prayer',
    title: 'Takbeer — Allah Is the Greatest',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar.',
    translation: 'Allah is the Greatest.',
    targetCount: 34,
    source: 'Sahih Muslim',
  },
  {
    id: 'prayer-tahlil',
    category: 'prayer',
    title: 'Closing Declaration',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir.',
    translation:
      'None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    targetCount: 1,
    source: 'Sahih Muslim',
  },

  // Sleep & Daily
  {
    id: 'daily-waking',
    category: 'daily',
    title: 'Upon Waking Up',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration: 'Alhamdulillahilladhi ahyana ba\'da ma amatana wa ilayhin-nushur.',
    translation:
      'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    targetCount: 1,
    source: 'Sahih al-Bukhari',
  },
  {
    id: 'daily-sleep',
    category: 'daily',
    title: 'Before Sleeping',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    translation: 'In Your Name, O Allah, I die and I live.',
    targetCount: 1,
    source: 'Sahih al-Bukhari',
  },
  {
    id: 'daily-salawat',
    category: 'daily',
    title: 'Blessings upon the Prophet ﷺ',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ',
    transliteration: 'Allahumma salli wa sallim \'ala nabiyyina Muhammad.',
    translation: 'O Allah, send peace and blessings upon our Prophet Muhammad.',
    targetCount: 10,
    source: 'At-Tabarani',
  },
  {
    id: 'daily-leaving',
    category: 'daily',
    title: 'Leaving the Home',
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'Bismillah, tawakkaltu \'alallah, wa la hawla wa la quwwata illa billah.',
    translation:
      'In the Name of Allah, I place my trust in Allah, and there is no power nor strength except with Allah.',
    targetCount: 1,
    source: 'Abu Dawud & at-Tirmidhi',
  },
  {
    id: 'daily-yunus',
    category: 'daily',
    title: 'Supplication of Prophet Yunus',
    arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin.',
    translation:
      'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    targetCount: 3,
    source: 'Surah Al-Anbiya · 21:87',
    quranAudio: { surahNumber: 21, ayahNumber: 87 },
  },
];
