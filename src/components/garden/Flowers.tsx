/**
 * Sweeping ribbons of flowers, flowering borders along the path, bright beech
 * trees, cloud shadows and bees — the garden's colour and movement.
 * Every season has its own flowers, so the garden is never colourless.
 * Original artwork; flower choices are artistic, not symbolic claims.
 */
import { SignHit } from "./Orchard";
import { memo, type ReactNode } from "react";
import type { Season } from "@/lib/date";
import { depth, rng } from "./palette";

export interface Bloom {
  /** Low carpet flowers (e.g. grape hyacinth): base, light, dark. */
  carpet: [string, string, string];
  /** Taller cup flowers (e.g. tulips) in ribbons. */
  cups: string[];
  leaf: string;
  leafDark: string;
}

export const BLOOMS: Record<Season, Bloom> = {
  spring: {
    carpet: ["#5a4ec8", "#8b80ec", "#3b3196"],
    cups: ["#e8312a", "#ff6a1f", "#fbf7ea", "#f27aa0", "#ffd23f"],
    leaf: "#4f8a2c",
    leafDark: "#356b1f",
  },
  summer: {
    carpet: ["#8a64d6", "#b597f0", "#6343ad"],
    cups: ["#e0357a", "#ffc928", "#ff7d4d", "#fbf7ea", "#c2185b"],
    leaf: "#4a8230",
    leafDark: "#33661f",
  },
  autumn: {
    carpet: ["#7b5cc8", "#a58ae6", "#563d9a"],
    cups: ["#f2a516", "#d4521f", "#9d2241", "#fbeed2", "#ffcf3d"],
    leaf: "#557a2c",
    leafDark: "#3d5c1e",
  },
  winter: {
    carpet: ["#4f6ed6", "#8ea6f2", "#33499e"],
    cups: ["#d81b60", "#f6f2ea", "#c62828", "#7e57c2", "#f48fb1"],
    leaf: "#3f7a44",
    leafDark: "#2b5c33",
  },
};

type Pt = [number, number];

/** Catmull-Rom smoothing of a few control points into a dense polyline. */
function smooth(points: Pt[], steps = 14): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Offset a polyline sideways on the ground plane (foreshortened vertically). */
function offset(line: Pt[], o: number | ((i: number) => number)): Pt[] {
  return line.map(([x, y], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)];
    const [bx, by] = line[Math.min(line.length - 1, i + 1)];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const k = (typeof o === "function" ? o(i) : o) * depth(y);
    return [x + nx * k * 0.5, y + Math.max(ny, 0.75) * k * 0.5];
  });
}

const toD = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** A tulip-like cup on a short stem, drawn at the origin. */
function Cup({ h, color, s }: { h: number; color: string; s: number }) {
  return (
    <g transform={`scale(${s.toFixed(2)})`}>
      <path d={`M0 0 L0 ${-h}`} stroke="#3f7d24" strokeWidth="1.8" />
      <path
        d={`M-5 ${-h} C-5.5 ${-h - 8} -2.5 ${-h - 12} 0 ${-h - 8.5} C2.5 ${-h - 12} 5.5 ${-h - 8} 5 ${-h} C3.5 ${-h + 3.5} -3.5 ${-h + 3.5} -5 ${-h} Z`}
        fill={color}
      />
    </g>
  );
}

export interface RibbonSpec {
  id: string;
  points: Pt[];
  /** Total width of the bed in ground units (before perspective). */
  width: number;
  /** Bands from back to front: "carpet" or the index of a cup colour. */
  bands: ("carpet" | number)[];
  seed: number;
}

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** A broad sweeping bed of flowers in bands, with a wind that ripples through it. */
export const FlowerRibbon = memo(function FlowerRibbon({ spec, bloom, wind }: { spec: RibbonSpec; bloom: Bloom; wind: boolean }) {
  const line = smooth(spec.points, 18);
  const last = line.length - 1;
  // beds taper to soft points at both ends
  const taper = (i: number) => Math.pow(Math.sin((Math.PI * i) / last), 0.35);
  const r = rng(spec.seed);
  const n = spec.bands.length;
  const bw = spec.width / n;
  const nodes: ReactNode[] = [];
  const edge = (o: number) => offset(line, (i) => o * taper(i));

  // dark leafy base under the whole bed
  const outerA = edge(-spec.width / 2 - 6);
  const outerB = edge(spec.width / 2 + 6);
  nodes.push(<path key="bed" d={`${toD(outerA)} ${toD([...outerB].reverse()).replace("M", "L")} Z`} fill={bloom.leafDark} />);

  spec.bands.forEach((band, bi) => {
    const o0 = -spec.width / 2 + bw * bi;
    const a = edge(o0);
    const b = edge(o0 + bw);
    const poly = `${toD(a)} ${toD([...b].reverse()).replace("M", "L")} Z`;
    const isCarpet = band === "carpet";
    const color = isCarpet ? bloom.carpet[0] : bloom.cups[band % bloom.cups.length];
    nodes.push(<path key={`p${bi}`} d={poly} fill={color} />);
    // speckled texture: rows of dots inside the band
    const rows = 4;
    for (let k = 0; k < rows; k++) {
      const ok = o0 + (bw * (k + 0.5)) / rows;
      const row = edge(ok);
      const d = depth(row[Math.floor(row.length / 2)][1]);
      const light = isCarpet ? bloom.carpet[1] : shade(color, 0.35);
      const dark = isCarpet ? bloom.carpet[2] : shade(color, -0.3);
      nodes.push(
        <path
          key={`t${bi}-${k}`}
          d={toD(row)}
          stroke={k % 2 ? dark : light}
          strokeWidth={((isCarpet ? 4.2 : 5) * d).toFixed(1)}
          strokeDasharray={`0.1 ${((isCarpet ? 5 : 7) * d + (k % 2)).toFixed(1)}`}
          strokeLinecap="round"
          fill="none"
          opacity={k % 2 ? 0.55 : 0.9}
        />,
      );
    }
    if (isCarpet) return;
    // tulips standing along the front edge of the band, swaying in clusters
    const front = edge(o0 + bw * 0.75);
    const mid = edge(o0 + bw * 0.3);
    [mid, front].forEach((pts, rowI) => {
      let acc = 0;
      let cluster: ReactNode[] = [];
      let cx = 0;
      const flush = (key: string) => {
        if (!cluster.length) return;
        nodes.push(
          <g key={key} className={wind ? "g-wind" : undefined} style={wind ? { animationDelay: `${(-(cx / 1600) * 7).toFixed(2)}s` } : undefined}>
            {cluster}
          </g>,
        );
        cluster = [];
      };
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        const d = depth(y1);
        acc += Math.hypot(x1 - x0, y1 - y0);
        const step = (rowI ? 8.5 : 10) * d;
        if (taper(i) < 0.55) continue;
        while (acc > step) {
          acc -= step;
          const t = r();
          const x = x0 + (x1 - x0) * t + (r() - 0.5) * 5 * d;
          const y = y0 + (y1 - y0) * t + (r() - 0.5) * 4 * d;
          const c = r() < 0.07 ? bloom.cups[(band + 2) % bloom.cups.length] : r() < 0.5 ? color : shade(color, -0.12);
          cluster.push(
            <g key={cluster.length} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <Cup h={(rowI ? 13 : 16) + r() * 6} color={c} s={d * 1.25} />
            </g>,
          );
          cx = x;
          if (cluster.length >= 9) flush(`f${bi}-${rowI}-${i}-${nodes.length}`);
        }
      }
      flush(`f${bi}-${rowI}-end`);
    });
  });

  return <g aria-hidden>{nodes}</g>;
});

/** The ribbons, placed to sweep between the garden's plantings. */
export const RIBBONS: RibbonSpec[] = [
  { id: "back-left", points: [[-60, 604], [190, 574], [430, 600], [660, 582]], width: 120, bands: ["carpet", 0, 2], seed: 11 },
  { id: "back-right", points: [[930, 596], [1120, 568], [1320, 592]], width: 110, bands: [3, "carpet", 1], seed: 12 },
  { id: "mid-left", points: [[-60, 790], [100, 730], [280, 752]], width: 150, bands: ["carpet", 1, 2, "carpet"], seed: 13 },
  { id: "mid-right", points: [[880, 836], [1040, 786], [1200, 818], [1320, 800]], width: 150, bands: [2, "carpet", 0, "carpet"], seed: 14 },
  { id: "front-left", points: [[-60, 1010], [130, 968], [340, 1000]], width: 150, bands: [4, "carpet", 0], seed: 15 },
];

/** Flowering borders that line the central path, like a festival avenue. */
export const PathBorders = memo(function PathBorders({ bloom, wind, plaza }: { bloom: Bloom; wind: boolean; plaza: boolean }) {
  const half = (y: number) => 18 + ((y - 545) / 455) * 92;
  const segs: [number, number][] = plaza ? [[566, 628], [842, 1000]] : [[566, 1000]];
  const out: ReactNode[] = [];
  segs.forEach(([y0, y1], si) => {
    [-1, 1].forEach((side) => {
      const pts: Pt[] = [];
      for (let y = y0; y <= y1; y += 18) {
        const d = depth(y);
        pts.push([800 + side * (half(y) + 26 * d), y]);
      }
      out.push(
        <FlowerRibbon
          key={`${si}${side}`}
          spec={{ id: `pb${si}${side}`, points: pts, width: 40, bands: side < 0 ? [0, "carpet"] : ["carpet", 0], seed: 70 + si * 3 + side }}
          bloom={bloom}
          wind={wind}
        />,
      );
    });
  });
  return <g aria-hidden>{out}</g>;
});

const TREE_LEAVES: Record<Season, [string, string, string, string]> = {
  spring: ["#4f8f26", "#7cbd33", "#a9db4c", "#d6f07a"],
  summer: ["#3a7424", "#569a2f", "#83bf43", "#b5dc6a"],
  autumn: ["#a8461c", "#d87a24", "#f0aa36", "#ffd66b"],
  winter: ["#2d5a38", "#447a4a", "#6b9e66", "#a8c99a"],
};

/** A beech-like tree with a luminous canopy and hanging branches. */
function Beech({ x, y, s, seed, leaves, sway }: { x: number; y: number; s: number; seed: number; leaves: [string, string, string, string]; sway: boolean }) {
  const r = rng(seed);
  const blobs = Array.from({ length: 16 }, () => {
    const a = r() * Math.PI * 2;
    const rad = r();
    return { cx: Math.cos(a) * 70 * rad, cy: -150 + Math.sin(a) * 52 * rad, r: 26 + r() * 24, c: Math.floor(r() * 3) };
  }).sort((a, b) => a.cy - b.cy);
  const strands = Array.from({ length: 9 }, (_, i) => ({ x: -70 + i * 17 + r() * 6, top: -120 + r() * 25, len: 40 + r() * 40 }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s.toFixed(2)})`}>
      <ellipse cx="0" cy="2" rx="80" ry="12" fill="#2f4a1a" opacity="0.25" />
      <path d="M-11 0 C-8 -40 -12 -80 -4 -130 L5 -130 C10 -80 8 -40 12 0 Z" fill="#7d776c" />
      <path d="M-4 -60 C-20 -90 -36 -110 -50 -128 M4 -80 C20 -104 34 -118 48 -136" stroke="#7d776c" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M4 -4 C6 -40 3 -80 6 -126" stroke="#a49d8f" strokeWidth="3" fill="none" opacity="0.7" />
      <g className={sway ? "g-sway-slow" : undefined} style={sway ? { animationDelay: `${(-r() * 9).toFixed(1)}s` } : undefined}>
        {blobs.map((b, i) => (
          <circle key={i} cx={b.cx.toFixed(0)} cy={b.cy.toFixed(0)} r={b.r.toFixed(0)} fill={leaves[b.c]} />
        ))}
        {blobs.slice(-7).map((b, i) => (
          <circle key={`h${i}`} cx={(b.cx - b.r * 0.3).toFixed(0)} cy={(b.cy - b.r * 0.35).toFixed(0)} r={(b.r * 0.45).toFixed(0)} fill={leaves[3]} opacity="0.75" />
        ))}
        {strands.map((st, i) => (
          <g key={`s${i}`} className={sway ? "g-sway" : undefined} style={sway ? { animationDelay: `${-i * 0.6}s` } : undefined}>
            <path d={`M${st.x.toFixed(0)} ${st.top.toFixed(0)} q-4 ${(st.len / 2).toFixed(0)} 2 ${st.len.toFixed(0)}`} stroke={leaves[2]} strokeWidth="5" strokeLinecap="round" fill="none" strokeDasharray="3 2.5" />
          </g>
        ))}
      </g>
    </g>
  );
}

/** A grove of bright trees along the far edge of the garden. */
export const BeechGrove = memo(function BeechGrove({ season, sway }: { season: Season; sway: boolean }) {
  const leaves = TREE_LEAVES[season];
  const spots: [number, number, number][] = [
    [30, 556, 0.62],
    [150, 548, 0.5],
    [262, 560, 0.66],
    [400, 548, 0.48],
    [520, 552, 0.42],
    [1090, 552, 0.44],
    [1200, 546, 0.52],
    [1330, 556, 0.6],
    [1460, 548, 0.52],
    [1575, 558, 0.66],
  ];
  return (
    <g aria-hidden>
      {spots.map(([x, y, s], i) => (
        <Beech key={x} x={x} y={y} s={s} seed={900 + i} leaves={leaves} sway={sway} />
      ))}
    </g>
  );
});

/** Large framing trees at the edges of the scene. */
export const FramingTrees = memo(function FramingTrees({ season, sway }: { season: Season; sway: boolean }) {
  const leaves = TREE_LEAVES[season];
  return (
    <g aria-hidden>
      <Beech x={-30} y={700} s={1.35} seed={777} leaves={leaves} sway={sway} />
      <Beech x={1645} y={690} s={1.3} seed={778} leaves={leaves} sway={sway} />
    </g>
  );
});

/** Shadows of passing clouds gliding across the lawn. */
export const CloudShadows = memo(function CloudShadows() {
  return (
    <g aria-hidden pointerEvents="none" style={{ mixBlendMode: "multiply" }}>
      <g className="g-drift" style={{ animationDuration: "70s", animationDelay: "-20s" }}>
        <ellipse cx="500" cy="700" rx="340" ry="70" fill="#3d5a2a" opacity="0.13" />
      </g>
      <g className="g-drift" style={{ animationDuration: "95s", animationDelay: "-60s" }}>
        <ellipse cx="900" cy="900" rx="420" ry="90" fill="#3d5a2a" opacity="0.11" />
      </g>
    </g>
  );
});

/** A few bees busy among the flowers. */
export const Bees = memo(function Bees({ label, onActivate }: { label?: string; onActivate?: (e: { clientX: number; clientY: number }) => void }) {
  const spots: Pt[] = [
    [180, 590],
    [1090, 580],
    [110, 735],
    [1040, 795],
    [720, 900],
    [880, 640],
  ];
  return (
    <g>
      {spots.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="g-wander" style={{ animationDuration: `${11 + i * 1.6}s`, animationDelay: `${-i * 1.7}s` }}>
            <SignHit label={label ?? ""} onActivate={onActivate}>
              <circle r="28" fill="transparent" />
              <g className="g-bob" style={{ animationDuration: "0.6s" }}>
                <ellipse cx="0" cy="0" rx="4.2" ry="3" fill="#f2b51c" />
                <path d="M-1 -2.8 V2.8 M1.6 -2.6 V2.6" stroke="#3a2a10" strokeWidth="1.1" />
                <ellipse cx="-1" cy="-4" rx="3" ry="2" fill="#ffffff" opacity="0.75" className="g-flutter" />
              </g>
            </SignHit>
          </g>
        </g>
      ))}
    </g>
  );
});
