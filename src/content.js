// Content for the textbook-activity games and sentence games. Source: book pp. 89-94 and the teacher's guide answers (pp. 108-111).
// Arabic from the book keeps its vowels. Guide sample answers are printed without vowels in the guide, and are kept that way.
// English translations are DRAFTS for the teacher to approve.

// ---------- Story Builder: put the events in order (book pp. 89-90) ----------
export const STORY_ROUNDS = [
  { title: 'مِنْ مَكَّةَ إِلَى الْغَارِ', en: 'From Makkah to the cave', events: [
    { ar: 'عَلِمَ كُفَّارُ قُرَيْشٍ بِخُرُوجِ الرَّسُولِ ﷺ مِنْ مَكَّةَ.', en: 'The disbelievers of Quraysh learned the Messenger had left Makkah.' },
    { ar: 'أَحْكَمُوا الْمُرَاقَبَةَ عَلَى كُلِّ الْمَدَاخِلِ وَالْمَخَارِجِ.', en: 'They tightened the watch on every entrance and exit.' },
    { ar: 'أَعْلَنُوا عَنْ جَائِزَةٍ كُبْرَى لِمَنْ يَأْتِي بِهِمَا.', en: 'They announced a great prize for whoever brings them.' },
    { ar: 'جَلَسَ الرَّسُولُ ﷺ وَأَبُو بَكْرٍ فِي الْغَارِ يَتَرَقَّبَانِ.', en: 'The Messenger and Abu Bakr sat in the cave, watching.' },
  ] },
  { title: 'مِنَ الْغَارِ إِلَى الْمَدِينَةِ', en: 'From the cave to Madinah', events: [
    { ar: 'خَرَجَ الرَّسُولُ ﷺ وَصَاحِبُهُ مِنَ الْغَارِ مَعَ الدَّلِيلِ.', en: 'The Messenger and his companion left the cave with the guide.' },
    { ar: 'مَرُّوا بِخَيْمَةِ أُمِّ مَعْبَدٍ وَسَأَلُوهَا عَنِ الطَّعَامِ.', en: 'They passed Umm Ma bad s tent and asked her about food.' },
    { ar: 'وَصَلَ خَبَرُ خُرُوجِهِ ﷺ إِلَى مُسْلِمِي يَثْرِبَ.', en: 'The news of his leaving reached the Muslims of Yathrib.' },
    { ar: 'خَرَجَ الْمُسْلِمُونَ لِاسْتِقْبَالِ النَّبِيِّ ﷺ بِفَرْحَةٍ غَامِرَةٍ.', en: 'The Muslims went out to welcome the Prophet in great joy.' },
    { ar: 'أَطْلَقَ النَّبِيُّ ﷺ عَلَى يَثْرِبَ اسْمَ الْمَدِينَةِ.', en: 'The Prophet gave Yathrib the name Madinah.' },
  ] },
];

// ---------- Verse Builder: Surat at-Tawba 9:40, copied from book p. 91 ----------
export const VERSE_FULL = 'إِلَّا تَنصُرُوهُ فَقَدْ نَصَرَهُ اللَّهُ إِذْ أَخْرَجَهُ الَّذِينَ كَفَرُوا ثَانِيَ اثْنَيْنِ إِذْ هُمَا فِي الْغَارِ إِذْ يَقُولُ لِصَاحِبِهِ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا فَأَنزَلَ اللَّهُ سَكِينَتَهُ عَلَيْهِ وَأَيَّدَهُ بِجُنُودٍ لَّمْ تَرَوْهَا وَجَعَلَ كَلِمَةَ الَّذِينَ كَفَرُوا السُّفْلَىٰ وَكَلِمَةُ اللَّهِ هِيَ الْعُلْيَا وَاللَّهُ عَزِيزٌ حَكِيمٌ';
export const VERSE_CHUNKS = [
  { ar: 'إِلَّا تَنصُرُوهُ فَقَدْ نَصَرَهُ اللَّهُ', en: 'If you do not support him, Allah has already supported him' },
  { ar: 'إِذْ أَخْرَجَهُ الَّذِينَ كَفَرُوا ثَانِيَ اثْنَيْنِ', en: 'when those who disbelieved drove him out, one of two' },
  { ar: 'إِذْ هُمَا فِي الْغَارِ', en: 'when the two were in the cave' },
  { ar: 'إِذْ يَقُولُ لِصَاحِبِهِ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا', en: 'when he said to his companion, do not grieve, Allah is with us' },
  { ar: 'فَأَنزَلَ اللَّهُ سَكِينَتَهُ عَلَيْهِ وَأَيَّدَهُ بِجُنُودٍ لَّمْ تَرَوْهَا', en: 'so Allah sent down His calm upon him and supported him with soldiers you did not see' },
  { ar: 'وَجَعَلَ كَلِمَةَ الَّذِينَ كَفَرُوا السُّفْلَىٰ', en: 'and made the word of those who disbelieved the lowest' },
  { ar: 'وَكَلِمَةُ اللَّهِ هِيَ الْعُلْيَا وَاللَّهُ عَزِيزٌ حَكِيمٌ', en: 'and the word of Allah is the highest, and Allah is Mighty, Wise' },
];
export const VERSE_WORDS = {
  ar: ['لَا', 'تَحْزَنْ', 'إِنَّ', 'اللَّهَ', 'مَعَنَا'],
  hints: { 'لَا': 'do not', 'تَحْزَنْ': 'grieve', 'إِنَّ': 'indeed', 'اللَّهَ': 'Allah', 'مَعَنَا': 'with us' },
};
export const VERSE_BLANKS = [
  { ar: 'تَدْعُو الْآيَةُ إِلَى ______ بِاللهِ تَعَالَى.', en: 'The verse calls us to ___ in Allah the Almighty.', answer: 'الثِّقَةِ', opts: [['الثِّقَةِ', 'trust'], ['الْخَوْفِ', 'fear'], ['الْغَضَبِ', 'anger'], ['الْحُزْنِ', 'sadness']] },
  { ar: 'الْآيَةُ دَلِيلٌ عَلَى ______ اللهِ تَعَالَى لِنَبِيِّهِ ﷺ.', en: 'The verse is evidence of Allah s ___ for His Prophet.', answer: 'نُصْرَةِ', opts: [['نُصْرَةِ', 'support'], ['غَضَبِ', 'anger'], ['تَعَبِ', 'tiredness'], ['خَوْفِ', 'fear']] },
];

// ---------- Sentences for Build in Arabic / Build in English (phrase tiles) ----------
// ar and en are lists of phrase tiles in correct order. level 1 = short.
export const SENTENCES = [
  { id: 's1', level: 1, ar: ['كَانَ', 'الرَّسُولُ ﷺ', 'وَأَبُو بَكْرٍ', 'فِي الْغَارِ'], en: ['The Messenger', 'and Abu Bakr', 'were', 'in the cave'] },
  { id: 's2', level: 1, ar: ['أَعْلَنُوا', 'عَنْ جَائِزَةٍ', 'كُبْرَى'], en: ['They announced', 'a great', 'prize'] },
  { id: 's3', level: 1, ar: ['فَخَرَجَ', 'الْمُسْلِمُونَ', 'لِاسْتِقْبَالِ النَّبِيِّ'], en: ['So the Muslims', 'went out', 'to welcome the Prophet'] },
  { id: 's4', level: 1, ar: ['تَدْعُو', 'الْآيَةُ', 'إِلَى الثِّقَةِ', 'بِاللهِ تَعَالَى'], en: ['The verse', 'calls us', 'to trust', 'in Allah the Almighty'] },
  { id: 's5', level: 1, ar: ['فَلَمْ يَجِدُوا', 'شَيْئًا', 'إِلَّا', 'شَاةً هَزِيلَةً'], en: ['They found', 'nothing', 'except', 'a weak sheep'] },
  { id: 's6', level: 1, ar: ['حَتَّى إِذَا اشْتَدَّ الْحَرُّ', 'عَادُوا', 'إِلَى بُيُوتِهِمْ'], en: ['When the heat grew strong', 'they returned', 'to their homes'] },
  { id: 's7', level: 2, ar: ['خَرَجَ', 'الرَّسُولُ ﷺ', 'وَصَاحِبُهُ', 'مِنَ الْغَارِ'], en: ['The Messenger', 'and his companion', 'left', 'the cave'] },
  { id: 's8', level: 2, ar: ['فَاسْتَأْذَنَهَا', 'النَّبِيُّ ﷺ', 'أَنْ يَحْلُبَهَا'], en: ['The Prophet', 'asked her permission', 'to milk her'] },
  { id: 's9', level: 2, ar: ['وَأَيَّدَهُ', 'بِجُنُودٍ', 'لَمْ تَرَوْهَا'], en: ['and He supported him', 'with soldiers', 'you did not see'] },
  { id: 's10', level: 2, ar: ['عَلِمَ', 'كُفَّارُ قُرَيْشٍ', 'بِخُرُوجِ الرَّسُولِ ﷺ', 'مِنْ مَكَّةَ'], en: ['The disbelievers of Quraysh', 'learned', 'of the Messenger s leaving', 'Makkah'] },
  { id: 's11', level: 2, ar: ['وَأَحْكَمُوا', 'الْمُرَاقَبَةَ', 'عَلَى كُلِّ الْمَدَاخِلِ', 'وَالْمَخَارِجِ'], en: ['And they tightened', 'the watch', 'on every entrance', 'and exit'] },
  { id: 's12', level: 2, ar: ['الْآيَةُ', 'دَلِيلٌ', 'عَلَى نُصْرَةِ اللهِ', 'لِنَبِيِّهِ'], en: ['The verse', 'is evidence', 'of Allah s support', 'for His Prophet'] },
  { id: 's13', level: 3, ar: ['وَقَدْ أَطْلَقَ', 'النَّبِيُّ ﷺ', 'عَلَى يَثْرِبَ', 'بَعْدَ ذَلِكَ', 'اسْمَ الْمَدِينَةِ'], en: ['After that', 'the Prophet', 'gave Yathrib', 'the name', 'Madinah'] },
  { id: 's14', level: 3, ar: ['وَقَدْ هَاجَرَتْ', 'أُمُّ مَعْبَدٍ', 'وَزَوْجُهَا', 'بَعْدَ ذَلِكَ', 'إِلَى يَثْرِبَ'], en: ['Umm Ma bad', 'and her husband', 'migrated', 'to Yathrib', 'after that'] },
  { id: 's15', level: 3, ar: ['فَسَأَلُوهَا', 'إِنْ كَانَ عِنْدَهَا', 'طَعَامٌ', 'يَشْتَرُونَهُ'], en: ['So they asked her', 'if she had', 'food', 'they could buy'] },
  { id: 's16', level: 3, ar: ['فَكَانُوا يَخْرُجُونَ', 'صَبَاحَ كُلِّ يَوْمٍ', 'يَنْتَظِرُونَ', 'دُخُولَهُ عَلَيْهِمْ'], en: ['So they used to go out', 'every morning', 'waiting', 'for him to come to them'] },
];

// ---------- Substitution drills (swap one word; both directions) ----------
// kind "toAr": the English sentence is given, pick the Arabic word for the blank.
// kind "toEn": an Arabic sentence with one word marked; pick its English meaning.
export const DRILLS = [
  { kind: 'toAr', frame: ['كَانَ الرَّسُولُ ﷺ فِي', null], en: 'The Messenger was in the cave.', ans: 'الْغَارِ', opts: ['الْغَارِ', 'الصَّحْرَاءِ', 'الْخَيْمَةِ'] },
  { kind: 'toAr', frame: ['خَرَجَ الرَّسُولُ ﷺ مِنْ', null], en: 'The Messenger left Makkah.', ans: 'مَكَّةَ', opts: ['مَكَّةَ', 'الْغَارِ', 'الْمَدِينَةِ'] },
  { kind: 'toAr', frame: ['هَاجَرَ إِلَى', null], en: 'He migrated to Yathrib.', ans: 'يَثْرِبَ', opts: ['يَثْرِبَ', 'مَكَّةَ', 'الْغَارِ'] },
  { kind: 'toAr', frame: ['سَارُوا عَبْرَ طَرِيقِ', null], en: 'They travelled along the road of the coast.', ans: 'السَّاحِلِ', opts: ['السَّاحِلِ', 'الصَّحْرَاءِ', 'الْجِبَالِ'] },
  { kind: 'toAr', frame: ['تَدْعُو الْآيَةُ إِلَى', null, 'بِاللهِ'], en: 'The verse calls us to trust in Allah.', ans: 'الثِّقَةِ', opts: ['الثِّقَةِ', 'النُّصْرَةِ', 'الْفَرْحَةِ'] },
  { kind: 'toAr', frame: ['الْآيَةُ دَلِيلٌ عَلَى', null, 'اللهِ'], en: 'The verse is evidence of the support of Allah.', ans: 'نُصْرَةِ', opts: ['نُصْرَةِ', 'ثِقَةِ', 'سَكِينَةِ'] },
  { kind: 'toAr', frame: ['أَعْلَنُوا عَنْ', null, 'كُبْرَى'], en: 'They announced a great prize.', ans: 'جَائِزَةٍ', opts: ['جَائِزَةٍ', 'خَيْمَةٍ', 'شَاةٍ'] },
  { kind: 'toAr', frame: ['فَخَرَجَ', null, 'لِاسْتِقْبَالِ النَّبِيِّ'], en: 'So the Muslims went out to welcome the Prophet.', ans: 'الْمُسْلِمُونَ', opts: ['الْمُسْلِمُونَ', 'الدَّلِيلُ', 'كُفَّارُ قُرَيْشٍ'] },
  { kind: 'toAr', frame: ['حَتَّى إِذَا اشْتَدَّ', null], en: 'Until the heat grew strong.', ans: 'الْحَرُّ', opts: ['الْحَرُّ', 'الطَّعَامُ', 'التَّعَبُ'] },
  { kind: 'toAr', frame: [null, 'الرَّسُولُ ﷺ وَصَاحِبُهُ مِنَ الْغَارِ'], en: 'The Messenger and his companion left the cave.', ans: 'خَرَجَ', opts: ['خَرَجَ', 'جَلَسَ', 'وَصَلَ'] },
  { kind: 'toAr', frame: [null, 'الْحَبِيبُ'], en: 'The beloved arrived.', ans: 'وَصَلَ', opts: ['وَصَلَ', 'جَلَسَ', 'سَأَلَ'] },
  { kind: 'toAr', frame: ['فَسَأَلُوهَا إِنْ كَانَ عِنْدَهَا', null, 'يَشْتَرُونَهُ'], en: 'They asked her if she had food they could buy.', ans: 'طَعَامٌ', opts: ['طَعَامٌ', 'خَيْمَةٌ', 'دَلِيلٌ'] },
  { kind: 'toEn', ar: ['مَرُّوا بِ', 'خَيْمَةِ', 'أُمِّ مَعْبَدٍ'], mark: 1, ans: 'tent', opts: ['tent', 'cave', 'road', 'sheep'] },
  { kind: 'toEn', ar: ['إِلَّا', 'شَاةً', 'هَزِيلَةً'], mark: 1, ans: 'sheep', opts: ['sheep', 'prize', 'map', 'guide'] },
  { kind: 'toEn', ar: ['مَعَ', 'الدَّلِيلِ'], mark: 1, ans: 'guide', opts: ['guide', 'companion', 'soldier', 'coast'] },
  { kind: 'toEn', ar: ['فِي', 'فَرْحَةٍ', 'غَامِرَةٍ'], mark: 1, ans: 'joy', opts: ['joy', 'anger', 'tiredness', 'heat'] },
  { kind: 'toEn', ar: ['اعْتَادَ النَّاسُ السَّيْرَ عَلَى', 'الطَّرِيقِ'], mark: 1, ans: 'road', opts: ['road', 'desert', 'mountains', 'map'] },
  { kind: 'toEn', ar: ['فَأَنزَلَ اللَّهُ', 'سَكِينَتَهُ', 'عَلَيْهِ'], mark: 1, ans: 'calm', opts: ['calm', 'support', 'trust', 'prize'] },
];

// ---------- Feelings Sort (exercise "compare", p. 94) ----------
export const FEELINGS = [
  { ar: 'ثَارَتْ ثَائِرَتُهُمْ', en: 'their fury was stirred', side: 'q' },
  { ar: 'أَعْلَنُوا حَالَةَ الطَّوَارِئِ الْقُصْوَى', en: 'they declared the highest state of emergency', side: 'q' },
  { ar: 'أَحْكَمُوا الْمُرَاقَبَةَ عَلَى الْمَدَاخِلِ', en: 'they tightened the watch on the entrances', side: 'q' },
  { ar: 'يَئِسُوا مِنَ الْعُثُورِ عَلَيْهِمَا', en: 'they despaired of finding them', side: 'q' },
  { ar: 'فِي فَرْحَةٍ غَامِرَةٍ', en: 'in overwhelming joy', side: 'm' },
  { ar: 'مُسْتَبْشِرِينَ بِمَقْدَمِهِ الْمُبَارَكِ', en: 'delighted at his blessed arrival', side: 'm' },
  { ar: 'يَخْرُجُونَ كُلَّ صَبَاحٍ يَنْتَظِرُونَهُ', en: 'they went out every morning waiting for him', side: 'm' },
  { ar: 'خَرَجُوا لِاسْتِقْبَالِهِ', en: 'they went out to welcome him', side: 'm' },
];
export const FEELING_WORDS = {
  q: { ar: 'قُرَيْشٌ', en: 'Quraysh', answer: 'غَضَبٌ', opts: [['غَضَبٌ', 'anger'], ['فَرَحٌ', 'joy'], ['سَكِينَةٌ', 'calm']] },
  m: { ar: 'أَهْلُ الْمَدِينَةِ', en: 'the people of Madinah', answer: 'فَرَحٌ', opts: [['فَرَحٌ', 'joy'], ['غَضَبٌ', 'anger'], ['تَعَبٌ', 'tiredness']] },
};

// ---------- Why-and-How (book p. 92 questions and p. 94 reason; answers from the guide) ----------
export const WHYHOW = [
  { q: 'مَا الَّذِي تَسْتَنْبِطُهُ مِنْ خَطِّ السَّيْرِ الَّذِي سَلَكَهُ الدَّلِيلُ؟', qen: 'What do you work out from the route the guide followed? (p. 92, question 1)',
    ans: ['سَلَكَ', 'الدَّلِيلُ', 'طَرِيقًا', 'مُخْتَلِفًا', 'عَنِ الطَّرِيقِ', 'الْمُعْتَادِ'], extra: ['قَصِيرًا', 'الْغَارِ'],
    hints: { 'سَلَكَ': 'took (a road)', 'الدَّلِيلُ': 'the guide', 'طَرِيقًا': 'a road', 'مُخْتَلِفًا': 'different', 'عَنِ الطَّرِيقِ': 'from the road', 'الْمُعْتَادِ': 'the usual', 'قَصِيرًا': 'short', 'الْغَارِ': 'the cave' },
    full: 'The guide took a road different from the usual road.' },
  { q: 'مَا الْحِكْمَةُ مِنَ اتِّخَاذِ طَرِيقٍ غَيْرِ الطَّرِيقِ الْمُعْتَادِ؟', qen: 'What is the wisdom of taking a road other than the usual one? (p. 92, question 2)',
    ans: ['حَتَّى', 'يَخْتَفِيَ', 'عَنِ الْأَعْيُنِ', 'وَلَا تَعْثُرَ', 'عَلَيْهِ', 'قُرَيْشٌ'], extra: ['لِيَرَاهُ', 'النَّاسُ'],
    hints: { 'حَتَّى': 'so that', 'يَخْتَفِيَ': 'he disappears', 'عَنِ الْأَعْيُنِ': 'from the eyes', 'وَلَا تَعْثُرَ': 'and does not find', 'عَلَيْهِ': 'him', 'قُرَيْشٌ': 'Quraysh', 'لِيَرَاهُ': 'so that he sees', 'النَّاسُ': 'the people' },
    full: 'So that he would vanish from sight and Quraysh would not find him.' },
  { q: 'عَلِّلْ: حِرْصُ الرَّسُولِ ﷺ عِنْدَ الْهِجْرَةِ عَلَى الصُّحْبَةِ.', qen: 'Give a reason: the Messenger s care to have a companion at the Hijra. (p. 94)',
    ans: ['أَهَمِّيَّةُ', 'الصَّاحِبِ', 'فِي', 'السَّفَرِ', 'فَهُوَ', 'الْمُؤْنِسُ', 'وَالْمُعِينُ', 'وَالْمُدَبِّرُ', 'وَالْحَامِي'], extra: ['الْخَائِفُ'],
    hints: { 'أَهَمِّيَّةُ': 'the importance of', 'الصَّاحِبِ': 'the companion', 'فِي': 'in', 'السَّفَرِ': 'travel', 'فَهُوَ': 'for he is', 'الْمُؤْنِسُ': 'the comforter', 'وَالْمُعِينُ': 'and the helper', 'وَالْمُدَبِّرُ': 'and the planner', 'وَالْحَامِي': 'and the protector', 'الْخَائِفُ': 'the one who is afraid' },
    full: 'The importance of a companion on a journey: he is the comforter, the helper, the planner and the protector.' },
];
export const CHALLENGES = {
  q: 'مَا التَّحَدِّيَاتُ الَّتِي وَاجَهَهَا النَّبِيُّ ﷺ وَصَاحِبُهُ فِي رِحْلَةِ الْهِجْرَةِ؟', qen: 'What challenges did the Prophet and his companion face on the journey? (p. 92, question 3). Choose all that apply.',
  opts: [
    { ar: 'مُلَاحَظَةُ قُرَيْشٍ لَهُمْ', en: 'Quraysh watching them', ok: true },
    { ar: 'بُعْدُ الْمَسَافَةِ', en: 'the long distance', ok: true },
    { ar: 'التَّعَبُ', en: 'tiredness', ok: true },
    { ar: 'قِلَّةُ الطَّعَامِ', en: 'little food', ok: true },
    { ar: 'كَثْرَةُ الطَّعَامِ', en: 'plenty of food', ok: false },
    { ar: 'قِصَرُ الطَّرِيقِ', en: 'a short road', ok: false },
  ],
};

// ---------- Lesson Pledge (p. 93, "what I learned"; guide sample answers p. 110) ----------
export const PLEDGES = [
  { ar: ['إِنَّ اللهَ', 'نَاصِرٌ', 'مَنْ يَنْصُرُهُ'], en: 'God supports whoever supports Him.', how: 'Be loyal to what is right, and Allah will help you.' },
  { ar: ['التَّخْطِيطُ', 'أَسَاسُ', 'النَّجَاحِ'], en: 'Planning is the basis of success.', how: 'Plan my study before the exam.' },
  { ar: ['التَّوَكُّلُ', 'عَلَى اللهِ', 'وَالْأَخْذُ بِالْأَسْبَابِ'], en: 'Relying on God while taking the practical means.', how: 'Work hard and trust Allah for the result.' },
  { ar: ['مَنْ تَرَكَ شَيْئًا', 'لِلَّهِ', 'عَوَّضَهُ اللهُ', 'خَيْرًا مِنْهُ'], en: 'Whoever gives something up for God, God replaces it with something better.', how: 'Give up what Allah dislikes.' },
  { ar: ['تَوْزِيعُ الْأَدْوَارِ', 'سَبَبٌ', 'مِنْ أَسْبَابِ النَّجَاحِ'], en: 'Dividing up the roles is one of the causes of success.', how: 'Share tasks with my team.' },
];
