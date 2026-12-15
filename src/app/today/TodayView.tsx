"use client";
import { LESSONS_BY_ID } from "@/content/lessons";
import { LessonView } from "@/components/LessonView";
import { Loading } from "@/components/Providers";
import { useRawdah } from "@/lib/store";
import { useT, useToday } from "@/lib/hooks";
import { journeyCycle } from "@/lib/garden";

export function TodayView() {
  const today = useToday();
  const assignments = useRawdah((s) => s.assignments);
  const { t } = useT();
  const lesson = LESSONS_BY_ID[assignments[today]];
  // Assigned by the Effects component on load; show the emblem until then.
  if (!lesson) return <Loading />;
  const cycle = journeyCycle(assignments, today);
  const kicker = `${t("todayDay", { day: lesson.day })}${cycle > 1 ? ` · ${t("todayCycle", { cycle })}` : ""}`;
  return <LessonView key={lesson.id} lesson={lesson} mode="today" kicker={kicker} />;
}
