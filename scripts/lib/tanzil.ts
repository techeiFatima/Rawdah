/**
 * Parsers for the verbatim source files in data/source.
 * Used by both the build script and the validator so they agree exactly.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

export const ROOT = path.resolve(__dirname, "..", "..");
export const SOURCE_DIR = path.join(ROOT, "data", "source");

export const SOURCE_FILES = {
  arabic: "tanzil/quran-uthmani.txt",
  en: "tanzil/en.sahih.txt",
  fa: "tanzil/fa.makarem.txt",
  chapters: "quran-com/chapters.json",
} as const;

export type VerseMap = Map<string, string>; // "s:a" -> text

export function sha256(file: string): string {
  return createHash("sha256").update(readFileSync(path.join(SOURCE_DIR, file))).digest("hex");
}

/** Parse Tanzil "sura|aya|text" format, ignoring comment/license lines. */
export function parseTanzil(file: string): VerseMap {
  const map: VerseMap = new Map();
  const raw = readFileSync(path.join(SOURCE_DIR, file), "utf8");
  for (const line of raw.split("\n")) {
    if (!line || line.startsWith("#")) continue;
    const m = /^(\d+)\|(\d+)\|(.*)$/.exec(line);
    if (!m) {
      if (line.trim() === "") continue;
      throw new Error(`Unrecognised line in ${file}: ${line.slice(0, 60)}`);
    }
    const key = `${Number(m[1])}:${Number(m[2])}`;
    if (map.has(key)) throw new Error(`Duplicate verse ${key} in ${file}`);
    map.set(key, m[3]);
  }
  return map;
}

export interface ChapterMeta {
  id: number;
  name_simple: string;
  name_arabic: string;
  translated_name_en: string;
  verses_count: number;
  revelation_place: string;
  bismillah_pre: boolean;
}

export function readChapters(): ChapterMeta[] {
  const raw = JSON.parse(readFileSync(path.join(SOURCE_DIR, SOURCE_FILES.chapters), "utf8"));
  return raw.chapters as ChapterMeta[];
}

/**
 * Tanzil's text files prefix the first verse of every surah (except Al-Fatiha,
 * where it is verse 1 itself, and At-Tawbah, which has none) with the
 * basmala. Quran.com and most printed mushafs show the basmala as a heading,
 * separate from verse 1. We keep the source untouched and split it off for
 * display, returning the *exact* prefix (in surahs 95 and 97 Tanzil writes
 * it with an extra shadda: بِّسْمِ). The validator checks that
 * `prefix + " " + text` round-trips to the source line exactly.
 */
export function splitBasmala(
  surah: number,
  ayah: number,
  text: string,
  basmala: string,
): { text: string; basmala: string | null } {
  if (ayah !== 1 || surah === 1 || surah === 9) return { text, basmala: null };
  const std = basmala.split(" ");
  const words = text.split(" ");
  const first = words[0].replace(/\u0651/g, "");
  if (
    words.length > std.length &&
    first === std[0] &&
    words.slice(1, std.length).join(" ") === std.slice(1).join(" ")
  ) {
    return {
      text: words.slice(std.length).join(" "),
      basmala: words.slice(0, std.length).join(" "),
    };
  }
  return { text, basmala: null };
}

/** Remove Arabic diacritics & Quranic marks for search matching only. */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[\u0671\u0622\u0623\u0625]/g, "\u0627") // alef variants -> alef
    .replace(/\u0649/g, "\u064A") // alef maqsura -> ya
    .replace(/\u0629/g, "\u0647") // ta marbuta -> ha
    .replace(/\s+/g, " ")
    .trim();
}
