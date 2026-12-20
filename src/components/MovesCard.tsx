import { Fragment, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PixelSelect } from "@/components/ui/PixelSelect";
import { TypeChip } from "@/components/TypeChip";
import { groupMovesByMethod } from "@/lib/moves";
import { usePokemonMoves } from "@/lib/resources/pokemonMoves";
import { useVersionSelector } from "@/lib/useVersionSelector";
import { formatName } from "@/lib/utils";
import { VERSION_GROUP_TO_VERSIONS } from "@/lib/versionGroups";

interface MovesCardProps {
  speciesId: number;
  formName: string;
}

const METHOD_LABELS: Record<string, string> = {
  "level-up": "Level Up",
  machine: "TM/HM",
  egg: "Egg",
  tutor: "Move Tutor",
};

const METHOD_ORDER = ["level-up", "machine", "egg", "tutor"];

const formatMethodLabel = (method: string): string =>
  METHOD_LABELS[method] ??
  method
    .split("-")
    .map((word) => formatName(word))
    .join(" ");

const formatMoveName = (name: string): string =>
  name
    .split("-")
    .map((word) => formatName(word))
    .join(" ");

const formatVersionGroup = (name: string): string =>
  name
    .split("-")
    .map((word) => formatName(word))
    .join(" ");

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const generationLabel = (gen: number): string =>
  gen >= 1 && gen <= ROMAN.length ? `Gen ${ROMAN[gen - 1]}` : "Other";

const DAMAGE_CLASS_LABEL: Record<string, string> = {
  physical: "Physical",
  special: "Special",
  status: "Status",
};

export const MovesCard = ({
  speciesId,
  formName,
}: MovesCardProps) => {
  const { gen: generationId, versionGroup: currentVG, setVersion } =
    useVersionSelector();
  const movesQuery = usePokemonMoves(speciesId);
  const loading = movesQuery.isLoading;
  const moves = useMemo(() => {
    const form = movesQuery.data?.pokemon.forms.find(
      (f) => f.form_name === formName,
    );
    return form?.pokemonInfo.pokemonMoves ?? [];
  }, [movesQuery.data, formName]);

  const versionGroups = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of moves) {
      if (!map.has(m.versionGroup.name)) {
        map.set(m.versionGroup.name, m.versionGroup.generation_id);
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
      .map(([name, generation]) => ({ name, generation }));
  }, [moves]);

  const visibleVersionGroups = useMemo(
    () =>
      generationId === null
        ? versionGroups
        : versionGroups.filter((vg) => vg.generation === generationId),
    [versionGroups, generationId],
  );

  const effectiveVG =
    currentVG && visibleVersionGroups.some((vg) => vg.name === currentVG)
      ? currentVG
      : visibleVersionGroups[visibleVersionGroups.length - 1]?.name ?? null;

  const handleVGChange = (vg: string) => {
    const next = VERSION_GROUP_TO_VERSIONS[vg]?.[0];
    if (next) setVersion(next);
  };

  const filteredMoves = useMemo(
    () =>
      effectiveVG ? moves.filter((m) => m.versionGroup.name === effectiveVG) : [],
    [moves, effectiveVG],
  );

  const grouped = useMemo(
    () => groupMovesByMethod(filteredMoves),
    [filteredMoves],
  );
  const methods = useMemo(() => {
    const present = Object.keys(grouped);
    const known = METHOD_ORDER.filter((m) => present.includes(m));
    const extras = present.filter((m) => !METHOD_ORDER.includes(m)).sort();
    return [...known, ...extras];
  }, [grouped]);

  const [activeMethod, setActiveMethod] = useState<string | null>(null);
  const currentMethod = activeMethod ?? methods[0] ?? null;
  const currentMoves = currentMethod ? grouped[currentMethod] : [];
  const showLevelColumn = currentMethod === "level-up";

  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const toggleRow = (key: string) =>
    setExpandedKey((prev) => (prev === key ? null : key));

  return (
    <Card>
      <CardHeader>
        <h2 className="font-pixel text-base md:text-lg">Moves</h2>
      </CardHeader>
      <CardContent>
        {loading && methods.length === 0 ? (
          <p className="text-base text-(--color-gb-shadow)">Loading moves…</p>
        ) : methods.length === 0 ? (
          <p className="text-base">No moves found.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              {visibleVersionGroups.length > 1 && effectiveVG ? (
                <label className="flex items-center gap-2">
                  <span className="font-pixel text-[0.55rem] uppercase">
                    Game
                  </span>
                  <PixelSelect
                    ariaLabel="Version group"
                    value={effectiveVG}
                    onChange={(v) => {
                      handleVGChange(v);
                      setExpandedKey(null);
                    }}
                    options={visibleVersionGroups.map((vg) => ({
                      value: vg.name,
                      label: formatVersionGroup(vg.name),
                      group: generationLabel(vg.generation),
                    }))}
                  />
                </label>
              ) : (
                <span />
              )}

              {currentMethod && (
                <div
                  role="tablist"
                  aria-label="Move learn methods"
                  className="flex flex-wrap gap-2"
                >
                  {methods.map((method) => {
                    const isActive = method === currentMethod;
                    return (
                      <button
                        key={method}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-pressed={isActive}
                        onClick={() => {
                          setActiveMethod(method);
                          setExpandedKey(null);
                        }}
                        className="pixel-button text-[0.55rem]!"
                      >
                        {formatMethodLabel(method)}
                        <span className="ml-1.5 opacity-75">
                          ({grouped[method].length})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="overflow-x-auto border-2 border-(--color-gb-ink) [content-visibility:auto] [contain-intrinsic-size:auto_600px]">
              <table className="w-full text-base">
                <thead className="bg-(--color-gb-ink) text-(--color-gb-off) font-pixel text-[0.55rem] uppercase">
                  <tr>
                    {showLevelColumn && (
                      <th className="px-2 py-2 text-left">Lv.</th>
                    )}
                    <th className="px-2 py-2 text-left">Move</th>
                    <th className="px-2 py-2 text-left">Type</th>
                    <th className="px-2 py-2 text-left">Cat.</th>
                    <th className="px-2 py-2 text-right">Pow.</th>
                    <th className="px-2 py-2 text-right">Acc.</th>
                    <th className="px-2 py-2 text-right">PP</th>
                  </tr>
                </thead>
                <tbody>
                  {currentMoves.map((move, idx) => {
                    const expanded = expandedKey === move.key;
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-(--color-gb-off)"
                        : "bg-(--color-gb-screen-light)";
                    const hasDetails = move.description || move.effect;
                    const colSpan = showLevelColumn ? 7 : 6;
                    return (
                      <Fragment key={move.key}>
                        <tr
                          className={`${rowBg} ${hasDetails ? "cursor-pointer" : ""}`}
                          onClick={hasDetails ? () => toggleRow(move.key) : undefined}
                        >
                          {showLevelColumn && (
                            <td className="px-2 py-1.5 tabular-nums">
                              {move.level > 0 ? move.level : "—"}
                            </td>
                          )}
                          <td className="px-2 py-1.5 font-semibold">
                            {formatMoveName(move.name)}
                            {hasDetails && (
                              <span className="ml-1 text-(--color-gb-shadow)">
                                {expanded ? "▾" : "▸"}
                              </span>
                            )}
                          </td>
                          <td className="px-2 py-1.5">
                            <TypeChip type={move.type} />
                          </td>
                          <td className="px-2 py-1.5">
                            {DAMAGE_CLASS_LABEL[move.damageClass] ??
                              move.damageClass}
                          </td>
                          <td className="px-2 py-1.5 tabular-nums text-right">
                            {move.power ?? "—"}
                          </td>
                          <td className="px-2 py-1.5 tabular-nums text-right">
                            {move.accuracy ?? "—"}
                          </td>
                          <td className="px-2 py-1.5 tabular-nums text-right">
                            {move.pp ?? "—"}
                          </td>
                        </tr>
                        {expanded && hasDetails && (
                          <tr className={rowBg}>
                            <td colSpan={colSpan} className="px-2 pb-3 pt-1">
                              {move.description && (
                                <p className="text-base italic">
                                  {move.description}
                                </p>
                              )}
                              {move.effect && (
                                <p className="text-sm text-(--color-gb-shadow) mt-1">
                                  {move.effect}
                                </p>
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
