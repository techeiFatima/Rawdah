"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { useRawdah } from "@/lib/store";
import { useHydrated, useReduceMotion, useT, useToday } from "@/lib/hooks";
import { dirFor } from "@/lib/i18n";
import { Nav } from "./Nav";
import { Emblem } from "./ui";

const PUBLIC_PATHS = ["/welcome", "/about"];

export function Providers({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  useEffect(() => {
    void useRawdah.persist.rehydrate();
  }, []);
  return (
    <>
      {hydrated && <Effects />}
      <MotionShell>{children}</MotionShell>
    </>
  );
}

/** Shown by pages until saved data has been read from local storage. */
export function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Loading">
      <Emblem className="h-16 w-16 animate-pulse text-gold-500" />
    </div>
  );
}

/** Wrap client pages: renders children only once saved data is available. */
export function ClientGate({ children, allowGuest = false }: { children: ReactNode; allowGuest?: boolean }) {
  const hydrated = useHydrated();
  const onboarded = useRawdah((s) => s.onboarded);
  if (!hydrated || (!onboarded && !allowGuest)) return <Loading />;
  return <>{children}</>;
}

function MotionShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const onboarded = useRawdah((s) => s.onboarded);
  const reduceMotion = useReduceMotion();
  const { t } = useT();
  const showNav = hydrated && onboarded && pathname !== "/welcome";
  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
      {hydrated && (
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-olive-800 px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {t("skipToContent")}
        </a>
      )}
      <div id="main" className={showNav ? "pb-28" : undefined}>
        {children}
      </div>
      {showNav && <Nav />}
    </MotionConfig>
  );
}

/** Side effects that need saved data: language/direction, motion, daily lesson, onboarding. */
function Effects() {
  const pathname = usePathname();
  const router = useRouter();
  const onboarded = useRawdah((s) => s.onboarded);
  const lang = useRawdah((s) => s.prefs.language);
  const ensureToday = useRawdah((s) => s.ensureToday);
  const today = useToday();
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    h.dir = dirFor(lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-motion", reduceMotion ? "reduce" : "full");
  }, [reduceMotion]);

  // Assign today's lesson by the local date — only on days the user visits.
  useEffect(() => {
    if (onboarded) ensureToday(today);
  }, [onboarded, today, ensureToday]);

  useEffect(() => {
    if (!onboarded && !PUBLIC_PATHS.includes(pathname)) router.replace("/welcome");
  }, [onboarded, pathname, router]);

  return null;
}
