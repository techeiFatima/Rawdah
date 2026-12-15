/**
 * Generates the app's Quran data from the verbatim sources in data/source.
 *
 *   npm run build:quran
 *
 * Outputs (all generated — do not edit by hand):
 *   src/data/quran/lesson-verses.json  verses used by lessons (+ context)
 *   src/data/quran/surahs.json         surah metadata
 *   src/data/quran/manifest.json       source checksums and counts
 *   public/quran/surah/{n}.json        full surah text for the reader
 *   public/quran/search.json           compact index for whole-Quran search
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LESSONS } from "../src/content/lessons";
import {
  ROOT,
  SOURCE_FILES,
  normalizeArabic,
  parseTanzil,
  readChapters,
  sha256,
  splitBasmala,
} from "./lib/tanzil";

const OUT_SRC = path.join(ROOT, "src", "data", "quran");
const OUT_PUBLIC = path.join(ROOT, "public", "quran");

const ar = parseTanzil(SOURCE_FILES.arabic);
const en = parseTanzil(SOURCE_FILES.en);
const fa = parseTanzil(SOURCE_FILES.fa);
const chapters = readChapters();
const BASMALA = ar.get("1:1")!;

function verse(s: number, a: number) {
  const key = `${s}:${a}`;
  const arabic = ar.get(key);
  if (!arabic) throw new Error(`Verse ${key} not found in Tanzil source`);
  const split = splitBasmala(s, a, arabic, BASMALA);
  return {
    key,
    s,
    a,
    ar: split.text,
    ...(split.basmala ? { basmala: split.basmala } : {}),
    en: en.get(key) ?? "",
    fa: fa.get(key) ?? "",
  };
}

mkdirSync(OUT_SRC, { recursive: true });
mkdirSync(path.join(OUT_PUBLIC, "surah"), { recursive: true });

// 1. Lesson verses (reference + context)
const lessonVerses: Record<string, ReturnType<typeof verse>> = {};
for (const lesson of LESSONS) {
  const { surah } = lesson.ref;
  const from = Math.min(lesson.ref.from, lesson.context.from);
  const to = Math.max(lesson.ref.to, lesson.context.to);
  for (let a = from; a <= to; a++) lessonVerses[`${surah}:${a}`] = verse(surah, a);
}
writeFileSync(
  path.join(OUT_SRC, "lesson-verses.json"),
  JSON.stringify({ basmala: BASMALA, verses: lessonVerses }, null, 1),
);

// 2. Surah metadata
const surahs = chapters.map((c) => ({
  n: c.id,
  name: c.name_simple,
  arabic: c.name_arabic,
  meaning: c.translated_name_en,
  verses: c.verses_count,
  place: c.revelation_place,
}));
writeFileSync(path.join(OUT_SRC, "surahs.json"), JSON.stringify(surahs, null, 1));

// 3. Full surahs for the reader + 4. search index
const search: [number, number, string, string, string][] = [];
for (const c of chapters) {
  const verses = [];
  let basmala: string | null = null;
  for (let a = 1; a <= c.verses_count; a++) {
    const v = verse(c.id, a);
    if (a === 1 && v.basmala) basmala = v.basmala;
    verses.push({ a, ar: v.ar, en: v.en, fa: v.fa });
    search.push([c.id, a, normalizeArabic(v.ar), v.en, v.fa]);
  }
  writeFileSync(
    path.join(OUT_PUBLIC, "surah", `${c.id}.json`),
    JSON.stringify({ n: c.id, basmala, verses }),
  );
}
writeFileSync(path.join(OUT_PUBLIC, "search.json"), JSON.stringify(search));

// 5. Manifest
const manifest = {
  sources: Object.fromEntries(
    Object.entries(SOURCE_FILES).map(([k, f]) => [k, { file: `data/source/${f}`, sha256: sha256(f) }]),
  ),
  counts: { verses: ar.size, surahs: chapters.length, lessonVerses: Object.keys(lessonVerses).length },
};
writeFileSync(path.join(OUT_SRC, "manifest.json"), JSON.stringify(manifest, null, 1));

console.log(
  `Built Quran data: ${ar.size} verses, ${chapters.length} surahs, ${Object.keys(lessonVerses).length} lesson verses.`,
);
