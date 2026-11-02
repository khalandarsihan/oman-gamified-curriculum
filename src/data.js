// All content comes from the Grade 6 Islamic Studies book, Unit 2 Lesson 6 "الهجرة المباركة" (pp. 89-94).
// Arabic is the main text; English appears only as hover hints (title attributes).

export const LESSON = {
  title: 'الْهِجْرَةُ الْمُبَارَكَةُ',
  titleEn: 'The Blessed Hijra',
};

// Stations along the Prophet's route (green line on the book map, p. 92)
export const STATIONS = [
  { id: 'makkah', ar: 'مَكَّةُ', en: 'Makkah, where the journey starts', icon: '🕋',
    story: 'عَلِمَ كُفَّارُ قُرَيْشٍ بِخُرُوجِ الرَّسُولِ ﷺ مِنْ مَكَّةَ، فَثَارَتْ ثَائِرَتُهُمْ.',
    storyEn: 'The disbelievers of Quraysh learned the Messenger had left Makkah, and their anger rose. (p. 89)' },
  { id: 'cave', ar: 'الْغَارُ', en: 'The cave', icon: '⛰️',
    story: 'كَانَ الرَّسُولُ ﷺ وَأَبُو بَكْرٍ فِي الْغَارِ يَجْلِسَانِ يَتَرَقَّبَانِ.',
    storyEn: 'The Messenger and Abu Bakr were in the cave, sitting and watching. (p. 89)' },
  { id: 'coast', ar: 'طَرِيقُ السَّاحِلِ', en: 'The coast road', icon: '🌊',
    story: 'خَرَجَا مَعَ الدَّلِيلِ عَبْرَ طَرِيقِ السَّاحِلِ، وَهِيَ أَبْعَدُ مِنَ الطَّرِيقِ الْمُعْتَادِ.',
    storyEn: 'They left with the guide along the coast road, farther than the usual road. (p. 89)' },
  { id: 'tent', ar: 'خَيْمَةُ أُمِّ مَعْبَدٍ', en: 'The tent of Umm Ma bad', icon: '⛺',
    story: 'مَرُّوا بِخَيْمَةِ أُمِّ مَعْبَدٍ وَسَأَلُوهَا إِنْ كَانَ عِنْدَهَا طَعَامٌ يَشْتَرُونَهُ.',
    storyEn: 'They passed the tent of Umm Ma bad and asked if she had food to buy. (pp. 89-90)' },
  { id: 'madinah', ar: 'الْمَدِينَةُ', en: 'Madinah (Yathrib)', icon: '🌴',
    story: 'خَرَجَ الْمُسْلِمُونَ لِاسْتِقْبَالِ النَّبِيِّ ﷺ وَهُمْ فِي فَرْحَةٍ غَامِرَةٍ.',
    storyEn: 'The Muslims went out to welcome the Prophet in great joy. (p. 90)' },
];

// Each station has 2 questions. `a` is the index of the correct option.
export const QUESTIONS = [
  // --- Makkah
  { station: 0, ar: 'مَاذَا أَعْلَنَتْ قُرَيْشٌ لِمَنْ يَأْتِي بِالرَّسُولِ ﷺ وَأَبِي بَكْرٍ؟',
    en: 'What did Quraysh announce for whoever brings the Messenger and Abu Bakr?',
    opts: [
      { ar: 'جَائِزَةً كُبْرَى', en: 'a great prize' },
      { ar: 'الْأَمَانَ', en: 'safety' },
      { ar: 'بَيْتًا كَبِيرًا', en: 'a big house' },
      { ar: 'طَعَامًا', en: 'food' },
    ], a: 0, hint: 'Page 89, first paragraph: the prize encouraged people to search.' },
  { station: 0, ar: 'بِمَاذَا اسْتَعَانَتْ قُرَيْشٌ لِتَتَبُّعِ الْآثَارِ؟',
    en: 'What did Quraysh use to follow the tracks?',
    opts: [
      { ar: 'الْخَرِيطَةِ', en: 'the map' },
      { ar: 'قَصَّاصِي الْأَثَرِ', en: 'the trackers' },
      { ar: 'الدَّلِيلِ', en: 'the guide' },
      { ar: 'الْجِمَالِ فَقَطْ', en: 'only camels' },
    ], a: 1, hint: 'Page 89, first paragraph: they used trackers of footprints.' },
  // --- Cave
  { station: 1, ar: 'مَنْ هُوَ صَاحِبُ الرَّسُولِ ﷺ فِي الْآيَةِ؟',
    en: 'Who is the companion of the Messenger in the verse?',
    opts: [
      { ar: 'عُمَرُ بْنُ الْخَطَّابِ', en: 'Umar ibn al-Khattab' },
      { ar: 'عَلِيُّ بْنُ أَبِي طَالِبٍ', en: 'Ali ibn Abi Talib' },
      { ar: 'أَبُو بَكْرٍ الصِّدِّيقُ', en: 'Abu Bakr al-Siddiq' },
      { ar: 'عُثْمَانُ بْنُ عَفَّانَ', en: 'Uthman ibn Affan' },
    ], a: 2, hint: 'Page 93, exercise 2: "when he said to his companion".' },
  { station: 1, ar: 'لِمَاذَا لَمْ تَرَ قُرَيْشٌ الرَّسُولَ ﷺ فِي الْغَارِ؟',
    en: 'Why did Quraysh not see the Messenger in the cave?',
    opts: [
      { ar: 'عِنَايَةُ اللهِ وَلُطْفُهُ', en: 'Allah s care and kindness' },
      { ar: 'كَانَ الْغَارُ بَعِيدًا', en: 'the cave was far' },
      { ar: 'نَامَتْ قُرَيْشٌ', en: 'Quraysh fell asleep' },
      { ar: 'كَانَ اللَّيْلُ', en: 'it was night' },
    ], a: 0, hint: 'Page 89: Allah s care and kindness prevented them from seeing them.' },
  // --- Coast road
  { station: 2, ar: 'لِمَاذَا سَلَكَ الدَّلِيلُ طَرِيقًا غَيْرَ الطَّرِيقِ الْمُعْتَادِ؟',
    en: 'Why did the guide take a road other than the usual one?',
    opts: [
      { ar: 'لِأَنَّهُ أَقْصَرُ', en: 'because it is shorter' },
      { ar: 'حَتَّى لَا تَعْثُرَ قُرَيْشٌ عَلَيْهِمْ', en: 'so that Quraysh would not find them' },
      { ar: 'لِيَجِدُوا الطَّعَامَ', en: 'to find food' },
      { ar: 'لِيَرَاهُمُ النَّاسُ', en: 'so people would see them' },
    ], a: 1, hint: 'Page 89 says it was the farthest road, away from the usual one. See the map on page 92.' },
  { station: 2, ar: 'مَاذَا تَقُولُ الْخَرِيطَةُ: الْخَطُّ الْأَخْضَرُ هُوَ ........',
    en: 'What does the map say: the green line is ...',
    opts: [
      { ar: 'طَرِيقُ الْقَوَافِلِ آنَذَاكَ', en: 'the road of the caravans back then' },
      { ar: 'الطَّرِيقُ الَّذِي سَلَكَهُ الرَّسُولُ ﷺ', en: 'the road the Messenger took' },
      { ar: 'الْبَحْرُ الْأَحْمَرُ', en: 'the Red Sea' },
      { ar: 'حُدُودُ مَكَّةَ', en: 'the borders of Makkah' },
    ], a: 1, hint: 'Page 92, map legend: green = the road the Messenger took, red = the caravans road.' },
  // --- Tent
  { station: 3, ar: 'مَاذَا وَجَدُوا عِنْدَ أُمِّ مَعْبَدٍ؟',
    en: 'What did they find at Umm Ma bad s?',
    opts: [
      { ar: 'طَعَامًا كَثِيرًا', en: 'a lot of food' },
      { ar: 'جَمَلًا قَوِيًّا', en: 'a strong camel' },
      { ar: 'خُبْزًا وَتَمْرًا', en: 'bread and dates' },
      { ar: 'شَاةً هَزِيلَةً', en: 'a weak sheep' },
    ], a: 3, hint: 'Page 90, first line: only a weak sheep.' },
  { station: 3, ar: 'مَاذَا فَعَلَ النَّبِيُّ ﷺ بِالشَّاةِ؟',
    en: 'What did the Prophet do with the sheep?',
    opts: [
      { ar: 'ذَبَحَهَا', en: 'slaughtered it' },
      { ar: 'اسْتَأْذَنَ فِي حَلْبِهَا ثُمَّ حَلَبَهَا', en: 'asked permission to milk it, then milked it' },
      { ar: 'تَرَكَهَا', en: 'left it' },
      { ar: 'اشْتَرَاهَا', en: 'bought it' },
    ], a: 1, hint: 'Page 90: he asked permission to milk it, then milked it.' },
  // --- Madinah
  { station: 4, ar: 'مَاذَا شَعَرَ أَهْلُ الْمَدِينَةِ عِنْدَ وُصُولِ النَّبِيِّ ﷺ؟',
    en: 'How did the people of Madinah feel when the Prophet arrived?',
    opts: [
      { ar: 'غَضَبًا شَدِيدًا', en: 'great anger' },
      { ar: 'خَوْفًا', en: 'fear' },
      { ar: 'فَرْحَةً غَامِرَةً', en: 'overwhelming joy' },
      { ar: 'يَأْسًا', en: 'despair' },
    ], a: 2, hint: 'Page 90: they were in great joy at his blessed arrival.' },
  { station: 4, ar: 'مَا الِاسْمُ الَّذِي أَطْلَقَهُ النَّبِيُّ ﷺ عَلَى يَثْرِبَ؟',
    en: 'What name did the Prophet give to Yathrib?',
    opts: [
      { ar: 'الْمَدِينَةُ', en: 'Madinah' },
      { ar: 'مَكَّةُ', en: 'Makkah' },
      { ar: 'قُبَاءُ', en: 'Quba' },
      { ar: 'جُدَّةُ', en: 'Jeddah' },
    ], a: 0, hint: 'The last line of page 90.' },
];

export const VERSE = {
  ar: '﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾',
  en: 'Do not grieve, indeed Allah is with us. (At-Tawba 9:40)',
};
