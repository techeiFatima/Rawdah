"use client";
import { LightMotes, SunRays, Vignette } from "./Majesty";
import { BLOOMS, BeechGrove, Bees, CloudShadows, FlowerRibbon, FramingTrees, PathBorders, RIBBONS } from "./Flowers";
import { memo, useState, type KeyboardEvent, type ReactNode } from "react";
import type { SignKey } from "@/content/signs";
import { orchardGrowth, type OrchardKey } from "@/lib/garden";
import { Ants, DatePalm, FigTree, Grapevine, FruitShape, Hoopoe, OrchardDefs, PomegranateTree, RipeFruit, SignHit } from "./Orchard";
import type { ElementKey } from "@/content/types";
import type { GardenSnapshot } from "@/lib/garden";
import type { GardenEnvironment } from "@/lib/hooks";
import { CYPRESS_FOLIAGE, OLIVE_FOLIAGE, SEASON, SKY, depth, rng } from "./palette";
import { Sky } from "./Sky";
import { Butterflies, Birds, DriftingLeaves, Fireflies, Weather } from "./Ambient";
import { Fountain, River, WaterDefs } from "./Water";
import {
  Bench,
  Birdbath,
  GardenLibrary,
  GardenPath,
  GardenWall,
  Gateway,
  Ground,
  Hedges,
  Lantern,
  Pavilion,
  StructureDefs,
} from "./Structures";
import {
  Cypress,
  FruitTree,
  HeartTree,
  JasmineArbor,
  OliveTree,
  PreparedBed,
  RoseBush,
  Sunflower,
  Wildflower,
} from "./Plants";

export type GardenTarget = { kind: "element"; key: ElementKey } | { kind: "seedling" };

/** Where each element lives in the garden (base point). */
export const ANCHORS: Record<ElementKey, [number, number]> = {
  library: [280, 615],
  cypress: [800, 562],
  fruit: [1110, 690],
  olive: [520, 715],
  fountain: [800, 735],
  jasmine: [330, 835],
  wildflower: [640, 880],
  river: [1430, 700],
  sunflower: [390, 935],
  rose: [1185, 935],
};
export const SEEDLING_ANCHOR: [number, number] = [110, 905];

const CYPRESS_SPOTS = [690, 910, 580, 1020, 470, 1130];
const LANTERN_SPOTS: [number, number][] = [
  [668, 905],
  [932, 905],
  [752, 630],
  [848, 630],
];

const wildflowerSpots = (() => {
  const r = rng(303);
  const zones: [number, number, number, number][] = [
    [20, 960, 260, 995],
    [580, 820, 690, 900],
    [910, 800, 1010, 880],
    [180, 650, 440, 700],
    [620, 590, 720, 640],
    [880, 590, 1000, 630],
    [1330, 950, 1600, 995],
    [1250, 760, 1380, 820],
    [420, 780, 600, 830],
    [20, 700, 160, 780],
  ];
  return Array.from({ length: 44 }, (_, i) => {
    const [x0, y0, x1, y1] = zones[i % zones.length];
    return { x: x0 + r() * (x1 - x0), y: y0 + r() * (y1 - y0), seed: 1000 + i };
  });
})();

interface SceneProps {
  snap: GardenSnapshot;
  env: GardenEnvironment;
  pathStyle: "stone" | "brick" | "tile";
  lanterns: boolean;
  chosen: ElementKey[];
  labels?: Partial<Record<ElementKey | "seedling", string>>;
  interactive?: boolean;
  onSelect?: (t: GardenTarget) => void;
  highlight?: ElementKey | "seedling" | null;
  title?: string;
  /** Garden signs: ripe fruit, creatures and sky that open a verse. */
  signs?: SceneSigns;
}

export type SignActivate = (sign: SignKey, at: { clientX: number; clientY: number }, fruitId?: string) => void;
export interface SceneSigns {
  onSign: SignActivate;
  /** Fruit already gathered today. */
  picked: string[];
  /** Seed that changes each day (where the hoopoe walks). */
  day: number;
  names: Record<SignKey, string>;
  ripe: Record<SignKey, string>;
  shake: string;
}

/** Where the orchard grows. */
export const ORCHARD_SPOTS: Record<OrchardKey, [number, number][]> = {
  pomegranate: [[1355, 880]],
  grapevine: [[540, 815]],
  palms: [
    [1350, 612],
    [1540, 640],
  ],
  fig: [[430, 640]],
};

/** Ripe fruit positions (local, unscaled) on each kind of plant. */
const RIPE_AT: Record<string, [number, number][]> = {
  pomegranate: [[-50, -100], [30, -92], [-6, -146], [62, -126]],
  fig: [[-70, -120], [50, -132], [0, -172], [104, -116]],
  grape: [[-62, -156], [-14, -158], [36, -156], [78, -158]],
  olive: [[-84, -148], [40, -160], [-12, -204], [104, -128]],
  fruit: [[-46, -118], [34, -108], [0, -160]],
};

const HOOPOE_SPOTS: [number, number][] = [
  [660, 702],
  [1010, 712],
  [612, 872],
];

function Hit({
  id,
  label,
  interactive,
  highlighted,
  onActivate,
  children,
}: {
  id: string;
  label?: string;
  interactive?: boolean;
  highlighted?: boolean;
  onActivate?: () => void;
  children: ReactNode;
}) {
  if (!interactive || !onActivate) {
    return (
      <g data-el={id} className={highlighted ? "g-highlight" : undefined}>
        {children}
      </g>
    );
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onActivate();
    }
  };
  return (
    <g
      data-el={id}
      role="button"
      tabIndex={0}
      aria-label={label}
      className={`g-hit${highlighted ? " g-highlight" : ""}`}
      onClick={onActivate}
      onKeyDown={onKey}
    >
      {children}
    </g>
  );
}

export const GardenScene = memo(function GardenScene({
  snap,
  env,
  pathStyle,
  lanterns,
  chosen,
  labels = {},
  interactive = false,
  onSelect,
  highlight,
  title,
  signs,
}: SceneProps) {
  const [shaken, setShaken] = useState<Record<number, number>>({});
  const { time, season, rain } = env;
  const pal = SEASON[season];
  const sky = SKY[time];
  const st = snap.stages;
  const m = snap.milestones;
  const lit = lanterns && (time === "night" || time === "dusk");
  const fruitFoliage = pal.foliage;
  const select = (t: GardenTarget) => () => onSelect?.(t);

  const sunTilt = time === "dusk" ? -14 : time === "night" ? 0 : 12;

  // Items sorted by depth (painter's algorithm).
  const items: { y: number; key: string; node: ReactNode }[] = [];
  const push = (y: number, key: string, node: ReactNode) => items.push({ y, key, node });

  const elementNode = (key: ElementKey, node: ReactNode, y: number) => {
    push(
      y,
      key,
      <Hit
        key={key}
        id={key}
        label={labels[key]}
        interactive={interactive}
        highlighted={highlight === key}
        onActivate={select({ kind: "element", key })}
      >
        {node}
      </Hit>,
    );
  };

  const bed = (key: ElementKey) => {
    const [x, y] = ANCHORS[key];
    elementNode(
      key,
      <g transform={`translate(${x} ${y}) scale(${depth(y).toFixed(2)})`}>
        <PreparedBed />
      </g>,
      y,
    );
  };

  // Library
  if (st.library >= 0) {
    const [x, y] = ANCHORS.library;
    elementNode(
      "library",
      <g transform={`translate(${x} ${y}) scale(${(depth(y) * 1.1).toFixed(2)})`}>
        <GardenLibrary stage={st.library} time={time} />
      </g>,
      y,
    );
  } else if (chosen.includes("library")) bed("library");

  // Fruit trees
  if (st.fruit >= 0) {
    const count = [1, 1, 2, 3, 3][st.fruit];
    const scale = [0.38, 0.6, 0.72, 0.82, 0.92][st.fruit];
    const spots: [number, number][] = [
      [1110, 690],
      [1240, 655],
      [985, 650],
    ];
    elementNode(
      "fruit",
      <g>
        {spots.slice(0, count).map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {st.fruit === 0 ? (
              <g transform={`scale(${depth(y).toFixed(2)})`}>
                <FruitTree scale={0.3} foliage={fruitFoliage} blossom={null} fruit={false} seed={60 + i} />
              </g>
            ) : (
              <FruitTree
                scale={scale * depth(y) * (i === 0 ? 1 : 0.88)}
                foliage={fruitFoliage}
                blossom={pal.blossom}
                fruit={pal.fruitVisible && st.fruit >= 2}
                seed={60 + i}
              />
            )}
          </g>
        ))}
      </g>,
      690,
    );
  } else if (chosen.includes("fruit")) bed("fruit");

  // Olive
  if (st.olive >= 0) {
    const [x, y] = ANCHORS.olive;
    elementNode(
      "olive",
      <g transform={`translate(${x} ${y}) scale(${depth(y).toFixed(2)})`}>
        <OliveTree stage={st.olive} foliage={OLIVE_FOLIAGE} fruit={pal.fruitVisible} />
      </g>,
      y,
    );
  } else if (chosen.includes("olive")) bed("olive");

  // Fountain
  if (st.fountain >= 0) {
    const [x, y] = ANCHORS.fountain;
    elementNode(
      "fountain",
      <g transform={`translate(${x} ${y})`}>
        <Fountain stage={st.fountain} time={time} />
      </g>,
      y,
    );
  } else if (chosen.includes("fountain")) bed("fountain");

  // Jasmine
  if (st.jasmine >= 0) {
    const [x, y] = ANCHORS.jasmine;
    elementNode(
      "jasmine",
      <g transform={`translate(${x} ${y}) scale(${(depth(y) * 1.05).toFixed(2)})`}>
        <JasmineArbor stage={st.jasmine} foliage={["#2f5a2c", "#44753a", "#6c9b4f"]} />
      </g>,
      y,
    );
  } else if (chosen.includes("jasmine")) bed("jasmine");

  // Sunflowers
  if (st.sunflower >= 0) {
    const count = [2, 3, 5, 7, 10][st.sunflower];
    const r = rng(404);
    const flowers = Array.from({ length: 10 }, (_, i) => ({
      x: 230 + (i % 5) * 70 + r() * 20,
      y: 918 + Math.floor(i / 5) * 34 + r() * 8,
      h: 62 + r() * 46,
    })).slice(0, count);
    elementNode(
      "sunflower",
      <g>
        {flowers.map((f, i) => (
          <g key={i} transform={`translate(${f.x.toFixed(0)} ${f.y.toFixed(0)}) scale(${depth(f.y).toFixed(2)})`}>
            {st.sunflower === 0 ? (
              <g transform="scale(1.3)">
                <SproutLike />
              </g>
            ) : (
              <Sunflower h={f.h * (st.sunflower === 1 ? 0.6 : 1)} bloom={st.sunflower >= 2} bud={st.sunflower === 1} tilt={sunTilt} season={season} />
            )}
          </g>
        ))}
      </g>,
      935,
    );
  } else if (chosen.includes("sunflower")) bed("sunflower");

  // Roses
  if (st.rose >= 0) {
    const count = [1, 2, 3, 4, 6][st.rose];
    const spots: [number, number][] = [
      [1120, 930],
      [1210, 940],
      [1290, 925],
      [1060, 952],
      [1170, 965],
      [1260, 968],
    ];
    elementNode(
      "rose",
      <g>
        {spots.slice(0, count).map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <RoseBush
              scale={depth(y) * [0.55, 0.75, 0.9, 1, 1.05][st.rose]}
              flowers={st.rose >= 2 && season !== "winter" ? 4 + st.rose : 0}
              seed={500 + i}
              season={season}
            />
          </g>
        ))}
      </g>,
      945,
    );
  } else if (chosen.includes("rose")) bed("rose");

  // Heart tree (the first seed)
  push(
    SEEDLING_ANCHOR[1],
    "seedling",
    <Hit
      key="seedling"
      id="seedling"
      label={labels.seedling}
      interactive={interactive}
      highlighted={highlight === "seedling"}
      onActivate={select({ kind: "seedling" })}
    >
      <g transform={`translate(${SEEDLING_ANCHOR[0]} ${SEEDLING_ANCHOR[1]}) scale(${depth(SEEDLING_ANCHOR[1]).toFixed(2)})`}>
        <HeartTree stage={snap.seedling} foliage={pal.foliage} />
      </g>
    </Hit>,
  );

  // Milestone furniture
  if (m.has("hedges")) push(800, "hedges", <Hedges key="hedges" color={pal.foliage[0]} />);
  if (m.has("bench"))
    push(
      860,
      "bench",
      <g key="bench" transform={`translate(985 860) scale(${depth(860).toFixed(2)})`}>
        <Bench />
      </g>,
    );
  if (m.has("birds"))
    push(
      650,
      "birdbath",
      <g key="birdbath" transform={`translate(640 650) scale(${depth(650).toFixed(2)})`}>
        <Birdbath />
      </g>,
    );
  if (m.has("lanterns"))
    LANTERN_SPOTS.forEach(([x, y], i) =>
      push(
        y,
        `lantern-${i}`,
        <g key={`lantern-${i}`} transform={`translate(${x} ${y}) scale(${depth(y).toFixed(2)})`}>
          <Lantern lit={lit} />
        </g>,
      ),
    );

  // ---------------------------------------------------------------------------
  // Orchard and garden signs
  const live = interactive && signs ? signs : undefined;
  const picked = new Set(signs?.picked ?? []);
  const ripe = (kind: SignKey, id: string, x: number, y: number, s: number, i: number, sortY: number) => {
    const fruitId = `${kind}:${id}`;
    if (picked.has(fruitId)) return;
    push(
      sortY + 0.5 + i * 0.01,
      fruitId,
      <g key={fruitId} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
        <RipeFruit kind={kind} s={s} label={live?.ripe[kind] ?? ""} delay={-i * 0.7} onPick={live ? (e) => live.onSign(kind, e, fruitId) : undefined} />
      </g>,
    );
  };
  const total = snap.total;
  const hasM = (k: OrchardKey) => m.has(k);

  ORCHARD_SPOTS.pomegranate.forEach(([x, y], i) => {
    if (!hasM("pomegranate")) return;
    const g = orchardGrowth("pomegranate", total, true);
    const d = depth(y);
    push(y, `pom-${i}`, <g key={`pom-${i}`} transform={`translate(${x} ${y}) scale(${d.toFixed(2)})`}><PomegranateTree g={g} foliage={["#2c5a26", "#3f7a31", "#79ab45"]} flowers={season === "spring" || season === "summer"} /></g>);
    if (g >= 1) RIPE_AT.pomegranate.forEach(([fx, fy], j) => ripe("pomegranate", `${i}-${j}`, x + fx * d * g, y + fy * d * g, d * 1.15, j, y));
  });
  ORCHARD_SPOTS.fig.forEach(([x, y], i) => {
    if (!hasM("fig")) return;
    const g = orchardGrowth("fig", total, true);
    const d = depth(y);
    push(y, `fig-${i}`, <g key={`fig-${i}`} transform={`translate(${x} ${y}) scale(${d.toFixed(2)})`}><FigTree g={g} foliage={pal.foliage} /></g>);
    if (g >= 1) RIPE_AT.fig.forEach(([fx, fy], j) => ripe("fig", `${i}-${j}`, x + fx * d * g, y + fy * d * g, d * 1.15, j, y));
  });
  ORCHARD_SPOTS.grapevine.forEach(([x, y], i) => {
    if (!hasM("grapevine")) return;
    const g = orchardGrowth("grapevine", total, true);
    const d = depth(y);
    push(y, `vine-${i}`, <g key={`vine-${i}`} transform={`translate(${x} ${y}) scale(${d.toFixed(2)})`}><Grapevine g={g} leaf={["#3f7a2c", "#5e9a38", "#8cc152"]} /></g>);
    if (g >= 1) RIPE_AT.grape.forEach(([fx, fy], j) => ripe("grape", `${i}-${j}`, x + fx * d, y + fy * d, d * 1.25, j, y));
  });
  if (hasM("palms")) {
    const g = orchardGrowth("palms", total, true);
    ORCHARD_SPOTS.palms.forEach(([x, y], i) => {
      const d = depth(y);
      const h = i ? 260 : 300;
      const shakeAt = shaken[i];
      const crown: [number, number] = [x, y - h * g * d];
      push(
        y,
        `palm-${i}`,
        <g key={`palm-${i}`}>
          <SignHit label={live && g >= 1 ? live.shake : ""} onActivate={live && g >= 1 ? () => setShaken((p) => ({ ...p, [i]: Date.now() })) : undefined}>
            <g transform={`translate(${x} ${y}) scale(${d.toFixed(2)})`}>
              <DatePalm key={shakeAt ?? 0} g={g} h={h} shaking={!!shakeAt} />
              {g >= 1 && (
                <g fill="transparent">
                  <rect x="-24" y={-h * g} width="48" height={h * g} />
                  <circle cy={-h * g} r={90 * g} />
                </g>
              )}
              {g >= 1 && (
                <g transform={`translate(0 ${-h * g + 8})`}>
                  {[-16, 4, 22].map((dx) => (
                    <g key={dx} transform={`translate(${dx} 0)`}>
                      <FruitShape kind="date" />
                    </g>
                  ))}
                </g>
              )}
            </g>
          </SignHit>
        </g>,
      );
      // Shaking the palm drops ripe dates onto the grass below.
      if (g >= 1 && shakeAt)
        [-34, 26, 52].forEach((dx, j) => {
          const id = `${i}-${j}`;
          if (picked.has(`date:${id}`)) return;
          const fy = y + 6 + j * 5;
          push(
            fy + 0.5,
            `date:${id}`,
            <g key={`date:${id}`} transform={`translate(${(x + dx * d).toFixed(1)} ${fy.toFixed(1)})`}>
              <g className="g-drop" style={{ ["--from" as string]: `${(crown[1] - fy).toFixed(0)}px`, animationDelay: `${j * 0.12}s` }}>
                <RipeFruit kind="date" s={d * 1.2} label={live?.ripe.date ?? ""} onPick={live ? (e) => live.onSign("date", e, `date:${id}`) : undefined} />
              </g>
            </g>,
          );
        });
    });
  }

  // Ripe fruit on the virtue trees
  if (st.fruit >= 2) {
    const count = [1, 1, 2, 3, 3][st.fruit];
    const scale = [0.38, 0.6, 0.72, 0.82, 0.92][st.fruit];
    ([[1110, 690], [1240, 655], [985, 650]] as [number, number][]).slice(0, count).forEach(([x, y], i) => {
      const sc = scale * depth(y) * (i === 0 ? 1 : 0.88);
      RIPE_AT.fruit.forEach(([fx, fy], j) => ripe("fruit", `${i}-${j}`, x + fx * sc, y + fy * sc, depth(y) * 1.1, j, 690));
    });
  }
  if (st.olive >= 3) {
    const [x, y] = ANCHORS.olive;
    const sc = depth(y) * [0, 0.42, 0.62, 0.82, 1][st.olive];
    RIPE_AT.olive.forEach(([fx, fy], j) => ripe("olive", `0-${j}`, x + fx * sc, y + fy * sc, depth(y) * 1.2, j, y));
  }

  // Visitors
  if (live || !interactive) {
    const day = signs?.day ?? 0;
    if (time !== "night" && !rain && total >= 1) {
      const [hx, hy] = HOOPOE_SPOTS[day % HOOPOE_SPOTS.length];
      push(
        hy,
        "hoopoe",
        <g key="hoopoe" transform={`translate(${hx} ${hy}) scale(${(depth(hy) * 1.15).toFixed(2)})`}>
          <Hoopoe label={live?.names.hoopoe ?? ""} onActivate={live ? (e) => live.onSign("hoopoe", e) : undefined} />
        </g>,
      );
    }
    if (season !== "winter" && !rain) {
      push(
        912,
        "ants",
        <g key="ants" transform={`translate(1010 912) scale(${depth(912).toFixed(2)})`}>
          <Ants label={live?.names.ant ?? ""} onActivate={live ? (e) => live.onSign("ant", e) : undefined} />
        </g>,
      );
    }
  }

  // Ribbons of flowers and framing trees, depth-sorted with everything else.
  const bloom = BLOOMS[season];
  RIBBONS.forEach((spec) =>
    push(
      Math.max(...spec.points.map((p) => p[1])) - 10,
      spec.id,
      <g key={spec.id} data-ribbon>
        <FlowerRibbon spec={spec} bloom={bloom} wind />
      </g>,
    ),
  );
  push(700, "frame-trees", <FramingTrees key="frame-trees" season={season} sway />);

  items.sort((a, b) => a.y - b.y);

  const flowering =
    (st.sunflower >= 2 ? 1 : 0) +
    (st.rose >= 2 ? 1 : 0) +
    (st.wildflower >= 0 ? 1 : 0) +
    (st.jasmine >= 2 ? 1 : 0) +
    (st.fruit >= 1 ? 1 : 0) +
    (st.wildflower >= 3 ? 2 : 0);
  const showDayLife = time !== "night" && !rain;

  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMax slice"
      className="block h-full w-full select-none"
      role="group"
      aria-label={title}
    >
      <StructureDefs />
      <WaterDefs time={time} />
      <OrchardDefs />

      <Sky
        time={time}
        rain={rain}
        signs={
          live && {
            sunLabel: time === "night" ? live.names.moon : live.names.sun,
            cloudLabel: rain ? live.names.rain : live.names.clouds,
            onSun: (e) => live.onSign(time === "night" ? "moon" : "sun", e),
            onCloud: (e) => live.onSign(rain ? "rain" : "clouds", e),
          }
        }
      />
      {m.has("pavilion") && <Pavilion />}
      <Ground season={pal} snow={season === "winter" && rain} />
      <BeechGrove season={season} sway />

      {st.river >= 0 ? (
        <Hit
          id="river"
          label={labels.river}
          interactive={interactive}
          highlighted={highlight === "river"}
          onActivate={select({ kind: "element", key: "river" })}
        >
          <River stage={st.river} time={time} />
        </Hit>
      ) : (
        chosen.includes("river") && (
          <Hit id="river" label={labels.river} interactive={interactive} highlighted={highlight === "river"} onActivate={select({ kind: "element", key: "river" })}>
            <g transform={`translate(${ANCHORS.river[0]} ${ANCHORS.river[1]}) scale(${depth(ANCHORS.river[1]).toFixed(2)})`}>
              <PreparedBed />
            </g>
          </Hit>
        )
      )}

      {m.has("wall") && <GardenWall arcade={m.has("arcade")} gate={m.has("gate")} />}
      {m.has("gate") && <Gateway />}

      {st.cypress >= 0 ? (
        <Hit
          id="cypress"
          label={labels.cypress}
          interactive={interactive}
          highlighted={highlight === "cypress"}
          onActivate={select({ kind: "element", key: "cypress" })}
        >
          {CYPRESS_SPOTS.slice(0, [2, 2, 4, 6, 6][st.cypress]).map((x, i) => (
            <g key={x} transform={`translate(${x} ${562 + (i % 2) * 4})`}>
              <Cypress h={[70, 110, 140, 165, 190][st.cypress] * (i < 2 ? 1 : 0.92)} colors={CYPRESS_FOLIAGE} />
            </g>
          ))}
        </Hit>
      ) : (
        chosen.includes("cypress") && (
          <Hit id="cypress" label={labels.cypress} interactive={interactive} highlighted={highlight === "cypress"} onActivate={select({ kind: "element", key: "cypress" })}>
            <g transform={`translate(690 575) scale(${depth(575).toFixed(2)})`}>
              <PreparedBed w={50} />
            </g>
          </Hit>
        )
      )}

      {st.wildflower >= 0 ? (
        <Hit
          id="wildflower"
          label={labels.wildflower}
          interactive={interactive}
          highlighted={highlight === "wildflower"}
          onActivate={select({ kind: "element", key: "wildflower" })}
        >
          {wildflowerSpots.slice(0, [6, 12, 20, 30, 44][st.wildflower]).map((w) => (
            <g key={w.seed} transform={`translate(${w.x.toFixed(0)} ${w.y.toFixed(0)})`}>
              <Wildflower seed={w.seed} s={depth(w.y) * 1.3} />
            </g>
          ))}
        </Hit>
      ) : (
        chosen.includes("wildflower") && (
          <Hit id="wildflower" label={labels.wildflower} interactive={interactive} highlighted={highlight === "wildflower"} onActivate={select({ kind: "element", key: "wildflower" })}>
            <g transform={`translate(${ANCHORS.wildflower[0]} ${ANCHORS.wildflower[1]}) scale(${depth(ANCHORS.wildflower[1]).toFixed(2)})`}>
              <PreparedBed w={50} />
            </g>
          </Hit>
        )
      )}

      <GardenPath style={pathStyle} paved={m.has("hedges")} plaza={st.fountain >= 1} />
      <PathBorders bloom={bloom} wind plaza={st.fountain >= 1} />

      {items.map((it) => (
        <g key={it.key}>{it.node}</g>
      ))}

      {(time === "day" || time === "dawn") && !rain && <CloudShadows />}
      {showDayLife && season !== "winter" && <Bees label={live?.names.bee} onActivate={live ? (e) => live.onSign("bee", e) : undefined} />}
      {showDayLife && <Butterflies count={Math.min(8, 1 + flowering)} />}
      {!rain && <Birds flocks={m.has("birds") ? 3 : 1} time={time} label={live?.names.birds} onActivate={live ? (e) => live.onSign("birds", e) : undefined} />}
      <DriftingLeaves season={season} />
      {!rain && <SunRays time={time} />}
      {!rain && time !== "night" && <LightMotes time={time} />}

      {/* Time-of-day light */}
      {sky.tintOpacity > 0 && <rect width="1600" height="1000" fill={sky.tint} opacity={sky.tintOpacity} pointerEvents="none" />}

      {/* Lights drawn above the night tint */}
      {lit && m.has("lanterns") && (
        <g pointerEvents="none">
          {LANTERN_SPOTS.map(([x, y]) => (
            <circle key={x + y} cx={x} cy={y - 66 * depth(y)} r={60 * depth(y)} fill="url(#lamp-glow)" className="g-glow" />
          ))}
        </g>
      )}
      {time === "night" && season !== "winter" && <Fireflies />}
      <Weather rain={rain} season={season} />
      <Vignette time={time} />
    </svg>
  );
});

function SproutLike() {
  return (
    <g className="g-sway-fast">
      <path d="M0 0 C1 -8 -1 -14 0 -20" stroke="#5c7a36" strokeWidth="2.2" fill="none" />
      <path d="M0 -14 C-8 -22 -16 -18 -16 -14 C-10 -11 -5 -11 0 -14 Z" fill="#7aa03f" />
      <path d="M0 -18 C8 -26 16 -22 16 -18 C10 -15 5 -15 0 -18 Z" fill="#7aa03f" />
    </g>
  );
}
