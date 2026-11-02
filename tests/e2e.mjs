// End-to-end check in a real (headless) Chrome:  npm run test:e2e
// Starts a throwaway server + the built app, logs in as a test student and teacher, and plays through the lesson flow.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ogc-e2e-'));
process.env.DATA_DIR = dir;
const { createUser } = await import('../server/lib.js');
const rnd = () => crypto.randomBytes(8).toString('hex');
const TP = rnd() + 'Aa1', SP = rnd();
createUser({ username: 'teach', role: 'teacher', password: TP, display: 'Test Teacher' });
createUser({ username: 'anna', role: 'student', password: SP, display: 'Anna' });
const PORT = 5800 + Math.floor(Math.random() * 100);
const server = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', 'server/index.js'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: dir }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const URL = `http://127.0.0.1:${PORT}/`;
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--window-size=1280,900'] });
let failed = 0;
const t = (name, ok, extra = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' ' + extra)); if (!ok) failed++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function newPage() {
  const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 900 });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/status of 401/.test(m.text())) errs.push(m.text()); }); // 401 = expected (not logged in / wrong password)
  page.errs = errs; return page;
}
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const text = (page) => page.evaluate(() => document.body.innerText);
const clickText = (page, sel, includes) => page.evaluate((sel, includes) => { const el = [...document.querySelectorAll(sel)].find((e) => e.innerText.includes(includes)); if (el) el.click(); return !!el; }, sel, includes);
const login = async (page, u, p) => {
  await page.goto(URL); await page.waitForSelector('form.loginbox');
  await page.type('.loginbox input[autocomplete=username]', u); await page.type('.loginbox input[type=password]', p);
  await page.click('.loginbox button'); await wait(900);
};
try {
  // ---- student
  const page = await newPage();
  await page.goto(URL); await page.waitForSelector('form.loginbox'); await shot(page, '01-login');
  t('login screen shown first', (await text(page)).includes('Log in'));
  await login(page, 'anna', 'wrong-' + rnd()); t('wrong password shows an error', (await page.$('[role=alert]')) !== null);
  await login(page, 'anna', SP); await page.waitForSelector('.gcard'); await shot(page, '02-picker');
  let txt = await text(page);
  t('student lands on the subject picker', txt.includes('Anna') && txt.includes('Islamic Studies') === false && (await page.$$('.gcard')).length === 5);
  t('subjects without lessons are disabled', (await page.$$('.gcard.off')).length === 4);
  await clickText(page, '.gcard', 'التَّرْبِيَةُ الْإِسْلَامِيَّةُ'); await wait(300); await shot(page, '03-lessons');
  t('islamic subject lists the Hijra lesson', (await text(page)).includes('الْهِجْرَةُ الْمُبَارَكَةُ'));
  await clickText(page, '.gcard.lesson', 'الْهِجْرَةُ'); await page.waitForFunction(() => document.querySelectorAll('.gcard').length >= 16, { timeout: 5000 }); await shot(page, '04-lesson-hub');
  t('lesson hub shows all 16 activities', (await page.$$('.gcard')).length === 16);

  // play: Feelings Sort by tapping
  await clickText(page, '.gcard', 'Feelings Sort'); await page.waitForSelector('.pool .card-s');
  const sideOf = (s) => ['ثَارَتْ', 'أَعْلَنُوا حَالَةَ', 'أَحْكَمُوا', 'يَئِسُوا'].some((k) => s.includes(k)) ? 0 : 1;
  for (let i = 0; i < 8; i++) {
    const card = await page.$('.pool .card-s');
    const label = await card.evaluate((e) => e.innerText);
    await card.click(); await wait(40); // real mouse click: cards respond to pointer events
    await (await page.$$('.bucket'))[sideOf(label)].click(); await wait(60);
  }
  t('sort game finishes by tapping', await clickText(page, '.btn', 'Next'));
  await shot(page, '05-sorted');
  // go home, XP is per lesson
  await page.evaluate(() => document.querySelector('.bar .icon').click()); await wait(300);
  // map explorer click
  await clickText(page, '.gcard', 'Map Explorer'); await page.waitForSelector('.mapbox img');
  const box = await page.$('.mapbox'); const bb = await box.boundingBox();
  await page.mouse.click(bb.x + 548 / 616 * bb.width, bb.y + 912 / 1080 * bb.height); await wait(200);
  t('map explorer registers a tap on Makkah', (await page.$('.hot.found')) !== null); await shot(page, '06-map');
  await page.evaluate(() => document.querySelector('.bar .icon').click()); await wait(300);
  // vocab question renders with audio url from the lesson folder
  await clickText(page, '.gcard', 'Arabic → English'); await page.waitForSelector('.vq');
  t('vocabulary game opens', (await text(page)).includes('1/10'));
  await page.evaluate(() => document.querySelector('.bar .icon').click()); await wait(300);
  const audioOk = await page.evaluate(async () => (await fetch('/content/grade6/semester1/islamic/U2L6_The_Blessed_Hijra/audio/ghar.mp3')).status);
  t('lesson audio is served from its own folder', audioOk === 200);
  await wait(1200); // let progress sync
  // ---- progress saved per lesson, survives reload
  await page.reload(); await page.waitForSelector('.gcard');
  await clickText(page, '.gcard', 'التَّرْبِيَةُ الْإِسْلَامِيَّةُ'); await wait(300);
  txt = await text(page);
  t('XP persists after reload and shows on the lesson card', /⭐ [1-9]\d*/.test(txt), txt.slice(0, 200));
  await shot(page, '07-after-reload');
  t('no browser errors (student)', page.errs.length === 0, page.errs.join(' | '));
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.title === 'Log out').click()); await wait(600);
  t('logout returns to login', (await page.$('form.loginbox')) !== null);

  // ---- teacher
  const tp = await newPage();
  await login(tp, 'teach', TP); await tp.waitForSelector('.teacher'); await shot(tp, '08-teacher');
  txt = await text(tp);
  t('teacher sees the student with XP', txt.includes('Anna') && /Anna[\s\S]*\b[1-9]\d*\b/.test(txt));
  await clickText(tp, '.tact button', 'Words'); await tp.waitForSelector('.lessonbox .wchip', { timeout: 5000 }); await shot(tp, '09-teacher-words');
  t('teacher sees per-lesson word levels', (await tp.$$('.lessonbox .wchip')).length === 38);
  t('no browser errors (teacher)', tp.errs.length === 0, tp.errs.join(' | '));
  // preview mode
  await clickText(tp, 'button', 'Preview games'); await tp.waitForSelector('.gcard'); t('teacher can preview', (await tp.$$('.gcard')).length === 5);
} catch (e) { console.log('FAIL exception: ' + e.message); failed++; }
finally { await browser.close(); server.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
