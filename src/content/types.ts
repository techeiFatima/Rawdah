/**
 * Content types for Rawdah.
 *
 * The verified Quran text lives separately in `src/data/quran/*` (generated
 * from the verbatim Tanzil source by `scripts/build-quran-data.ts`). Lesson
 * content only *references* verses by surah/ayah; it never contains Quran text.
 */

export type Lang = "en" | "ar" | "fa";

export type Localized = { en: string; ar: string; fa: string };

/** The ten garden elements. Each is an artistic symbol, not a Quranic claim. */
export type ElementKey =
  | "olive"
  | "sunflower"
  | "library"
  | "fruit"
  | "fountain"
  | "jasmine"
  | "wildflower"
  | "river"
  | "rose"
  | "cypress";

export interface VerseRange {
  surah: number;
  from: number;
  to: number;
}

export type ReviewStatus =
  | { status: "draft"; note: string }
  | { status: "reviewed"; reviewer: string; date: string; note?: string };

export interface Lesson {
  /** Stable id, also used in URLs and saved progress. */
  id: string;
  /** Position in the "Cultivating the Heart" journey (1-30). */
  day: number;
  /** Garden element this lesson nourishes (artistic association only). */
  element: ElementKey;
  virtue: Localized;
  /** Arabic term shown next to the virtue name. */
  arabicTerm: string;
  /** The verse(s) the lesson is built on. */
  ref: VerseRange;
  /** Surrounding verses shown for context (same surah, contains `ref`). */
  context: { from: number; to: number };
  /** Plain description of what the surrounding verses say (English). */
  contextNote: string;
  /** Explanation grounded in the verse and its context (English, draft). */
  explanation: string[];
  /** Suggested real-world applications — not religious obligations. */
  practices: [Localized, Localized, Localized];
  /** Evening reflection question. */
  reflection: Localized;
  review: ReviewStatus;
}
