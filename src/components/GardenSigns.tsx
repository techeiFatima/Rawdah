"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Sparkles } from "lucide-react";
import { SIGNS, SIGN_ORDER, type SignKey } from "@/content/signs";
import { useRawdah } from "@/lib/store";
import { useT, useToday } from "@/lib/hooks";
import { pick } from "@/lib/i18n";
import { loadSurah, quranComUrl, refLabel, surahMeta } from "@/lib/quran";
import { VerseBlock } from "./quran/Verse";
import { FruitShape } from "./garden/Orchard";

type Loaded = { a: number; ar: string; en: string; fa: string }[];

/** The verse(s) that mention a thing found in the garden, from the verified text. */
export function SignDetails({ sign }: { sign: SignKey }) {
  const { t, lang } = useT();
  const info = SIGNS[sign];
  const { surah, from, to } = info.ref;
  const [verses, setVerses] = useState<Loaded | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    loadSurah(surah)
      .then((f) => live && setVerses(f.verses.filter((v) => v.a >= from && v.a <= to)))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [surah, from, to]);

  const meta = surahMeta(surah);
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta-600">
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        {t("signMentioned")}
      </p>
      <p className="mt-1 text-sm text-ink-soft">
        {lang === "en" ? meta.name : meta.arabic} · {refLabel(info.ref)}
      </p>
      <div className="illuminated mt-4">
        <div className="illuminated-inner">
          {verses ? (
            verses.map((v) => <VerseBlock key={v.a} s={surah} a={v.a} ar={v.ar} en={v.en} fa={v.fa} size="md" />)
          ) : error ? (
            <p className="p-4 text-sm text-terracotta-700">{t("surahError")}</p>
          ) : (
            <div className="h-28 animate-pulse rounded-2xl bg-parchment" />
          )}
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-soft">{t("signWhy", { name: lang === "en" ? info.name.en.toLowerCase() : pick(info.name, lang) })}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={`/surah/${surah}#v${from}`}
          className="inline-flex items-center rounded-full bg-olive-700 px-4 py-2 text-sm font-semibold text-ivory hover:bg-olive-800"
        >
          {t("signReadSurah")}
        </Link>
        <a
          href={quranComUrl(info.ref)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-sm font-semibold text-olive-800 ring-1 ring-gold-300 hover:bg-parchment"
        >
          Quran.com <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </div>
  );
}

/** Today's gathered fruit and the verses found so far. */
export function BasketDetails({ onOpenSign }: { onOpenSign: (s: SignKey) => void }) {
  const { t, lang } = useT();
  const today = useToday();
  const harvest = useRawdah((s) => s.harvest);
  const found = useRawdah((s) => s.signs) ?? {};
  const picked = harvest && harvest.date === today ? harvest.picked : [];
  const kinds = picked.map((id) => id.split(":")[0] as SignKey).filter((k) => k in SIGNS);
  const foundList = SIGN_ORDER.filter((k) => found[k]);

  return (
    <div>
      <section aria-labelledby="basket-h">
        <h3 id="basket-h" className="font-display text-xl font-semibold text-olive-900">
          {t("basketTitle")}
        </h3>
        <div className="mt-3 rounded-3xl bg-[radial-gradient(ellipse_at_bottom,#e9d6ad,#f6ecd6)] p-4 ring-1 ring-gold-300">
          {kinds.length ? (
            <ul className="flex flex-wrap gap-1.5" aria-label={t("basketTitle")}>
              {kinds.map((k, i) => (
                <li key={i}>
                  <svg viewBox="-18 -8 36 44" className="h-10 w-9" role="img" aria-label={pick(SIGNS[k].name, lang)}>
                    <FruitShape kind={k} />
                  </svg>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-olive-800">{t("basketEmpty")}</p>
          )}
        </div>
        <p className="mt-2 text-xs text-ink-soft">{t("basketNote")}</p>
      </section>

      <section aria-labelledby="signs-h" className="mt-7">
        <h3 id="signs-h" className="font-display text-xl font-semibold text-olive-900">
          {t("signsTitle")}
        </h3>
        <p className="mt-1 text-sm text-ink-soft">{t("signsIntro")}</p>
        <h4 className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-terracotta-600">{t("signsFound")}</h4>
        {foundList.length ? (
          <ul className="mt-2 grid gap-2">
            {foundList.map((k) => {
              const s = SIGNS[k];
              const meta = surahMeta(s.ref.surah);
              return (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => onOpenSign(k)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl bg-ivory px-4 py-3 text-start ring-1 ring-sage-200 hover:bg-parchment"
                  >
                    <span className="font-semibold text-olive-900">{pick(s.name, lang)}</span>
                    <span className="text-sm text-ink-soft">
                      {lang === "en" ? meta.name : meta.arabic} · {refLabel(s.ref)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm italic text-olive-700">{t("signsNone")}</p>
        )}
      </section>
    </div>
  );
}
