"use client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useRawdah, type TranslationPref } from "@/lib/store";
import { useT } from "@/lib/hooks";

const AR_DIGITS = new Intl.NumberFormat("ar-EG", { useGrouping: false });

/** End-of-verse mark with the verse number in Arabic-Indic digits. */
export function AyahMark({ n }: { n: number }) {
  return (
    <span className="font-quran whitespace-nowrap text-gold-600" aria-hidden>
      {"۝" + AR_DIGITS.format(n)}
    </span>
  );
}

export function useTranslationPref(): TranslationPref {
  return useRawdah((s) => s.prefs.translation);
}

/**
 * One verse: the exact Arabic text from Tanzil, followed by the chosen
 * translation(s). The Arabic is rendered as stored — never altered.
 */
export function VerseBlock({
  s,
  a,
  ar,
  en,
  fa,
  size = "lg",
  highlight = false,
  showFavorite = true,
}: {
  s: number;
  a: number;
  ar: string;
  en: string;
  fa: string;
  size?: "lg" | "md";
  highlight?: boolean;
  showFavorite?: boolean;
}) {
  const pref = useTranslationPref();
  const { t } = useT();
  const key = `${s}:${a}`;
  const fav = useRawdah((st) => st.favorites.includes(key));
  const toggle = useRawdah((st) => st.toggleFavorite);
  const arSize = size === "lg" ? "text-[1.9rem] leading-[2.15] sm:text-[2.3rem]" : "text-[1.55rem] leading-[2.05]";
  return (
    <div
      id={`v${a}`}
      className={`scroll-mt-24 rounded-2xl px-4 py-4 sm:px-5 ${highlight ? "bg-gold-100/70 ring-1 ring-gold-300" : ""}`}
    >
      <div className="flex items-start gap-3">
        <p dir="rtl" lang="ar" className={`font-quran flex-1 text-ink ${arSize}`}>
          {ar} <AyahMark n={a} />
        </p>
        {showFavorite && (
          <button
            type="button"
            onClick={() => toggle(key)}
            aria-pressed={fav}
            aria-label={`${fav ? t("removeFavorite") : t("saveFavorite")} — ${t("verseLabel", { n: a })}`}
            title={fav ? t("removeFavorite") : t("saveFavorite")}
            className="mt-2 shrink-0 rounded-full p-1.5 text-gold-600 hover:bg-gold-100"
          >
            {fav ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
          </button>
        )}
      </div>
      {(pref === "en" || pref === "both") && (
        <p dir="ltr" lang="en" className="mt-2 font-display text-lg leading-relaxed text-olive-900 sm:text-xl">
          <span className="me-1.5 text-sm font-semibold text-gold-600">{a}.</span>
          {en}
        </p>
      )}
      {(pref === "fa" || pref === "both") && (
        <p dir="rtl" lang="fa" className="mt-2 font-[family-name:var(--font-vazirmatn)] text-base leading-loose text-olive-900">
          {fa}
        </p>
      )}
    </div>
  );
}

/** The basmala heading, shown exactly as it appears in the source. */
export function Basmala({ text }: { text: string }) {
  return (
    <p dir="rtl" lang="ar" className="font-quran py-2 text-center text-2xl text-olive-800 sm:text-3xl">
      {text}
    </p>
  );
}
