"use client";
import { useRawdah, type Preferences } from "@/lib/store";
import { useT } from "@/lib/hooks";
import { Segmented } from "./ui";

export function GardenSettings({ showName = true }: { showName?: boolean }) {
  const prefs = useRawdah((s) => s.prefs);
  const setPrefs = useRawdah((s) => s.setPrefs);
  const { t } = useT();
  return (
    <div className="space-y-5">
      {showName && (
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-olive-800">{t("obGardenName")}</span>
          <input
            value={prefs.gardenName}
            onChange={(e) => setPrefs({ gardenName: e.target.value.slice(0, 40) })}
            className="w-full rounded-2xl border border-sage-300 bg-ivory px-4 py-2.5 text-ink outline-none focus:border-olive-500"
          />
        </label>
      )}
      <Segmented<Preferences["timeMode"]>
        label={t("gardenTime")}
        value={prefs.timeMode}
        onChange={(timeMode) => setPrefs({ timeMode })}
        options={[
          { value: "auto", label: t("timeAuto") },
          { value: "dawn", label: t("timeDawn") },
          { value: "day", label: t("timeDay") },
          { value: "dusk", label: t("timeDusk") },
          { value: "night", label: t("timeNight") },
        ]}
      />
      <Segmented<Preferences["weatherMode"]>
        label={t("gardenWeather")}
        value={prefs.weatherMode}
        onChange={(weatherMode) => setPrefs({ weatherMode })}
        options={[
          { value: "auto", label: t("weatherAuto") },
          { value: "clear", label: t("weatherClear") },
          { value: "rain", label: t("weatherRain") },
        ]}
      />
      <Segmented<Preferences["seasonMode"]>
        label={t("season")}
        value={prefs.seasonMode}
        onChange={(seasonMode) => setPrefs({ seasonMode })}
        options={[
          { value: "auto", label: t("seasonAuto") },
          { value: "spring", label: t("seasonSpring") },
          { value: "summer", label: t("seasonSummer") },
          { value: "autumn", label: t("seasonAutumn") },
          { value: "winter", label: t("seasonWinter") },
        ]}
      />
      {prefs.seasonMode === "auto" && (
        <Segmented<Preferences["hemisphere"]>
          label={t("hemisphere")}
          value={prefs.hemisphere}
          onChange={(hemisphere) => setPrefs({ hemisphere })}
          options={[
            { value: "north", label: t("hemisphereNorth") },
            { value: "south", label: t("hemisphereSouth") },
          ]}
        />
      )}
      <Segmented<Preferences["pathStyle"]>
        label={t("pathStyle")}
        value={prefs.pathStyle}
        onChange={(pathStyle) => setPrefs({ pathStyle })}
        options={[
          { value: "stone", label: t("pathStone") },
          { value: "brick", label: t("pathBrick") },
          { value: "tile", label: t("pathTile") },
        ]}
      />
      <Segmented<"on" | "off">
        label={t("lanterns")}
        value={prefs.lanterns ? "on" : "off"}
        onChange={(v) => setPrefs({ lanterns: v === "on" })}
        options={[
          { value: "on", label: t("on") },
          { value: "off", label: t("off") },
        ]}
      />
    </div>
  );
}
