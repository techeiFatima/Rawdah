"use client";
import { useCallback, useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { useRawdah } from "./store";
import { dirFor, translate, type TKey } from "./i18n";
import { dayHash, localDateKey, seasonFor, timeOfDayFor, type Season, type TimeOfDay } from "./date";

/** True once saved data has been read from this browser's local storage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => useRawdah.persist.onFinishHydration(cb),
    () => useRawdah.persist.hasHydrated(),
    () => false,
  );
}

export function useLang() {
  return useRawdah((s) => s.prefs.language);
}

export function useT() {
  const lang = useLang();
  const t = useCallback(
    (key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );
  return { t, lang, dir: dirFor(lang) };
}

// A shared minute clock. The server (and hydration) sees a fixed snapshot;
// the browser reads the real time, so prerendering never captures "now".
const SERVER_NOW = new Date(0);
let clockNow: Date | null = null;
let clockTimer: ReturnType<typeof setInterval> | undefined;
const clockListeners = new Set<() => void>();
function subscribeClock(cb: () => void) {
  clockListeners.add(cb);
  if (!clockTimer) {
    clockTimer = setInterval(() => {
      clockNow = new Date();
      clockListeners.forEach((l) => l());
    }, 60_000);
  }
  return () => {
    clockListeners.delete(cb);
    if (!clockListeners.size && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = undefined;
    }
  };
}
function readClock() {
  if (!clockNow) clockNow = new Date();
  return clockNow;
}

/** Current time, refreshed every minute (so day changes and dusk arrive). */
export function useNow(): Date {
  return useSyncExternalStore(subscribeClock, readClock, () => SERVER_NOW);
}

export function useToday(): string {
  return localDateKey(useNow());
}

export interface GardenEnvironment {
  time: TimeOfDay;
  season: Season;
  rain: boolean;
  reduceMotion: boolean;
}

/** Whether to reduce motion: the in-app choice, or the device setting. */
export function useReduceMotion(): boolean {
  const motion = useRawdah((s) => s.prefs.motion);
  const systemReduce = useReducedMotion() ?? false;
  return motion === "reduce" || (motion === "system" && systemReduce);
}

export function useEnvironment(): GardenEnvironment {
  const now = useNow();
  const prefs = useRawdah((s) => s.prefs);
  const reduceMotion = useReduceMotion();
  const time = prefs.timeMode === "auto" ? timeOfDayFor(now.getHours()) : prefs.timeMode;
  const season = prefs.seasonMode === "auto" ? seasonFor(now.getMonth(), prefs.hemisphere) : prefs.seasonMode;
  // "Natural" weather: a gentle shower on roughly one day in six, stable per day.
  const rain =
    prefs.weatherMode === "rain" ||
    (prefs.weatherMode === "auto" && dayHash(localDateKey(now)) < 0.16 && season !== "summer");
  return { time, season, rain, reduceMotion };
}
