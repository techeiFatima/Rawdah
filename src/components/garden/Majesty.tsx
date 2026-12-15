/**
 * Atmosphere that gives the garden its sense of grandeur: a distant domed
 * palace on the horizon, rays of light, a band of stars at night, rising
 * motes of light, and a soft vignette. All original SVG; decorative only.
 */
import { memo } from "react";
import type { TimeOfDay } from "@/lib/date";
import { SKY, rng } from "./palette";

/** A hazy Persian palace on the horizon, on the garden's central axis. */
export const Citadel = memo(function Citadel({ time }: { time: TimeOfDay }) {
  const p = SKY[time];
  const night = time === "night";
  const body = night ? "#24304f" : p.farHill;
  const rim = night ? "#6f80b8" : p.glow;
  const opening = night ? "#ffd58a" : p.haze;
  const dome = (cx: number, base: number, w: number, h: number) =>
    `M${cx - w} ${base} C${cx - w} ${base - h * 0.55} ${cx - w * 0.35} ${base - h * 0.7} ${cx} ${base - h} C${cx + w * 0.35} ${base - h * 0.7} ${cx + w} ${base - h * 0.55} ${cx + w} ${base} Z`;
  const minaret = (x: number) => (
    <g key={x}>
      <rect x={x - 4} y={340} width="8" height="132" fill={body} />
      <rect x={x - 7} y={372} width="14" height="4" fill={body} />
      <rect x={x - 6} y={352} width="12" height="3" fill={body} />
      <path d={dome(x, 341, 5, 16)} fill={body} />
      <line x1={x} y1={325} x2={x} y2={318} stroke={rim} strokeWidth="1.4" />
      <line x1={x + 3.5} y1={344} x2={x + 3.5} y2={450} stroke={rim} strokeWidth="1" opacity="0.5" />
    </g>
  );
  return (
    <g aria-hidden opacity={night ? 0.95 : 0.92} transform="translate(800 470) scale(1.45) translate(-800 -470)">
      <defs>
        <linearGradient id="citadel-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor={p.haze} stopOpacity="0" />
          <stop offset="1" stopColor={p.haze} stopOpacity={night ? 0.2 : 0.4} />
        </linearGradient>
      </defs>
      {/* side wings with small domes */}
      <rect x="640" y="418" width="320" height="56" fill={body} />
      {[668, 704, 896, 932].map((x) => (
        <path key={x} d={dome(x, 420, 13, 24)} fill={body} />
      ))}
      {[650, 686, 722, 878, 914, 950].map((x) => (
        <path key={x} d={`M${x - 6} 452 V436 Q${x} 426 ${x + 6} 436 V452 Z`} fill={opening} opacity={night ? 0.85 : 0.55} />
      ))}
      {/* central iwan and great dome */}
      <path d={dome(800, 398, 44, 78)} fill={body} />
      <path d={`M800 320 C808 340 836 352 842 392`} stroke={rim} strokeWidth="2" fill="none" opacity="0.7" />
      <rect x="772" y="392" width="56" height="10" fill={body} />
      <line x1="800" y1="320" x2="800" y2="306" stroke={rim} strokeWidth="2" />
      <circle cx="800" cy="304" r="3" fill={rim} />
      <rect x="742" y="400" width="116" height="74" fill={body} />
      <rect x="742" y="400" width="116" height="5" fill={rim} opacity="0.55" />
      <path d="M778 454 V426 Q800 398 822 426 V454 Z" fill={opening} opacity={night ? 0.95 : 0.7} />
      {night && <ellipse cx="800" cy="440" rx="40" ry="22" fill="#ffd58a" opacity="0.25" />}
      {minaret(728)}
      {minaret(872)}
      {/* flanking cypresses */}
      {[612, 626, 974, 988].map((x, i) => (
        <ellipse key={x} cx={x} cy={436 - (i % 2) * 4} rx="6" ry={20 + (i % 2) * 5} fill={night ? "#1a2430" : p.midHill} />
      ))}
      <rect x="600" y="300" width="400" height="160" fill="url(#citadel-fade)" />
    </g>
  );
});

const SUN: Record<TimeOfDay, [number, number]> = {
  dawn: [1260, 430],
  day: [1180, 150],
  dusk: [330, 420],
  night: [1190, 160],
};

/** Long shafts of light falling from the sun across the garden. */
export const SunRays = memo(function SunRays({ time }: { time: TimeOfDay }) {
  if (time === "night") return null;
  const [sx, sy] = SUN[time];
  const p = SKY[time];
  const angles = time === "day" ? [100, 112, 122, 134, 146, 158] : time === "dawn" ? [150, 162, 172, 184, 196] : [-16, -4, 6, 18, 30];
  const len = 1500;
  return (
    <g aria-hidden pointerEvents="none" style={{ mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id="ray-fade" cx={sx} cy={sy} r={len} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={p.glow} stopOpacity={time === "day" ? 0.26 : 0.34} />
          <stop offset="0.6" stopColor={p.glow} stopOpacity="0.08" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      {angles.map((a, i) => {
        const w = 2.2 + (i % 3) * 1.4;
        const r1 = ((a - w) * Math.PI) / 180;
        const r2 = ((a + w) * Math.PI) / 180;
        return (
          <path
            key={a}
            className="g-rays"
            style={{ animationDelay: `${-i * 1.7}s` }}
            d={`M${sx} ${sy} L${(sx + Math.cos(r1) * len).toFixed(0)} ${(sy + Math.sin(r1) * len).toFixed(0)} L${(sx + Math.cos(r2) * len).toFixed(0)} ${(sy + Math.sin(r2) * len).toFixed(0)} Z`}
            fill="url(#ray-fade)"
          />
        );
      })}
    </g>
  );
});

/** The band of the galaxy across the night sky. */
export const MilkyWay = memo(function MilkyWay() {
  const r = rng(31);
  const dust = Array.from({ length: 160 }, () => {
    const t = r();
    const spread = (r() - 0.5) * 120 * (0.4 + r());
    return { x: 80 + t * 1440, y: 400 - t * 330 + spread, s: 0.3 + r() * 0.9, o: 0.25 + r() * 0.6 };
  });
  return (
    <g aria-hidden pointerEvents="none">
      <defs>
        <radialGradient id="galaxy">
          <stop offset="0" stopColor="#c9c2ff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#8f8fd8" stopOpacity="0.12" />
          <stop offset="1" stopColor="#8f8fd8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="800" cy="235" rx="820" ry="95" fill="url(#galaxy)" transform="rotate(-12 800 235)" />
      <ellipse cx="760" cy="250" rx="420" ry="40" fill="#f2e6ff" opacity="0.07" transform="rotate(-12 800 235)" />
      {dust.map((d, i) => (
        <circle key={i} cx={d.x.toFixed(0)} cy={d.y.toFixed(0)} r={d.s.toFixed(2)} fill="#fff6e0" opacity={d.o.toFixed(2)} />
      ))}
    </g>
  );
});

/** Motes of golden light drifting upward through the garden. */
export const LightMotes = memo(function LightMotes({ time }: { time: TimeOfDay }) {
  const r = rng(53);
  const color = time === "dusk" ? "#ffcf8a" : time === "dawn" ? "#ffe1b0" : "#fff3c4";
  const motes = Array.from({ length: 34 }, () => ({
    x: 60 + r() * 1480,
    y: 520 + r() * 420,
    s: 1.4 + r() * 2.6,
    d: 9 + r() * 10,
    delay: -r() * 18,
  }));
  return (
    <g aria-hidden pointerEvents="none">
      {motes.map((m, i) => (
        <g key={i} transform={`translate(${m.x.toFixed(0)} ${m.y.toFixed(0)})`}>
          <circle
            r={m.s.toFixed(1)}
            fill={color}
            className="g-mote"
            style={{ animationDuration: `${m.d.toFixed(1)}s`, animationDelay: `${m.delay.toFixed(1)}s`, filter: "blur(0.6px)" }}
          />
        </g>
      ))}
    </g>
  );
});

/** Warm horizon glow behind the palace. */
export const HorizonGlow = memo(function HorizonGlow({ time }: { time: TimeOfDay }) {
  const p = SKY[time];
  return (
    <g aria-hidden pointerEvents="none">
      <defs>
        <radialGradient id="horizon-glow" cx="0.5" cy="1" r="0.75">
          <stop offset="0" stopColor={time === "night" ? "#7d8fd6" : p.glow} stopOpacity={time === "night" ? 0.25 : 0.55} />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="200" y="200" width="1200" height="260" fill="url(#horizon-glow)" />
    </g>
  );
});

/** Soft, warm framing around the edges of the scene, like a painted miniature. */
export const Vignette = memo(function Vignette({ time }: { time: TimeOfDay }) {
  const edge = time === "night" ? "#02050f" : time === "dusk" ? "#3a1f22" : "#3c3a1e";
  return (
    <g aria-hidden pointerEvents="none">
      <defs>
        <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor={edge} stopOpacity="0" />
          <stop offset="1" stopColor={edge} stopOpacity={time === "night" ? 0.5 : 0.28} />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#vignette)" />
    </g>
  );
});
