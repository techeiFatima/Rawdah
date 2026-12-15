/** Local-calendar helpers. Lessons are assigned by the user's local date. */

export type DateKey = string; // YYYY-MM-DD in local time

export function localDateKey(d: Date = new Date()): DateKey {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export type TimeOfDay = "dawn" | "day" | "dusk" | "night";

export function timeOfDayFor(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}

/** Morning teaching until mid-afternoon, evening reflection after. */
export function isEvening(hour: number): boolean {
  return hour >= 16 || hour < 4;
}

export type Season = "spring" | "summer" | "autumn" | "winter";

export function seasonFor(month: number, hemisphere: "north" | "south"): Season {
  // month: 0-11
  const north: Season[] = [
    "winter", "winter", "spring", "spring", "spring", "summer",
    "summer", "summer", "autumn", "autumn", "autumn", "winter",
  ];
  const s = north[month];
  if (hemisphere === "north") return s;
  return ({ winter: "summer", summer: "winter", spring: "autumn", autumn: "spring" } as const)[s];
}

/** Small deterministic hash so "auto" weather is stable for a given day. */
export function dayHash(key: DateKey): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}
