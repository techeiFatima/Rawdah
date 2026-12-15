/**
 * Access to the verified Quran dataset (generated from Tanzil — see
 * scripts/build-quran-data.ts). Text is returned exactly as in the source.
 */
import lessonVerses from "@/data/quran/lesson-verses.json";
import surahs from "@/data/quran/surahs.json";
import type { Lesson, VerseRange } from "@/content/types";

export interface Verse {
  key: string;
  s: number;
  a: number;
  ar: string;
  en: string;
  fa: string;
  /** Exact basmala prefix split off verse 1 for display, if any. */
  basmala?: string;
}

export interface SurahMeta {
  n: number;
  name: string;
  arabic: string;
  meaning: string;
  verses: number;
  place: string;
}

const VERSES = (lessonVerses as { basmala: string; verses: Record<string, Verse> }).verses;
export const BASMALA = (lessonVerses as { basmala: string }).basmala;
export const SURAHS = surahs as SurahMeta[];

export function surahMeta(n: number): SurahMeta {
  return SURAHS[n - 1];
}

export function lessonVerse(key: string): Verse | undefined {
  return VERSES[key];
}

export function versesIn(surah: number, from: number, to: number): Verse[] {
  const out: Verse[] = [];
  for (let a = from; a <= to; a++) {
    const v = VERSES[`${surah}:${a}`];
    if (v) out.push(v);
  }
  return out;
}

export const lessonMainVerses = (l: Lesson) => versesIn(l.ref.surah, l.ref.from, l.ref.to);
export const lessonContextVerses = (l: Lesson) => versesIn(l.ref.surah, l.context.from, l.context.to);

export function refLabel(r: VerseRange): string {
  return r.from === r.to ? `${r.surah}:${r.from}` : `${r.surah}:${r.from}–${r.to}`;
}

export function quranComUrl(r: VerseRange | { surah: number; from: number; to?: number }): string {
  const to = r.to ?? r.from;
  return to === r.from
    ? `https://quran.com/${r.surah}/${r.from}`
    : `https://quran.com/${r.surah}/${r.from}-${to}`;
}

export const tanzilUrl = (surah: number, ayah: number) => `https://tanzil.net/#${surah}:${ayah}`;

// ---------------------------------------------------------------------------
// Full surahs and search are loaded on demand from /public/quran.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export interface SurahFile {
  n: number;
  basmala: string | null;
  verses: { a: number; ar: string; en: string; fa: string }[];
}

const surahCache = new Map<number, Promise<SurahFile>>();
export function loadSurah(n: number): Promise<SurahFile> {
  if (!surahCache.has(n)) {
    surahCache.set(
      n,
      fetch(`${BASE}/quran/surah/${n}.json`).then((r) => {
        if (!r.ok) throw new Error(`Could not load surah ${n}`);
        return r.json();
      }),
    );
  }
  return surahCache.get(n)!;
}

export async function loadVerse(key: string): Promise<Verse | undefined> {
  const local = VERSES[key];
  if (local) return local;
  const [s, a] = key.split(":").map(Number);
  const file = await loadSurah(s);
  const v = file.verses.find((x) => x.a === a);
  return v ? { key, s, ...v } : undefined;
}

export type SearchRow = [number, number, string, string, string];
let searchIndex: Promise<SearchRow[]> | null = null;
export function loadSearchIndex(): Promise<SearchRow[]> {
  if (!searchIndex) {
    searchIndex = fetch(`${BASE}/quran/search.json`).then((r) => {
      if (!r.ok) throw new Error("Could not load search index");
      return r.json();
    });
  }
  return searchIndex;
}

/** Same normalisation as scripts/lib/tanzil.ts — for search matching only. */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
    .replace(/[ٱآأإ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}
