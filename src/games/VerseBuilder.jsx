import React from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import Choice from '../components/Choice.jsx';
import { VERSE_CHUNKS, VERSE_WORDS, VERSE_BLANKS, VERSE_FULL } from '../content.js';
import { VERSE } from '../data.js';

const ROUNDS = [{ t: 'words' }, { t: 'chunks' }, { t: 'blank', i: 0 }, { t: 'blank', i: 1 }];

export default function VerseBuilder({ onExit }) {
  return (
    <RoundRunner title="بِنَاءُ الْآيَةِ" titleEn="Verse Builder: Surat at-Tawba 9:40" rounds={ROUNDS} onExit={onExit} icon="📖"
      render={(r, done) => (
        <div className="card">
          {r.t === 'words' && (<>
            <p className="mode" title="Put the words in order">رَتِّبِ الْكَلِمَاتِ</p>
            <p className="big-prompt" title={VERSE.en}>﴿ … ﴾ (التَّوْبَةُ: ٤٠)</p>
            <TileBuilder expected={VERSE_WORDS.ar} hints={VERSE_WORDS.hints} onDone={done} />
          </>)}
          {r.t === 'chunks' && (<>
            <p className="mode" title="Put the parts of the verse in order. Hover each part to see its meaning.">رَتِّبْ أَجْزَاءَ الْآيَةِ (التَّوْبَةُ: ٤٠)</p>
            <TileBuilder expected={VERSE_CHUNKS.map((c) => c.ar)} hints={Object.fromEntries(VERSE_CHUNKS.map((c) => [c.ar, c.en]))} onDone={done} />
          </>)}
          {r.t === 'blank' && (<>
            <p className="mode" title="Complete the sentence">أَكْمِلْ</p>
            <p className="cloze" title={VERSE_BLANKS[r.i].en}>{VERSE_BLANKS[r.i].ar}</p>
            <Choice options={VERSE_BLANKS[r.i].opts.map(([ar, en]) => ({ label: ar, hint: en, ok: ar === VERSE_BLANKS[r.i].answer }))} onDone={done} />
          </>)}
        </div>
      )} />
  );
}
export { VERSE_FULL };
