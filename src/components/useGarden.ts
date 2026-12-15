"use client";
import { useMemo } from "react";
import { ELEMENTS } from "@/content/elements";
import type { ElementKey } from "@/content/types";
import { displaySnapshot } from "@/lib/garden";
import { useRawdah } from "@/lib/store";
import { useEnvironment, useT } from "@/lib/hooks";
import { pick } from "@/lib/i18n";

/** Everything needed to draw the user's garden. */
export function useGarden() {
  const care = useRawdah((s) => s.care);
  const events = useRawdah((s) => s.events);
  const prefs = useRawdah((s) => s.prefs);
  const env = useEnvironment();
  const { t, lang } = useT();
  const snap = useMemo(() => displaySnapshot(care, events), [care, events]);
  const labels = useMemo(() => {
    const out: Partial<Record<ElementKey | "seedling", string>> = { seedling: t("gardenSeedlingTitle") };
    for (const [k, info] of Object.entries(ELEMENTS)) {
      out[k as ElementKey] = `${pick(info.name, lang)} — ${pick(info.virtue, lang)}`;
    }
    return out;
  }, [t, lang]);
  return { snap, env, prefs, labels };
}
