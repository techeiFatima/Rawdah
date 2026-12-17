"use client";
/**
 * All user data lives here and is persisted to localStorage only.
 * Nothing is sent to any server.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { LESSONS_BY_ID } from "@/content/lessons";
import type { ElementKey, Lang } from "@/content/types";
import type { SignKey } from "@/content/signs";
import { localDateKey, type DateKey, type Season, type TimeOfDay } from "./date";
import {
  careKey,
  diffEvents,
  nextAssignment,
  snapshot,
  type CareAction,
  type CareRecord,
  type GardenEvent,
} from "./garden";

export const STORAGE_KEY = "rawdah:v1";

export type TranslationPref = "en" | "fa" | "both" | "none";
export type MotionPref = "system" | "reduce" | "full";

export interface Preferences {
  language: Lang;
  translation: TranslationPref;
  motion: MotionPref;
  gardenName: string;
  chosenVirtues: ElementKey[];
  seasonMode: "auto" | Season;
  hemisphere: "north" | "south";
  weatherMode: "auto" | "clear" | "rain";
  timeMode: "auto" | TimeOfDay;
  pathStyle: "stone" | "brick" | "tile";
  lanterns: boolean;
}

export interface JournalEntry {
  id: string;
  kind: "reflection" | "free";
  date: DateKey;
  lessonId?: string;
  prompt?: string;
  text: string;
  createdAt: number;
  updatedAt: number;
}

export interface RawdahData {
  version: 1;
  onboarded: boolean;
  startedOn: DateKey | null;
  firstSeed: ElementKey | null;
  prefs: Preferences;
  assignments: Record<DateKey, string>;
  care: Record<string, CareRecord>;
  favorites: string[];
  journal: JournalEntry[];
  events: GardenEvent[];
  /** Fruit gathered today (ids of ripe fruit). Fresh fruit ripens each day. */
  harvest?: { date: DateKey; picked: string[] };
  /** Garden signs found, with the date each was first found. */
  signs?: Partial<Record<SignKey, DateKey>>;
}

export interface GrowthResult {
  added: boolean;
  events: GardenEvent[];
  element: ElementKey;
}

interface Actions {
  setPrefs: (p: Partial<Preferences>) => void;
  completeOnboarding: (opts: { gardenName: string; chosenVirtues: ElementKey[] }) => void;
  ensureToday: (date?: DateKey) => string;
  addCare: (lessonId: string, action: CareAction, date?: DateKey) => GrowthResult;
  removeCare: (lessonId: string, action: CareAction, date?: DateKey) => void;
  toggleFavorite: (verseKey: string) => void;
  addJournal: (e: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => JournalEntry;
  updateJournal: (id: string, text: string) => void;
  deleteJournal: (id: string) => void;
  importData: (data: unknown) => boolean;
  /** Gather a ripe fruit. Returns false if it was already gathered today. */
  gather: (fruitId: string, date?: DateKey) => boolean;
  /** Record that a sign was found. Returns true the first time. */
  discoverSign: (sign: SignKey, date?: DateKey) => boolean;
  resetAll: () => void;
}

export const DEFAULT_PREFS: Preferences = {
  language: "en",
  translation: "en",
  motion: "system",
  gardenName: "",
  chosenVirtues: [],
  seasonMode: "auto",
  hemisphere: "north",
  weatherMode: "auto",
  timeMode: "auto",
  pathStyle: "stone",
  lanterns: true,
};

const initialData = (): RawdahData => ({
  version: 1,
  onboarded: false,
  startedOn: null,
  firstSeed: null,
  prefs: { ...DEFAULT_PREFS },
  assignments: {},
  care: {},
  favorites: [],
  journal: [],
  events: [],
  harvest: { date: "", picked: [] },
  signs: {},
});

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

function isRawdahData(x: unknown): x is RawdahData {
  if (!x || typeof x !== "object") return false;
  const d = x as Partial<RawdahData>;
  return (
    d.version === 1 &&
    typeof d.prefs === "object" &&
    typeof d.care === "object" &&
    typeof d.assignments === "object" &&
    Array.isArray(d.journal) &&
    Array.isArray(d.favorites) &&
    Array.isArray(d.events)
  );
}

export const useRawdah = create<RawdahData & Actions>()(
  persist(
    (set, get) => ({
      ...initialData(),

      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

      completeOnboarding: ({ gardenName, chosenVirtues }) => {
        const date = localDateKey();
        const seed = chosenVirtues[0] ?? "olive";
        set((s) => ({
          onboarded: true,
          startedOn: s.startedOn ?? date,
          firstSeed: seed,
          prefs: { ...s.prefs, gardenName, chosenVirtues },
          events: s.events.some((e) => e.type === "seed")
            ? s.events
            : [...s.events, { id: "seed", type: "seed", element: seed, date, at: Date.now() }],
        }));
        get().ensureToday(date);
      },

      ensureToday: (date = localDateKey()) => {
        const { assignments } = get();
        if (assignments[date]) return assignments[date];
        const id = nextAssignment(assignments, date);
        set({ assignments: { ...assignments, [date]: id } });
        return id;
      },

      addCare: (lessonId, action, date = localDateKey()) => {
        const lesson = LESSONS_BY_ID[lessonId];
        if (!lesson) throw new Error(`Unknown lesson ${lessonId}`);
        const key = careKey(date, lessonId, action);
        const { care, events } = get();
        // Duplicate protection: the same action on the same day counts once.
        if (care[key]) return { added: false, events: [], element: lesson.element };
        const at = Date.now();
        const nextCare = { ...care, [key]: { date, lessonId, action, element: lesson.element, at } };
        const known = new Set(events.map((e) => e.id));
        const newEvents = diffEvents(snapshot(care), snapshot(nextCare), date, at).filter(
          (e) => !known.has(e.id),
        );
        set({ care: nextCare, events: [...events, ...newEvents] });
        return { added: true, events: newEvents, element: lesson.element };
      },

      // Undo of an accidental tap, same day only. Growth already reached stays
      // visible (see displaySnapshot), so the garden never shrinks.
      removeCare: (lessonId, action, date = localDateKey()) => {
        const key = careKey(date, lessonId, action);
        const { care } = get();
        if (!care[key] || care[key].date !== localDateKey()) return;
        const next = { ...care };
        delete next[key];
        set({ care: next });
      },

      toggleFavorite: (verseKey) =>
        set((s) => ({
          favorites: s.favorites.includes(verseKey)
            ? s.favorites.filter((k) => k !== verseKey)
            : [...s.favorites, verseKey],
        })),

      addJournal: (e) => {
        const now = Date.now();
        const entry: JournalEntry = { ...e, id: uid(), createdAt: now, updatedAt: now };
        set((s) => ({ journal: [entry, ...s.journal] }));
        return entry;
      },

      updateJournal: (id, text) =>
        set((s) => ({
          journal: s.journal.map((j) => (j.id === id ? { ...j, text, updatedAt: Date.now() } : j)),
        })),

      deleteJournal: (id) => set((s) => ({ journal: s.journal.filter((j) => j.id !== id) })),

      importData: (data) => {
        if (!isRawdahData(data)) return false;
        set({ ...initialData(), ...data, prefs: { ...DEFAULT_PREFS, ...data.prefs } });
        return true;
      },

      gather: (fruitId, date = localDateKey()) => {
        const h = get().harvest;
        const picked = h && h.date === date ? h.picked : [];
        if (picked.includes(fruitId)) return false;
        set({ harvest: { date, picked: [...picked, fruitId] } });
        return true;
      },

      discoverSign: (sign, date = localDateKey()) => {
        const signs = get().signs ?? {};
        if (signs[sign]) return false;
        set({ signs: { ...signs, [sign]: date } });
        return true;
      },

      resetAll: () => set(initialData()),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      // Rehydrated explicitly after mount (see Providers) so server and first
      // client render match.
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        version: s.version,
        onboarded: s.onboarded,
        startedOn: s.startedOn,
        firstSeed: s.firstSeed,
        prefs: s.prefs,
        assignments: s.assignments,
        care: s.care,
        favorites: s.favorites,
        journal: s.journal,
        events: s.events,
        harvest: s.harvest,
        signs: s.signs,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<RawdahData>;
        return { ...current, ...p, prefs: { ...DEFAULT_PREFS, ...(p.prefs ?? {}) } };
      },
    },
  ),
);

/** Snapshot of persisted data for export. */
export function exportData(): RawdahData {
  const s = useRawdah.getState();
  return {
    version: 1,
    onboarded: s.onboarded,
    startedOn: s.startedOn,
    firstSeed: s.firstSeed,
    prefs: s.prefs,
    assignments: s.assignments,
    care: s.care,
    favorites: s.favorites,
    journal: s.journal,
    events: s.events,
    harvest: s.harvest,
    signs: s.signs,
  };
}
