#!/usr/bin/env python3
"""Generate the missing audio (word + example sentence) for a lesson.

  python3 tools/gen_audio.py public/content/grade6/semester1/islamic/U2L6_The_Blessed_Hijra

NOTE: this sends the lesson's Arabic words and example sentences to Microsoft's online text-to-speech
service (edge-tts). Only run it for lessons whose text you are happy to send there. Existing files are kept.
"""
import asyncio, json, os, sys
import edge_tts

VOICE = os.environ.get("VOICE", "ar-SA-HamedNeural")  # a female voice: ar-SA-ZariyahNeural
lesson_dir = sys.argv[1]
lesson = json.load(open(os.path.join(lesson_dir, "lesson.json"), encoding="utf-8"))
out = os.path.join(lesson_dir, "audio")
os.makedirs(out, exist_ok=True)
fix = lambda s: s.replace("ﷺ", "صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ")  # say the blessing in full

async def one(text, path):
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return
    await edge_tts.Communicate(fix(text), VOICE, rate="-15%").save(path)

async def main():
    jobs = []
    for w in lesson["words"]:
        jobs.append(one(w["ar"], f"{out}/{w['id']}.mp3"))
        if w.get("ex"):
            jobs.append(one(w["ex"], f"{out}/{w['id']}-ex.mp3"))
    sem = asyncio.Semaphore(4)
    async def run(j):
        async with sem:
            await j
    await asyncio.gather(*[run(j) for j in jobs])
    print(f"audio ready for {len(lesson['words'])} words in {out}")

asyncio.run(main())
