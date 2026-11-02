import React, { useMemo } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import Choice from '../components/Choice.jsx';

// A verse or short text: words in order, then parts in order, then fill-in blanks.
// data: { ref, verseEn, words: { ar: [], hints: {} }, chunks: [{ ar, en }], blanks: [{ ar, en, answer, opts: [[ar, en]] }] }
export default function VerseBuilder({ activity, onExit }) {
  const d = activity.data;
  const rounds = useMemo(() => [{ t: 'words' }, { t: 'chunks' }, ...d.blanks.map((_, i) => ({ t: 'blank', i }))], [d]);
  return (
    <RoundRunner title={activity.ar} titleEn={`${activity.sub}. ${activity.hint}`} rounds={rounds} onExit={onExit} icon={activity.icon}
      render={(r, done) => (
        <div className="card">
          {r.t === 'words' && (<>
            <p className="mode" title="Put the words in order">رَتِّبِ الْكَلِمَاتِ</p>
            <p className="big-prompt" title={d.verseEn}>﴿ … ﴾ ({d.ref})</p>
            <TileBuilder expected={d.words.ar} hints={d.words.hints} onDone={done} />
          </>)}
          {r.t === 'chunks' && (<>
            <p className="mode" title="Put the parts in order. Hover each part to see its meaning.">رَتِّبِ الْأَجْزَاءَ ({d.ref})</p>
            <TileBuilder expected={d.chunks.map((c) => c.ar)} hints={Object.fromEntries(d.chunks.map((c) => [c.ar, c.en]))} onDone={done} />
          </>)}
          {r.t === 'blank' && (<>
            <p className="mode" title="Complete the sentence">أَكْمِلْ</p>
            <p className="cloze" title={d.blanks[r.i].en}>{d.blanks[r.i].ar}</p>
            <Choice options={d.blanks[r.i].opts.map(([ar, en]) => ({ label: ar, hint: en, ok: ar === d.blanks[r.i].answer }))} onDone={done} />
          </>)}
        </div>
      )} />
  );
}
