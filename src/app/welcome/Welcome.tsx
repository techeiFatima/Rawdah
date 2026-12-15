"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Check, HandHeart, Lightbulb, Moon, Sprout } from "lucide-react";
import { ELEMENTS, ELEMENT_ORDER } from "@/content/elements";
import type { ElementKey, Lang } from "@/content/types";
import { ElementGlyph } from "@/components/ElementGlyph";
import { Button, Emblem, Shamsa } from "@/components/ui";
import { useRawdah, type TranslationPref } from "@/lib/store";
import { useT } from "@/lib/hooks";
import { LANGS, pick } from "@/lib/i18n";

const STEPS = 5;
const DEFAULT_TRANSLATION: Record<Lang, TranslationPref> = { en: "en", ar: "none", fa: "fa" };

export function Welcome() {
  const router = useRouter();
  const onboarded = useRawdah((s) => s.onboarded);
  const [step, setStep] = useState(0);
  const { t } = useT();

  useEffect(() => {
    if (onboarded) router.replace("/garden");
  }, [onboarded, router]);

  const next = () => setStep((s) => Math.min(STEPS - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Backdrop />
      <div className="relative mx-auto flex min-h-dvh max-w-xl flex-col px-5 py-8 sm:py-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-olive-800">
            <Emblem className="h-7 w-7 text-gold-500" />
            <span className="font-display text-2xl font-semibold">{t("appName")}</span>
          </div>
          <p className="text-xs text-ink-soft" aria-live="polite">
            {t("stepOf", { n: step + 1, total: STEPS })}
          </p>
        </div>
        <div className="mt-2 flex gap-1.5" aria-hidden>
          {Array.from({ length: STEPS }).map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-gold-500" : "bg-sage-200"}`} />
          ))}
        </div>

        <main className="flex flex-1 flex-col justify-center py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              {step === 0 && <LanguageStep onNext={next} />}
              {step === 1 && <IntroStep />}
              {step === 2 && <PrinciplesStep />}
              {step === 3 && <VirtuesStep />}
              {step === 4 && <SeedStep />}
            </motion.div>
          </AnimatePresence>
        </main>

        {step > 0 && step < 4 && (
          <div className="flex items-center justify-between gap-3">
            <Button variant="ghost" onClick={back}>
              {t("back")}
            </Button>
            <Button onClick={next}>{t("next")}</Button>
          </div>
        )}
        {step === 4 && (
          <div className="flex">
            <Button variant="ghost" onClick={back}>
              {t("back")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function LanguageStep({ onNext }: { onNext: () => void }) {
  const lang = useRawdah((s) => s.prefs.language);
  const setPrefs = useRawdah((s) => s.setPrefs);
  const { t } = useT();
  const choose = (l: Lang) => setPrefs({ language: l, translation: DEFAULT_TRANSLATION[l] });
  return (
    <div className="text-center">
      <div className="relative isolate">
        <Shamsa className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 opacity-40" />
        <GrowingGarden />
      </div>
      <h1 className="gold-text mt-4 font-display text-6xl font-semibold">{t("appName")}</h1>
      <p lang="ar" className="font-arabic text-2xl text-gold-600">
        روضة
      </p>
      <p className="mt-2 text-lg text-ink-soft">{t("tagline")}</p>
      <h2 className="mt-8 text-sm font-bold uppercase tracking-[0.18em] text-terracotta-600">{t("obChooseLanguage")}</h2>
      <div role="radiogroup" aria-label={t("obChooseLanguage")} className="mt-3 grid grid-cols-3 gap-2">
        {LANGS.map((l) => (
          <button
            key={l.key}
            type="button"
            role="radio"
            aria-checked={lang === l.key}
            lang={l.key}
            onClick={() => choose(l.key)}
            className={`rounded-2xl px-3 py-3 text-lg transition-colors ${
              lang === l.key ? "bg-olive-700 text-ivory" : "bg-ivory/80 text-olive-800 ring-1 ring-gold-300 hover:bg-parchment"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-soft">{t("obLanguageHint")}</p>
      <Button className="mt-8 px-8 py-3 text-base" onClick={onNext}>
        {t("begin")}
      </Button>
    </div>
  );
}

function IntroStep() {
  const { t } = useT();
  const loop = [
    { icon: BookOpen, label: t("obLoopRead") },
    { icon: Lightbulb, label: t("obLoopUnderstand") },
    { icon: HandHeart, label: t("obLoopPractice") },
    { icon: Moon, label: t("obLoopReflect") },
    { icon: Sprout, label: t("obLoopGrow") },
  ];
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold text-olive-900 sm:text-5xl">{t("obIntroTitle")}</h1>
      <p className="mt-3 text-lg text-ink-soft">{t("obIntroBody")}</p>
      <ol className="mt-8 flex flex-wrap items-center justify-center gap-x-1 gap-y-4">
        {loop.map(({ icon: Icon, label }, i) => (
          <motion.li
            key={label}
            className="flex items-center gap-1"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.15 }}
          >
            <span className="flex w-20 flex-col items-center gap-1.5 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-ivory text-olive-700 ring-1 ring-gold-300">
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-olive-800">{label}</span>
            </span>
            {i < loop.length - 1 && (
              <span className="mb-6 text-gold-500 rtl:rotate-180" aria-hidden>
                →
              </span>
            )}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function PrinciplesStep() {
  const { t } = useT();
  const items = [t("obPrinciple1"), t("obPrinciple2"), t("obPrinciple3"), t("obPrinciple4")];
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold text-olive-900 sm:text-5xl">{t("obPrinciplesTitle")}</h1>
      <ul className="mt-6 space-y-3">
        {items.map((p, i) => (
          <motion.li
            key={p}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.12 }}
            className="flex items-start gap-3 rounded-2xl bg-ivory/80 px-4 py-3 text-ink ring-1 ring-gold-300/60"
          >
            <Emblem className="mt-1 h-4 w-4 shrink-0 text-gold-500" />
            {p}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function VirtuesStep() {
  const chosen = useRawdah((s) => s.prefs.chosenVirtues);
  const setPrefs = useRawdah((s) => s.setPrefs);
  const { t, lang } = useT();
  const toggle = (k: ElementKey) =>
    setPrefs({ chosenVirtues: chosen.includes(k) ? chosen.filter((c) => c !== k) : [...chosen, k] });
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold text-olive-900">{t("obVirtuesTitle")}</h1>
      <p className="mt-2 text-ink-soft">{t("obVirtuesHint")}</p>
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-2">
        {ELEMENT_ORDER.map((k) => {
          const on = chosen.includes(k);
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(k)}
              className={`relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition-colors ${
                on ? "bg-olive-700 text-ivory" : "bg-ivory/80 text-olive-900 ring-1 ring-gold-300/70 hover:bg-parchment"
              }`}
            >
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${on ? "bg-ivory/90" : "bg-parchment"}`}>
                <ElementGlyph element={k} className="h-10 w-10" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{pick(ELEMENTS[k].virtue, lang)}</span>
                <span className={`block truncate text-xs ${on ? "text-sage-200" : "text-ink-soft"}`}>{pick(ELEMENTS[k].name, lang)}</span>
              </span>
              {on && <Check className="absolute end-2 top-2 h-4 w-4" aria-hidden />}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-ink-soft">{t("gardenSymbolDisclaimer")}</p>
    </div>
  );
}

function SeedStep() {
  const router = useRouter();
  const chosen = useRawdah((s) => s.prefs.chosenVirtues);
  const complete = useRawdah((s) => s.completeOnboarding);
  const { t } = useT();
  const [name, setName] = useState("");
  const [planted, setPlanted] = useState(false);

  const enter = () => {
    complete({ gardenName: name.trim() || t("obDefaultGardenName"), chosenVirtues: chosen });
    router.replace("/garden");
  };

  return (
    <div className="text-center">
      <h1 className="font-display text-4xl font-semibold text-olive-900">{t("obSeedTitle")}</h1>
      <p className="mt-2 text-ink-soft">{t("obSeedHint")}</p>
      <label className="mx-auto mt-6 block max-w-xs text-start text-sm font-semibold text-olive-800">
        {t("obGardenName")}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("obDefaultGardenName")}
          maxLength={40}
          className="mt-1 w-full rounded-full border-0 bg-ivory px-4 py-2.5 text-base font-normal text-ink ring-1 ring-gold-300 focus:ring-2 focus:ring-olive-600 focus:outline-none"
        />
      </label>
      <button
        type="button"
        onClick={() => setPlanted(true)}
        disabled={planted}
        aria-label={t("obTapSoil")}
        className="group mx-auto mt-6 block rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive-600"
      >
        <SoilScene planted={planted} />
      </button>
      <p className="mt-2 min-h-12 text-olive-800" aria-live="polite">
        {planted ? t("obPlanted") : t("obTapSoil")}
      </p>
      {planted && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }}>
          <Button className="mt-4 px-8 py-3 text-base" onClick={enter}>
            {t("obEnter")}
          </Button>
        </motion.div>
      )}
    </div>
  );
}

function SoilScene({ planted }: { planted: boolean }) {
  return (
    <svg viewBox="0 0 240 150" className="h-40 w-64" aria-hidden>
      <ellipse cx="120" cy="122" rx="100" ry="20" fill="#6b5236" opacity="0.25" />
      <path d="M28 120 Q120 86 212 120 Q120 140 28 120 Z" fill="#8a6440" />
      <path d="M48 116 Q120 96 192 116" stroke="#a37a50" strokeWidth="3" fill="none" strokeLinecap="round" />
      {!planted && (
        <motion.ellipse
          cx="120"
          cy="96"
          rx="16"
          ry="5"
          fill="#c49a45"
          opacity="0.5"
          animate={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
        />
      )}
      {planted && (
        <>
          <motion.ellipse
            cx="120"
            cy="104"
            rx="4"
            ry="5"
            fill="#6b4423"
            initial={{ y: -80 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: "easeIn" }}
          />
          <motion.path
            d="M120 106 C120 92 118 80 121 66"
            stroke="#5f8a3a"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.7, duration: 0.9 }}
          />
          <motion.path
            d="M120 84 C106 76 96 80 92 88 C104 94 114 92 120 84 Z"
            fill="#7aa64c"
            style={{ originX: "120px", originY: "84px" }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.3, type: "spring", stiffness: 140, damping: 11 }}
          />
          <motion.path
            d="M121 70 C134 60 146 64 150 72 C138 80 128 78 121 70 Z"
            fill="#8bb85a"
            style={{ originX: "121px", originY: "70px" }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.5, type: "spring", stiffness: 140, damping: 11 }}
          />
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={100 + i * 20}
              cy={60}
              r="2"
              fill="#d8b45a"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0], y: -16 }}
              transition={{ delay: 1.6 + i * 0.15, duration: 1.4 }}
            />
          ))}
        </>
      )}
    </svg>
  );
}

/** The animated metaphor: a seed becomes a tree as the sun rises. */
function GrowingGarden() {
  return (
    <svg viewBox="0 0 320 180" className="mx-auto h-44 w-full max-w-sm" aria-hidden>
      <defs>
        <clipPath id="arch">
          <path d="M20 180 V80 Q20 10 160 10 Q300 10 300 80 V180 Z" />
        </clipPath>
        <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d9a8" />
          <stop offset="1" stopColor="#f8f2e4" />
        </linearGradient>
      </defs>
      <g clipPath="url(#arch)">
        <rect width="320" height="180" fill="url(#wsky)" />
        <motion.circle cx="230" r="26" fill="#f0c36a" initial={{ cy: 150 }} animate={{ cy: 70 }} transition={{ duration: 2.4, ease: "easeOut" }} />
        <path d="M0 140 C70 112 130 132 190 120 C250 108 290 126 320 118 V180 H0 Z" fill="#c8d0a8" />
        <path d="M0 160 C90 144 200 162 320 148 V180 H0 Z" fill="#a9b885" />
        <motion.g
          style={{ originX: "160px", originY: "158px" }}
          initial={{ scale: 0.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 2.2, ease: "easeOut" }}
        >
          <path d="M160 158 C158 140 162 124 159 104" stroke="#6b4f36" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M160 128 C168 120 174 116 180 106" stroke="#6b4f36" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="146" cy="98" rx="20" ry="14" fill="#8f9f6c" />
          <ellipse cx="174" cy="92" rx="22" ry="15" fill="#9fae7c" />
          <ellipse cx="160" cy="80" rx="18" ry="13" fill="#b0bd8c" />
        </motion.g>
        {[70, 250, 100].map((x, i) => (
          <motion.ellipse
            key={x}
            cx={x}
            cy={150 - i * 4}
            rx="6"
            ry={18 + i * 4}
            fill="#5f7a4a"
            initial={{ scaleY: 0 }}
            style={{ originY: `${170 - i * 4}px` }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 1 + i * 0.3, duration: 1 }}
          />
        ))}
      </g>
      <path d="M20 180 V80 Q20 10 160 10 Q300 10 300 80 V180" fill="none" stroke="#c49a45" strokeWidth="3" />
    </svg>
  );
}

function Backdrop() {
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="1200" height="800" fill="#f8f2e4" />
      <circle cx="980" cy="160" r="220" fill="#f4e0a8" opacity="0.35" />
      <path d="M0 640 C220 590 420 630 640 610 C860 590 1000 640 1200 610 V800 H0 Z" fill="#e3e6cf" />
      <path d="M0 700 C260 670 520 710 760 690 C960 674 1080 706 1200 692 V800 H0 Z" fill="#d3dbc0" />
    </svg>
  );
}
