import { SignHit } from "./Orchard";
import { memo } from "react";
import type { TimeOfDay } from "@/lib/date";
import { SKY, rng } from "./palette";
import { Citadel, HorizonGlow, MilkyWay } from "./Majesty";

const SUN_POS: Record<TimeOfDay, [number, number]> = {
  dawn: [1260, 430],
  day: [1180, 150],
  dusk: [330, 420],
  night: [1190, 160],
};

function Cloud({ x, y, s, color, opacity }: { x: number; y: number; s: number; color: string; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <ellipse cx="0" cy="18" rx="120" ry="22" fill={color} />
      <circle cx="-55" cy="6" r="34" fill={color} />
      <circle cx="-10" cy="-12" r="46" fill={color} />
      <circle cx="45" cy="0" r="36" fill={color} />
      <circle cx="85" cy="12" r="24" fill={color} />
      <ellipse cx="-12" cy="-26" rx="30" ry="14" fill="#ffffff" opacity="0.35" />
    </g>
  );
}

type Activate = (e: { clientX: number; clientY: number }) => void;

export const Sky = memo(function Sky({
  time,
  rain,
  signs,
}: {
  time: TimeOfDay;
  rain: boolean;
  /** Tap targets for the sun / moon and the clouds. */
  signs?: { sunLabel: string; cloudLabel: string; onSun: Activate; onCloud: Activate };
}) {
  const p = SKY[time];
  const [sx, sy] = SUN_POS[time];
  const r = rng(7);
  const stars = Array.from({ length: 90 }, () => ({
    x: r() * 1600,
    y: r() * 420,
    s: 0.6 + r() * 1.6,
    d: (r() * 4).toFixed(2),
  }));
  const cloudColor = rain ? "#9aa1a8" : time === "night" ? "#2d3b5e" : time === "dusk" ? "#f2b9a0" : time === "dawn" ? "#f8d8c8" : "#ffffff";
  const cloudOpacity = rain ? 0.95 : time === "night" ? 0.55 : 0.85;
  const clouds = rain
    ? [
        { x: 120, y: 120, s: 1.6, d: 140 },
        { x: 620, y: 90, s: 1.9, d: 180 },
        { x: 1100, y: 140, s: 1.7, d: 160 },
        { x: 1500, y: 80, s: 1.5, d: 200 },
      ]
    : [
        { x: 180, y: 150, s: 1.0, d: 160 },
        { x: 760, y: 90, s: 0.75, d: 220 },
        { x: 1320, y: 210, s: 0.9, d: 190 },
      ];

  return (
    <g id="sky">
      <defs>
        <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={rain ? "#7d8a98" : p.top} />
          <stop offset="0.55" stopColor={rain ? "#aab3b7" : p.mid} />
          <stop offset="1" stopColor={rain ? "#d3d4c8" : p.low} />
        </linearGradient>
        <radialGradient id="sun-glow">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.9" />
          <stop offset="0.35" stopColor={p.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="far-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.farHill} />
          <stop offset="1" stopColor={p.haze} />
        </linearGradient>
        <linearGradient id="mid-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.midHill} />
          <stop offset="1" stopColor={p.haze} stopOpacity="0.6" />
        </linearGradient>
      </defs>

      <rect width="1600" height="620" fill="url(#sky-grad)" />

      {time === "night" && !rain && <MilkyWay />}
      {time === "night" && (
        <g>
          {stars.map((st, i) => (
            <circle
              key={i}
              cx={st.x}
              cy={st.y}
              r={st.s}
              fill="#fffbe6"
              className={i % 3 === 0 ? "g-twinkle" : undefined}
              style={{ animationDelay: `${st.d}s` }}
              opacity={i % 3 === 0 ? undefined : 0.7}
            />
          ))}
        </g>
      )}

      {!rain && (
        <SignHit label={signs?.sunLabel ?? ""} onActivate={signs?.onSun}>
          <circle cx={sx} cy={sy} r={time === "night" ? 150 : 230} fill="url(#sun-glow)" pointerEvents="none" />
          <circle cx={sx} cy={sy} r="80" fill="transparent" />
          {time === "night" ? (
            <g>
              <circle cx={sx} cy={sy} r="46" fill={p.sun} />
              <circle cx={sx - 12} cy={sy - 8} r="9" fill="#dcd8c4" opacity="0.6" />
              <circle cx={sx + 14} cy={sy + 12} r="6" fill="#dcd8c4" opacity="0.5" />
              <circle cx={sx + 8} cy={sy - 18} r="4" fill="#dcd8c4" opacity="0.5" />
            </g>
          ) : (
            <circle cx={sx} cy={sy} r={time === "day" ? 52 : 64} fill={p.sun} />
          )}
        </SignHit>
      )}

      <g>
        {clouds.map((c, i) => (
          <g key={i} className="g-drift" style={{ animationDuration: `${c.d}s`, animationDelay: `-${c.d / 2}s` }}>
            <SignHit label={signs?.cloudLabel ?? ""} onActivate={signs?.onCloud}>
              <Cloud x={c.x} y={c.y} s={c.s} color={cloudColor} opacity={cloudOpacity} />
            </SignHit>
          </g>
        ))}
      </g>

      {!rain && <HorizonGlow time={time} />}
      {/* Distant mountains */}
      <path
        d="M0 410 C60 380 110 350 170 362 C240 376 280 320 350 318 C420 316 460 372 540 368 C620 364 660 326 740 330 C820 334 860 378 950 372 C1040 366 1080 318 1160 316 C1240 314 1290 356 1370 352 C1450 348 1520 330 1600 338 L1600 560 L0 560 Z"
        fill="url(#far-hill)"
      />
      <path
        d="M0 440 C90 420 150 396 230 404 C320 412 360 388 450 392 C560 398 600 428 700 420 C820 410 880 392 980 400 C1080 408 1140 430 1240 418 C1340 406 1420 392 1600 404 L1600 560 L0 560 Z"
        fill={p.farHill}
        opacity="0.55"
      />
      <Citadel time={time} />
      <path
        d="M0 470 C160 420 300 455 420 440 C560 420 660 470 800 455 C960 438 1060 470 1200 445 C1340 420 1460 458 1600 440 L1600 560 L0 560 Z"
        fill="url(#mid-hill)"
      />
      {/* Groves where the meadow meets the hills */}
      <g opacity="0.95">
        {[
          [40, 505, 70],
          [130, 515, 54],
          [230, 508, 46],
          [1250, 505, 52],
          [1360, 512, 66],
          [1530, 508, 74],
        ].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.5} fill={p.midHill} />
            <ellipse cx={x - r * 0.25} cy={y - r * 0.18} rx={r * 0.55} ry={r * 0.3} fill={p.haze} opacity="0.25" />
          </g>
        ))}
      </g>
      {/* Distant poplars on the hills */}
      <g fill={p.midHill} opacity="0.9">
        {[90, 118, 250, 1290, 1318, 1350, 1480].map((x, i) => (
          <ellipse key={x} cx={x} cy={452 - (i % 2) * 6} rx="7" ry={22 + (i % 3) * 5} />
        ))}
      </g>
    </g>
  );
});
