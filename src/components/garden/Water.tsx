import type { TimeOfDay } from "@/lib/date";
import { depth } from "./palette";

const WATER: Record<TimeOfDay, [string, string, string]> = {
  dawn: ["#6fa7b0", "#9cc7c4", "#f2d6b2"],
  day: ["#3f8f97", "#74b9b8", "#e6f4ef"],
  dusk: ["#5a7894", "#c79584", "#ffd3a8"],
  night: ["#17304b", "#2a4d6a", "#9fb8de"],
};

function octagon(cx: number, cy: number, rx: number, ry: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    return `${(cx + Math.cos(a) * rx).toFixed(1)},${(cy + Math.sin(a) * ry).toFixed(1)}`;
  }).join(" ");
}

function star(cx: number, cy: number, rx: number, ry: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i;
    const k = i % 2 ? 0.72 : 1;
    return `${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  }).join(" ");
}

export function WaterDefs({ time }: { time: TimeOfDay }) {
  const [deep, mid, light] = WATER[time];
  return (
    <defs>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mid} />
        <stop offset="1" stopColor={deep} />
      </linearGradient>
      <linearGradient id="water-sheen" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={light} stopOpacity="0" />
        <stop offset="0.5" stopColor={light} stopOpacity="0.7" />
        <stop offset="1" stopColor={light} stopOpacity="0" />
      </linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f1e8d4" />
        <stop offset="1" stopColor="#c9b997" />
      </linearGradient>
    </defs>
  );
}

/** Fountain of mercy, centred at (0,0) on the ground plane. */
export function Fountain({ stage, time }: { stage: number; time: TimeOfDay }) {
  const light = WATER[time][2];
  if (stage <= 0) {
    return (
      <g>
        <ellipse cx="0" cy="6" rx="48" ry="14" fill="#2f3a1c" opacity="0.25" filter="url(#soft)" />
        <ellipse cx="0" cy="0" rx="42" ry="14" fill="url(#stone)" stroke="#a8977a" strokeWidth="1.5" />
        <ellipse cx="0" cy="-1" rx="33" ry="9" fill="url(#water)" />
        <ellipse cx="0" cy="-1" rx="14" ry="3.5" fill="none" stroke={light} strokeWidth="1.2" className="g-ripple" />
      </g>
    );
  }
  const big = stage >= 4;
  const rx = big ? 150 : 118;
  const ry = rx * 0.33;
  return (
    <g>
      {stage >= 3 && (
        <g>
          <polygon points={star(0, 0, rx + 70, ry + 26)} fill="#e9dcc0" stroke="#c4aa7a" strokeWidth="2" />
          <polygon points={star(0, 0, rx + 52, ry + 19)} fill="none" stroke="#3b8a86" strokeWidth="3" opacity="0.7" />
        </g>
      )}
      <polygon points={octagon(0, 0, rx + 14, ry + 6)} fill="url(#stone)" stroke="#a8977a" strokeWidth="2" />
      <polygon points={octagon(0, 0, rx + 6, ry + 3)} fill="none" stroke="#3b8a86" strokeWidth="5" strokeDasharray="10 6" />
      <polygon points={octagon(0, 2, rx, ry)} fill="url(#water)" />
      <ellipse cx="-20" cy="-6" rx={rx * 0.55} ry={ry * 0.25} fill="url(#water-sheen)" opacity="0.6" />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx="0"
          cy="4"
          rx={rx * 0.42}
          ry={ry * 0.42}
          fill="none"
          stroke={light}
          strokeWidth="1.4"
          className="g-ripple"
          style={{ animationDelay: `${i * 0.8}s` }}
        />
      ))}
      {big && (
        <g>
          {[
            [-90, 10],
            [70, 14],
            [-40, 22],
            [104, -2],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} className="g-bob" style={{ animationDelay: `${i}s` }}>
              <ellipse rx="16" ry="5.5" fill="#4f7a3a" />
              <path d="M0 0 L16 -2 L14 3 Z" fill="url(#water)" />
              {i % 2 === 0 && (
                <g transform="translate(-3 -4)">
                  <ellipse rx="4" ry="6" fill="#f6c6d2" />
                  <ellipse cx="-4" cy="1" rx="3" ry="5" fill="#efb1c2" transform="rotate(-30)" />
                  <ellipse cx="4" cy="1" rx="3" ry="5" fill="#efb1c2" transform="rotate(30)" />
                </g>
              )}
            </g>
          ))}
        </g>
      )}
      {stage >= 2 && <FountainJet light={light} />}
      {stage >= 3 &&
        [
          [-rx * 0.75, 0, 1],
          [rx * 0.75, 0, -1],
        ].map(([x, y, dir], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d={`M0 0 q${dir * 18} -34 ${dir * 40} -4`} stroke={light} strokeWidth="2.4" fill="none" opacity="0.8" />
            {[0, 1, 2, 3].map((k) => (
              <circle
                key={k}
                cx={dir * 38}
                cy="-6"
                r="1.8"
                fill={light}
                className="g-spray"
                style={{ animationDelay: `${k * 0.4}s`, ["--dx" as string]: `${dir * 6}px`, ["--dy" as string]: "10px" }}
              />
            ))}
          </g>
        ))}
    </g>
  );
}

function FountainJet({ light }: { light: string }) {
  const drops = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return { dx: Math.cos(a) * 46, dy: 40 + Math.sin(a) * 12, d: (i % 6) * 0.27 };
  });
  return (
    <g>
      <rect x="-9" y="-52" width="18" height="52" rx="3" fill="url(#stone)" />
      <ellipse cx="0" cy="-52" rx="40" ry="11" fill="url(#stone)" stroke="#a8977a" strokeWidth="1.5" />
      <ellipse cx="0" cy="-53" rx="32" ry="7" fill="url(#water)" />
      <rect x="-5" y="-82" width="10" height="30" rx="2" fill="url(#stone)" />
      <ellipse cx="0" cy="-82" rx="18" ry="5" fill="url(#stone)" stroke="#a8977a" strokeWidth="1" />
      {/* static plume (visible with reduced motion too) */}
      <path d="M0 -84 C-3 -110 3 -120 0 -128 C-3 -120 3 -110 0 -84" stroke={light} strokeWidth="3" fill="none" opacity="0.85" />
      <path d="M0 -126 C-22 -118 -34 -100 -38 -80 M0 -126 C22 -118 34 -100 38 -80" stroke={light} strokeWidth="1.6" fill="none" opacity="0.55" />
      {drops.map((d, i) => (
        <circle
          key={i}
          cx="0"
          cy="-126"
          r="2"
          fill={light}
          className="g-spray"
          style={{ animationDelay: `${d.d}s`, ["--dx" as string]: `${d.dx.toFixed(1)}px`, ["--dy" as string]: `${d.dy.toFixed(1)}px` }}
        />
      ))}
    </g>
  );
}

// ---------------------------------------------------------------------------

/** Smooth a polyline with Chaikin's algorithm. */
function chaikin(points: [number, number][], iterations = 3): [number, number][] {
  let pts = points;
  for (let k = 0; k < iterations; k++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      next.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

const RIVER_LINE: [number, number][] = [
  [1478, 532],
  [1440, 575],
  [1385, 625],
  [1430, 690],
  [1470, 750],
  [1405, 815],
  [1470, 890],
  [1560, 950],
  [1660, 1010],
];

function ribbon(line: [number, number][], width: (y: number) => number) {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i < line.length; i++) {
    const [x, y] = line[i];
    const [xa, ya] = line[Math.max(0, i - 1)];
    const [xb, yb] = line[Math.min(line.length - 1, i + 1)];
    let nx = -(yb - ya);
    let ny = xb - xa;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    const w = width(y) / 2;
    left.push(`${(x + nx * w).toFixed(1)},${(y + ny * w * 0.55).toFixed(1)}`);
    right.unshift(`${(x - nx * w).toFixed(1)},${(y - ny * w * 0.55).toFixed(1)}`);
  }
  return `M${left.join(" L")} L${right.join(" L")} Z`;
}

/** River of trust, winding from the hills down the right of the garden. */
export function River({ stage, time, frozen }: { stage: number; time: TimeOfDay; frozen?: boolean }) {
  const base = [10, 22, 36, 52, 66][Math.max(0, stage)];
  const line = chaikin(RIVER_LINE);
  const w = (y: number) => base * depth(y) * 1.4;
  const center = `M${line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")}`;
  const light = WATER[time][2];
  return (
    <g>
      <path d={ribbon(line, (y) => w(y) + 14 * depth(y))} fill="#6d5a3e" opacity="0.55" />
      <path d={ribbon(line, (y) => w(y) + 6 * depth(y))} fill="#8a7650" opacity="0.6" />
      <path d={ribbon(line, w)} fill="url(#water)" />
      {!frozen && (
        <>
          <path d={center} stroke={light} strokeWidth={Math.max(1.2, base * 0.06)} strokeDasharray="18 40" fill="none" opacity="0.75" className="g-flow" />
          <path
            d={center}
            stroke={light}
            strokeWidth={Math.max(1, base * 0.04)}
            strokeDasharray="8 54"
            fill="none"
            opacity="0.55"
            className="g-flow"
            style={{ animationDuration: "4s" }}
            transform="translate(6 3)"
          />
        </>
      )}
      {stage >= 2 &&
        [
          [1360, 628, 9],
          [1418, 712, 8],
          [1440, 820, 12],
          [1500, 900, 13],
          [1505, 752, 9],
          [1350, 690, 7],
        ].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r * 1.4} ry={r * 0.8} fill="#8e8673" />
            <ellipse cx={x - r * 0.3} cy={y - r * 0.25} rx={r * 0.8} ry={r * 0.4} fill="#b5ad97" />
          </g>
        ))}
      {stage >= 3 &&
        [
          [1395, 795],
          [1520, 860],
          [1352, 660],
          [1488, 738],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`} className="g-sway-fast" style={{ animationDelay: `-${i}s` }}>
            {[-6, -2, 3, 7].map((dx, j) => (
              <path key={j} d={`M${dx} 0 q${dx * 0.4} -16 ${dx * 0.8} -${26 + j * 4}`} stroke="#6e8a3e" strokeWidth="2" fill="none" />
            ))}
            <ellipse cx="2" cy="-30" rx="2.4" ry="7" fill="#6b4a2c" />
          </g>
        ))}
      {stage >= 4 && (
        <g>
          <path d="M1418 536 C1420 500 1440 470 1472 462 C1504 456 1530 480 1536 512 C1538 528 1530 540 1520 544 Z" fill="#8e8673" />
          <path d="M1430 520 C1436 494 1452 478 1474 474 C1490 472 1504 480 1510 494" stroke="#b5ad97" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M1470 476 C1466 496 1482 512 1478 540" stroke={light} strokeWidth="14" fill="none" opacity="0.85" strokeLinecap="round" />
          <path d="M1470 476 C1466 496 1482 512 1478 540" stroke="#ffffff" strokeWidth="3.5" fill="none" strokeDasharray="5 9" className="g-flow" style={{ animationDuration: "1.4s" }} />
          <ellipse cx="1478" cy="540" rx="24" ry="7" fill="#ffffff" opacity="0.5" className="g-glow" />
          <ellipse cx="1462" cy="530" rx="10" ry="6" fill="#a29a84" />
          <ellipse cx="1500" cy="532" rx="12" ry="6" fill="#a29a84" />
        </g>
      )}
    </g>
  );
}
