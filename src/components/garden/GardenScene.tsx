"use client";
import { LightMotes, SunRays, Vignette } from "./Majesty";
import { BLOOMS, BeechGrove, Bees, CloudShadows, FlowerRibbon, FramingTrees, PathBorders, RIBBONS } from "./Flowers";
import { memo, type KeyboardEvent, type ReactNode } from "react";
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
}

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
}: SceneProps) {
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

  // Ribbons of flowers and framing trees, depth-sorted with everything else.
  const bloom = BLOOMS[season];
  RIBBONS.forEach((spec) =>
    push(
      Math.max(...spec.points.map((p) => p[1])) - 10,
      spec.id,
      <FlowerRibbon key={spec.id} spec={spec} bloom={bloom} wind />,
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

      <Sky time={time} rain={rain} />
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
      {showDayLife && season !== "winter" && <Bees />}
      {showDayLife && <Butterflies count={Math.min(8, 1 + flowering)} />}
      {!rain && <Birds flocks={m.has("birds") ? 3 : 1} time={time} />}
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
