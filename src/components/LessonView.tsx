"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ExternalLink, Info, Moon, Sparkles } from "lucide-react";
import { ELEMENTS } from "@/content/elements";
import type { Lesson } from "@/content/types";
import { useRawdah } from "@/lib/store";
import { useNow, useT, useToday } from "@/lib/hooks";
import { pick } from "@/lib/i18n";
import { careKey, type CareAction } from "@/lib/garden";
import { isEvening } from "@/lib/date";
import { lessonContextVerses, lessonMainVerses, quranComUrl, refLabel, surahMeta, tanzilUrl, BASMALA } from "@/lib/quran";
import { useGrowthFeedback } from "./Growth";
import { Basmala, VerseBlock } from "./quran/Verse";
import { Badge, Button, Ornament, Shamsa } from "./ui";

type Mode = "today" | "revisit" | "later";

/** Shared teaching page used by /today and /lesson/[id]. */
export function LessonView({ lesson, mode, kicker }: { lesson: Lesson; mode: Mode; kicker: string }) {
  const { t, lang } = useT();
  const today = useToday();
  const now = useNow();
  const care = useRawdah((s) => s.care);
  const addCare = useRawdah((s) => s.addCare);
  const removeCare = useRawdah((s) => s.removeCare);
  const growth = useGrowthFeedback();
  const surah = surahMeta(lesson.ref.surah);
  const element = ELEMENTS[lesson.element];
  const main = lessonMainVerses(lesson);
  const interactive = mode !== "later";
  const has = (a: CareAction) => !!care[careKey(today, lesson.id, a)];

  const act = (a: CareAction) => growth.show(addCare(lesson.id, a, today));
  const togglePractice = (i: 0 | 1 | 2) => {
    const a = `practice-${i}` as CareAction;
    if (has(a)) removeCare(lesson.id, a, today);
    else act(a);
  };

  // Jump to the reflection when arriving from the evening prompt.
  useEffect(() => {
    if (window.location.hash === "#reflection") {
      const id = setTimeout(() => document.getElementById("reflection")?.scrollIntoView({ behavior: "smooth" }), 150);
      return () => clearTimeout(id);
    }
  }, []);

  const surahName = lang === "en" ? `${surah.name} (${surah.meaning})` : surah.arabic;
  const verseOne = main.find((v) => v.a === 1);

  return (
    <article className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
      {/* Title */}
      <header className="relative isolate pt-8 text-center sm:pt-12">
        <Shamsa className="pointer-events-none absolute left-1/2 top-2 -z-10 h-64 w-64 -translate-x-1/2 opacity-35 sm:h-80 sm:w-80" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta-600">{kicker}</p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-olive-900 sm:text-6xl">{pick(lesson.virtue, lang)}</h1>
        {lang === "en" && (
          <p lang="ar" className="font-arabic mt-1 text-3xl text-gold-600">
            {lesson.arabicTerm}
          </p>
        )}
        <p className="mt-3 text-sm text-ink-soft">
          {t("nourishes")}: {pick(element.name, lang)}
        </p>
        {mode === "today" && <p className="mx-auto mt-4 max-w-md text-sm text-ink-soft">{t("morningNote")}</p>}
      </header>

      {mode !== "today" && (
        <p className="mx-auto mt-6 flex max-w-xl items-start gap-2 rounded-2xl bg-sage-100/70 px-4 py-3 text-sm text-olive-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {mode === "later" ? t("lessonLater") : t("lessonRevisit")}
        </p>
      )}

      {/* The verse */}
      <section aria-labelledby="verse-h" className="illuminated mt-10">
        <div className="illuminated-inner px-2 py-6 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-3">
          <h2 id="verse-h" className="font-display text-xl font-semibold text-olive-800">
            {main.length > 1 ? t("theVerses") : t("theVerse")}
          </h2>
          <p className="text-sm text-ink-soft">
            {surahName} · {refLabel(lesson.ref)}
          </p>
        </div>
        <Ornament className="my-3" />
        {verseOne?.basmala && <Basmala text={verseOne.basmala} />}
        {main.map((v) => (
          <VerseBlock key={v.key} s={v.s} a={v.a} ar={v.ar} en={v.en} fa={v.fa} />
        ))}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 text-sm">
          <a
            href={quranComUrl(lesson.ref)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-olive-700 underline decoration-gold-300 underline-offset-4 hover:text-olive-900"
          >
            {t("readOnQuranCom")} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
          <a
            href={tanzilUrl(lesson.ref.surah, lesson.ref.from)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-olive-700 underline decoration-gold-300 underline-offset-4 hover:text-olive-900"
          >
            {t("viewOnTanzil")} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
          <Link
            href={`/surah/${lesson.ref.surah}#v${lesson.ref.from}`}
            className="font-semibold text-olive-700 underline decoration-gold-300 underline-offset-4 hover:text-olive-900"
          >
            {t("readFullSurah")}
          </Link>
        </div>
        <p className="mt-3 px-4 text-xs text-ink-soft">{t("sourceLine")}</p>
        </div>
      </section>

      {interactive && (
        <div className="mt-6 flex justify-center">
          {has("read") ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-5 py-2.5 text-sm font-semibold text-olive-800">
              <Check className="h-4 w-4" aria-hidden /> {t("markedRead")}
            </p>
          ) : (
            <Button onClick={() => act("read")}>
              <Sparkles className="h-4 w-4" aria-hidden /> {t("markRead")}
            </Button>
          )}
        </div>
      )}

      <Context lesson={lesson} />

      {/* Understanding */}
      <section aria-labelledby="und-h" className="mt-10">
        <SectionTitle id="und-h">{t("understanding")}</SectionTitle>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="terracotta">{lesson.review.status === "draft" ? t("draftBadge") : lesson.review.reviewer}</Badge>
        </div>
        <p className="mt-2 text-sm italic text-ink-soft">{t("explanationLabel")}</p>
        {lang !== "en" && <p className="mt-1 text-sm text-ink-soft">{t("explanationEnglishOnly")}</p>}
        <div dir="ltr" lang="en" className="mt-4 space-y-4 text-start text-lg leading-relaxed text-ink">
          {lesson.explanation.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {/* Practice */}
      <section aria-labelledby="prac-h" className="mt-10">
        <SectionTitle id="prac-h">{t("practiceToday")}</SectionTitle>
        <p className="mt-2 text-sm text-ink-soft">{t("practiceNote")}</p>
        <ul className="mt-4 space-y-3">
          {lesson.practices.map((p, i) => {
            const done = has(`practice-${i}` as CareAction);
            const idx = i as 0 | 1 | 2;
            return (
              <li key={i}>
                {interactive ? (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl px-4 py-3.5 ring-1 transition-colors ${
                      done ? "bg-sage-100 ring-sage-300" : "bg-ivory/70 ring-gold-300/60 hover:bg-parchment"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => togglePractice(idx)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ring-2 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-olive-600 ${
                        done ? "bg-olive-600 text-ivory ring-olive-600" : "ring-sage-400"
                      }`}
                    >
                      {done && <Check className="h-4 w-4" />}
                    </span>
                    <span className="text-base text-ink">{pick(p, lang)}</span>
                  </label>
                ) : (
                  <p className="rounded-2xl bg-ivory/70 px-4 py-3.5 text-ink ring-1 ring-gold-300/60">{pick(p, lang)}</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <Reflection lesson={lesson} interactive={interactive} evening={isEvening(now.getHours())} onCare={growth.show} />

      <p className="mt-10 text-center text-xs text-ink-soft">{t("participationNote")}</p>
      {growth.ui}
    </article>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-3xl font-semibold text-olive-900">
      {children}
    </h2>
  );
}

function Context({ lesson }: { lesson: Lesson }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const verses = useMemo(() => lessonContextVerses(lesson), [lesson]);
  const inRef = (a: number) => a >= lesson.ref.from && a <= lesson.ref.to;
  const sameAsMain = lesson.context.from === lesson.ref.from && lesson.context.to === lesson.ref.to;
  return (
    <section aria-labelledby="ctx-h" className="mt-10">
      <SectionTitle id="ctx-h">{t("context")}</SectionTitle>
      {lang !== "en" && <p className="mt-2 text-sm text-ink-soft">{t("explanationEnglishOnly")}</p>}
      <p dir="ltr" lang="en" className="mt-3 text-start text-lg leading-relaxed text-ink">
        {lesson.contextNote}
      </p>
      {!sameAsMain && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="ctx-verses"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-sm font-semibold text-olive-800 ring-1 ring-gold-300 hover:bg-parchment"
          >
            {open ? t("hideSurrounding") : t("showSurrounding")} ({refLabel({ surah: lesson.ref.surah, ...lesson.context })})
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {open && (
            <div id="ctx-verses" className="parchment mt-4 rounded-[1.5rem] px-1 py-3 sm:px-3">
              {verses.find((v) => v.a === 1)?.basmala && <Basmala text={BASMALA} />}
              {verses.map((v) => (
                <VerseBlock key={v.key} s={v.s} a={v.a} ar={v.ar} en={v.en} fa={v.fa} size="md" highlight={inRef(v.a)} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Reflection({
  lesson,
  interactive,
  evening,
  onCare,
}: {
  lesson: Lesson;
  interactive: boolean;
  evening: boolean;
  onCare: (r: ReturnType<ReturnType<typeof useRawdah.getState>["addCare"]>) => void;
}) {
  const { t, lang } = useT();
  const today = useToday();
  const journal = useRawdah((s) => s.journal);
  const addJournal = useRawdah((s) => s.addJournal);
  const addCare = useRawdah((s) => s.addCare);
  const [text, setText] = useState("");
  const question = pick(lesson.reflection, lang);
  const saved = journal.filter((j) => j.lessonId === lesson.id && j.date === today);

  const save = () => {
    const v = text.trim();
    if (!v) return;
    addJournal({ kind: "reflection", date: today, lessonId: lesson.id, prompt: question, text: v });
    setText("");
    onCare(addCare(lesson.id, "reflect", today));
  };

  return (
    <section
      id="reflection"
      aria-labelledby="refl-h"
      className={`mt-10 scroll-mt-6 rounded-[2rem] p-5 sm:p-7 ${evening ? "bg-olive-900 text-ivory" : "parchment"}`}
    >
      <h2 id="refl-h" className={`flex items-center gap-2 font-display text-3xl font-semibold ${evening ? "text-ivory" : "text-olive-900"}`}>
        <Moon className="h-6 w-6 text-gold-300" aria-hidden />
        {t("eveningReflection")}
      </h2>
      <p className={`mt-1 text-sm ${evening ? "text-sage-200" : "text-ink-soft"}`}>
        {evening ? t("eveningHasCome") : t("reflectionAnyTime")}
      </p>
      <p className={`mt-4 font-display text-2xl leading-snug ${evening ? "text-gold-100" : "text-olive-800"}`}>{question}</p>

      {saved.map((j) => (
        <blockquote
          key={j.id}
          className={`mt-4 whitespace-pre-wrap rounded-2xl px-4 py-3 ${evening ? "bg-olive-800/70" : "bg-ivory/80 ring-1 ring-gold-300/50"}`}
        >
          {j.text}
          <footer className="mt-2 text-xs opacity-80">
            {t("reflectionSaved")}{" "}
            <Link href={`/journal#${j.id}`} className="font-semibold underline underline-offset-4">
              {t("editInJournal")}
            </Link>
          </footer>
        </blockquote>
      ))}

      {interactive && (
        <div className="mt-4">
          <label htmlFor="refl-text" className="sr-only">
            {question}
          </label>
          <textarea
            id="refl-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={t("reflectionPlaceholder")}
            className="w-full resize-y rounded-2xl border-0 bg-ivory px-4 py-3 text-base text-ink ring-1 ring-gold-300 placeholder:text-ink-soft/70 focus:ring-2 focus:ring-olive-600 focus:outline-none"
          />
          <div className="mt-3 flex justify-end">
            <Button onClick={save} disabled={!text.trim()} variant={evening ? "secondary" : "primary"}>
              {t("saveReflection")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
