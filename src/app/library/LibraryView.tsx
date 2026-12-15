"use client";
import { useEffect, useMemo, useState, useDeferredValue } from "react";
import Link from "next/link";
import { Check, ChevronRight, Search } from "lucide-react";
import { ELEMENTS, ELEMENT_ORDER } from "@/content/elements";
import { LESSONS } from "@/content/lessons";
import type { Lesson } from "@/content/types";
import { ElementGlyph } from "@/components/ElementGlyph";
import { PageHeader } from "@/components/ui";
import { VerseBlock } from "@/components/quran/Verse";
import { useRawdah } from "@/lib/store";
import { useT } from "@/lib/hooks";
import { pick, formatNumber, type TKey } from "@/lib/i18n";
import {
  SURAHS,
  lessonMainVerses,
  loadSearchIndex,
  loadVerse,
  normalizeArabic,
  refLabel,
  surahMeta,
  type SearchRow,
  type Verse,
} from "@/lib/quran";

type Tab = "themes" | "surahs" | "search" | "saved";
const TABS: { key: Tab; label: TKey }[] = [
  { key: "themes", label: "tabThemes" },
  { key: "surahs", label: "tabSurahs" },
  { key: "search", label: "tabSearch" },
  { key: "saved", label: "tabSaved" },
];

export function LibraryView() {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("themes");

  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    if (TABS.some((x) => x.key === h)) setTimeout(() => setTab(h), 0);
  }, []);
  const select = (k: Tab) => {
    setTab(k);
    history.replaceState(null, "", `#${k}`);
  };

  return (
    <div>
      <PageHeader title={t("libraryTitle")} subtitle={t("libraryIntro")} />
      <div className="mx-auto max-w-3xl px-5 pb-10">
        <div role="tablist" aria-label={t("libraryTitle")} className="flex gap-1 overflow-x-auto rounded-full bg-sage-100 p-1">
          {TABS.map((x) => (
            <button
              key={x.key}
              id={`tab-${x.key}`}
              role="tab"
              type="button"
              aria-selected={tab === x.key}
              aria-controls={`panel-${x.key}`}
              onClick={() => select(x.key)}
              onKeyDown={(e) => {
                const i = TABS.findIndex((y) => y.key === tab);
                const dir = document.documentElement.dir === "rtl" ? -1 : 1;
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  const step = (e.key === "ArrowRight" ? 1 : -1) * dir;
                  const next = TABS[(i + step + TABS.length) % TABS.length].key;
                  select(next);
                  document.getElementById(`tab-${next}`)?.focus();
                }
              }}
              tabIndex={tab === x.key ? 0 : -1}
              className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                tab === x.key ? "bg-ivory text-olive-900 shadow-sm" : "text-olive-700 hover:text-olive-900"
              }`}
            >
              {t(x.label)}
            </button>
          ))}
        </div>
        <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6">
          {tab === "themes" && <Themes />}
          {tab === "surahs" && <Surahs />}
          {tab === "search" && <SearchPanel />}
          {tab === "saved" && <Saved />}
        </div>
      </div>
    </div>
  );
}

function LessonRow({ lesson }: { lesson: Lesson }) {
  const { t, lang } = useT();
  const met = useRawdah((s) => Object.values(s.assignments).includes(lesson.id));
  const surah = surahMeta(lesson.ref.surah);
  return (
    <Link
      href={`/lesson/${lesson.id}`}
      className="flex items-center justify-between gap-3 bg-ivory/60 px-4 py-3 hover:bg-parchment"
    >
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-semibold text-olive-900">
          {pick(lesson.virtue, lang)}
          {met && <Check className="h-3.5 w-3.5 text-olive-600" aria-label={t("read")} />}
        </span>
        <span className="text-xs text-ink-soft">
          {lang === "en" ? surah.name : surah.arabic} {refLabel(lesson.ref)}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-gold-600 rtl:rotate-180" aria-hidden />
    </Link>
  );
}

function Themes() {
  const { t, lang } = useT();
  return (
    <div className="space-y-6">
      <p className="text-xs text-ink-soft">{t("gardenSymbolDisclaimer")}</p>
      {ELEMENT_ORDER.map((k) => {
        const info = ELEMENTS[k];
        const lessons = LESSONS.filter((l) => l.element === k);
        return (
          <section key={k} aria-labelledby={`theme-${k}`}>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-parchment">
                <ElementGlyph element={k} className="h-10 w-10" />
              </span>
              <div>
                <h2 id={`theme-${k}`} className="font-display text-2xl font-semibold text-olive-900">
                  {pick(info.virtue, lang)}
                </h2>
                <p className="text-xs text-ink-soft">{pick(info.name, lang)}</p>
              </div>
            </div>
            <ul className="mt-3 divide-y divide-gold-300/40 overflow-hidden rounded-2xl ring-1 ring-gold-300/50">
              {lessons.map((l) => (
                <li key={l.id}>
                  <LessonRow lesson={l} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function SurahLink({ n }: { n: number }) {
  const { t, lang } = useT();
  const s = surahMeta(n);
  return (
    <Link href={`/surah/${n}`} className="flex items-center gap-3 rounded-2xl bg-ivory/70 px-3 py-2.5 ring-1 ring-gold-300/50 hover:bg-parchment">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-parchment text-sm font-semibold text-olive-800 ring-1 ring-gold-300">
        {formatNumber(n, lang)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-olive-900">{lang === "en" ? s.name : s.arabic}</span>
        <span className="block truncate text-xs text-ink-soft">
          {lang === "en" ? `${s.meaning} · ` : ""}
          {t("verses", { n: s.verses })}
        </span>
      </span>
      {lang === "en" && (
        <span lang="ar" className="font-arabic text-lg text-gold-600">
          {s.arabic}
        </span>
      )}
    </Link>
  );
}

function Surahs() {
  const { t } = useT();
  const journeySurahs = useMemo(() => [...new Set(LESSONS.map((l) => l.ref.surah))].sort((a, b) => a - b), []);
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-display text-2xl font-semibold text-olive-900">{t("surahsInLessons")}</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {journeySurahs.map((n) => (
            <SurahLink key={n} n={n} />
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 font-display text-2xl font-semibold text-olive-900">{t("allSurahs")}</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {SURAHS.map((s) => (
            <SurahLink key={s.n} n={s.n} />
          ))}
        </div>
      </section>
    </div>
  );
}

const MAX_RESULTS = 60;

function lessonText(l: Lesson): string {
  const v = lessonMainVerses(l);
  return [
    l.virtue.en,
    l.virtue.ar,
    l.virtue.fa,
    l.arabicTerm,
    l.contextNote,
    ...l.explanation,
    ...l.practices.flatMap((p) => [p.en, p.ar, p.fa]),
    l.reflection.en,
    l.reflection.ar,
    l.reflection.fa,
    ...v.flatMap((x) => [x.en, x.fa, normalizeArabic(x.ar)]),
    surahMeta(l.ref.surah).name,
  ]
    .join(" \n ")
    .toLowerCase();
}

function SearchPanel() {
  const { t, lang } = useT();
  const pref = useRawdah((s) => s.prefs.translation);
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim());
  const [index, setIndex] = useState<SearchRow[] | null>(null);
  const [error, setError] = useState(false);
  const active = query.length >= 2;

  useEffect(() => {
    if (!active || index) return;
    loadSearchIndex().then(setIndex, () => setError(true));
  }, [active, index]);

  const lessonHaystack = useMemo(() => LESSONS.map((l) => [l, lessonText(l)] as const), []);
  const needle = query.toLowerCase();
  const needleAr = normalizeArabic(query);

  const lessonHits = active ? lessonHaystack.filter(([, h]) => h.includes(needle) || (needleAr && h.includes(needleAr))).map(([l]) => l) : [];
  const verseHits = useMemo(() => {
    if (query.length < 2 || !index) return [];
    const lower = query.toLowerCase();
    const ar = normalizeArabic(query);
    const out: SearchRow[] = [];
    for (const row of index) {
      if (row[3].toLowerCase().includes(lower) || row[4].includes(query) || (ar && row[2].includes(ar))) {
        out.push(row);
        if (out.length >= MAX_RESULTS) break;
      }
    }
    return out;
  }, [index, query]);

  const showFa = pref === "fa" || (pref !== "en" && pref !== "both" && lang === "fa");

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">{t("searchPlaceholder")}</span>
        <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-olive-600" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-full border-0 bg-ivory py-3 pe-4 ps-12 text-base text-ink ring-1 ring-gold-300 focus:ring-2 focus:ring-olive-600 focus:outline-none"
        />
      </label>
      {!active && <p className="mt-4 text-sm text-ink-soft">{t("searchHint")}</p>}
      {active && (
        <div className="mt-6 space-y-8" aria-live="polite">
          <section>
            <h2 className="mb-3 font-display text-2xl font-semibold text-olive-900">{t("searchLessons")}</h2>
            {lessonHits.length ? (
              <ul className="divide-y divide-gold-300/40 overflow-hidden rounded-2xl ring-1 ring-gold-300/50">
                {lessonHits.map((l) => (
                  <li key={l.id}>
                    <LessonRow lesson={l} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-soft">{t("searchNoResults")}</p>
            )}
          </section>
          <section>
            <h2 className="mb-3 font-display text-2xl font-semibold text-olive-900">{t("searchQuran")}</h2>
            {error ? (
              <p className="text-sm text-terracotta-700">{t("surahError")}</p>
            ) : !index ? (
              <p className="text-sm text-ink-soft">{t("searchLoading")}</p>
            ) : verseHits.length ? (
              <>
                <ul className="space-y-2">
                  {verseHits.map(([s, a, , en, fa]) => (
                    <li key={`${s}:${a}`}>
                      <Link
                        href={`/surah/${s}#v${a}`}
                        className="block rounded-2xl bg-ivory/70 px-4 py-3 ring-1 ring-gold-300/50 hover:bg-parchment"
                      >
                        <span className="text-xs font-semibold text-gold-600">
                          {lang === "en" ? surahMeta(s).name : surahMeta(s).arabic} {s}:{a}
                        </span>
                        <span dir={showFa ? "rtl" : "ltr"} lang={showFa ? "fa" : "en"} className="mt-1 line-clamp-3 block text-ink">
                          {showFa ? fa : en}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {verseHits.length >= MAX_RESULTS && <p className="mt-3 text-xs text-ink-soft">{t("searchMore", { n: MAX_RESULTS })}</p>}
              </>
            ) : (
              <p className="text-sm text-ink-soft">{t("searchNoResults")}</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function Saved() {
  const { t, lang } = useT();
  const favorites = useRawdah((s) => s.favorites);
  const [verses, setVerses] = useState<Record<string, Verse>>({});

  useEffect(() => {
    let live = true;
    Promise.all(favorites.map((k) => loadVerse(k).catch(() => undefined))).then((vs) => {
      if (!live) return;
      setVerses(Object.fromEntries(vs.filter((v): v is Verse => !!v).map((v) => [v.key, v])));
    });
    return () => {
      live = false;
    };
  }, [favorites]);

  if (!favorites.length) return <p className="py-8 text-center text-ink-soft">{t("savedEmpty")}</p>;
  return (
    <ul className="space-y-4">
      {favorites
        .slice()
        .reverse()
        .map((k) => {
          const v = verses[k];
          const [s, a] = k.split(":").map(Number);
          return (
            <li key={k} className="parchment rounded-[1.5rem] px-1 py-2">
              <Link href={`/surah/${s}#v${a}`} className="block px-4 pt-2 text-sm font-semibold text-gold-600 hover:underline">
                {t("verseOfSurah", { surah: lang === "en" ? surahMeta(s).name : surahMeta(s).arabic, n: a })}
              </Link>
              {v ? <VerseBlock s={s} a={a} ar={v.ar} en={v.en} fa={v.fa} size="md" /> : <p className="px-4 py-4 text-sm text-ink-soft">{t("surahLoading")}</p>}
            </li>
          );
        })}
    </ul>
  );
}
