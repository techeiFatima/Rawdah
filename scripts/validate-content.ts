/**
 * Religious content validation.
 *
 *   npm run validate            offline checks (run in CI and before every build)
 *   npm run validate:online     + cross-check Arabic text against api.quran.com
 *   npm run validate:release    + fail if any lesson is still an unreviewed draft
 *
 * What is checked
 *  1. Source integrity — each verbatim source file matches its pinned SHA-256,
 *     and the Tanzil copyright block is intact.
 *  2. Source structure — 114 surahs, 6236 verses in Arabic and both
 *     translations, per-surah verse counts match the metadata.
 *  3. Generated data — every generated file is re-derived from the sources and
 *     must match byte-for-byte (no hand edits), and each displayed verse
 *     round-trips to the exact source line (basmala split included).
 *  4. Lessons — 30 lessons, references exactly as specified for "Cultivating
 *     the Heart", context ranges contain the reference and exist, all fields
 *     present in every language, review status set.
 *  5. Quotations — every “quoted” phrase in an explanation or context note must
 *     appear verbatim in the translation of that lesson's displayed verses, so
 *     no words are attributed to the Quran that it does not contain.
 *  6. Source policy — explanations may not cite hadith or other books.
 *  7. Garden signs — each referenced verse exists and contains the Arabic word
 *     for the thing it is attached to (pomegranate, bee, moon, …).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { LESSONS } from "../src/content/lessons";
import { ELEMENTS } from "../src/content/elements";
import { SIGNS } from "../src/content/signs";
import {
  ROOT,
  SOURCE_DIR,
  SOURCE_FILES,
  normalizeArabic,
  parseTanzil,
  readChapters,
  sha256,
  splitBasmala,
} from "./lib/tanzil";

const args = new Set(process.argv.slice(2));
const errors: string[] = [];
const warnings: string[] = [];
const fail = (m: string) => errors.push(m);
const ok = (m: string) => console.log(`  ✓ ${m}`);

/** The 30 references requested for the first journey, in order. */
const EXPECTED_REFS: [string, number, number, number][] = [
  ["patience", 2, 153, 153],
  ["gratitude", 14, 7, 7],
  ["kindness", 4, 36, 36],
  ["knowledge", 20, 114, 114],
  ["humility", 31, 18, 18],
  ["forgiveness", 24, 22, 22],
  ["trust", 65, 3, 3],
  ["generosity", 2, 261, 261],
  ["controlling-anger", 3, 134, 134],
  ["gossip-suspicion", 49, 12, 12],
  ["modesty", 24, 30, 31],
  ["hope-repentance", 39, 53, 53],
  ["justice", 4, 135, 135],
  ["parents", 17, 23, 24],
  ["gentle-speech", 20, 44, 44],
  ["honesty", 9, 119, 119],
  ["keeping-promises", 17, 34, 34],
  ["wastefulness", 7, 31, 31],
  ["evil-with-good", 41, 34, 34],
  ["dignity-equality", 49, 13, 13],
  ["remembrance", 13, 28, 28],
  ["seeking-forgiveness", 3, 135, 135],
  ["cooperation", 5, 2, 2],
  ["avoiding-arrogance", 17, 37, 37],
  ["reconciliation", 49, 10, 10],
  ["sincerity", 98, 5, 5],
  ["accountability", 59, 18, 18],
  ["perseverance", 3, 200, 200],
  ["prayer", 29, 45, 45],
  ["al-asr", 103, 1, 3],
];

const FORBIDDEN_SOURCES = [
  /\bhadith\b/i,
  /\bnarrat(ed|ion|or)\b/i,
  /\bsunnah\b/i,
  /nahj/i,
  /\bthe prophet (said|says)\b/i,
  /\bscholars (say|said|agree)\b/i,
  /\btafsir\b/i,
  /\bit is reported\b/i,
];

function readJson(rel: string) {
  return JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));
}

// ---------------------------------------------------------------------------
console.log("\n1. Source integrity");
const pinned = JSON.parse(readFileSync(path.join(SOURCE_DIR, "SOURCES.json"), "utf8")).files as Record<
  string,
  { sha256: string }
>;
for (const file of Object.values(SOURCE_FILES)) {
  const expected = pinned[file]?.sha256;
  if (!expected) fail(`No pinned checksum for ${file}`);
  else if (sha256(file) !== expected) fail(`Checksum mismatch for ${file} — the source file was modified`);
  else ok(`${file} matches pinned SHA-256`);
}
const arabicRaw = readFileSync(path.join(SOURCE_DIR, SOURCE_FILES.arabic), "utf8");
if (!arabicRaw.includes("Tanzil Quran Text") || !arabicRaw.includes("CHANGING IT IS NOT ALLOWED")) {
  fail("Tanzil copyright block missing from the Arabic source");
} else ok("Tanzil copyright block intact");

// ---------------------------------------------------------------------------
console.log("\n2. Source structure");
const ar = parseTanzil(SOURCE_FILES.arabic);
const en = parseTanzil(SOURCE_FILES.en);
const fa = parseTanzil(SOURCE_FILES.fa);
const chapters = readChapters();
const BASMALA = ar.get("1:1")!;
for (const [name, map] of [
  ["Arabic", ar],
  ["English", en],
  ["Persian", fa],
] as const) {
  if (map.size !== 6236) fail(`${name}: expected 6236 verses, found ${map.size}`);
  else ok(`${name}: 6236 verses`);
}
if (chapters.length !== 114) fail(`Expected 114 surahs, found ${chapters.length}`);
let basmalaCount = 0;
for (const c of chapters) {
  for (let a = 1; a <= c.verses_count; a++) {
    const key = `${c.id}:${a}`;
    if (!ar.has(key) || !en.has(key) || !fa.has(key)) fail(`Missing verse ${key} in a source`);
  }
  if (ar.has(`${c.id}:${c.verses_count + 1}`)) fail(`Surah ${c.id} has more verses than metadata says`);
  if (splitBasmala(c.id, 1, ar.get(`${c.id}:1`) ?? "", BASMALA).basmala) basmalaCount++;
}
if (basmalaCount !== 112) fail(`Expected basmala prefix on 112 surahs, found ${basmalaCount}`);
else ok("Verse counts match surah metadata; basmala found on 112 surahs");

// ---------------------------------------------------------------------------
console.log("\n3. Generated data matches sources");
const lessonData = readJson("src/data/quran/lesson-verses.json") as {
  basmala: string;
  verses: Record<string, { s: number; a: number; ar: string; en: string; fa: string; basmala?: string }>;
};
if (lessonData.basmala !== BASMALA) fail("Generated basmala differs from source 1:1");
for (const [key, v] of Object.entries(lessonData.verses)) {
  const roundTrip = v.basmala ? `${v.basmala} ${v.ar}` : v.ar;
  if (roundTrip !== ar.get(key)) fail(`Arabic text for ${key} does not match the Tanzil source`);
  if (v.en !== en.get(key)) fail(`English translation for ${key} does not match source`);
  if (v.fa !== fa.get(key)) fail(`Persian translation for ${key} does not match source`);
}
ok(`${Object.keys(lessonData.verses).length} lesson verses match the source exactly`);

let surahFilesChecked = 0;
for (const c of chapters) {
  const file = readJson(`public/quran/surah/${c.id}.json`) as {
    basmala: string | null;
    verses: { a: number; ar: string; en: string; fa: string }[];
  };
  if (file.verses.length !== c.verses_count) fail(`Surah file ${c.id} has wrong verse count`);
  for (const v of file.verses) {
    const key = `${c.id}:${v.a}`;
    const roundTrip = v.a === 1 && file.basmala ? `${file.basmala} ${v.ar}` : v.ar;
    if (roundTrip !== ar.get(key)) fail(`Surah file: Arabic for ${key} does not match source`);
    if (v.en !== en.get(key) || v.fa !== fa.get(key)) fail(`Surah file: translation for ${key} differs`);
  }
  surahFilesChecked++;
}
ok(`${surahFilesChecked} surah files match the source exactly`);

const search = readJson("public/quran/search.json") as [number, number, string, string, string][];
if (search.length !== 6236) fail("Search index does not contain 6236 verses");
for (const [s, a, n] of search) {
  const split = splitBasmala(s, a, ar.get(`${s}:${a}`)!, BASMALA);
  if (n !== normalizeArabic(split.text)) {
    fail(`Search index entry ${s}:${a} is stale`);
    break;
  }
}
ok("Search index is current");

const manifest = readJson("src/data/quran/manifest.json");
for (const [k, f] of Object.entries(SOURCE_FILES)) {
  if (manifest.sources[k]?.sha256 !== sha256(f)) fail(`Manifest checksum for ${k} is stale — run npm run build:quran`);
}

// ---------------------------------------------------------------------------
console.log("\n4. Lessons");
if (LESSONS.length !== 30) fail(`Expected 30 lessons, found ${LESSONS.length}`);
const ids = new Set<string>();
LESSONS.forEach((lesson, i) => {
  const where = `Lesson ${lesson.day} (${lesson.id})`;
  if (ids.has(lesson.id)) fail(`${where}: duplicate id`);
  ids.add(lesson.id);
  if (lesson.day !== i + 1) fail(`${where}: day should be ${i + 1}`);
  const exp = EXPECTED_REFS[i];
  if (!exp) return fail(`${where}: no expected reference`);
  const [eid, s, from, to] = exp;
  if (lesson.id !== eid || lesson.ref.surah !== s || lesson.ref.from !== from || lesson.ref.to !== to) {
    fail(`${where}: reference ${lesson.ref.surah}:${lesson.ref.from}-${lesson.ref.to} ≠ expected ${eid} ${s}:${from}-${to}`);
  }
  const ch = chapters.find((c) => c.id === lesson.ref.surah);
  if (!ch) return fail(`${where}: surah ${lesson.ref.surah} does not exist`);
  if (lesson.ref.from < 1 || lesson.ref.to > ch.verses_count || lesson.ref.from > lesson.ref.to) {
    fail(`${where}: verse range out of bounds`);
  }
  if (lesson.context.from > lesson.ref.from || lesson.context.to < lesson.ref.to) {
    fail(`${where}: context range must contain the reference`);
  }
  if (lesson.context.from < 1 || lesson.context.to > ch.verses_count) fail(`${where}: context out of bounds`);
  for (let a = lesson.context.from; a <= lesson.context.to; a++) {
    if (!lessonData.verses[`${lesson.ref.surah}:${a}`]) fail(`${where}: verse ${lesson.ref.surah}:${a} missing from generated data`);
  }
  if (!ELEMENTS[lesson.element]) fail(`${where}: unknown garden element ${lesson.element}`);
  for (const lang of ["en", "ar", "fa"] as const) {
    if (!lesson.virtue[lang]?.trim()) fail(`${where}: virtue name missing (${lang})`);
    if (!lesson.reflection[lang]?.trim()) fail(`${where}: reflection missing (${lang})`);
    lesson.practices.forEach((p, j) => {
      if (!p[lang]?.trim()) fail(`${where}: practice ${j + 1} missing (${lang})`);
    });
  }
  if (lesson.practices.length !== 3) fail(`${where}: expected 3 practices`);
  if (!lesson.explanation.length || lesson.explanation.some((p) => !p.trim())) fail(`${where}: empty explanation`);
  if (!lesson.contextNote.trim()) fail(`${where}: empty context note`);
  if (!lesson.review?.status) fail(`${where}: review status missing`);
  if (lesson.review.status === "draft") warnings.push(`${where}: explanation is an unreviewed DRAFT`);
  if (lesson.review.status === "reviewed" && (!lesson.review.reviewer || !lesson.review.date)) {
    fail(`${where}: reviewed lessons must name the reviewer and date`);
  }
});
ok("30 lessons, references match the specified journey, all fields present in en/ar/fa");

// ---------------------------------------------------------------------------
console.log("\n5. Quotations are verbatim from the displayed translation");
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[—–]/g, "-")
    .replace(/\s*-\s*/g, " - ")
    .replace(/[“”"]/g, "")
    .replace(/[.,;:!?]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
let quoteCount = 0;
for (const lesson of LESSONS) {
  const shown: string[] = [];
  for (let a = lesson.context.from; a <= lesson.context.to; a++) {
    shown.push(en.get(`${lesson.ref.surah}:${a}`) ?? "");
  }
  const haystack = norm(shown.join(" "));
  for (const text of [lesson.contextNote, ...lesson.explanation]) {
    for (const m of text.matchAll(/“([^”]+)”/g)) {
      quoteCount++;
      const q = norm(m[1]);
      if (!haystack.includes(q)) fail(`Lesson ${lesson.day} (${lesson.id}): quote not found in shown verses: “${m[1]}”`);
    }
  }
}
ok(`${quoteCount} quoted phrases all appear verbatim in the shown translation`);

// ---------------------------------------------------------------------------
console.log("\n6. Source policy (Quran only)");
for (const lesson of LESSONS) {
  const all = [lesson.contextNote, ...lesson.explanation, ...lesson.practices.map((p) => p.en), lesson.reflection.en].join(" ");
  for (const re of FORBIDDEN_SOURCES) {
    if (re.test(all)) fail(`Lesson ${lesson.day} (${lesson.id}) references a non-Quranic source (${re})`);
  }
}
ok("No hadith, tafsir narrations or other books cited in lesson content");

// ---------------------------------------------------------------------------
console.log("\n7. Signs in the garden mention what they are attached to");
const signErrorsBefore = errors.length;
for (const sign of Object.values(SIGNS)) {
  const { surah, from, to } = sign.ref;
  const texts: string[] = [];
  for (let a = from; a <= to; a++) {
    const t = ar.get(`${surah}:${a}`);
    if (!t) fail(`Sign ${sign.key}: verse ${surah}:${a} does not exist`);
    else texts.push(t);
  }
  const hay = normalizeArabic(texts.join(" "));
  if (!hay.includes(normalizeArabic(sign.word)))
    fail(`Sign ${sign.key}: ${surah}:${from}-${to} does not contain “${sign.word}”`);
  for (const l of ["en", "ar", "fa"] as const) if (!sign.name[l]) fail(`Sign ${sign.key}: missing ${l} name`);
}
if (errors.length === signErrorsBefore) ok(`${Object.keys(SIGNS).length} garden signs reference existing verses that contain their word`);

// ---------------------------------------------------------------------------
async function online() {
  console.log("\n8. Online cross-check with api.quran.com (text_uthmani)");
  const keys = Object.keys(lessonData.verses);
  let mismatches = 0;
  for (const key of keys) {
    const res = await fetch(`https://api.quran.com/api/v4/verses/by_key/${key}?fields=text_uthmani`);
    if (!res.ok) {
      fail(`api.quran.com returned ${res.status} for ${key}`);
      continue;
    }
    const body = (await res.json()) as { verse: { text_uthmani: string } };
    const remote = body.verse.text_uthmani.trim();
    if (remote !== lessonData.verses[key].ar) {
      mismatches++;
      if (normalizeArabic(remote) === normalizeArabic(lessonData.verses[key].ar)) {
        warnings.push(`${key}: differs from Quran.com only in marks/orthography`);
      } else fail(`${key}: Arabic text differs from Quran.com`);
    }
  }
  if (!mismatches) ok(`${keys.length} lesson verses identical to Quran.com's Uthmani text`);
}

(async () => {
  if (args.has("--online")) {
    try {
      await online();
    } catch (e) {
      fail(`Online check could not run: ${(e as Error).message}`);
    }
  }
  if (args.has("--release")) {
    const drafts = LESSONS.filter((l) => l.review.status === "draft");
    if (drafts.length) fail(`Release blocked: ${drafts.length} lessons have unreviewed draft explanations`);
  }
  if (warnings.length) {
    console.log(`\n⚠ ${warnings.length} warning(s):`);
    const drafts = warnings.filter((w) => w.includes("DRAFT"));
    if (drafts.length) console.log(`  - ${drafts.length} lessons are unreviewed drafts (shown with a draft label in the app)`);
    warnings.filter((w) => !w.includes("DRAFT")).forEach((w) => console.log(`  - ${w}`));
  }
  if (errors.length) {
    console.error(`\n✗ Validation failed with ${errors.length} error(s):`);
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  console.log("\n✓ Content validation passed\n");
})();
