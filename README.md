# Oman Gamified Curriculum

Games, vocabulary practice and a teacher dashboard for the Omani school curriculum (Grade 6 first). The first lesson inside it is *The Blessed Hijra* (Islamic Studies, Unit 2 Lesson 6): "Journey of the Hijra".

## How it is organised
- `src/` the React app: login, subject/lesson picker, lesson hub, and the game engines (`src/games`, `src/components`). The engines contain **no lesson content**.
- `public/content/` the curriculum as data: `curriculum.json` (grades, semesters, subjects) and one folder per lesson with `lesson.json`, audio and images. See `docs/ADDING_A_LESSON.md`.
- `server/` accounts and per-lesson progress (Express + SQLite). `scripts/create-teacher.js` makes the teacher account.
- `tools/` `build-index.js` (validates lessons, builds the index; runs before dev and build) and `gen_audio.py`.
- `tests/` `npm test` (server) and `npm run test:e2e` (real headless Chrome: login, picker, games, teacher page).
- `deploy/` install and deploy scripts for a droplet (Caddy HTTPS, systemd, nightly backups).

Arabic is the main text everywhere; English appears only as hover hints (settable to open / hover / hidden).
Scoring: +10 first try, +5 second, +2 later. Progress (XP, word levels, badges) is saved per lesson.

## Run
    npm install
    npm run dev          # app on http://localhost:5180 (needs `npm run server` for login)
    npm run server       # API on 5181
    npm run create-teacher
    npm test && npm run test:e2e

## Login (server)
- `npm run create-teacher` (run it yourself in a terminal; it asks for the password and stores only a hash in `data/app.db`).
- `npm start` builds the app and serves it with the API on http://127.0.0.1:5181. Use `HOST=0.0.0.0 npm start` to reach it from other devices on your network (use HTTPS if it is on the internet).
- Dev: `npm run server` (API on 5181) and `npm run dev` (app on 5180, proxies /api).
- Teacher page: add students, reset passwords, disable accounts, see XP and word levels. Student progress is saved to the server.
