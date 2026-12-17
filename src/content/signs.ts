/**
 * Signs in the garden.
 *
 * Things that grow and live in the garden which the Quran itself mentions.
 * Tapping one opens the verse that mentions it, so the garden becomes a way to
 * meet the Quran rather than a decoration around it.
 *
 * Each entry only *references* a verse. The text is loaded from the verified
 * Tanzil data, and `scripts/validate-content.ts` checks that every referenced
 * verse exists and really contains the word given in `word` (compared after
 * removing diacritics), so no verse is linked to something it does not mention.
 *
 * Nothing here claims a meaning, reward or symbolism: the verse is shown only
 * because it mentions the thing that was tapped.
 */
import type { Localized, VerseRange } from "./types";

export type SignKey =
  | "fruit"
  | "olive"
  | "pomegranate"
  | "grape"
  | "date"
  | "fig"
  | "bee"
  | "hoopoe"
  | "ant"
  | "birds"
  | "sun"
  | "moon"
  | "rain"
  | "clouds";

export interface GardenSign {
  key: SignKey;
  name: Localized;
  ref: VerseRange;
  /** An Arabic word the referenced verses must contain (validated). */
  word: string;
}

const S = (en: string, ar: string, fa: string): Localized => ({ en, ar, fa });
const R = (surah: number, from: number, to = from): VerseRange => ({ surah, from, to });

export const SIGNS: Record<SignKey, GardenSign> = {
  fruit: { key: "fruit", name: S("Fruit", "الثمر", "میوه"), ref: R(6, 99), word: "ثمره" },
  olive: { key: "olive", name: S("Olives", "الزيتون", "زیتون"), ref: R(24, 35), word: "زيتونه" },
  pomegranate: { key: "pomegranate", name: S("Pomegranates", "الرمان", "انار"), ref: R(55, 68), word: "رمان" },
  grape: { key: "grape", name: S("Grapes", "العنب", "انگور"), ref: R(80, 28), word: "عنبا" },
  date: { key: "date", name: S("Date palms", "النخل", "نخل خرما"), ref: R(50, 10), word: "النخل" },
  fig: { key: "fig", name: S("Figs", "التين", "انجیر"), ref: R(95, 1), word: "التين" },
  bee: { key: "bee", name: S("Bees", "النحل", "زنبور عسل"), ref: R(16, 68, 69), word: "النحل" },
  hoopoe: { key: "hoopoe", name: S("The hoopoe", "الهدهد", "هدهد"), ref: R(27, 20), word: "الهدهد" },
  ant: { key: "ant", name: S("Ants", "النمل", "مورچه‌ها"), ref: R(27, 18), word: "النمل" },
  birds: { key: "birds", name: S("Birds in flight", "الطير", "پرندگان"), ref: R(67, 19), word: "الطير" },
  sun: { key: "sun", name: S("The sun", "الشمس", "خورشید"), ref: R(36, 38), word: "الشمس" },
  moon: { key: "moon", name: S("The moon", "القمر", "ماه"), ref: R(36, 39), word: "القمر" },
  rain: { key: "rain", name: S("Rain", "المطر", "باران"), ref: R(50, 9), word: "السماء ماء" },
  clouds: { key: "clouds", name: S("Clouds", "السحاب", "ابرها"), ref: R(30, 48), word: "سحابا" },
};

export const SIGN_ORDER = Object.keys(SIGNS) as SignKey[];
