import { useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PixelSelect } from "@/components/ui/PixelSelect";
import { EncounterRecord } from "@/types/pokemonDataTypes";
import { useEncounters } from "@/lib/resources/encounters";
import { useVersionSelector } from "@/lib/useVersionSelector";
import { formatName } from "@/lib/utils";
import { VERSIONS_BY_GENERATION } from "@/lib/versionGroups";

interface EncountersCardProps {
  speciesId: number;
  firstGenerationId?: number | null;
}

const formatLabel = (name: string) =>
  name
    .split("-")
    .map((w) => formatName(w))
    .join(" ");

const GENERATION_LABELS: Record<number, string> = {
  1: "Gen I",
  2: "Gen II",
  3: "Gen III",
  4: "Gen IV",
  5: "Gen V",
  6: "Gen VI",
  7: "Gen VII",
  8: "Gen VIII",
  9: "Gen IX",
};

interface GroupedEncounter {
  key: string;
  area: string;
  location: string;
  method: string;
  rarity: number | null;
  minLevel: number;
  maxLevel: number;
}

const groupByVersion = (
  encounters: EncounterRecord[],
): Record<string, GroupedEncounter[]> => {
  const byVersion: Record<string, Map<string, GroupedEncounter>> = {};
  for (const e of encounters) {
    if (!e.slot) continue;
    const v = e.version.name;
    if (!byVersion[v]) byVersion[v] = new Map();
    const areaName =
      e.locationArea.name || e.locationArea.location?.name || "Unknown";
    const locationName = e.locationArea.location?.name ?? areaName;
    const method = e.slot.encounterMethod.name;
    const key = `${areaName}|${method}`;
    const existing = byVersion[v].get(key);
    if (!existing) {
      byVersion[v].set(key, {
        key: `${v}|${key}`,
        area: areaName,
        location: locationName,
        method,
        rarity: e.slot.rarity,
        minLevel: e.min_level,
        maxLevel: e.max_level,
      });
    } else {
      existing.minLevel = Math.min(existing.minLevel, e.min_level);
      existing.maxLevel = Math.max(existing.maxLevel, e.max_level);
      if (e.slot.rarity !== null) {
        existing.rarity = Math.max(existing.rarity ?? 0, e.slot.rarity);
      }
    }
  }
  const result: Record<string, GroupedEncounter[]> = {};
  for (const [v, map] of Object.entries(byVersion)) {
    result[v] = Array.from(map.values()).sort((a, b) =>
      a.location.localeCompare(b.location),
    );
  }
  return result;
};

interface VersionOption {
  value: string;
  label: string;
  generation: number;
  hasEncounters: boolean;
}

const buildVersionOptions = (
  grouped: Record<string, GroupedEncounter[]>,
  firstGenerationId: number | null | undefined,
): VersionOption[] => {
  const startGen =
    typeof firstGenerationId === "number" && firstGenerationId > 0
      ? firstGenerationId
      : 1;
  const options: VersionOption[] = [];
  const seen = new Set<string>();
  for (let gen = startGen; gen <= 9; gen++) {
    for (const v of VERSIONS_BY_GENERATION[gen] ?? []) {
      seen.add(v);
      options.push({
        value: v,
        label: formatLabel(v),
        generation: gen,
        hasEncounters: (grouped[v]?.length ?? 0) > 0,
      });
    }
  }
  for (const v of Object.keys(grouped)) {
    if (seen.has(v)) continue;
    options.push({
      value: v,
      label: formatLabel(v),
      generation: 0,
      hasEncounters: true,
    });
  }
  return options;
};

export const EncountersCard = ({
  speciesId,
  firstGenerationId,
}: EncountersCardProps) => {
  const { gen: generationId, version, setVersion } = useVersionSelector();
  const encountersQuery = useEncounters(speciesId);
  const loading = encountersQuery.isLoading;
  const encounters = encountersQuery.data?.encounters;
  const grouped = useMemo(
    () => groupByVersion(encounters ?? []),
    [encounters],
  );
  const allOptions = useMemo(
    () => buildVersionOptions(grouped, firstGenerationId),
    [grouped, firstGenerationId],
  );
  const options = useMemo(
    () =>
      generationId === null
        ? allOptions
        : allOptions.filter((o) => o.generation === generationId),
    [allOptions, generationId],
  );
  const hasAnyEncounters = options.some((o) => o.hasEncounters);
  const fallbackVersion =
    options.find((o) => o.hasEncounters)?.value ?? options[0]?.value ?? null;

  const current =
    version && options.some((o) => o.value === version)
      ? version
      : fallbackVersion;
  const rows = current ? grouped[current] ?? [] : [];
  const currentOption = options.find((o) => o.value === current) ?? null;

  return (
    <Card>
      <CardHeader>
        <h2 className="font-pixel text-base md:text-lg">Encounters</h2>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-base text-(--color-gb-shadow)">Loading…</p>
        ) : options.length === 0 ? (
          <p className="text-base text-(--color-gb-shadow)">
            No wild encounters recorded.
          </p>
        ) : (
          <>
            {current && (
              <label className="flex items-center gap-2 mb-4">
                <span className="font-pixel text-[0.55rem] uppercase">
                  Game
                </span>
                <PixelSelect
                  ariaLabel="Game version"
                  value={current}
                  onChange={(v) => setVersion(v)}
                  options={options.map((opt) => ({
                    value: opt.value,
                    label: opt.label,
                    group: GENERATION_LABELS[opt.generation] ?? "Other",
                    hint: opt.hasEncounters ? undefined : "not in wild",
                  }))}
                />
              </label>
            )}
            {currentOption && !currentOption.hasEncounters ? (
              <p className="text-base text-(--color-gb-shadow)">
                {hasAnyEncounters
                  ? `Not encountered in the wild in ${currentOption.label}. Try another game from the dropdown.`
                  : "This Pokémon cannot be encountered in the wild — obtained by evolution, trade, event, or transfer."}
              </p>
            ) : (
              <div className="overflow-x-auto border-2 border-(--color-gb-ink) [content-visibility:auto] [contain-intrinsic-size:auto_600px]">
                <table className="w-full text-base">
                  <thead className="bg-(--color-gb-ink) text-(--color-gb-off) font-pixel text-[0.55rem] uppercase">
                    <tr>
                      <th className="px-2 py-2 text-left">Location</th>
                      <th className="px-2 py-2 text-left">Method</th>
                      <th className="px-2 py-2 text-right">Lv.</th>
                      <th className="px-2 py-2 text-right">Rarity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr
                        key={row.key}
                        className={
                          idx % 2 === 0
                            ? "bg-(--color-gb-off)"
                            : "bg-(--color-gb-screen-light)"
                        }
                      >
                        <td className="px-2 py-1.5">
                          {formatLabel(row.location)}
                        </td>
                        <td className="px-2 py-1.5">
                          {formatLabel(row.method)}
                        </td>
                        <td className="px-2 py-1.5 tabular-nums text-right">
                          {row.minLevel === row.maxLevel
                            ? row.minLevel
                            : `${row.minLevel}-${row.maxLevel}`}
                        </td>
                        <td className="px-2 py-1.5 tabular-nums text-right">
                          {row.rarity !== null ? `${row.rarity}%` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
