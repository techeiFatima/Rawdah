/**
 * Original hand-built SVG plants. Each draws with its base at (0,0) in local
 * coordinates; callers position and scale them.
 */
import { rng } from "./palette";

type Tri = [string, string, string];

/** Painterly foliage: layered blobs, dark underneath, light on the sun side. */
export function Canopy({
  cx,
  cy,
  rx,
  ry,
  colors,
  seed,
  density = 1,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  colors: Tri;
  seed: number;
  density?: number;
}) {
  const r = rng(seed);
  const blobs: { x: number; y: number; r: number; c: string; o: number }[] = [];
  const n = Math.round(22 * density);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.82;
    blobs.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d + ry * 0.12, r: (0.22 + r() * 0.2) * Math.min(rx, ry) * 1.25, c: colors[0], o: 1 });
  }
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.7;
    blobs.push({ x: cx + Math.cos(a) * rx * d - rx * 0.06, y: cy + Math.sin(a) * ry * d - ry * 0.08, r: (0.16 + r() * 0.17) * Math.min(rx, ry) * 1.2, c: colors[1], o: 1 });
  }
  for (let i = 0; i < Math.round(n * 0.6); i++) {
    const a = -Math.PI * (0.25 + r() * 0.75);
    const d = 0.3 + r() * 0.55;
    blobs.push({ x: cx + Math.cos(a) * rx * d - rx * 0.12, y: cy + Math.sin(a) * ry * d, r: (0.07 + r() * 0.1) * Math.min(rx, ry) * 1.1, c: colors[2], o: 0.85 });
  }
  return (
    <g>
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x.toFixed(1)} cy={b.y.toFixed(1)} r={b.r.toFixed(1)} fill={b.c} opacity={b.o} />
      ))}
    </g>
  );
}

export function GroundShadow({ rx, ry = rx * 0.22, opacity = 0.28 }: { rx: number; ry?: number; opacity?: number }) {
  return <ellipse cx="0" cy="2" rx={rx} ry={ry} fill="#2f3a1c" opacity={opacity} filter="url(#soft)" />;
}

export function Sprout({ color = "#6f9a44", leaves = 2 }: { color?: string; leaves?: number }) {
  return (
    <g className="g-sway-fast">
      <path d="M0 0 C1 -10 -1 -18 0 -26" stroke="#5c7a36" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M0 -20 C-10 -30 -20 -26 -22 -20 C-14 -16 -6 -16 0 -20 Z" fill={color} />
      <path d="M0 -24 C10 -36 22 -32 24 -26 C16 -21 6 -21 0 -24 Z" fill={color} />
      {leaves > 2 && (
        <>
          <path d="M0 -10 C-8 -16 -15 -14 -16 -10 C-10 -7 -5 -7 0 -10 Z" fill={color} opacity="0.85" />
          <path d="M0 -13 C8 -20 15 -18 16 -14 C10 -10 5 -10 0 -13 Z" fill={color} opacity="0.85" />
        </>
      )}
    </g>
  );
}

// ---------------------------------------------------------------------------

export function OliveTree({ stage, foliage, fruit }: { stage: number; foliage: Tri; fruit: boolean }) {
  if (stage <= 0) {
    return (
      <g>
        <GroundShadow rx={18} />
        <Sprout color={foliage[1]} leaves={4} />
      </g>
    );
  }
  const s = [0, 0.42, 0.62, 0.82, 1][stage];
  const r = rng(31);
  const olives = Array.from({ length: 26 }, () => ({ x: -120 + r() * 240, y: -230 + r() * 110 }));
  return (
    <g>
      <GroundShadow rx={150 * s} ry={30 * s} />
      <g transform={`scale(${s})`}>
        <g className="g-sway-slow">
          <path
            d="M-24 0 C-14 -30 -30 -62 -12 -96 C-6 -112 -34 -128 -52 -148 L-40 -156 C-22 -138 0 -124 4 -106 C10 -128 32 -144 50 -166 L60 -158 C42 -136 24 -112 22 -86 C18 -54 30 -26 28 0 Z"
            fill="url(#bark-olive)"
          />
          <path d="M-8 -20 C-4 -44 -14 -66 -2 -90" stroke="#9c937d" strokeWidth="3" fill="none" opacity="0.5" />
          <path d="M14 -30 C10 -54 18 -72 30 -100" stroke="#4c4536" strokeWidth="2" fill="none" opacity="0.5" />
          <Canopy cx={-66} cy={-168} rx={78} ry={48} colors={foliage} seed={11} />
          <Canopy cx={52} cy={-182} rx={86} ry={54} colors={foliage} seed={12} />
          <Canopy cx={-4} cy={-222} rx={78} ry={46} colors={foliage} seed={13} />
          <Canopy cx={110} cy={-142} rx={50} ry={34} colors={foliage} seed={14} density={0.6} />
          <Canopy cx={-120} cy={-136} rx={46} ry={30} colors={foliage} seed={15} density={0.6} />
          {fruit && stage >= 3 &&
            olives.map((o, i) => <ellipse key={i} cx={o.x} cy={o.y} rx="3.6" ry="4.6" fill="#3d2a3e" opacity="0.85" />)}
        </g>
      </g>
    </g>
  );
}

export function Cypress({ h, colors }: { h: number; colors: Tri }) {
  const w = h * 0.19;
  return (
    <g>
      <GroundShadow rx={w * 1.2} ry={w * 0.35} />
      <rect x={-3} y={-12} width="6" height="14" fill="#4a3a28" />
      <g className="g-sway">
        <path
          d={`M0 ${-h} C${w * 0.6} ${-h * 0.82} ${w * 1.1} ${-h * 0.45} ${w * 0.9} ${-h * 0.12} C${w * 0.7} 0 ${-w * 0.7} 0 ${-w * 0.9} ${-h * 0.12} C${-w * 1.1} ${-h * 0.45} ${-w * 0.6} ${-h * 0.82} 0 ${-h} Z`}
          fill={colors[0]}
        />
        <path
          d={`M${-w * 0.1} ${-h * 0.95} C${-w * 0.6} ${-h * 0.7} ${-w * 0.85} ${-h * 0.4} ${-w * 0.6} ${-h * 0.1} C${-w * 0.2} ${-h * 0.25} ${-w * 0.2} ${-h * 0.6} ${-w * 0.1} ${-h * 0.95} Z`}
          fill={colors[2]}
          opacity="0.75"
        />
        {[0.2, 0.38, 0.56, 0.74].map((t, i) => (
          <path
            key={i}
            d={`M${-w * 0.7 * (1 - t * 0.6)} ${-h * t} q${w * 0.4} ${-h * 0.05} ${w * 1.2 * (1 - t * 0.6)} ${h * 0.02}`}
            stroke={colors[1]}
            strokeWidth={w * 0.18}
            fill="none"
            strokeLinecap="round"
            opacity="0.8"
          />
        ))}
      </g>
    </g>
  );
}

export function FruitTree({
  scale,
  foliage,
  blossom,
  fruit,
  seed,
}: {
  scale: number;
  foliage: Tri;
  blossom: string | null;
  fruit: boolean;
  seed: number;
}) {
  const r = rng(seed);
  const fruits = Array.from({ length: 14 }, () => ({ x: -70 + r() * 140, y: -175 + r() * 85 }));
  const blooms = Array.from({ length: 40 }, () => ({ x: -80 + r() * 160, y: -200 + r() * 110 }));
  return (
    <g>
      <GroundShadow rx={95 * scale} ry={22 * scale} />
      <g transform={`scale(${scale})`}>
        <g className="g-sway-slow">
          <path d="M-12 0 C-8 -40 -14 -70 -4 -100 L-30 -140 L-20 -146 L2 -112 L24 -150 L34 -144 L10 -100 C14 -70 10 -40 12 0 Z" fill="url(#bark-fruit)" />
          <Canopy cx={0} cy={-150} rx={95} ry={72} colors={foliage} seed={seed} density={1.1} />
          {blossom && blooms.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="4.2" fill={blossom} opacity="0.95" />)}
          {fruit &&
            fruits.map((f, i) => (
              <g key={i} transform={`translate(${f.x} ${f.y})`}>
                <circle r="8.5" fill="#b8323a" />
                <circle cx="-2.6" cy="-2.6" r="3" fill="#e8786c" opacity="0.8" />
                <path d="M-2.5 -8 L0 -12 L2.5 -8 Z" fill="#7a1f25" />
              </g>
            ))}
        </g>
      </g>
    </g>
  );
}

export function Sunflower({ h, bloom, bud, tilt, season }: { h: number; bloom: boolean; bud: boolean; tilt: number; season: string }) {
  const petal = season === "winter" ? "#c9a85a" : "#f2bf2c";
  const petal2 = season === "winter" ? "#b0914a" : "#e29d1a";
  return (
    <g className="g-sway" style={{ animationDuration: `${4.5 + (h % 3)}s` }}>
      <path d={`M0 0 C3 ${-h * 0.35} -3 ${-h * 0.7} 0 ${-h}`} stroke="#5d7a30" strokeWidth="3.4" fill="none" />
      <path d={`M0 ${-h * 0.35} C-14 ${-h * 0.45} -26 ${-h * 0.4} -30 ${-h * 0.3} C-18 ${-h * 0.26} -8 ${-h * 0.28} 0 ${-h * 0.35} Z`} fill="#6b8f37" />
      <path d={`M0 ${-h * 0.55} C14 ${-h * 0.66} 26 ${-h * 0.6} 30 ${-h * 0.5} C18 ${-h * 0.46} 8 ${-h * 0.48} 0 ${-h * 0.55} Z`} fill="#7aa03f" />
      {bloom ? (
        <g transform={`translate(0 ${-h}) rotate(${tilt})`}>
          {Array.from({ length: 16 }, (_, i) => (
            <ellipse key={i} cx="0" cy="-15" rx="4.6" ry="11" fill={i % 2 ? petal : petal2} transform={`rotate(${i * 22.5})`} />
          ))}
          <circle r="10.5" fill="#5a3b1e" />
          <circle r="7" fill="#7a5128" />
          <circle cx="-3" cy="-3" r="2.4" fill="#a47436" opacity="0.7" />
        </g>
      ) : bud ? (
        <g transform={`translate(0 ${-h})`}>
          <ellipse rx="7" ry="9" fill="#7aa03f" />
          <path d="M-5 -6 L0 -14 L5 -6 Z" fill="#e2b33a" />
        </g>
      ) : null}
    </g>
  );
}

export function RoseBush({ scale, flowers, seed, season }: { scale: number; flowers: number; seed: number; season: string }) {
  const r = rng(seed);
  const roses = Array.from({ length: flowers }, () => ({
    x: -34 + r() * 68,
    y: -50 + r() * 34,
    c: ["#b8283f", "#d2445a", "#e7889a", "#c23347"][Math.floor(r() * 4)],
  }));
  const leaf: Tri = season === "winter" ? ["#4d5f45", "#5f7356", "#7d8f71"] : ["#2f5a2c", "#44753a", "#6c9b4f"];
  return (
    <g transform={`scale(${scale})`}>
      <GroundShadow rx={46} ry={10} />
      <g className="g-sway-slow">
        <Canopy cx={0} cy={-30} rx={46} ry={30} colors={leaf} seed={seed + 3} density={0.8} />
        {roses.map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y})`}>
            <circle r="7.5" fill={f.c} />
            <path d="M-3.5 0 a3.5 3.5 0 1 1 3.5 3.5 a2 2 0 1 1 -1.5 -2.5" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
          </g>
        ))}
      </g>
    </g>
  );
}

const WILD_COLORS = ["#f4efe2", "#c9a3dc", "#f2c94c", "#e9958f", "#9ab8e6", "#f7d6e0", "#ffffff"];

export function Wildflower({ seed, s }: { seed: number; s: number }) {
  const r = rng(seed);
  const c = WILD_COLORS[Math.floor(r() * WILD_COLORS.length)];
  const h = 14 + r() * 12;
  return (
    <g transform={`scale(${s})`}>
      <g className="g-sway-fast" style={{ animationDelay: `-${(r() * 3).toFixed(2)}s` }}>
        <path d={`M0 0 Q${(r() - 0.5) * 6} ${-h / 2} 0 ${-h}`} stroke="#5f7d36" strokeWidth="1.6" fill="none" />
        <g transform={`translate(0 ${-h})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx="0" cy="-3.4" r="3" fill={c} transform={`rotate(${a})`} />
          ))}
          <circle r="2" fill="#e3b440" />
        </g>
      </g>
    </g>
  );
}

export function JasmineArbor({ stage, foliage }: { stage: number; foliage: Tri }) {
  const coverage = [0.15, 0.4, 0.65, 0.9, 1][Math.max(0, stage)];
  const flowerCount = [0, 0, 14, 36, 60][Math.max(0, stage)];
  // Arch path (left post up, over the top, right post down)
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    if (t < 0.3) pts.push([-55, -t / 0.3 * 120]);
    else if (t < 0.7) {
      const a = Math.PI - ((t - 0.3) / 0.4) * Math.PI;
      pts.push([Math.cos(a) * 55, -120 - Math.sin(a) * 48]);
    } else pts.push([55, -120 + ((t - 0.7) / 0.3) * 120]);
  }
  const r = rng(77);
  const leaves = pts
    .filter((_, i) => i / 40 <= coverage || (stage >= 1 && i / 40 >= 1 - coverage * 0.6))
    .flatMap(([x, y]) => [0, 1, 2].map(() => ({ x: x + (r() - 0.5) * 22, y: y + (r() - 0.5) * 22, rot: r() * 180 })));
  const flowers = Array.from({ length: flowerCount }, () => {
    const p = pts[Math.floor(r() * pts.length)];
    return { x: p[0] + (r() - 0.5) * 26, y: p[1] + (r() - 0.5) * 24 };
  });
  return (
    <g>
      <GroundShadow rx={80} ry={14} />
      <path d="M-55 0 L-55 -120 A55 48 0 0 1 55 -120 L55 0" stroke="#7b5a3a" strokeWidth="7" fill="none" />
      <path d="M-55 0 L-55 -120 A55 48 0 0 1 55 -120 L55 0" stroke="#a07a52" strokeWidth="2" fill="none" transform="translate(-2 -1)" />
      {[-90, -60, -30].map((y) => (
        <g key={y}>
          <line x1="-62" x2="-48" y1={y} y2={y} stroke="#7b5a3a" strokeWidth="3" />
          <line x1="48" x2="62" y1={y} y2={y} stroke="#7b5a3a" strokeWidth="3" />
        </g>
      ))}
      <g className="g-sway-slow">
        {leaves.map((l, i) => (
          <ellipse key={i} cx={l.x} cy={l.y} rx="6.5" ry="3.4" fill={foliage[i % 3]} transform={`rotate(${l.rot} ${l.x} ${l.y})`} />
        ))}
        {flowers.map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-3" rx="1.7" ry="3.2" fill="#fffdf6" transform={`rotate(${a})`} />
            ))}
            <circle r="1.2" fill="#f1d27a" />
          </g>
        ))}
      </g>
    </g>
  );
}

/** The seed planted at onboarding: grows into a great plane tree (chinar). */
export function HeartTree({ stage, foliage }: { stage: number; foliage: Tri }) {
  if (stage === 0) {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="22" ry="6" fill="#5b4330" opacity="0.7" />
        <Sprout color={foliage[1]} />
      </g>
    );
  }
  if (stage === 1) {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="24" ry="6" fill="#5b4330" opacity="0.7" />
        <g transform="scale(1.6)">
          <Sprout color={foliage[1]} leaves={4} />
        </g>
      </g>
    );
  }
  const s = [0, 0, 0.32, 0.55, 0.8, 1.15][stage];
  return (
    <g>
      <GroundShadow rx={170 * s} ry={34 * s} />
      <g transform={`scale(${s})`}>
        <g className="g-sway-slow">
          <path
            d="M-26 0 C-18 -60 -24 -120 -10 -170 L-60 -230 L-48 -238 L-2 -190 L0 -260 L14 -260 L14 -196 L60 -246 L70 -236 L22 -170 C30 -120 26 -60 30 0 Z"
            fill="url(#bark-chinar)"
          />
          <path d="M-6 -30 C-2 -80 -8 -120 2 -160" stroke="#e8dcc4" strokeWidth="6" opacity="0.35" fill="none" />
          <Canopy cx={-80} cy={-250} rx={110} ry={70} colors={foliage} seed={51} />
          <Canopy cx={80} cy={-262} rx={118} ry={74} colors={foliage} seed={52} />
          <Canopy cx={0} cy={-320} rx={120} ry={74} colors={foliage} seed={53} />
          <Canopy cx={-150} cy={-200} rx={60} ry={40} colors={foliage} seed={54} density={0.6} />
          <Canopy cx={150} cy={-206} rx={60} ry={40} colors={foliage} seed={55} density={0.6} />
        </g>
      </g>
    </g>
  );
}

export function PreparedBed({ w = 70 }: { w?: number }) {
  return (
    <g>
      <ellipse cx="0" cy="0" rx={w} ry={w * 0.22} fill="#6b4d34" />
      <ellipse cx="0" cy="-2" rx={w * 0.92} ry={w * 0.17} fill="#7d5a3c" />
      {[-0.5, 0, 0.5].map((t) => (
        <path key={t} d={`M${-w * 0.7} ${t * w * 0.18} Q0 ${t * w * 0.18 - 4} ${w * 0.7} ${t * w * 0.18}`} stroke="#5b4330" strokeWidth="1.6" fill="none" />
      ))}
      <g transform={`translate(${w * 0.65} 0)`}>
        <rect x="-1.6" y="-34" width="3.2" height="34" fill="#8a6a46" />
        <rect x="-14" y="-40" width="28" height="15" rx="2" fill="#c9a87a" stroke="#8a6a46" strokeWidth="1.2" />
        <path d="M-6 -32 q6 -6 12 0" stroke="#5c7a36" strokeWidth="1.6" fill="none" />
      </g>
    </g>
  );
}
