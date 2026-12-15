"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { LESSONS } from "@/content/lessons";
import { Basmala, VerseBlock } from "@/components/quran/Verse";
import { Ornament } from "@/components/ui";
import { useT } from "@/lib/hooks";
import { formatNumber, pick } from "@/lib/i18n";
import { loadSurah, quranComUrl, refLabel, surahMeta, type SurahFile } from "@/lib/quran";

export function SurahReader({ n }: { n: number }) {
  const { t, lang } = useT();
  const meta = surahMeta(n);
  const [file, setFile] = useState<SurahFile | null>(null);
  const [error, setError] = useState(false);
  const lessons = LESSONS.filter((l) => l.ref.surah === n);
  const inLesson = (a: number) => lessons.some((l) => a >= l.ref.from && a <= l.ref.to);

  useEffect(() => {
    let live = true;
    loadSurah(n).then(
      (f) => live && setFile(f),
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
  }, [n]);

  // Scroll to a verse linked with #v{n} once the text is on the page.
  useEffect(() => {
    if (!file) return;
    const id = window.location.hash.slice(1);
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 50);
  }, [file]);

  const place = meta.place === "makkah" ? t("placeMakkah") : meta.place === "madinah" ? t("placeMadinah") : meta.place;

  return (
    <article className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
      <nav className="flex items-center justify-between pt-6 text-sm">
        <Link href="/library#surahs" className="font-semibold text-olive-700 hover:underline">
          ← {t("backToLibrary")}
        </Link>
        <span className="flex gap-1">
          {n > 1 && (
            <Link href={`/surah/${n - 1}`} aria-label={surahMeta(n - 1).name} className="rounded-full p-2 text-olive-700 hover:bg-sage-100">
              <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
            </Link>
          )}
          {n < 114 && (
            <Link href={`/surah/${n + 1}`} aria-label={surahMeta(n + 1).name} className="rounded-full p-2 text-olive-700 hover:bg-sage-100">
              <ChevronRight className="h-5 w-5 rtl:rotate-180" />
            </Link>
          )}
        </span>
      </nav>
      <header className="pt-4 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta-600">
          {formatNumber(n, lang)} · {place} · {t("verses", { n: meta.verses })}
        </p>
        <h1 lang="ar" className="font-arabic mt-2 text-5xl text-olive-900">
          {meta.arabic}
        </h1>
        {lang === "en" && (
          <p className="mt-1 font-display text-2xl text-olive-800">
            {meta.name} <span className="text-ink-soft">— {meta.meaning}</span>
          </p>
        )}
        <a
          href={quranComUrl({ surah: n, from: 1, to: meta.verses })}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-olive-700 underline decoration-gold-300 underline-offset-4"
        >
          {t("readOnQuranCom")} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </header>

      {lessons.length > 0 && (
        <section className="mt-6 rounded-2xl bg-sage-100/70 px-4 py-3">
          <h2 className="text-sm font-bold text-olive-800">{t("lessonsInSurah")}</h2>
          <ul className="mt-1 flex flex-wrap gap-2">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link href={`/lesson/${l.id}`} className="inline-block rounded-full bg-ivory px-3 py-1 text-sm text-olive-800 ring-1 ring-gold-300 hover:bg-parchment">
                  {pick(l.virtue, lang)} · {refLabel(l.ref)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="illuminated mt-8">
      <div className="illuminated-inner px-1 py-5 sm:px-4">
        <Ornament className="mb-2" />
        {error && <p className="px-4 text-terracotta-700">{t("surahError")}</p>}
        {!file && !error && (
          <p className="px-4 text-center text-ink-soft" role="status">
            {t("surahLoading")}
          </p>
        )}
        {file && (
          <>
            {file.basmala && <Basmala text={file.basmala} />}
            {file.verses.map((v) => (
              <VerseBlock
                key={v.a}
                s={n}
                a={v.a}
                ar={v.ar}
                en={v.en}
                fa={v.fa}
                size="md"
                highlight={inLesson(v.a)}
              />
            ))}
          </>
        )}
      </div>
      </div>
      <p className="mt-4 text-center text-xs text-ink-soft">{t("sourceLine")}</p>
    </article>
  );
}
