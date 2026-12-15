"use client";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

/** Eight-pointed star (khatam) — the app's emblem. */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <rect x="22" y="22" width="56" height="56" />
        <rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)" />
        <circle cx="50" cy="50" r="14" />
      </g>
      <circle cx="50" cy="50" r="5" fill="currentColor" />
    </svg>
  );
}

/**
 * A radiant gilded medallion (inspired by the shamsa of illuminated books).
 * Decorative only; turns very slowly unless motion is reduced.
 */
export function Shamsa({ className = "" }: { className?: string }) {
  const rays = Array.from({ length: 32 }, (_, i) => i);
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden>
      <defs>
        <radialGradient id="shamsa-glow">
          <stop offset="0" stopColor="#f4e0a0" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#f4e6bf" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f4e6bf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="100" fill="url(#shamsa-glow)" />
      <g className="g-spin-slow">
        {rays.map((i) => (
          <path
            key={i}
            d={i % 2 ? "M-3 -56 L0 -92 L3 -56 Z" : "M-5 -54 L0 -78 L5 -54 Z"}
            fill={i % 2 ? "#c49a45" : "#2f6f6a"}
            opacity={i % 2 ? 0.75 : 0.55}
            transform={`rotate(${(i * 360) / rays.length})`}
          />
        ))}
      </g>
      <g fill="none" stroke="#c49a45" strokeWidth="1.6">
        <circle r="54" />
        <circle r="49" strokeWidth="0.8" />
        <rect x="-32" y="-32" width="64" height="64" />
        <rect x="-32" y="-32" width="64" height="64" transform="rotate(45)" />
      </g>
      <circle r="47" fill="#fbf6e9" opacity="0.55" />
    </svg>
  );
}

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`ornament ${className}`} aria-hidden>
      <Emblem className="h-4 w-4" />
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden">
      <HeaderBand />
      <div className="girih-veil pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-3xl px-5 pb-6 pt-10 sm:pt-14">
        <h1 className="font-display text-4xl font-semibold leading-tight text-olive-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-base text-ink-soft sm:text-lg">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}

/** A soft painted band of hills and arches behind page titles. */
function HeaderBand() {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8f2e4" />
          <stop offset="1" stopColor="#efe2c4" />
        </linearGradient>
      </defs>
      <rect width="1200" height="220" fill="url(#hb-sky)" />
      <circle cx="1010" cy="70" r="90" fill="#f4e0a8" opacity="0.45" />
      <path d="M0 170 C200 130 380 160 560 145 C760 128 900 168 1200 140 L1200 220 L0 220 Z" fill="#dfe3c8" />
      <path d="M0 196 C240 176 420 200 640 188 C860 176 1000 204 1200 186 L1200 220 L0 220 Z" fill="#cdd5b2" />
      {/* A distant gilded arch, framing the sun */}
      <g transform="translate(1010 0)" opacity="0.55">
        <path d="M-70 220 V110 Q-70 40 0 18 Q70 40 70 110 V220" fill="none" stroke="#c49a45" strokeWidth="2.5" />
        <path d="M-58 220 V114 Q-58 52 0 32 Q58 52 58 114 V220" fill="none" stroke="#c49a45" strokeWidth="1" />
      </g>
      {[860, 900, 1120, 70].map((x, i) => (
        <ellipse key={x} cx={x} cy={170 - (i % 2) * 4} rx="9" ry={30 + (i % 3) * 6} fill="#9fae86" opacity="0.75" />
      ))}
    </svg>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const styles: Record<BtnVariant, string> = {
    primary: "bg-olive-700 text-ivory hover:bg-olive-800 shadow-[0_8px_20px_-12px_rgba(44,56,32,0.9)]",
    secondary: "bg-ivory text-olive-800 ring-1 ring-gold-300 hover:bg-parchment",
    ghost: "text-olive-800 hover:bg-sage-100",
    danger: "bg-terracotta-600 text-ivory hover:bg-terracotta-700",
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="space-y-2">
      <div id={id} className="text-sm font-semibold text-olive-800">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                active ? "bg-olive-700 text-ivory" : "bg-ivory text-olive-800 ring-1 ring-sage-300 hover:bg-sage-100"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Accessible modal sheet: bottom sheet on phones, side panel on larger screens. */
export function Sheet({
  open,
  onClose,
  title,
  closeLabel,
  children,
  side = "end",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
  side?: "end" | "center";
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => panel.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  const position =
    side === "center"
      ? "inset-x-3 bottom-3 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[28rem] sm:-translate-x-1/2 sm:-translate-y-1/2"
      : "inset-x-0 bottom-0 max-h-[85dvh] sm:inset-y-3 sm:end-3 sm:start-auto sm:bottom-3 sm:max-h-none sm:w-[26rem]";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-olive-950/35 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={`parchment absolute flex flex-col overflow-hidden outline-none ${position}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gold-300/50 px-5 py-4">
              <h2 id={titleId} className="font-display text-2xl font-semibold text-olive-900">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-olive-800 hover:bg-sage-100"
                aria-label={closeLabel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Badge({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "sage" | "terracotta" }) {
  const tones = {
    gold: "bg-gold-100 text-gold-600 ring-gold-300",
    sage: "bg-sage-100 text-olive-700 ring-sage-300",
    terracotta: "bg-terracotta-300/25 text-terracotta-700 ring-terracotta-300",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${tones[tone]}`}>{children}</span>;
}
