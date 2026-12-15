"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Footprints, Library, NotebookPen, Settings, Sprout } from "lucide-react";
import { motion } from "framer-motion";
import { useT } from "@/lib/hooks";
import type { TKey } from "@/lib/i18n";

const ITEMS: { href: string; label: TKey; Icon: typeof Sprout; match: (p: string) => boolean }[] = [
  { href: "/garden", label: "navGarden", Icon: Sprout, match: (p) => p === "/garden" || p === "/" },
  { href: "/today", label: "navToday", Icon: BookOpen, match: (p) => p === "/today" || p.startsWith("/lesson") },
  { href: "/journal", label: "navJournal", Icon: NotebookPen, match: (p) => p.startsWith("/journal") },
  { href: "/library", label: "navLibrary", Icon: Library, match: (p) => p.startsWith("/library") || p.startsWith("/surah") },
  { href: "/journey", label: "navJourney", Icon: Footprints, match: (p) => p.startsWith("/journey") },
  { href: "/settings", label: "navSettings", Icon: Settings, match: (p) => p.startsWith("/settings") || p.startsWith("/about") },
];

export function Nav() {
  const pathname = usePathname();
  const { t } = useT();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <ul className="glass flex w-full max-w-xl items-stretch justify-between gap-1 rounded-[2rem] px-2 py-1.5">
        {ITEMS.map(({ href, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center gap-0.5 rounded-3xl px-1 py-1.5 text-[11px] font-semibold tracking-wide transition-colors ${
                  active ? "text-ivory" : "text-olive-800 hover:text-terracotta-600"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-3xl bg-olive-700"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon aria-hidden className="h-5 w-5" strokeWidth={1.8} />
                <span>{t(label)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
