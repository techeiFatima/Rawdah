import { describe, expect, it } from "vitest";
import { LESSONS } from "@/content/lessons";
import {
  careKey,
  diffEvents,
  displaySnapshot,
  journeyCycle,
  nextAssignment,
  seedlingStage,
  snapshot,
  stageFor,
  type CareAction,
  type CareRecord,
} from "@/lib/garden";
import { ORCHARD, milestonesFor, orchardGrowth } from "@/lib/garden";
import { localDateKey, seasonFor } from "@/lib/date";

const rec = (date: string, lessonId: string, action: CareAction): [string, CareRecord] => {
  const l = LESSONS.find((x) => x.id === lessonId)!;
  return [careKey(date, lessonId, action), { date, lessonId, action, element: l.element, at: 0 }];
};

describe("stages", () => {
  it("maps care counts to stages", () => {
    expect(stageFor(0)).toBe(-1);
    expect(stageFor(1)).toBe(0);
    expect(stageFor(3)).toBe(0);
    expect(stageFor(4)).toBe(1);
    expect(stageFor(26)).toBe(4);
    expect(stageFor(1000)).toBe(4);
    expect(seedlingStage(0)).toBe(0);
    expect(seedlingStage(5)).toBe(1);
  });
});

describe("duplicate protection", () => {
  it("counts the same action on the same day once", () => {
    const care = Object.fromEntries([rec("2026-01-01", "patience", "read"), rec("2026-01-01", "patience", "read")]);
    expect(snapshot(care).total).toBe(1);
  });
  it("counts the same action on different days separately", () => {
    const care = Object.fromEntries([rec("2026-01-01", "patience", "read"), rec("2026-01-02", "patience", "read")]);
    expect(snapshot(care).total).toBe(2);
  });
});

describe("daily assignment", () => {
  it("starts with the first lesson", () => {
    expect(nextAssignment({}, "2026-01-01")).toBe(LESSONS[0].id);
  });
  it("keeps the lesson already assigned for a date", () => {
    expect(nextAssignment({ "2026-01-01": "gratitude" }, "2026-01-01")).toBe("gratitude");
  });
  it("continues from the last lesson after missed days (no skipping)", () => {
    const a = { "2026-01-01": LESSONS[0].id, "2026-01-02": LESSONS[1].id };
    expect(nextAssignment(a, "2026-02-20")).toBe(LESSONS[2].id);
  });
  it("wraps around after the 30th lesson and counts journeys", () => {
    const a: Record<string, string> = {};
    LESSONS.forEach((l, i) => (a[`2026-01-${String(i + 1).padStart(2, "0")}`] = l.id));
    expect(nextAssignment(a, "2026-02-01")).toBe(LESSONS[0].id);
    expect(journeyCycle(a, "2026-01-30")).toBe(1);
    expect(journeyCycle({ ...a, "2026-02-01": LESSONS[0].id }, "2026-02-01")).toBe(2);
  });
});

describe("growth events", () => {
  it("reports planting, then growth", () => {
    const before = snapshot({});
    const one = Object.fromEntries([rec("2026-01-01", "patience", "read")]);
    const ev = diffEvents(before, snapshot(one), "2026-01-01", 1);
    expect(ev.map((e) => e.id)).toContain("olive-0");
    expect(ev.find((e) => e.id === "olive-0")?.type).toBe("planted");
  });
  it("reports milestones once thresholds are reached", () => {
    const care = Object.fromEntries([
      rec("2026-01-01", "patience", "read"),
      rec("2026-01-01", "patience", "practice-0"),
    ]);
    const more = { ...care, ...Object.fromEntries([rec("2026-01-01", "patience", "reflect")]) };
    const ev = diffEvents(snapshot(care), snapshot(more), "2026-01-01", 1);
    expect(ev.map((e) => e.id)).toContain("milestone-hedges");
  });
});

describe("the garden never shrinks", () => {
  it("keeps the highest stage recorded even if care is undone", () => {
    const care = Object.fromEntries([rec("2026-01-01", "patience", "read")]);
    const events = diffEvents(snapshot({}), snapshot(care), "2026-01-01", 1);
    const shown = displaySnapshot({}, events);
    expect(shown.stages.olive).toBe(0);
    expect(shown.milestones.has("path")).toBe(true);
  });
});

describe("dates", () => {
  it("uses the local calendar date", () => {
    expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(localDateKey(new Date(2026, 0, 6, 0, 1))).toBe("2026-01-06");
  });
  it("flips seasons by hemisphere", () => {
    expect(seasonFor(0, "north")).toBe("winter");
    expect(seasonFor(0, "south")).toBe("summer");
  });
});

describe("orchard", () => {
  it("plants each fruit tree at its threshold and never shrinks it below young", () => {
    expect(milestonesFor(4).has("pomegranate")).toBe(false);
    expect(milestonesFor(5).has("pomegranate")).toBe(true);
    expect(orchardGrowth("pomegranate", 5, true)).toBeCloseTo(0.35);
    expect(orchardGrowth("pomegranate", ORCHARD.pomegranate.fruitAt, true)).toBe(1);
    expect(orchardGrowth("pomegranate", 200, true)).toBe(1);
    // already planted (shown from history) stays at least young
    expect(orchardGrowth("fig", 3, true)).toBeCloseTo(0.35);
    expect(orchardGrowth("fig", 3, false)).toBe(0);
  });
});
