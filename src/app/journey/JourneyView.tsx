"use client";
import { useMemo } from "react";
import Link from "next/link";
import { BookOpen, Check, HandHeart, Moon } from "lucide-react";
import { ELEMENTS, ELEMENT_ORDER } from "@/content/elements";
import { LESSONS_BY_ID } from "@/content/lessons";
import { ElementGlyph } from "@/components/ElementGlyph";
import { useGarden } from "@/components/useGarden";
import { PageHeader } from "@/components/ui";
import { useRawdah } from "@/lib/store";
import { useT } from "@/lib/hooks";
import { formatDate, pick, type TKey } from "@/lib/i18n";
import { parseDateKey } from "@/lib/date";
import type { CareRecord, GardenEvent } from "@/lib/garden";

export function JourneyView() {
  const { t, lang } = useT();
  const { snap } = useGarden();
  const care = useRawdah((s) => s.care);
  const events = useRawdah((s) => s.events);
  const journal = useRawdah((s) => s.journal);
  const assignments = useRawdah((s) => s.assignments);

  const explored = ELEMENT_ORDER.filter((k) => snap.stages[k] >= 0);

  // Days with a teaching, newest first, with what was done that day.
  const days = useMemo(() => {
    const byDate = new Map<string, Map<string, CareRecord[]>>();
    for (const [date, id] of Object.entries(assignments)) {
      if (!byDate.has(date)) byDate.set(date, new Map([[id, []]]));
    }
    for (const c of Object.values(care)) {
      const d = byDate.get(c.date) ?? new Map<string, CareRecord[]>();
      d.set(c.lessonId, [...(d.get(c.lessonId) ?? []), c]);
      byDate.set(c.date, d);
    }
    return [...byDate.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [assignments, care]);

  const history = [...events].sort((a, b) => b.at - a.at);
  const reflections = journal.filter((j) => j.kind === "reflection").sort((a, b) => b.createdAt - a.createdAt);

  const eventText = (e: GardenEvent) => {
    switch (e.type) {
      case "seed":
        return t("eventSeed");
      case "planted":
        return t("eventPlanted", { element: pick(ELEMENTS[e.element].name, lang) });
      case "grew":
        return t("eventGrew", { element: pick(ELEMENTS[e.element].name, lang), stage: pick(ELEMENTS[e.element].stages[e.stage], lang) });
      case "milestone":
        return t(`milestone_${e.milestone}` as TKey);
      case "seedling":
        return t("eventSeedling");
    }
  };

  return (
    <div>
      <PageHeader title={t("journeyTitle")} subtitle={t("journeyIntro")} />
      <div className="mx-auto max-w-3xl space-y-10 px-5 pb-10">
        <section aria-labelledby="explored-h">
          <h2 id="explored-h" className="font-display text-3xl font-semibold text-olive-900">
            {t("virtuesExplored")}
          </h2>
          {explored.length === 0 ? (
            <p className="mt-2 text-ink-soft">{t("journeyEmpty")}</p>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {explored.map((k) => (
                <li key={k} className="flex items-center gap-3 rounded-2xl bg-ivory/80 px-3 py-2.5 ring-1 ring-gold-300/60">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-parchment">
                    <ElementGlyph element={k} className="h-9 w-9" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-tight text-olive-900">{pick(ELEMENTS[k].virtue, lang)}</span>
                    <span className="block truncate text-xs text-ink-soft">{pick(ELEMENTS[k].stages[snap.stages[k]], lang)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="lessons-h">
          <h2 id="lessons-h" className="font-display text-3xl font-semibold text-olive-900">
            {t("lessonsAndPractices")}
          </h2>
          {days.length === 0 ? (
            <p className="mt-2 text-ink-soft">{t("journeyEmpty")}</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {days.map(([date, lessons]) => (
                <li key={date} className="rounded-2xl bg-ivory/70 px-4 py-3 ring-1 ring-gold-300/50">
                  <p className="text-xs font-semibold text-gold-600">{formatDate(parseDateKey(date), lang)}</p>
                  {[...lessons.entries()].map(([id, recs]) => {
                    const lesson = LESSONS_BY_ID[id];
                    if (!lesson) return null;
                    const did = new Set(recs.map((r) => r.action));
                    return (
                      <div key={id} className="mt-1">
                        <Link href={`/lesson/${id}`} className="font-semibold text-olive-900 hover:underline">
                          {pick(lesson.virtue, lang)}
                        </Link>
                        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                          {did.has("read") && (
                            <li className="flex items-center gap-1">
                              <BookOpen className="h-3.5 w-3.5" aria-hidden /> {t("read")}
                            </li>
                          )}
                          {([0, 1, 2] as const).map(
                            (i) =>
                              did.has(`practice-${i}`) && (
                                <li key={i} className="flex items-start gap-1">
                                  <HandHeart className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {pick(lesson.practices[i], lang)}
                                </li>
                              ),
                          )}
                          {did.has("reflect") && (
                            <li className="flex items-center gap-1">
                              <Moon className="h-3.5 w-3.5" aria-hidden /> {t("reflected")}
                            </li>
                          )}
                        </ul>
                      </div>
                    );
                  })}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="refl-h">
          <div className="flex items-baseline justify-between">
            <h2 id="refl-h" className="font-display text-3xl font-semibold text-olive-900">
              {t("reflections")}
            </h2>
            {reflections.length > 0 && (
              <Link href="/journal" className="text-sm font-semibold text-olive-700 hover:underline">
                {t("seeAll")}
              </Link>
            )}
          </div>
          {reflections.length === 0 ? (
            <p className="mt-2 text-ink-soft">{t("noReflectionsYet")}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {reflections.slice(0, 5).map((j) => (
                <li key={j.id}>
                  <Link href={`/journal#${j.id}`} className="block rounded-2xl bg-ivory/70 px-4 py-3 ring-1 ring-gold-300/50 hover:bg-parchment">
                    <span className="text-xs font-semibold text-gold-600">{formatDate(parseDateKey(j.date), lang)}</span>
                    <span className="mt-1 line-clamp-3 block whitespace-pre-wrap text-ink">{j.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="hist-h">
          <h2 id="hist-h" className="font-display text-3xl font-semibold text-olive-900">
            {t("gardenHistory")}
          </h2>
          <ol className="relative mt-4 space-y-3 border-s-2 border-gold-300/60 ps-5">
            {history.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -start-[1.72rem] top-1 grid h-4 w-4 place-items-center rounded-full bg-gold-300 text-olive-900">
                  <Check className="h-2.5 w-2.5" aria-hidden />
                </span>
                <p className="text-olive-900">{eventText(e)}</p>
                <p className="text-xs text-ink-soft">{formatDate(parseDateKey(e.date), lang)}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
