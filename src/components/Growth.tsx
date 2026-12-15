"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Droplets } from "lucide-react";
import { ELEMENTS } from "@/content/elements";
import { HIGHLIGHT_KEY, type GardenEvent } from "@/lib/garden";
import type { GrowthResult } from "@/lib/store";
import { useT } from "@/lib/hooks";
import { pick, type TKey } from "@/lib/i18n";
import { Button, Sheet } from "./ui";

/** Celebrates real growth with a modal, and quietly acknowledges care with a toast. */
export function useGrowthFeedback() {
  const [result, setResult] = useState<GrowthResult | null>(null);
  const [toast, setToast] = useState<GrowthResult | null>(null);
  const show = (r: GrowthResult) => {
    if (!r.added) return;
    if (r.events.length) setResult(r);
    else setToast(r);
  };
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);
  const ui = (
    <>
      <GrowthModal result={result} onClose={() => setResult(null)} />
      <WaterToast result={toast} />
    </>
  );
  return { show, ui };
}

function describe(e: GardenEvent, t: (k: TKey, v?: Record<string, string | number>) => string, lang: "en" | "ar" | "fa") {
  switch (e.type) {
    case "planted":
      return t("growPlanted", { element: pick(ELEMENTS[e.element].name, lang) });
    case "grew":
      return `${t("growGrew", { element: pick(ELEMENTS[e.element].name, lang) })} — ${pick(ELEMENTS[e.element].stages[e.stage], lang)}`;
    case "milestone":
      return t(`milestone_${e.milestone}` as TKey);
    case "seedling":
      return t("growSeedling");
    default:
      return "";
  }
}

function GrowthModal({ result, onClose }: { result: GrowthResult | null; onClose: () => void }) {
  const { t, lang } = useT();
  const router = useRouter();
  const main = result?.events.find((e) => e.type === "planted" || e.type === "grew") ?? result?.events[0];
  const highlightKey = main && (main.type === "planted" || main.type === "grew") ? main.element : result?.element;
  const title = main?.type === "milestone" ? t("growMilestone") : main ? describe(main, t, lang) : "";

  const seeGarden = () => {
    if (highlightKey) sessionStorage.setItem(HIGHLIGHT_KEY, highlightKey);
    onClose();
    router.push("/garden");
  };

  return (
    <Sheet open={!!result} onClose={onClose} title={title} closeLabel={t("close")} side="center">
      <div className="flex flex-col items-center text-center">
        <GrowingSprout />
        <ul className="mt-2 space-y-1 text-olive-800">
          {result?.events
            .filter((e) => e !== main || main.type === "milestone")
            .map((e) => (
              <li key={e.id}>{describe(e, t, lang)}</li>
            ))}
        </ul>
        <p className="mt-3 text-xs text-ink-soft">{t("participationNote")}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button onClick={seeGarden}>{t("growSeeGarden")}</Button>
          <Button variant="secondary" onClick={onClose}>
            {t("growContinue")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

function GrowingSprout() {
  return (
    <svg viewBox="0 0 160 120" className="h-32 w-40" aria-hidden>
      <ellipse cx="80" cy="104" rx="52" ry="10" fill="#8a6a45" opacity="0.35" />
      <path d="M36 104 Q80 88 124 104 Z" fill="#7a5a3a" />
      <motion.path
        d="M80 102 C80 84 78 68 82 50"
        stroke="#5f8a3a"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
      <motion.path
        d="M81 70 C66 62 56 66 50 74 C62 80 74 78 81 70 Z"
        fill="#7aa64c"
        style={{ originX: "81px", originY: "70px" }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.7, type: "spring", stiffness: 160, damping: 12 }}
      />
      <motion.path
        d="M82 56 C96 46 108 50 114 58 C102 66 90 64 82 56 Z"
        fill="#8bb85a"
        style={{ originX: "82px", originY: "56px" }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.95, type: "spring", stiffness: 160, damping: 12 }}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.circle
          key={i}
          cx={60 + i * 10}
          cy={40}
          r="2.2"
          fill="#d8b45a"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: [0, 1, 0], y: -14 }}
          transition={{ delay: 1.1 + i * 0.12, duration: 1.4 }}
        />
      ))}
    </svg>
  );
}

function WaterToast({ result }: { result: GrowthResult | null }) {
  const { t, lang } = useT();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-28 z-40 flex justify-center px-4">
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-olive-800"
          >
            <Droplets className="h-4 w-4 text-tile" aria-hidden />
            {t("growWatered", { element: pick(ELEMENTS[result.element].name, lang) })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
