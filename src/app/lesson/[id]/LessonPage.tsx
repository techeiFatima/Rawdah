"use client";
import { LESSONS_BY_ID } from "@/content/lessons";
import { LessonView } from "@/components/LessonView";
import { useRawdah } from "@/lib/store";
import { useT, useToday } from "@/lib/hooks";

export function LessonPage({ id }: { id: string }) {
  const lesson = LESSONS_BY_ID[id];
  const today = useToday();
  const assignments = useRawdah((s) => s.assignments);
  const { t } = useT();
  const assignedDates = Object.keys(assignments).filter((d) => assignments[d] === id);
  // Today's lesson, a lesson met on an earlier day, or one still ahead.
  const mode = assignments[today] === id ? "today" : assignedDates.some((d) => d < today) ? "revisit" : "later";
  const kicker = mode === "today" ? t("todayDay", { day: lesson.day }) : t("libraryLesson");
  return <LessonView key={id} lesson={lesson} mode={mode} kicker={kicker} />;
}
