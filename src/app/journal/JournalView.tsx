"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { LESSONS_BY_ID } from "@/content/lessons";
import { useGrowthFeedback } from "@/components/Growth";
import { Button, PageHeader } from "@/components/ui";
import { useRawdah, type JournalEntry } from "@/lib/store";
import { useT, useToday } from "@/lib/hooks";
import { formatDate, pick } from "@/lib/i18n";
import { parseDateKey } from "@/lib/date";
import { careKey } from "@/lib/garden";
import { downloadFile } from "@/lib/download";

export function JournalView() {
  const { t, lang } = useT();
  const today = useToday();
  const journal = useRawdah((s) => s.journal);
  const lessonId = useRawdah((s) => s.assignments[today]);
  const reflected = useRawdah((s) => !!(lessonId && s.care[careKey(today, lessonId, "reflect")]));
  const addJournal = useRawdah((s) => s.addJournal);
  const addCare = useRawdah((s) => s.addCare);
  const growth = useGrowthFeedback();
  const [composing, setComposing] = useState<"free" | "prompt" | null>(null);
  const lesson = lessonId ? LESSONS_BY_ID[lessonId] : undefined;

  // Open an entry linked from elsewhere (e.g. "Edit in journal").
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 200);
    return () => clearTimeout(timer);
  }, []);

  const saveNew = (text: string) => {
    if (composing === "prompt" && lesson) {
      addJournal({ kind: "reflection", date: today, lessonId: lesson.id, prompt: pick(lesson.reflection, lang), text });
      growth.show(addCare(lesson.id, "reflect", today));
    } else {
      addJournal({ kind: "free", date: today, text });
    }
    setComposing(null);
  };

  const exportJournal = () => {
    const lines = journal
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((j) => [`# ${j.date}${j.prompt ? ` — ${j.prompt}` : ""}`, "", j.text, ""].join("\n"));
    downloadFile(`rawdah-journal-${today}.md`, lines.join("\n"), "text/markdown");
  };

  return (
    <div>
      <PageHeader title={t("journalTitle")} subtitle={t("journalIntro")} />
      <div className="mx-auto max-w-3xl space-y-8 px-5 pb-10">
        <details className="rounded-2xl bg-sage-100/70 px-4 py-3 text-sm text-olive-800">
          <summary className="flex cursor-pointer items-center gap-2 font-semibold">
            <Lock className="h-4 w-4" aria-hidden /> {t("journalPrivacyTitle")}
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-6">
            <li>{t("journalPrivacy1")}</li>
            <li>{t("journalPrivacy2")}</li>
            <li>{t("journalPrivacy3")}</li>
          </ul>
        </details>

        {lesson && !reflected && (
          <section className="parchment rounded-[1.75rem] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta-600">{t("journalPromptToday")}</p>
            <p className="mt-2 font-display text-2xl text-olive-900">{pick(lesson.reflection, lang)}</p>
            <p className="mt-1 text-sm text-ink-soft">
              <Link href="/today" className="underline decoration-gold-300 underline-offset-4">
                {pick(lesson.virtue, lang)}
              </Link>
            </p>
            {composing === "prompt" ? (
              <Composer placeholder={t("reflectionPlaceholder")} onSave={saveNew} onCancel={() => setComposing(null)} />
            ) : (
              <Button className="mt-4" onClick={() => setComposing("prompt")}>
                {t("journalWriteToday")}
              </Button>
            )}
          </section>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setComposing("free")} disabled={composing === "free"}>
            <Plus className="h-4 w-4" aria-hidden /> {t("journalNew")}
          </Button>
          {journal.length > 0 && (
            <Button variant="ghost" onClick={exportJournal}>
              <Download className="h-4 w-4" aria-hidden /> {t("journalExport")}
            </Button>
          )}
        </div>
        {composing === "free" && (
          <section className="parchment rounded-[1.75rem] p-5">
            <h2 className="font-display text-2xl text-olive-900">{t("journalFree")}</h2>
            <Composer placeholder={t("journalFreePlaceholder")} onSave={saveNew} onCancel={() => setComposing(null)} />
          </section>
        )}

        {journal.length === 0 ? (
          <p className="py-8 text-center text-ink-soft">{t("journalEmpty")}</p>
        ) : (
          <ol className="space-y-4">
            {journal
              .slice()
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((j) => (
                <Entry key={j.id} entry={j} />
              ))}
          </ol>
        )}
      </div>
      {growth.ui}
    </div>
  );
}

function Composer({
  initial = "",
  placeholder,
  onSave,
  onCancel,
}: {
  initial?: string;
  placeholder: string;
  onSave: (text: string) => void;
  onCancel: () => void;
}) {
  const { t } = useT();
  const [text, setText] = useState(initial);
  return (
    <div className="mt-4">
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full resize-y rounded-2xl border-0 bg-ivory px-4 py-3 text-base text-ink ring-1 ring-gold-300 focus:ring-2 focus:ring-olive-600 focus:outline-none"
      />
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          {t("journalCancel")}
        </Button>
        <Button onClick={() => text.trim() && onSave(text.trim())} disabled={!text.trim()}>
          {t("journalSave")}
        </Button>
      </div>
    </div>
  );
}

function Entry({ entry }: { entry: JournalEntry }) {
  const { t, lang } = useT();
  const update = useRawdah((s) => s.updateJournal);
  const remove = useRawdah((s) => s.deleteJournal);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const lesson = entry.lessonId ? LESSONS_BY_ID[entry.lessonId] : undefined;
  const heading = lesson ? t("journalReflectionOn", { virtue: pick(lesson.virtue, lang) }) : t("journalFree");
  // Show the question in the reader's current language when it came from a lesson.
  const prompt = lesson ? pick(lesson.reflection, lang) : entry.prompt;

  return (
    <li id={entry.id} className="scroll-mt-24 rounded-[1.5rem] bg-ivory/80 p-5 ring-1 ring-gold-300/60">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-semibold text-olive-900">
          {lesson ? (
            <Link href={`/lesson/${lesson.id}`} className="hover:underline">
              {heading}
            </Link>
          ) : (
            heading
          )}
        </h3>
        <p className="text-xs text-ink-soft">
          {formatDate(parseDateKey(entry.date), lang)}
          {entry.updatedAt > entry.createdAt + 1000 && ` · ${t("journalUpdated")}`}
        </p>
      </div>
      {prompt && <p className="mt-1 text-sm italic text-olive-700">{prompt}</p>}
      {editing ? (
        <Composer
          initial={entry.text}
          placeholder={t("journalFreePlaceholder")}
          onSave={(text) => {
            update(entry.id, text);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-ink">{entry.text}</p>
      )}
      {!editing && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          {confirming ? (
            <>
              <span className="text-sm text-terracotta-700" role="alert">
                {t("journalDeleteConfirm")}
              </span>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                {t("journalCancel")}
              </Button>
              <Button variant="danger" onClick={() => remove(entry.id)}>
                {t("journalDelete")}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setEditing(true)}>
                <Pencil className="h-4 w-4" aria-hidden /> {t("journalEdit")}
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(true)}>
                <Trash2 className="h-4 w-4" aria-hidden /> {t("journalDelete")}
              </Button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
