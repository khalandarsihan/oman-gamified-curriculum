# Adding a lesson

A lesson is **data**, not code. Everything for one lesson lives in one folder:

```
public/content/grade<N>/semester<N>/<subject>/<UnitLesson_Title>/
    lesson.json          the lesson (words + activities)
    audio/<word-id>.mp3  and  <word-id>-ex.mp3   (word and example sentence)
    map.png ...          any images an activity uses
```

Subjects are listed in `public/content/curriculum.json` (`islamic`, `arabic`, `maths`, `science`, `social`).
Reference lesson: `public/content/grade6/semester1/islamic/U2L6_The_Blessed_Hijra/`.

## Steps
1. Copy the reference lesson folder and rename it (e.g. `U2L7_Moderation_is_My_Way_of_Life`).
2. Edit `lesson.json`:
   - `id`: lowercase, dashes, unique (`g6-s1-islamic-u2l7`). **Never change an id later**: pupils' saved progress is keyed by it.
   - `grade`, `semester`, `subject`, `unit`, `lesson`, `title` (`ar` and `en`), `source` (book and guide pages).
   - `words`: `{ id, ar (with the book's vowels), en, enAlt[], type, page, ex (sentence from the book), exEn }`.
   - `activities`: each is `{ id, type, group, icon, ar, sub, hint, data | config }`. `type` decides the game:

| type | game | `data` / `config` |
|---|---|---|
| `journey` | map journey with questions | stations, questions, verse, subtitle, end, seaLabel |
| `sequence` | put events in order | rounds |
| `verse` | build a verse or short text | ref, words, chunks, blanks |
| `explorer` | tap places on an image | image, width, height, places, lineQuestions |
| `whyhow` | build answers from pieces, multi-select | rounds |
| `pledge` | choose and build lessons to apply | pick, options |
| `sorter` | sort cards into boxes | buckets, cards, followup |
| `boss` | question ladder with lifelines | questions, final |
| `vocab` | word practice (config.dir: `ae`, `ea`, `mix`) | uses `words` |
| `builder` | build a sentence (config.dir: `ar` or `en`) | sentences |
| `drills` | swap one word | drills |
| `catch` | arcade word catch | uses `words` |
| `wordlist` | word list with progress | uses `words` |

   Leave out any activity the lesson does not need.
3. Audio (optional): `python3 tools/gen_audio.py <lesson folder>` (sends the Arabic text to an online voice service; see the note in the script).
4. Check it: `npm run content:index`. This validates every lesson (ids, types, correct answers, images) and rebuilds `index.json`. A broken lesson stops the build.
5. `npm run dev`, open the lesson, play every activity once.

## Content rules (from the teaching-pack standard)
- Arabic comes from the book page images, not from memory or the text layer. If a page is missing or unreadable, stop and ask.
- Mark where answers come from (book, guide, or suggested) in `source`/comments; never present a suggestion as the guide's answer.
- English meanings and translations are drafts until the teacher approves them (`"status": "draft"` → `"approved"`).
