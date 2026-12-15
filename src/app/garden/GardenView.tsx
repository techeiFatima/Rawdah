"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ChevronDown, CloudRain, CloudSun, Moon, Palette, Sun, Sunrise, Sunset } from "lucide-react";
import { GardenScene, type GardenTarget } from "@/components/garden/GardenScene";
import { useGarden } from "@/components/useGarden";
import { GardenSettings } from "@/components/GardenSettings";
import { ElementDetails, SeedlingDetails } from "@/components/ElementDetails";
import { Sheet } from "@/components/ui";
import { LESSONS_BY_ID } from "@/content/lessons";
import { ELEMENTS } from "@/content/elements";
import { useRawdah, type Preferences } from "@/lib/store";
import { useNow, useT, useToday } from "@/lib/hooks";
import { formatDate, pick } from "@/lib/i18n";
import { careKey, HIGHLIGHT_KEY } from "@/lib/garden";
import { isEvening } from "@/lib/date";
import { refLabel, surahMeta } from "@/lib/quran";

const TIME_CYCLE: Preferences["timeMode"][] = ["auto", "dawn", "day", "dusk", "night"];



export function GardenView() {
  const { snap, env, prefs, labels } = useGarden();
  const setPrefs = useRawdah((s) => s.setPrefs);
  const { t, lang } = useT();
  const [selected, setSelected] = useState<GardenTarget | null>(null);
  const [customize, setCustomize] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const now = useNow();

  // Centre the panorama on narrow screens.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  // Briefly highlight an element that just grew (set by the teaching page).
  useEffect(() => {
    const key = sessionStorage.getItem(HIGHLIGHT_KEY);
    if (!key) return;
    sessionStorage.removeItem(HIGHLIGHT_KEY);
    const show = setTimeout(() => setHighlight(key), 0);
    const hide = setTimeout(() => setHighlight(null), 4500);
    const anchor = document.querySelector(`[data-el="${key}"]`);
    anchor?.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" });
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  const onSelect = useCallback((target: GardenTarget) => setSelected(target), []);
  const close = useCallback(() => setSelected(null), []);

  const cycleTime = () => {
    const i = TIME_CYCLE.indexOf(prefs.timeMode);
    setPrefs({ timeMode: TIME_CYCLE[(i + 1) % TIME_CYCLE.length] });
  };
  const toggleRain = () => setPrefs({ weatherMode: env.rain ? "clear" : "rain" });
  const TimeIcon = { dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon }[env.time];

  const sheetTitle =
    selected?.kind === "element"
      ? pick(ELEMENTS[selected.key].name, lang)
      : selected?.kind === "seedling"
        ? t("gardenSeedlingTitle")
        : "";

  return (
    <div className="relative h-dvh overflow-hidden bg-olive-900">
      <div ref={scroller} dir="ltr" className="no-scrollbar h-full overflow-x-auto overflow-y-hidden">
        <div className="h-full" style={{ width: "max(100%, calc(100dvh * 1.6))" }}>
          <GardenScene
            snap={snap}
            env={env}
            pathStyle={prefs.pathStyle}
            lanterns={prefs.lanterns}
            chosen={prefs.chosenVirtues}
            labels={labels}
            interactive
            onSelect={onSelect}
            highlight={(highlight as never) ?? null}
            title={t("gardenSceneLabel")}
          />
        </div>
      </div>

      {/* Top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-6">
        <div className="glass pointer-events-auto rounded-3xl px-4 py-2.5">
          <h1 className="font-display text-xl font-semibold leading-tight text-olive-900 sm:text-2xl">
            {prefs.gardenName || t("obDefaultGardenName")}
          </h1>
          <p className="text-xs text-ink-soft">{formatDate(now, lang)}</p>
        </div>
        <div className="glass pointer-events-auto flex items-center gap-1 rounded-full p-1.5">
          <IconButton label={`${t("gardenTime")}: ${t(prefs.timeMode === "auto" ? "timeAuto" : (`time${cap(prefs.timeMode)}` as never))}`} onClick={cycleTime}>
            <TimeIcon className="h-5 w-5" />
          </IconButton>
          <IconButton label={`${t("gardenWeather")}: ${env.rain ? t("weatherRain") : t("weatherClear")}`} onClick={toggleRain} pressed={env.rain}>
            {env.rain ? <CloudRain className="h-5 w-5" /> : <CloudSun className="h-5 w-5" />}
          </IconButton>
          <IconButton label={t("gardenCustomize")} onClick={() => setCustomize(true)}>
            <Palette className="h-5 w-5" />
          </IconButton>
        </div>
      </div>

      <TodayCard />

      <Sheet open={!!selected} onClose={close} title={sheetTitle} closeLabel={t("close")}>
        {selected?.kind === "element" && <ElementDetails element={selected.key} stage={snap.stages[selected.key]} />}
        {selected?.kind === "seedling" && <SeedlingDetails />}
      </Sheet>

      <Sheet open={customize} onClose={() => setCustomize(false)} title={t("gardenCustomize")} closeLabel={t("close")}>
        <GardenSettings />
      </Sheet>
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className="rounded-full p-2 text-olive-800 transition-colors hover:bg-ivory"
    >
      {children}
    </button>
  );
}

function TodayCard() {
  const today = useToday();
  const now = useNow();
  const lessonId = useRawdah((s) => s.assignments[today]);
  const care = useRawdah((s) => s.care);
  const { t, lang } = useT();
  const lesson = lessonId ? LESSONS_BY_ID[lessonId] : undefined;
  // The card can be folded away to see the whole garden (remembered for this visit).
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("rawdah:card") === "1") setTimeout(() => setCollapsed(true), 0);
  }, []);
  const toggle = () =>
    setCollapsed((c) => {
      sessionStorage.setItem("rawdah:card", c ? "0" : "1");
      return !c;
    });

  const status = useMemo(() => {
    if (!lesson) return { read: false, practised: false, reflected: false };
    return {
      read: !!care[careKey(today, lesson.id, "read")],
      practised: [0, 1, 2].some((i) => care[careKey(today, lesson.id, `practice-${i}` as never)]),
      reflected: !!care[careKey(today, lesson.id, "reflect")],
    };
  }, [care, lesson, today]);

  if (!lesson) return null;
  const evening = isEvening(now.getHours());
  const done = status.read && status.practised && status.reflected;
  const surah = surahMeta(lesson.ref.surah);

  return (
    <motion.section
      aria-label={t("gardenTodayTeaching")}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 26 }}
      className="glass absolute inset-x-3 bottom-28 mx-auto max-w-md rounded-[1.75rem] p-4 sm:inset-x-auto sm:bottom-auto sm:start-6 sm:top-28 sm:w-[22rem] sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta-600">{t("gardenTodayTeaching")}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-olive-900">
            {pick(lesson.virtue, lang)}
            {lang === "en" && (
              <span className="font-arabic ms-2 text-xl text-gold-600" lang="ar">
                {lesson.arabicTerm}
              </span>
            )}
          </h2>
          <p className="text-sm text-ink-soft">
            {lang === "en" ? surah.name : surah.arabic} · {refLabel(lesson.ref)}
          </p>
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-controls="today-card-body"
          aria-label={t("gardenTodayTeaching")}
          className="-me-1 -mt-1 rounded-full p-1.5 text-olive-700 hover:bg-ivory"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${collapsed ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </div>
      <div id="today-card-body" hidden={collapsed}>
      <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
        {[
          [status.read, t("obLoopRead")],
          [status.practised, t("obLoopPractice")],
          [status.reflected, t("obLoopReflect")],
        ].map(([ok, label], i) => (
          <li key={i} className="flex items-center gap-1">
            <span className={`grid h-4 w-4 place-items-center rounded-full ring-1 ${ok ? "bg-olive-600 text-ivory ring-olive-600" : "ring-sage-400"}`}>
              {ok ? <Check className="h-3 w-3" /> : null}
            </span>
            {label as string}
          </li>
        ))}
      </ol>
      {done ? (
        <p className="mt-3 text-sm italic text-olive-700">{t("gardenRestful")}</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/today"
            className="inline-flex items-center rounded-full bg-olive-700 px-4 py-2 text-sm font-semibold text-ivory hover:bg-olive-800"
          >
            {t("gardenOpenTeaching")}
          </Link>
          {evening && status.read && !status.reflected && (
            <Link
              href="/today#reflection"
              className="inline-flex items-center rounded-full bg-ivory px-4 py-2 text-sm font-semibold text-olive-800 ring-1 ring-gold-300 hover:bg-parchment"
            >
              {t("gardenEveningAction")}
            </Link>
          )}
        </div>
      )}
      </div>
    </motion.section>
  );
}
