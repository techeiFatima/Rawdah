/**
 * Pure garden logic. No React, no storage — unit tested in tests/garden.test.ts.
 *
 * Ethics built in:
 * - Growth only ever increases. Nothing wilts or is removed for missed days.
 * - Care is recorded per (date, lesson, action), so repeating the same action
 *   on the same day never grants a second reward.
 * - Missing days never skips lessons: a new lesson is assigned only on days the
 *   user actually opens the app, continuing from where they left off.
 * - Nothing here is shown as a score. Growth is presented only as the garden.
 */
import { LESSONS } from "@/content/lessons";
import { ELEMENT_ORDER } from "@/content/elements";
import type { ElementKey } from "@/content/types";
import type { DateKey } from "./date";

export type CareAction = "read" | "practice-0" | "practice-1" | "practice-2" | "reflect";

export interface CareRecord {
  date: DateKey;
  lessonId: string;
  action: CareAction;
  element: ElementKey;
  at: number;
}

export const careKey = (date: DateKey, lessonId: string, action: CareAction) =>
  `${date}|${lessonId}|${action}`;

/** Care needed to reach each element stage (index = stage). */
export const STAGE_THRESHOLDS = [1, 4, 9, 16, 26] as const;
export const MAX_STAGE = STAGE_THRESHOLDS.length - 1;

/** -1 means not yet planted. */
export function stageFor(care: number): number {
  let stage = -1;
  STAGE_THRESHOLDS.forEach((t, i) => {
    if (care >= t) stage = i;
  });
  return stage;
}

export type MilestoneKey =
  | "path"
  | "hedges"
  | "wall"
  | "arcade"
  | "lanterns"
  | "bench"
  | "gate"
  | "birds"
  | "pavilion"
  | "pomegranate"
  | "grapevine"
  | "palms"
  | "fig";

/** Garden structures that appear as overall participation grows. */
export const MILESTONES: { key: MilestoneKey; at: number }[] = [
  { key: "path", at: 0 },
  { key: "hedges", at: 3 },
  { key: "pomegranate", at: 5 },
  { key: "wall", at: 8 },
  { key: "grapevine", at: 11 },
  { key: "arcade", at: 16 },
  { key: "palms", at: 20 },
  { key: "lanterns", at: 24 },
  { key: "fig", at: 28 },
  { key: "bench", at: 32 },
  { key: "gate", at: 45 },
  { key: "birds", at: 60 },
  { key: "pavilion", at: 85 },
];

/**
 * The orchard: fruit-bearing plants the Quran mentions, planted as overall
 * participation grows. Each is young when it appears and bears fruit that can
 * be gathered from `fruitAt` acts of care onward.
 */
export const ORCHARD = {
  pomegranate: { at: 5, fruitAt: 9 },
  grapevine: { at: 11, fruitAt: 15 },
  palms: { at: 20, fruitAt: 26 },
  fig: { at: 28, fruitAt: 34 },
} as const;
export type OrchardKey = keyof typeof ORCHARD;

/** 0 = not planted, between 0 and 1 while young, 1 = bearing fruit. */
export function orchardGrowth(key: OrchardKey, total: number, planted: boolean): number {
  const { at, fruitAt } = ORCHARD[key];
  if (!planted && total < at) return 0;
  return Math.min(1, Math.max(0.35, 0.35 + (0.65 * (total - at)) / (fruitAt - at)));
}

export function milestonesFor(total: number): Set<MilestoneKey> {
  return new Set(MILESTONES.filter((m) => total >= m.at).map((m) => m.key));
}

/** The seedling planted at onboarding grows with every act of care. */
export const SEEDLING_THRESHOLDS = [0, 5, 15, 35, 70, 120] as const;
export function seedlingStage(total: number): number {
  let stage = 0;
  SEEDLING_THRESHOLDS.forEach((t, i) => {
    if (total >= t) stage = i;
  });
  return stage;
}

export function careByElement(care: Record<string, CareRecord>): Record<ElementKey, number> {
  const out = Object.fromEntries(ELEMENT_ORDER.map((k) => [k, 0])) as Record<ElementKey, number>;
  for (const c of Object.values(care)) out[c.element] += 1;
  return out;
}

export interface GardenSnapshot {
  total: number;
  stages: Record<ElementKey, number>;
  milestones: Set<MilestoneKey>;
  seedling: number;
}

export function snapshot(care: Record<string, CareRecord>): GardenSnapshot {
  const counts = careByElement(care);
  const stages = Object.fromEntries(
    ELEMENT_ORDER.map((k) => [k, stageFor(counts[k])]),
  ) as Record<ElementKey, number>;
  const total = Object.keys(care).length;
  return { total, stages, milestones: milestonesFor(total), seedling: seedlingStage(total) };
}

export type GardenEvent =
  | { id: string; date: DateKey; at: number; type: "seed"; element: ElementKey }
  | { id: string; date: DateKey; at: number; type: "planted" | "grew"; element: ElementKey; stage: number }
  | { id: string; date: DateKey; at: number; type: "milestone"; milestone: MilestoneKey }
  | { id: string; date: DateKey; at: number; type: "seedling"; stage: number };

/** Events describing what changed between two snapshots (growth only). */
export function diffEvents(
  before: GardenSnapshot,
  after: GardenSnapshot,
  date: DateKey,
  at: number,
): GardenEvent[] {
  const events: GardenEvent[] = [];
  for (const k of ELEMENT_ORDER) {
    if (after.stages[k] > before.stages[k]) {
      events.push({
        id: `${k}-${after.stages[k]}`,
        date,
        at,
        type: before.stages[k] < 0 ? "planted" : "grew",
        element: k,
        stage: after.stages[k],
      });
    }
  }
  for (const m of MILESTONES) {
    if (m.key !== "path" && after.milestones.has(m.key) && !before.milestones.has(m.key)) {
      events.push({ id: `milestone-${m.key}`, date, at, type: "milestone", milestone: m.key });
    }
  }
  if (after.seedling > before.seedling) {
    events.push({ id: `seedling-${after.seedling}`, date, at, type: "seedling", stage: after.seedling });
  }
  return events;
}

/**
 * The lesson for a given local date. If none was assigned yet, continue from
 * the most recently assigned lesson — so missed days never skip content.
 */
export function nextAssignment(assignments: Record<DateKey, string>, date: DateKey): string {
  if (assignments[date]) return assignments[date];
  const earlier = Object.keys(assignments)
    .filter((d) => d < date)
    .sort();
  if (!earlier.length) return LESSONS[0].id;
  const last = assignments[earlier[earlier.length - 1]];
  const idx = LESSONS.findIndex((l) => l.id === last);
  return LESSONS[(idx + 1) % LESSONS.length].id;
}

/** Which time through the 30-day journey (1 = first) a date belongs to. */
export function journeyCycle(assignments: Record<DateKey, string>, date: DateKey): number {
  const upTo = Object.keys(assignments).filter((d) => d <= date).length;
  return Math.max(1, Math.ceil(upTo / LESSONS.length));
}

/**
 * What the garden shows: growth already reached is never taken back, even if
 * an accidental tap is undone. Stages are the higher of current care and the
 * highest stage recorded in the garden's history.
 */
export function displaySnapshot(
  care: Record<string, CareRecord>,
  events: GardenEvent[],
): GardenSnapshot {
  const s = snapshot(care);
  const stages = { ...s.stages };
  const milestones = new Set(s.milestones);
  let seedling = s.seedling;
  for (const e of events) {
    if ((e.type === "planted" || e.type === "grew") && e.stage > stages[e.element]) stages[e.element] = e.stage;
    if (e.type === "milestone") milestones.add(e.milestone);
    if (e.type === "seedling" && e.stage > seedling) seedling = e.stage;
  }
  return { ...s, stages, milestones, seedling };
}

/** sessionStorage key: element to highlight briefly when the garden next opens. */
export const HIGHLIGHT_KEY = "rawdah:highlight";
