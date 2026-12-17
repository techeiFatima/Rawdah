"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CloudRain, CloudSun, Moon, Palette, ShoppingBasket, Sun, Sunrise, Sunset } from "lucide-react";
import { GardenScene, type GardenTarget, type SceneSigns, type SignActivate } from "@/components/garden/GardenScene";
import { FruitShape } from "@/components/garden/Orchard";
import { rng } from "@/components/garden/palette";
import { BasketDetails, SignDetails } from "@/components/GardenSigns";
import { SIGNS, SIGN_ORDER, type SignKey } from "@/content/signs";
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
const HINT_KEY = "rawdah:signs-hint";
const PETALS = ["#e8312a", "#ff6a1f", "#fbf7ea", "#f27aa0", "#ffd23f", "#5a4ec8", "#9fd34e"];

type Flying = { id: number; kind: SignKey; x: number; y: number; dx: number; dy: number };
type Burst = { id: number; x: number; y: number };


export function GardenView() {
  const { snap, env, prefs, labels } = useGarden();
  const setPrefs = useRawdah((s) => s.setPrefs);
  const { t, lang } = useT();
  const [selected, setSelected] = useState<GardenTarget | null>(null);
  const [customize, setCustomize] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const basketBtn = useRef<HTMLButtonElement>(null);
  const now = useNow();
  const today = useToday();
  const harvest = useRawdah((s) => s.harvest);
  const gather = useRawdah((s) => s.gather);
  const discoverSign = useRawdah((s) => s.discoverSign);
  const [sign, setSign] = useState<SignKey | null>(null);
  const [basket, setBasket] = useState(false);
  const [flying, setFlying] = useState<Flying[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [toast, setToast] = useState<{ id: number; kind: SignKey } | null>(null);
  const [bump, setBump] = useState(0);
  const [hint, setHint] = useState(false);

  // A one-time hint that things in the garden can be tapped.
  useEffect(() => {
    if (localStorage.getItem(HINT_KEY)) return;
    const show = setTimeout(() => setHint(true), 2500);
    const hide = setTimeout(() => {
      setHint(false);
      localStorage.setItem(HINT_KEY, "1");
    }, 11000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);

  const picked = useMemo(() => (harvest && harvest.date === today ? harvest.picked : []), [harvest, today]);
  const onSign: SignActivate = useCallback(
    (kind, at, fruitId) => {
      setHint(false);
      localStorage.setItem(HINT_KEY, "1");
      const first = discoverSign(kind);
      if (!fruitId) {
        setSign(kind);
        return;
      }
      if (!gather(fruitId)) return;
      const target = basketBtn.current?.getBoundingClientRect();
      const tx = target ? target.left + target.width / 2 : window.innerWidth - 40;
      const ty = target ? target.top + target.height / 2 : 40;
      const id = Date.now() + Math.random();
      setFlying((f) => [...f, { id, kind, x: at.clientX, y: at.clientY, dx: tx - at.clientX, dy: ty - at.clientY }]);
      if (first) setTimeout(() => setSign(kind), 750);
      else setToast({ id, kind });
    },
    [discoverSign, gather],
  );

  const signs: SceneSigns = useMemo(
    () => ({
      onSign,
      picked,
      day: Math.floor(new Date(`${today}T12:00:00`).getTime() / 86400000) || 0,
      names: Object.fromEntries(SIGN_ORDER.map((k) => [k, pick(SIGNS[k].name, lang)])) as Record<SignKey, string>,
      ripe: Object.fromEntries(SIGN_ORDER.map((k) => [k, t("ripeFruit", { name: pick(SIGNS[k].name, lang) })])) as Record<SignKey, string>,
      shake: t("shakePalm"),
    }),
    [onSign, picked, today, lang, t],
  );

  // Tapping the lawn or a flower bed scatters petals and rustles the flowers.
  const onSceneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element;
    if (target.closest('[role="button"]')) return;
    const ribbon = target.closest("[data-ribbon]");
    if (ribbon) {
      ribbon.classList.remove("g-rustle");
      void (ribbon as SVGGElement).getBBox?.();
      ribbon.classList.add("g-rustle");
      setTimeout(() => ribbon.classList.remove("g-rustle"), 950);
    }
    const box = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setBursts((b) => [...b.slice(-4), { id, x: e.clientX - box.left, y: e.clientY - box.top }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1400);
  };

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
        <div className="relative h-full" style={{ width: "max(100%, calc(100dvh * 1.6))" }} onClick={onSceneClick}>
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
            signs={signs}
          />
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
            {bursts.map((b) => (
              <PetalBurst key={b.id} x={b.x} y={b.y} seed={b.id} />
            ))}
          </div>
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
          <motion.button
            ref={basketBtn}
            type="button"
            key={bump}
            onClick={() => setBasket(true)}
            aria-label={t("signsOpen")}
            title={t("signsOpen")}
            initial={bump ? { scale: 1.35, rotate: -8 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 12 }}
            className="relative rounded-full p-2 text-olive-800 transition-colors hover:bg-ivory"
          >
            <ShoppingBasket className="h-5 w-5" />
            {picked.length > 0 && <span className="absolute end-1 top-1 h-2 w-2 rounded-full bg-terracotta-500" aria-hidden />}
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {hint && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass pointer-events-none absolute end-4 top-20 max-w-[16rem] rounded-2xl px-4 py-2.5 text-sm text-olive-900 sm:end-6 sm:top-24"
          >
            {t("signsHint")}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Fruit flying into the basket */}
      <div className="pointer-events-none fixed inset-0 z-40" aria-hidden>
        {flying.map((f) => (
          <motion.div
            key={f.id}
            className="absolute"
            style={{ left: f.x - 18, top: f.y - 18 }}
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={{ x: [0, f.dx * 0.45, f.dx], y: [0, Math.min(-90, f.dy * 0.5 - 90), f.dy], scale: [1, 1.5, 0.5], rotate: [0, -20, 10] }}
            transition={{ duration: 0.75, ease: "easeInOut" }}
            onAnimationComplete={() => {
              setFlying((all) => all.filter((x) => x.id !== f.id));
              setBump((b) => b + 1);
            }}
          >
            <svg viewBox="-18 -8 36 44" className="h-9 w-9 drop-shadow">
              <FruitShape kind={f.kind} />
            </svg>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="glass absolute inset-x-0 top-24 z-30 mx-auto flex w-fit items-center gap-3 rounded-full py-1.5 ps-2 pe-1.5 text-sm text-olive-900"
          >
            <svg viewBox="-18 -8 36 44" className="h-7 w-6" aria-hidden>
              <FruitShape kind={toast.kind} />
            </svg>
            {t("gathered", { name: pick(SIGNS[toast.kind].name, lang) })}
            <button
              type="button"
              onClick={() => {
                setSign(toast.kind);
                setToast(null);
              }}
              className="rounded-full bg-olive-700 px-3 py-1 text-xs font-semibold text-ivory hover:bg-olive-800"
            >
              {t("readVerse")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <TodayCard />

      <Sheet open={!!selected} onClose={close} title={sheetTitle} closeLabel={t("close")}>
        {selected?.kind === "element" && <ElementDetails element={selected.key} stage={snap.stages[selected.key]} />}
        {selected?.kind === "seedling" && <SeedlingDetails />}
      </Sheet>

      <Sheet open={!!sign} onClose={() => setSign(null)} title={sign ? pick(SIGNS[sign].name, lang) : ""} closeLabel={t("close")}>
        {sign && <SignDetails sign={sign} />}
      </Sheet>

      <Sheet open={basket} onClose={() => setBasket(false)} title={t("signsOpen")} closeLabel={t("close")}>
        <BasketDetails
          onOpenSign={(k) => {
            setBasket(false);
            setTimeout(() => setSign(k), 200);
          }}
        />
      </Sheet>

      <Sheet open={customize} onClose={() => setCustomize(false)} title={t("gardenCustomize")} closeLabel={t("close")}>
        <GardenSettings />
      </Sheet>
    </div>
  );
}

/** A small burst of petals where the garden was tapped. */
function PetalBurst({ x, y, seed }: { x: number; y: number; seed: number }) {
  const petals = useMemo(() => {
    const rand = rng(Math.floor(seed * 1000) % 2147483647);
    return Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + rand() * 0.5;
      const d = 30 + rand() * 50;
      return { dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.6 - 30 - rand() * 30, c: PETALS[i % PETALS.length], rot: rand() * 360, s: 0.7 + rand() * 0.6 };
    });
  }, [seed]);
  return (
    <div className="absolute" style={{ left: x, top: y }}>
      {petals.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block h-2.5 w-1.5 rounded-full"
          style={{ background: p.c, boxShadow: "0 0 2px rgba(0,0,0,0.15)" }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: p.s }}
          animate={{ x: p.dx, y: [0, p.dy, p.dy + 40], opacity: [1, 1, 0], rotate: p.rot }}
          transition={{ duration: 1.3, ease: "easeOut" }}
        />
      ))}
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
