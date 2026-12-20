import { TypeEfficacyResponse } from "@/lib/resources/typeEfficacy";
import { TypeEntry } from "@/types/pokemonDataTypes";

export interface DefenseMatchup {
  type: string;
  multiplier: number;
}

const typesByName = (types: TypeEntry[]): Map<string, number> =>
  new Map(types.map((t) => [t.name, t.id]));

const typesById = (types: TypeEntry[]): Map<number, string> =>
  new Map(types.map((t) => [t.id, t.name]));

export const computeDefenseMatchups = (
  efficacyData: TypeEfficacyResponse | undefined,
  defenderTypes: string[],
): DefenseMatchup[] => {
  if (!efficacyData || defenderTypes.length === 0) return [];

  const nameToId = typesByName(efficacyData.types);
  const idToName = typesById(efficacyData.types);
  const defenderIds = defenderTypes
    .map((t) => nameToId.get(t))
    .filter((id): id is number => typeof id === "number");

  if (defenderIds.length === 0) return [];

  const matchups = new Map<number, number>();

  for (const attackerType of efficacyData.types) {
    let multiplier = 1;
    for (const defenderId of defenderIds) {
      const row = efficacyData.efficacy.find(
        (e) =>
          e.damage_type_id === attackerType.id &&
          e.target_type_id === defenderId,
      );
      const factor = row ? row.damage_factor / 100 : 1;
      multiplier *= factor;
    }
    matchups.set(attackerType.id, multiplier);
  }

  return Array.from(matchups.entries())
    .map(([id, multiplier]) => ({
      type: idToName.get(id) ?? String(id),
      multiplier,
    }))
    .filter((m) => m.multiplier !== 1)
    .sort((a, b) => b.multiplier - a.multiplier);
};

export const groupMatchups = (
  matchups: DefenseMatchup[],
): Record<string, string[]> => {
  const buckets: Record<string, string[]> = {};
  for (const m of matchups) {
    const label =
      m.multiplier === 0
        ? "0×"
        : m.multiplier === 0.25
          ? "¼×"
          : m.multiplier === 0.5
            ? "½×"
            : m.multiplier === 2
              ? "2×"
              : m.multiplier === 4
                ? "4×"
                : `${m.multiplier}×`;
    if (!buckets[label]) buckets[label] = [];
    buckets[label].push(m.type);
  }
  return buckets;
};

export const BUCKET_ORDER = ["4×", "2×", "½×", "¼×", "0×"];
