import { SignHit } from "./Orchard";
import { memo } from "react";
import type { Season, TimeOfDay } from "@/lib/date";
import { rng } from "./palette";

const BUTTERFLY_SPOTS: [number, number][] = [
  [380, 860],
  [1180, 860],
  [560, 640],
  [1100, 600],
  [330, 720],
  [960, 820],
  [700, 900],
  [1400, 700],
];
const WING = ["#f2b84b", "#f6f0e0", "#c9a3dc", "#e9958f", "#9ab8e6", "#f4d35e", "#ffffff", "#f2a65a"];

function Butterfly({ color }: { color: string }) {
  return (
    <g>
      <g className="g-flutter">
        <path d="M0 0 C-10 -12 -16 -4 -12 2 C-16 8 -8 12 0 2 Z" fill={color} stroke="#3d3326" strokeWidth="0.6" />
        <path d="M0 0 C10 -12 16 -4 12 2 C16 8 8 12 0 2 Z" fill={color} stroke="#3d3326" strokeWidth="0.6" />
      </g>
      <ellipse rx="1.2" ry="5" fill="#3d3326" />
    </g>
  );
}

export const Butterflies = memo(function Butterflies({ count }: { count: number }) {
  return (
    <g pointerEvents="none">
      {BUTTERFLY_SPOTS.slice(0, count).map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y - 40})`}>
          <g className="g-wander" style={{ animationDuration: `${11 + i * 2}s`, animationDelay: `-${i * 1.7}s` }}>
            <Butterfly color={WING[i % WING.length]} />
          </g>
        </g>
      ))}
    </g>
  );
});

function Bird({ s = 1, dark }: { s?: number; dark: boolean }) {
  return (
    <g transform={`scale(${s})`}>
      <g className="g-flap">
        <path d="M-12 0 Q-6 -8 0 0 Q6 -8 12 0" stroke={dark ? "#1b2030" : "#3d3326"} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

export const Birds = memo(function Birds({
  flocks,
  time,
  label,
  onActivate,
}: {
  flocks: number;
  time: TimeOfDay;
  label?: string;
  onActivate?: (e: { clientX: number; clientY: number }) => void;
}) {
  if (time === "night") return null;
  const groups = [
    { y: 200, d: 48, delay: 0, n: 5 },
    { y: 120, d: 62, delay: 22, n: 3 },
    { y: 260, d: 55, delay: 38, n: 4 },
  ].slice(0, flocks);
  return (
    <g>
      {groups.map((g, gi) => (
        <g key={gi} className="g-fly" style={{ animationDuration: `${g.d}s`, animationDelay: `-${g.delay}s` }}>
          <SignHit label={label ?? ""} onActivate={onActivate}>
          <rect x="-20" y={g.y - 30} width={g.n * 26 + 30} height="80" fill="transparent" />
          {Array.from({ length: g.n }, (_, i) => (
            <g key={i} transform={`translate(${i * 26 - (i % 2) * 8} ${g.y + Math.abs(i - 2) * 12})`}>
              <Bird s={0.8 + (i % 3) * 0.15} dark={time === "dusk"} />
            </g>
          ))}
          </SignHit>
        </g>
      ))}
    </g>
  );
});

export const Weather = memo(function Weather({ rain, season }: { rain: boolean; season: Season }) {
  const r = rng(17);
  if (!rain) return null;
  if (season === "winter") {
    const flakes = Array.from({ length: 70 }, () => ({ x: r() * 1700, y: r() * 1000, s: 1.5 + r() * 2.5, d: 9 + r() * 8, delay: r() * 12 }));
    return (
      <g pointerEvents="none">
        {flakes.map((f, i) => (
          <circle
            key={i}
            cx={f.x}
            cy={f.y - 1000}
            r={f.s}
            fill="#ffffff"
            opacity="0.9"
            className="g-snow"
            style={{ animationDuration: `${f.d}s`, animationDelay: `-${f.delay}s` }}
          />
        ))}
      </g>
    );
  }
  const drops = Array.from({ length: 140 }, () => ({ x: r() * 1800, y: r() * 1000, l: 14 + r() * 16, d: 0.7 + r() * 0.5, delay: r() * 2 }));
  return (
    <g pointerEvents="none">
      <rect width="1600" height="1000" fill="#5d6b78" opacity="0.12" />
      {drops.map((d, i) => (
        <line
          key={i}
          x1={d.x}
          y1={d.y - 1000}
          x2={d.x - 5}
          y2={d.y - 1000 + d.l}
          stroke="#e8eef2"
          strokeWidth="1.3"
          opacity="0.55"
          className="g-rain"
          style={{ animationDuration: `${d.d}s`, animationDelay: `-${d.delay}s` }}
        />
      ))}
    </g>
  );
});

export const DriftingLeaves = memo(function DriftingLeaves({ season }: { season: Season }) {
  if (season !== "autumn" && season !== "spring") return null;
  const r = rng(23);
  const colors = season === "autumn" ? ["#c4843a", "#a5622d", "#e0b24f"] : ["#f4c7d0", "#fbe3e8", "#ffffff"];
  const leaves = Array.from({ length: 14 }, () => ({ x: 200 + r() * 1400, y: 200 + r() * 300, d: 9 + r() * 8, delay: r() * 14 }));
  return (
    <g pointerEvents="none">
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y})`}>
          <ellipse
            rx={season === "autumn" ? 6 : 4}
            ry={season === "autumn" ? 3 : 3}
            fill={colors[i % 3]}
            className="g-leaf"
            style={{ animationDuration: `${l.d}s`, animationDelay: `-${l.delay}s` }}
          />
        </g>
      ))}
    </g>
  );
});

export const Fireflies = memo(function Fireflies() {
  const r = rng(41);
  const flies = Array.from({ length: 22 }, () => ({ x: r() * 1600, y: 620 + r() * 340, d: 4 + r() * 5, delay: r() * 6 }));
  return (
    <g pointerEvents="none">
      {flies.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y})`}>
          <g className="g-firefly" style={{ animationDuration: `${f.d}s`, animationDelay: `-${f.delay}s` }}>
            <circle r="7" fill="#f6e58a" opacity="0.25" />
            <circle r="2.2" fill="#fff6b0" />
          </g>
        </g>
      ))}
    </g>
  );
});
