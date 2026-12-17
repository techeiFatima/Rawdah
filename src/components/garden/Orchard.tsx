"use client";
/**
 * The orchard and the garden's small visitors: fruit-bearing plants the Quran
 * mentions (pomegranate, grapevine, date palm, fig), ripe fruit that can be
 * gathered, and creatures (a hoopoe, ants, bees) that can be tapped to find the
 * verse that mentions them. All drawn at (0,0) base; callers position them.
 */
import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { SignKey } from "@/content/signs";
import { Canopy, GroundShadow, Sprout } from "./Plants";
import { rng } from "./palette";

type Tri = [string, string, string];

/** A tappable thing in the garden that opens a sign. */
export function SignHit({
  label,
  onActivate,
  className = "",
  children,
}: {
  label: string;
  onActivate?: (e: { clientX: number; clientY: number }) => void;
  className?: string;
  children: ReactNode;
}) {
  if (!onActivate) return <g aria-hidden>{children}</g>;
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const r = (e.currentTarget as SVGGElement).getBoundingClientRect();
      onActivate({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    }
  };
  const onClick = (e: MouseEvent<SVGGElement>) => {
    e.stopPropagation();
    onActivate({ clientX: e.clientX, clientY: e.clientY });
  };
  return (
    <g role="button" tabIndex={0} aria-label={label} className={`g-sign ${className}`} onClick={onClick} onKeyDown={onKey}>
      {children}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Fruit shapes, hanging from their top at (0,0).

export function FruitShape({ kind }: { kind: SignKey }) {
  switch (kind) {
    case "pomegranate":
      return (
        <g>
          <circle cy="12" r="11" fill="#b81f2c" />
          <circle cx="-3.5" cy="8.5" r="4" fill="#f0727a" opacity="0.7" />
          <path d="M-4 2 L-3 -2 L-1 1 L0 -3 L1 1 L3 -2 L4 2 Z" fill="#8a1620" />
        </g>
      );
    case "fig":
      return (
        <g>
          <path d="M0 0 C-3 5 -10 10 -10 17 C-10 24 -5 27 0 27 C5 27 10 24 10 17 C10 10 3 5 0 0 Z" fill="#6a2f5f" />
          <path d="M-5 12 C-6 16 -5 20 -3 22" stroke="#b06aa0" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M0 0 L0 -3" stroke="#4f6b2a" strokeWidth="2" />
        </g>
      );
    case "grape":
      return (
        <g>
          <path d="M0 -2 L0 3" stroke="#6b4a2a" strokeWidth="1.6" />
          {[
            [-6, 6], [0, 6], [6, 6],
            [-9, 12], [-3, 12], [3, 12], [9, 12],
            [-6, 18], [0, 18], [6, 18],
            [-3, 24], [3, 24], [0, 30],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.2" fill={i % 3 ? "#5a2a72" : "#6e3a88"} />
          ))}
          <circle cx="-7" cy="10" r="1.4" fill="#e3c9f0" opacity="0.8" />
          <path d="M2 2 C8 -2 14 0 15 5 C10 6 6 5 2 2 Z" fill="#5f8f34" />
        </g>
      );
    case "date":
      return (
        <g>
          <path d="M0 0 C-2 8 -8 14 -12 22 M0 0 C1 8 0 16 0 24 M0 0 C3 8 9 14 12 22" stroke="#c99a3c" strokeWidth="1.6" fill="none" />
          {[
            [-12, 24], [-7, 20], [-3, 26], [0, 20], [3, 27], [7, 21], [12, 24], [-9, 29], [9, 29], [0, 31],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3" ry="4.6" fill={i % 2 ? "#b4471f" : "#d2642a"} />
          ))}
        </g>
      );
    case "olive":
      return (
        <g>
          <path d="M0 0 C-4 6 -6 10 -7 14 M0 0 C2 6 5 11 6 16" stroke="#6d6a4a" strokeWidth="1.4" fill="none" />
          <ellipse cx="-7" cy="17" rx="4.4" ry="5.8" fill="#3d2a3e" />
          <ellipse cx="6" cy="19" rx="4.4" ry="5.8" fill="#4c3650" />
          <ellipse cx="-8.5" cy="15" rx="1.3" ry="1.8" fill="#a48aa6" />
          <path d="M0 2 C-6 -2 -14 0 -16 4 C-10 6 -4 5 0 2 Z" fill="#7d8f5a" />
        </g>
      );
    default:
      return (
        <g>
          <circle cy="11" r="10" fill="#d2392f" />
          <circle cx="-3.5" cy="7.5" r="3.4" fill="#f59a7e" opacity="0.8" />
          <path d="M0 1 L0 -3" stroke="#5a3c1e" strokeWidth="2" />
          <path d="M1 -1 C6 -6 11 -4 12 -1 C8 1 4 1 1 -1 Z" fill="#5f9a34" />
        </g>
      );
  }
}

/** A ripe fruit that can be gathered, with a soft glow so it can be found. */
export function RipeFruit({
  kind,
  s,
  label,
  onPick,
  delay = 0,
}: {
  kind: SignKey;
  s: number;
  label: string;
  onPick?: (e: { clientX: number; clientY: number }) => void;
  delay?: number;
}) {
  return (
    <SignHit label={label} onActivate={onPick} className="g-ripe">
      <g transform={`scale(${s.toFixed(2)})`}>
        <circle cy="14" r="22" fill="url(#ripe-glow)" className="g-glow" style={{ animationDelay: `${delay}s` }} />
        <g className="g-dangle" style={{ animationDelay: `${delay}s` }}>
          <FruitShape kind={kind} />
        </g>
        {/* generous, invisible touch target */}
        <circle cy="14" r="24" fill="transparent" />
      </g>
    </SignHit>
  );
}

export function OrchardDefs() {
  return (
    <defs>
      <radialGradient id="ripe-glow">
        <stop offset="0" stopColor="#fff6c8" stopOpacity="0.85" />
        <stop offset="0.6" stopColor="#ffe48a" stopOpacity="0.25" />
        <stop offset="1" stopColor="#ffe48a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="palm-trunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6e5236" />
        <stop offset="0.5" stopColor="#9c7a52" />
        <stop offset="1" stopColor="#5b4330" />
      </linearGradient>
    </defs>
  );
}

// ---------------------------------------------------------------------------
// Orchard plants. `g` is growth from 0.35 (young) to 1 (bearing fruit).

export function PomegranateTree({ g, foliage, flowers }: { g: number; foliage: Tri; flowers: boolean }) {
  if (g < 0.45)
    return (
      <g>
        <GroundShadow rx={20} />
        <g transform="scale(1.4)">
          <Sprout color={foliage[1]} leaves={4} />
        </g>
      </g>
    );
  const r = rng(77);
  const blooms = Array.from({ length: 18 }, () => ({ x: -70 + r() * 140, y: -150 + r() * 90 }));
  return (
    <g>
      <GroundShadow rx={80 * g} ry={18 * g} />
      <g transform={`scale(${g.toFixed(2)})`}>
        <g className="g-sway-slow">
          <path d="M-6 0 C-10 -40 -30 -70 -40 -100 M2 0 C2 -40 6 -80 0 -120 M8 0 C14 -40 34 -70 42 -96" stroke="#6a4b32" strokeWidth="9" fill="none" strokeLinecap="round" />
          <Canopy cx={-38} cy={-112} rx={56} ry={44} colors={foliage} seed={71} />
          <Canopy cx={40} cy={-108} rx={54} ry={42} colors={foliage} seed={72} />
          <Canopy cx={0} cy={-148} rx={60} ry={44} colors={foliage} seed={73} />
          {flowers &&
            blooms.map((b, i) => (
              <path key={i} d={`M${b.x} ${b.y} l-3 -6 l3 2 l3 -2 Z`} fill="#ff4a2e" transform={`translate(0 6)`} />
            ))}
        </g>
      </g>
    </g>
  );
}

export function FigTree({ g, foliage }: { g: number; foliage: Tri }) {
  if (g < 0.45)
    return (
      <g>
        <GroundShadow rx={20} />
        <g transform="scale(1.4)">
          <Sprout color={foliage[1]} leaves={4} />
        </g>
      </g>
    );
  const r = rng(91);
  const leaves = Array.from({ length: 16 }, () => ({ x: -110 + r() * 220, y: -190 + r() * 110, a: r() * 360 }));
  return (
    <g>
      <GroundShadow rx={115 * g} ry={24 * g} />
      <g transform={`scale(${g.toFixed(2)})`}>
        <g className="g-sway-slow">
          <path d="M-14 0 C-10 -40 -20 -70 -50 -110 L-40 -116 C-16 -86 -2 -70 0 -60 C4 -80 20 -104 46 -124 L54 -116 C30 -94 16 -70 14 -40 C12 -24 14 -10 16 0 Z" fill="#a49c8e" />
          <path d="M-6 -6 C-4 -30 -10 -50 -30 -80" stroke="#c7c0b2" strokeWidth="3" fill="none" opacity="0.6" />
          <Canopy cx={-58} cy={-140} rx={74} ry={50} colors={foliage} seed={92} />
          <Canopy cx={56} cy={-150} rx={78} ry={52} colors={foliage} seed={93} />
          <Canopy cx={0} cy={-186} rx={70} ry={44} colors={foliage} seed={94} />
          {leaves.map((l, i) => (
            <path
              key={i}
              transform={`translate(${l.x.toFixed(0)} ${l.y.toFixed(0)}) rotate(${l.a.toFixed(0)})`}
              d="M0 0 C-6 -4 -12 -2 -12 -8 C-8 -10 -6 -14 -2 -14 C-2 -18 2 -18 2 -14 C6 -14 8 -10 12 -8 C12 -2 6 -4 0 0 Z"
              fill={i % 2 ? foliage[2] : foliage[1]}
            />
          ))}
        </g>
      </g>
    </g>
  );
}

/** A wooden trellis with a climbing grapevine. Spans x −100…100. */
export function Grapevine({ g, leaf }: { g: number; leaf: Tri }) {
  const r = rng(55);
  const cover = Math.min(1, (g - 0.35) / 0.65);
  const leaves = Array.from({ length: Math.round(10 + 34 * cover) }, (_, i) => {
    // along the left post, the beam, then the right post
    const t = i / 44;
    const onBeam = t > 0.25 && t < 0.8;
    const x = onBeam ? -100 + ((t - 0.25) / 0.55) * 200 : t <= 0.25 ? -98 + (r() - 0.5) * 16 : 98 + (r() - 0.5) * 16;
    const y = onBeam ? -150 + (r() - 0.5) * 22 : t <= 0.25 ? -t * 560 : -(1 - t) * 700;
    return { x, y, s: 0.8 + r() * 0.6, c: leaf[i % 3] };
  });
  return (
    <g>
      <GroundShadow rx={120} ry={16} opacity={0.18} />
      {/* posts and beams */}
      <rect x="-106" y="-160" width="10" height="160" fill="#7a5a3a" />
      <rect x="96" y="-160" width="10" height="160" fill="#7a5a3a" />
      <rect x="-120" y="-166" width="240" height="9" rx="3" fill="#8e6a44" />
      {[-80, -40, 0, 40, 80].map((x) => (
        <rect key={x} x={x - 3} y="-172" width="6" height="20" rx="2" fill="#6e5032" />
      ))}
      {/* vine */}
      <path
        d={`M-100 0 C-92 -40 -106 -90 -98 -150 C-60 -140 -20 -160 20 -150 ${cover > 0.5 ? "C60 -142 90 -158 100 -150 C104 -110 92 -60 100 0" : ""}`}
        stroke="#6b4a2a"
        strokeWidth="4"
        fill="none"
      />
      <g className="g-sway-slow">
        {leaves.map((l, i) => (
          <path
            key={i}
            transform={`translate(${l.x.toFixed(0)} ${l.y.toFixed(0)}) scale(${l.s.toFixed(2)})`}
            d="M0 0 C-8 -2 -12 -8 -10 -14 C-6 -12 -4 -16 0 -18 C4 -16 6 -12 10 -14 C12 -8 8 -2 0 0 Z"
            fill={l.c}
          />
        ))}
      </g>
    </g>
  );
}

/** A date palm. Tap to shake it. */
export function DatePalm({ g, shaking, h = 300 }: { g: number; shaking?: boolean; h?: number }) {
  const H = h * g;
  const fronds = Array.from({ length: 11 }, (_, i) => -170 + (i * 340) / 10);
  return (
    <g>
      <GroundShadow rx={60 * g} ry={14 * g} />
      <path d={`M-9 0 C-6 ${-H * 0.4} -16 ${-H * 0.7} -4 ${-H} L6 ${-H} C-4 ${-H * 0.7} 6 ${-H * 0.4} 9 0 Z`} fill="url(#palm-trunk)" />
      {Array.from({ length: Math.round(H / 14) }, (_, i) => {
        const y = -8 - i * 14;
        const t = -y / H;
        const x = -2 - Math.sin(t * Math.PI) * 6;
        return <path key={i} d={`M${(x - 8).toFixed(1)} ${y} Q${x.toFixed(1)} ${y - 5} ${(x + 8).toFixed(1)} ${y}`} stroke="#4e3a26" strokeWidth="1.6" fill="none" />;
      })}
      <g transform={`translate(1 ${-H})`}>
        <g className={shaking ? "g-shake" : "g-sway"}>
          {fronds.map((a, i) => {
            const len = (110 + (i % 3) * 18) * g;
            const rad = ((a - 90) * Math.PI) / 180;
            const ex = Math.cos(rad) * len;
            const ey = Math.sin(rad) * len * 0.55 + len * 0.35;
            const mx = ex * 0.5;
            const my = Math.min(ey, 0) * 0.5 - len * 0.32;
            return (
              <g key={i}>
                <path d={`M0 0 Q${mx.toFixed(0)} ${my.toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`} stroke={i % 2 ? "#3e7a2c" : "#56973a"} strokeWidth={14 * g} strokeDasharray={`${2.4 * g} ${1.6 * g}`} fill="none" />
                <path d={`M0 0 Q${mx.toFixed(0)} ${my.toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`} stroke="#2f5c22" strokeWidth={1.6 * g} fill="none" />
              </g>
            );
          })}
          <circle r={10 * g} fill="#5b4a2c" />
        </g>
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Visitors

/** A hoopoe walking and pecking on the lawn. Tap: it raises its crest. */
export function Hoopoe({ label, onActivate }: { label: string; onActivate?: (e: { clientX: number; clientY: number }) => void }) {
  const [crest, setCrest] = useState(false);
  const activate = (e: { clientX: number; clientY: number }) => {
    setCrest(true);
    setTimeout(() => setCrest(false), 2200);
    onActivate?.(e);
  };
  return (
    <SignHit label={label} onActivate={onActivate ? activate : undefined}>
      <g className="g-strut">
        <ellipse cx="0" cy="2" rx="22" ry="4" fill="#2f3a1c" opacity="0.2" />
        {/* legs */}
        <path d="M-2 -10 L-4 0 M5 -10 L6 0" stroke="#5a4a3a" strokeWidth="1.8" />
        {/* tail */}
        <path d="M14 -18 L30 -12 L28 -6 L12 -12 Z" fill="#1f1a17" />
        <path d="M22 -14 L24 -9" stroke="#f5efe2" strokeWidth="2" />
        {/* body */}
        <ellipse cx="2" cy="-18" rx="15" ry="10" fill="#d99a5b" />
        {/* striped wing */}
        <path d="M-4 -22 C4 -28 16 -24 20 -16 C12 -10 2 -12 -4 -22 Z" fill="#1f1a17" />
        {[0, 6, 12].map((x) => (
          <path key={x} d={`M${x} -24 L${x + 4} -14`} stroke="#f5efe2" strokeWidth="2.2" />
        ))}
        {/* head, pecking */}
        <g className="g-peck">
          <circle cx="-13" cy="-28" r="7" fill="#e0a466" />
          <circle cx="-15" cy="-30" r="1.4" fill="#1f1a17" />
          <path d="M-19 -27 C-26 -24 -31 -18 -34 -12" stroke="#2a2420" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* crest */}
          <g style={{ transformBox: "fill-box", transformOrigin: "80% 100%", transition: "transform 0.4s ease", transform: crest ? "rotate(-25deg) scale(1.25)" : "rotate(0)" }}>
            {[-6, -2, 2, 6, 10].map((dx, i) => (
              <g key={i} transform={`rotate(${-50 + i * 22} -11 -33)`}>
                <path d={`M-11 -33 L-11 ${-45 - (i % 2) * 3}`} stroke="#e8a35c" strokeWidth="3.4" strokeLinecap="round" />
                <path d={`M-11 ${-43 - (i % 2) * 3} L-11 ${-46 - (i % 2) * 3}`} stroke="#1f1a17" strokeWidth="3.4" strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
        <circle cx="0" cy="-20" r="34" fill="transparent" />
      </g>
    </SignHit>
  );
}

/** A little line of ants marching home. */
export function Ants({ label, onActivate }: { label: string; onActivate?: (e: { clientX: number; clientY: number }) => void }) {
  return (
    <SignHit label={label} onActivate={onActivate}>
      <rect x="-70" y="-14" width="140" height="24" fill="transparent" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} className="g-march" style={{ animationDelay: `${-i * 0.9}s` }}>
          <g transform={`translate(0 ${(i % 3) - 1})`}>
            <ellipse cx="-3" cy="0" rx="2.2" ry="1.6" fill="#2b1d14" />
            <ellipse cx="0.5" cy="-0.2" rx="1.6" ry="1.3" fill="#2b1d14" />
            <circle cx="3.2" cy="-0.6" r="1.3" fill="#2b1d14" />
            <path d="M-2 0 L-3 2.5 M0 0 L0.5 2.6 M1 0 L2.5 2.4" stroke="#2b1d14" strokeWidth="0.6" />
          </g>
        </g>
      ))}
    </SignHit>
  );
}
