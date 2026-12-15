"use client";
import Link from "next/link";
import { ChevronRight, Info } from "lucide-react";
import { ELEMENTS } from "@/content/elements";
import { LESSONS, LESSONS_BY_ID } from "@/content/lessons";
import type { ElementKey } from "@/content/types";
import { useRawdah } from "@/lib/store";
import { useT } from "@/lib/hooks";
import { formatDate, pick } from "@/lib/i18n";
import { parseDateKey } from "@/lib/date";
import { refLabel, surahMeta } from "@/lib/quran";

export function ElementDetails({ element, stage }: { element: ElementKey; stage: number }) {
  const info = ELEMENTS[element];
  const care = useRawdah((s) => s.care);
  const journal = useRawdah((s) => s.journal);
  const { t, lang } = useT();
  const lessons = LESSONS.filter((l) => l.element === element);
  const lessonIds = new Set(lessons.map((l) => l.id));
  const practices = Object.values(care)
    .filter((c) => c.element === element && c.action.startsWith("practice"))
    .sort((a, b) => b.at - a.at);
  const reflections = journal.filter((j) => j.lessonId && lessonIds.has(j.lessonId));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-terracotta-600">{pick(info.virtue, lang)}</p>
        <p className="mt-1 text-lg text-olive-900">{stage >= 0 ? pick(info.stages[stage], lang) : t("gardenNotPlanted")}</p>
        <p className="mt-3 text-ink-soft">{pick(info.symbolNote, lang)}</p>
        <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-soft">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {t("gardenSymbolDisclaimer")}
        </p>
      </div>

      <section>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-olive-700">
          {stage < 0 ? t("gardenWillPlant") : t("gardenLessonsHere")}
        </h3>
        <ul className="divide-y divide-gold-300/40 overflow-hidden rounded-2xl ring-1 ring-gold-300/50">
          {lessons.map((l) => (
            <li key={l.id}>
              <Link href={`/lesson/${l.id}`} className="flex items-center justify-between gap-3 bg-ivory/60 px-4 py-3 hover:bg-parchment">
                <span>
                  <span className="block font-semibold text-olive-900">{pick(l.virtue, lang)}</span>
                  <span className="text-xs text-ink-soft">
                    {lang === "en" ? surahMeta(l.ref.surah).name : surahMeta(l.ref.surah).arabic} {refLabel(l.ref)}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-gold-600 rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {stage >= 0 && (
        <>
          <section>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-olive-700">{t("gardenYourPractices")}</h3>
            {practices.length ? (
              <ul className="space-y-2 text-sm">
                {practices.slice(0, 12).map((p) => {
                  const lesson = LESSONS_BY_ID[p.lessonId];
                  const i = Number(p.action.split("-")[1]);
                  return (
                    <li key={`${p.date}${p.lessonId}${p.action}`} className="rounded-xl bg-sage-100/70 px-3 py-2">
                      <span className="block text-xs text-ink-soft">{formatDate(parseDateKey(p.date), lang)}</span>
                      {pick(lesson.practices[i], lang)}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-ink-soft">{t("gardenNoPractices")}</p>
            )}
          </section>
          <section>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-olive-700">{t("gardenYourReflections")}</h3>
            {reflections.length ? (
              <ul className="space-y-2 text-sm">
                {reflections.slice(0, 8).map((j) => (
                  <li key={j.id} className="rounded-xl bg-parchment/70 px-3 py-2">
                    <span className="block text-xs text-ink-soft">{formatDate(parseDateKey(j.date), lang)}</span>
                    <span className="line-clamp-3 whitespace-pre-wrap">{j.text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-soft">{t("gardenNoReflections")}</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export function SeedlingDetails() {
  const startedOn = useRawdah((s) => s.startedOn);
  const { t, lang } = useT();
  return (
    <div className="space-y-3">
      <p className="text-ink-soft">
        {t("gardenSeedlingBody", { date: startedOn ? formatDate(parseDateKey(startedOn), lang) : "" })}
      </p>
      <p className="flex items-start gap-1.5 text-xs text-ink-soft">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        {t("participationNote")}
      </p>
      <Link href="/journey" className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-600 hover:underline">
        {t("gardenHistory")}
        <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
      </Link>
    </div>
  );
}
