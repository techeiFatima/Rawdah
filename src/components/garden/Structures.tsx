import type { TimeOfDay } from "@/lib/date";
import { depth, rng, type SeasonPalette } from "./palette";

export function StructureDefs() {
  return (
    <defs>
      <linearGradient id="wall-face" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3e9d2" />
        <stop offset="1" stopColor="#d8c7a2" />
      </linearGradient>
      <linearGradient id="dome" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6cc0b6" />
        <stop offset="0.6" stopColor="#2f8c86" />
        <stop offset="1" stopColor="#1f5f5c" />
      </linearGradient>
      <linearGradient id="bark-olive" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7c7462" />
        <stop offset="0.5" stopColor="#5e5646" />
        <stop offset="1" stopColor="#3f3a2e" />
      </linearGradient>
      <linearGradient id="bark-fruit" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7a5a3e" />
        <stop offset="1" stopColor="#4b3524" />
      </linearGradient>
      <linearGradient id="bark-chinar" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b7a993" />
        <stop offset="0.5" stopColor="#8d7d66" />
        <stop offset="1" stopColor="#5b4f40" />
      </linearGradient>
      <radialGradient id="lamp-glow">
        <stop offset="0" stopColor="#ffd68a" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#ffbf5e" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffbf5e" stopOpacity="0" />
      </radialGradient>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
  );
}

export function Ground({ season, snow }: { season: SeasonPalette; snow: boolean }) {
  const r = rng(99);
  const tufts = Array.from({ length: 110 }, () => {
    const y = 560 + Math.pow(r(), 0.8) * 440;
    return { x: r() * 1600, y, s: depth(y), d: (r() * 4).toFixed(2) };
  }).filter((t) => !(t.x > 690 && t.x < 910 && t.y > 760)); // keep off the path
  return (
    <g>
      <defs>
        <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={season.grassBack} />
          <stop offset="1" stopColor={season.grassFront} />
        </linearGradient>
      </defs>
      <path d="M0 540 C300 520 520 548 800 536 C1080 524 1300 548 1600 530 L1600 1000 L0 1000 Z" fill="url(#meadow)" />
      {/* soft light and shade patches for a painted look */}
      <ellipse cx="420" cy="640" rx="360" ry="60" fill="#ffffff" opacity="0.06" />
      <ellipse cx="1180" cy="900" rx="420" ry="90" fill={season.grassShade} opacity="0.18" />
      <ellipse cx="260" cy="960" rx="380" ry="70" fill={season.grassShade} opacity="0.2" />
      {snow && (
        <g fill="#f7f8f4" opacity="0.75">
          <ellipse cx="300" cy="620" rx="200" ry="20" />
          <ellipse cx="1150" cy="600" rx="240" ry="18" />
          <ellipse cx="560" cy="980" rx="300" ry="26" />
          <ellipse cx="1300" cy="960" rx="200" ry="20" />
        </g>
      )}
      <g>
        {tufts.map((t, i) => (
          <g key={i} transform={`translate(${t.x.toFixed(0)} ${t.y.toFixed(0)}) scale(${t.s.toFixed(2)})`}>
            <g className={i % 2 ? "g-sway-fast" : undefined} style={{ animationDelay: `-${t.d}s` }}>
              <path d="M-6 0 Q-7 -9 -10 -14 M0 0 Q0 -12 1 -18 M6 0 Q7 -8 11 -12" stroke={season.grassShade} strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
          </g>
        ))}
      </g>
    </g>
  );
}

const PATH_COLORS = {
  stone: { base: "#cdbf9f", stones: ["#e5dac0", "#d8cba9", "#efe5cd"], line: "#a8987a" },
  brick: { base: "#a9634a", stones: ["#c27b5c", "#b86f51", "#cf8a69"], line: "#8a4d38" },
  tile: { base: "#e9e0c9", stones: ["#3b8a86", "#f4ecd8", "#c9a14a"], line: "#b6a886" },
} as const;

/** Path edges in perspective: x half-width at a given y. */
const pathHalf = (y: number) => 18 + ((y - 545) / 455) * 92;

export function GardenPath({
  style,
  paved,
  plaza,
}: {
  style: "stone" | "brick" | "tile";
  paved: boolean;
  plaza: boolean;
}) {
  const c = PATH_COLORS[style];
  const r = rng(5);
  if (!paved) {
    // A simple stepping-stone path to begin with.
    const stones = [];
    for (let y = 990; y > 560; ) {
      const s = depth(y);
      const x = 800 + Math.sin(y / 70) * 14 * s;
      stones.push({ x, y, s });
      y -= 52 * s;
    }
    return (
      <g>
        {stones.map((st, i) => (
          <g key={i} transform={`translate(${st.x.toFixed(1)} ${st.y.toFixed(1)}) scale(${st.s.toFixed(2)})`}>
            <ellipse cx="0" cy="3" rx="30" ry="10" fill="#5b4a30" opacity="0.25" />
            <ellipse cx={(r() - 0.5) * 8} cy="0" rx={24 + r() * 8} ry={9 + r() * 2} fill={c.stones[i % 3]} stroke={c.line} strokeWidth="1" />
          </g>
        ))}
      </g>
    );
  }
  const rows: { y: number; h: number }[] = [];
  for (let y = 1000; y > 548; ) {
    const h = 10 + depth(y) * 16;
    rows.push({ y, h });
    y -= h;
  }
  return (
    <g>
      <path d={`M${800 - pathHalf(1000)} 1000 L${800 - pathHalf(548)} 548 L${800 + pathHalf(548)} 548 L${800 + pathHalf(1000)} 1000 Z`} fill={c.base} />
      {rows.map((row, i) => {
        const top = row.y - row.h;
        const half = pathHalf(row.y);
        const pieces: { x: number; w: number }[] = [];
        let x = 800 - half;
        while (x < 800 + half) {
          const w = style === "tile" ? (half * 2) / 6 : (24 + r() * 30) * depth(row.y);
          pieces.push({ x, w: Math.min(w, 800 + half - x) });
          x += w;
        }
        return (
          <g key={i}>
            {pieces.map((p, j) => (
              <rect
                key={j}
                x={(p.x + 1.2).toFixed(1)}
                y={(top + 1.2).toFixed(1)}
                width={Math.max(0, p.w - 2.4).toFixed(1)}
                height={Math.max(0, row.h - 2.4).toFixed(1)}
                rx={style === "stone" ? 4 : 1}
                fill={style === "tile" ? c.stones[(i + j) % 2 === 0 ? 0 : 1] : c.stones[(i * 7 + j) % 3]}
                opacity={style === "tile" && (i + j) % 2 === 0 ? 0.85 : 1}
              />
            ))}
          </g>
        );
      })}
      {plaza && (
        <g>
          <ellipse cx="800" cy="735" rx="235" ry="80" fill={c.base} />
          {[220, 190, 160].map((rx, i) => (
            <ellipse key={rx} cx="800" cy="735" rx={rx} ry={rx * 0.34} fill="none" stroke={c.line} strokeWidth="1.2" opacity={0.6 - i * 0.1} />
          ))}
          <ellipse cx="800" cy="735" rx="232" ry="78" fill="none" stroke={style === "tile" ? "#3b8a86" : c.line} strokeWidth="3" />
        </g>
      )}
      <path d={`M${800 - pathHalf(1000)} 1000 L${800 - pathHalf(548)} 548`} stroke={c.line} strokeWidth="2" opacity="0.6" />
      <path d={`M${800 + pathHalf(1000)} 1000 L${800 + pathHalf(548)} 548`} stroke={c.line} strokeWidth="2" opacity="0.6" />
    </g>
  );
}

export function Hedges({ color }: { color: string }) {
  const items: { x: number; y: number; s: number }[] = [];
  for (let y = 1000; y > 800; ) {
    const s = depth(y);
    items.push({ x: 800 - pathHalf(y) - 16 * s, y, s }, { x: 800 + pathHalf(y) + 16 * s, y, s });
    y -= 34 * s;
  }
  return (
    <g>
      {items.map((h, i) => (
        <g key={i} transform={`translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) scale(${h.s.toFixed(2)})`}>
          <ellipse cx="0" cy="2" rx="22" ry="6" fill="#2f3a1c" opacity="0.25" />
          <path d="M-20 0 C-22 -18 -10 -26 0 -26 C10 -26 22 -18 20 0 Z" fill={color} />
          <path d="M-14 -8 C-14 -18 -6 -22 0 -22" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="4" fill="none" />
        </g>
      ))}
    </g>
  );
}

/** Pointed (Persian) arch path, base at y, apex above. */
function archPath(cx: number, y: number, w: number, h: number) {
  const hw = w / 2;
  const spring = y - h * 0.62;
  return `M${cx - hw} ${y} L${cx - hw} ${spring} Q${cx - hw} ${y - h * 0.95} ${cx} ${y - h} Q${cx + hw} ${y - h * 0.95} ${cx + hw} ${spring} L${cx + hw} ${y} Z`;
}

export function GardenWall({ arcade, gate }: { arcade: boolean; gate: boolean }) {
  const top = 478;
  const bottom = 548;
  const gateGap = gate ? [742, 858] : null;
  const segments: [number, number][] = gate ? [[150, 720], [880, 1450]] : [[150, 1450]];
  const arches = [];
  if (arcade) {
    for (let x = 200; x <= 1400; x += 92) {
      if (gateGap && x > 690 && x < 910) continue;
      arches.push(x);
    }
  }
  return (
    <g>
      {segments.map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={top} width={b - a} height={bottom - top} fill="url(#wall-face)" />
          <rect x={a - 4} y={top - 8} width={b - a + 8} height="10" rx="2" fill="#b0643f" />
          <rect x={a} y={top + 4} width={b - a} height="5" fill="#3b8a86" opacity="0.85" />
          <rect x={a} y={bottom - 6} width={b - a} height="6" fill="#a8977a" opacity="0.6" />
        </g>
      ))}
      {arches.map((x) => (
        <g key={x}>
          <path d={archPath(x, bottom - 4, 52, 54)} fill="#c9b48a" />
          <path d={archPath(x, bottom - 4, 44, 48)} fill="#b39c72" />
          <path d={archPath(x, bottom - 4, 52, 54)} fill="none" stroke="#b0643f" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

export function Gateway() {
  return (
    <g>
      {/* pishtaq frame rising above the wall */}
      <path d={`M720 410 H880 V548 H720 Z ${archPath(800, 548, 84, 110)}`} fill="url(#wall-face)" fillRule="evenodd" />
      <rect x="716" y="402" width="168" height="10" fill="#b0643f" />
      <rect x="726" y="416" width="148" height="128" fill="none" stroke="#3b8a86" strokeWidth="6" />
      <rect x="733" y="423" width="134" height="114" fill="none" stroke="#c49a45" strokeWidth="1.6" />
      {/* the open arch — the scene behind shows through */}
      <path d={archPath(800, 548, 84, 110)} fill="none" stroke="#c49a45" strokeWidth="3" />
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={800 + d * 92 - 6} y="380" width="12" height="40" fill="#e9dcc0" />
          <ellipse cx={800 + d * 92} cy="378" rx="8" ry="10" fill="url(#dome)" />
        </g>
      ))}
    </g>
  );
}

export function Pavilion() {
  return (
    <g>
      <rect x="752" y="432" width="96" height="60" fill="#e9dcc0" />
      <path d="M744 434 Q800 330 856 434 Z" fill="url(#dome)" />
      <path d="M760 434 Q800 352 840 434" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="4" />
      <rect x="796" y="326" width="8" height="18" fill="#c49a45" />
      <circle cx="800" cy="324" r="5" fill="#e2c47f" />
      {[770, 800, 830].map((x) => (
        <path key={x} d={archPath(x, 492, 18, 34)} fill="#5b4330" opacity="0.5" />
      ))}
    </g>
  );
}

export function Lantern({ lit }: { lit: boolean }) {
  return (
    <g>
      <rect x="-2" y="-50" width="4" height="50" fill="#3d3326" />
      <path d="M-9 -50 L9 -50 L7 -66 L-7 -66 Z" fill={lit ? "#ffd27a" : "#c9b48a"} stroke="#3d3326" strokeWidth="1.5" />
      <path d="M-10 -66 L10 -66 L0 -76 Z" fill="#3d3326" />
    </g>
  );
}

export function Bench() {
  return (
    <g>
      <ellipse cx="0" cy="2" rx="52" ry="8" fill="#2f3a1c" opacity="0.25" />
      <rect x="-44" y="-26" width="88" height="7" rx="2" fill="#8a6440" />
      <rect x="-44" y="-44" width="88" height="6" rx="2" fill="#9b7450" />
      <rect x="-44" y="-36" width="88" height="5" rx="2" fill="#9b7450" />
      {[-38, 38].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="-46" width="6" height="46" fill="#6e4f33" />
        </g>
      ))}
    </g>
  );
}

export function Birdbath() {
  return (
    <g>
      <ellipse cx="0" cy="2" rx="24" ry="6" fill="#2f3a1c" opacity="0.25" />
      <path d="M-8 0 L-5 -34 L5 -34 L8 0 Z" fill="url(#stone)" />
      <ellipse cx="0" cy="-36" rx="26" ry="8" fill="url(#stone)" stroke="#a8977a" />
      <ellipse cx="0" cy="-37" rx="20" ry="5" fill="url(#water)" />
      <g transform="translate(14 -40)">
        <ellipse rx="7" ry="5" fill="#7a5a3e" />
        <circle cx="6" cy="-4" r="3.6" fill="#7a5a3e" />
        <path d="M9 -4 L13 -3 L9 -2 Z" fill="#e2a23a" />
      </g>
    </g>
  );
}

/** The garden library, growing from a reading stone to a domed library. */
export function GardenLibrary({ stage, time }: { stage: number; time: TimeOfDay }) {
  const lit = time === "night" || time === "dusk";
  const book = (x: number, y: number, c: string, w = 8, h = 22) => (
    <rect key={`${x}-${y}-${c}`} x={x} y={y - h} width={w} height={h} fill={c} rx="1" />
  );
  const shelf = (x: number, y: number, n: number) => (
    <g>
      <rect x={x - 2} y={y} width={n * 9 + 4} height="3" fill="#6e4f33" />
      {Array.from({ length: n }, (_, i) => book(x + i * 9, y, ["#8f4528", "#2b6764", "#c49a45", "#4c5d32", "#7a3b52"][i % 5], 8, 16 + (i % 3) * 3))}
    </g>
  );
  const openBook = (
    <g>
      <path d="M-22 -4 L0 0 L22 -4 L22 -18 L0 -14 L-22 -18 Z" fill="#f7f1e3" stroke="#b6a886" strokeWidth="1" />
      <line x1="0" y1="0" x2="0" y2="-14" stroke="#b6a886" />
      {[-16, -12, -8].map((y) => (
        <g key={y} opacity="0.4">
          <line x1="-18" x2="-4" y1={y + 4} y2={y + 6} stroke="#5b4330" strokeWidth="0.8" />
          <line x1="4" x2="18" y1={y + 6} y2={y + 4} stroke="#5b4330" strokeWidth="0.8" />
        </g>
      ))}
    </g>
  );
  const rahl = (
    <g>
      <path d="M-20 0 L20 -26 M20 0 L-20 -26" stroke="#7b5a3a" strokeWidth="4" />
      <g transform="translate(0 -22)">{openBook}</g>
    </g>
  );
  if (stage <= 0) {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="44" ry="9" fill="#2f3a1c" opacity="0.25" />
        <path d="M-38 0 C-40 -14 -30 -22 0 -22 C30 -22 40 -14 38 0 Z" fill="#a99a80" />
        <path d="M-30 -14 C-20 -20 20 -20 30 -14" stroke="#c8bda7" strokeWidth="3" fill="none" />
        <g transform="translate(0 -20)">{openBook}</g>
      </g>
    );
  }
  if (stage === 1) {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="60" ry="11" fill="#2f3a1c" opacity="0.25" />
        <path d="M-58 0 L58 0 L48 -10 L-48 -10 Z" fill="#8f4528" />
        <path d="M-50 -4 L50 -4" stroke="#c49a45" strokeWidth="2" strokeDasharray="6 4" />
        {rahl}
      </g>
    );
  }
  if (stage === 2) {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="80" ry="14" fill="#2f3a1c" opacity="0.25" />
        <path d="M-70 0 L70 0 L58 -12 L-58 -12 Z" fill="#8f4528" />
        {[-62, 62].map((x) => (
          <rect key={x} x={x - 3} y="-110" width="6" height="110" fill="#7b5a3a" />
        ))}
        <path d="M-76 -108 Q0 -140 76 -108 L66 -96 Q0 -120 -66 -96 Z" fill="#d9c08a" />
        <path d="M-76 -108 Q0 -140 76 -108" fill="none" stroke="#a8532f" strokeWidth="4" strokeDasharray="10 8" />
        <g transform="translate(-30 -30)">{shelf(-22, 0, 5)}</g>
        <g transform="translate(24 0)">{rahl}</g>
        <ellipse cx="-40" cy="-8" rx="14" ry="6" fill="#bf6a43" />
      </g>
    );
  }
  const domed = stage >= 4;
  return (
    <g>
      <ellipse cx="0" cy="4" rx="110" ry="18" fill="#2f3a1c" opacity="0.28" />
      <rect x="-90" y="-120" width="180" height="120" fill="url(#wall-face)" />
      <rect x="-94" y="-128" width="188" height="10" fill="#b0643f" />
      <rect x="-90" y="-114" width="180" height="5" fill="#3b8a86" />
      {domed && (
        <g>
          <rect x="-52" y="-150" width="104" height="24" fill="#e9dcc0" />
          <path d="M-60 -148 Q0 -250 60 -148 Z" fill="url(#dome)" />
          <path d="M-42 -150 Q0 -226 42 -150" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="4" />
          <rect x="-3" y="-262" width="6" height="16" fill="#c49a45" />
          <circle cx="0" cy="-264" r="4" fill="#e2c47f" />
        </g>
      )}
      {[-56, 0, 56].map((x) => (
        <g key={x}>
          <path d={archPath(x, 0, 40, 86)} fill={lit ? "#5e4423" : "#4a3a2a"} />
          {lit && <path d={archPath(x, 0, 40, 86)} fill="#ffcf7a" opacity="0.35" className="g-glow" />}
          <path d={archPath(x, 0, 40, 86)} fill="none" stroke="#c49a45" strokeWidth="2" />
          <g transform={`translate(${x - 16} -20)`}>{shelf(0, 0, 3)}</g>
          <g transform={`translate(${x - 16} -48)`}>{shelf(0, 0, 3)}</g>
        </g>
      ))}
      <path d="M-100 4 L100 4 L92 -4 L-92 -4 Z" fill="#cdbf9f" />
    </g>
  );
}
