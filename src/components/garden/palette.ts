import type { Season, TimeOfDay } from "@/lib/date";

export interface SkyPalette {
  top: string;
  mid: string;
  low: string;
  sun: string;
  glow: string;
  farHill: string;
  midHill: string;
  haze: string;
  tint: string;
  tintOpacity: number;
  light: string; // rim light colour on objects
}

export const SKY: Record<TimeOfDay, SkyPalette> = {
  dawn: {
    top: "#6c7aa3",
    mid: "#dca69a",
    low: "#f6d6a4",
    sun: "#ffd8a0",
    glow: "#ffcf8f",
    farHill: "#a1919c",
    midHill: "#8f9a7a",
    haze: "#f2cda7",
    tint: "#ff9c66",
    tintOpacity: 0.1,
    light: "#ffe2b8",
  },
  day: {
    top: "#7fb0cf",
    mid: "#bcd9e0",
    low: "#f1ead0",
    sun: "#fff8d8",
    glow: "#fff0b0",
    farHill: "#a6b7a6",
    midHill: "#8ea677",
    haze: "#eef0dd",
    tint: "#ffffff",
    tintOpacity: 0,
    light: "#fffbe8",
  },
  dusk: {
    top: "#3d4373",
    mid: "#b46f7b",
    low: "#f0aa74",
    sun: "#ffb47c",
    glow: "#ff9a62",
    farHill: "#7a6278",
    midHill: "#6f775d",
    haze: "#e8a07c",
    tint: "#ff7440",
    tintOpacity: 0.13,
    light: "#ffc79a",
  },
  night: {
    top: "#08112b",
    mid: "#152448",
    low: "#2c3c61",
    sun: "#f4f2e4",
    glow: "#b9c9ff",
    farHill: "#1d2843",
    midHill: "#1d2c34",
    haze: "#2f4166",
    tint: "#0f1a45",
    tintOpacity: 0.45,
    light: "#c8d4ff",
  },
};

export interface SeasonPalette {
  grassBack: string;
  grassFront: string;
  grassShade: string;
  foliage: [string, string, string];
  blossom: string | null;
  fruitVisible: boolean;
}

export const SEASON: Record<Season, SeasonPalette> = {
  spring: {
    grassBack: "#a8d65c",
    grassFront: "#5ea83a",
    grassShade: "#468a2b",
    foliage: ["#3f7f24", "#64a832", "#9fd34e"],
    blossom: "#f4c7d0",
    fruitVisible: false,
  },
  summer: {
    grassBack: "#9ccd52",
    grassFront: "#52983a",
    grassShade: "#3d7d2b",
    foliage: ["#486d31", "#628a3c", "#8daf57"],
    blossom: null,
    fruitVisible: true,
  },
  autumn: {
    grassBack: "#b3c95c",
    grassFront: "#6f9a3a",
    grassShade: "#567a2c",
    foliage: ["#9a5a2a", "#c4843a", "#e0b24f"],
    blossom: null,
    fruitVisible: true,
  },
  winter: {
    grassBack: "#9fcb84",
    grassFront: "#4f9158",
    grassShade: "#3b7445",
    foliage: ["#2f6a3a", "#4a8a4e", "#7cb36c"],
    blossom: null,
    fruitVisible: false,
  },
};

export const OLIVE_FOLIAGE: [string, string, string] = ["#6f7f56", "#93a076", "#c3cba3"];
export const CYPRESS_FOLIAGE: [string, string, string] = ["#263f2c", "#365638", "#527a4b"];

/** Deterministic PRNG so the garden looks the same on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Perspective: objects lower on screen are closer and larger. */
export const depth = (y: number) => 0.5 + ((y - 520) / 480) * 0.62;
