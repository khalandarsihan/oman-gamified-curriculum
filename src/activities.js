// Maps an activity "type" in lesson.json to the game component that plays it.
import JourneyMap from './games/JourneyMap.jsx';
import StoryBuilder from './games/StoryBuilder.jsx';
import VerseBuilder from './games/VerseBuilder.jsx';
import MapExplorer from './games/MapExplorer.jsx';
import WhyHow from './games/WhyHow.jsx';
import LessonPledge from './games/LessonPledge.jsx';
import FeelingsSort from './games/FeelingsSort.jsx';
import BossQuiz from './games/BossQuiz.jsx';
import BuildSentence from './games/BuildSentence.jsx';
import Drills from './games/Drills.jsx';
import WordCatch from './games/WordCatch.jsx';
import VocabGame from './components/VocabGame.jsx';
import WordList from './components/WordList.jsx';

export const ACTIVITY_COMPONENTS = {
  journey: JourneyMap, sequence: StoryBuilder, verse: VerseBuilder, explorer: MapExplorer, whyhow: WhyHow,
  pledge: LessonPledge, sorter: FeelingsSort, boss: BossQuiz, vocab: VocabGame, builder: BuildSentence,
  drills: Drills, catch: WordCatch, wordlist: WordList,
};
export const GROUPS = {
  textbook: { ar: 'أَنْشِطَةُ الْكِتَابِ', en: 'Textbook activities', icon: '📘' },
  vocab: { ar: 'الْمُفْرَدَاتُ وَالْجُمَلُ', en: 'Words and sentences', icon: '🔤' },
};
