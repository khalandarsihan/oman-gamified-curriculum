# Oman Gamified Curriculum

Games, vocabulary practice and a teacher dashboard for the Omani school curriculum (Grade 6 first). The first lesson inside it is *The Blessed Hijra* (Islamic Studies, Unit 2 Lesson 6): "Journey of the Hijra".

React + Vite game for Grade 6 Islamic Studies, Unit 2 Lesson 6. Content is from book pp. 89-94 (`src/data.js`).
Arabic is the main text; English appears only as hover hints (`title`) and the 💡 hint after a wrong answer.

    npm install
    npm run dev        # http://localhost:5180

Scoring: +10 first try, +5 second, +2 later, +5 bonus every 3 first-try answers in a row.
`postScore()` in `src/App.jsx` is the hook for the Moodle write-back (web service or LTI) — not wired yet.

## Structure
- `src/App.jsx` hub router; `src/components/` Hub, VocabGame, WordList, ArabicKeyboard; `src/games/JourneyMap.jsx` first game.
- `src/vocab.js` 38 words (DRAFT English meanings and example translations, for teacher approval).
- `src/store.js` shared XP, per-word level (0-4), badges, English-support setting (localStorage).
- Vocabulary levels: new word -> tap -> drag letters -> light keyboard (needed letters + 3 distractors) -> full keyboard. Typed answers ignore vowels and al-.

## Login (server)
- `npm run create-teacher` (run it yourself in a terminal; it asks for the password and stores only a hash in `data/app.db`).
- `npm start` builds the app and serves it with the API on http://127.0.0.1:5181. Use `HOST=0.0.0.0 npm start` to reach it from other devices on your network (use HTTPS if it is on the internet).
- Dev: `npm run server` (API on 5181) and `npm run dev` (app on 5180, proxies /api).
- Teacher page: add students, reset passwords, disable accounts, see XP and word levels. Student progress is saved to the server.
