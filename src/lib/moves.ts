import { PokemonMove } from "@/types/pokemonDataTypes";

export interface GroupedMove {
  key: string;
  name: string;
  level: number;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  description: string | null;
  effect: string | null;
}

export const cleanFlavorText = (text: string): string =>
  text.replace(/\f/g, " ").replace(/\n/g, " ").replace(/\s+/g, " ").trim();

const buildGroupedMove = (entry: PokemonMove): GroupedMove => ({
  key: `${entry.moveLearnMethod.name}-${entry.move.name}`,
  name: entry.move.name,
  level: entry.level,
  type: entry.move.moveType.name,
  damageClass: entry.move.damageClass?.name ?? "status",
  power: entry.move.power,
  accuracy: entry.move.accuracy,
  pp: entry.move.pp,
  description: entry.move.flavorTexts?.[0]?.flavor_text
    ? cleanFlavorText(entry.move.flavorTexts[0].flavor_text)
    : null,
  effect: entry.move.moveEffect?.effectTexts[0]?.short_effect ?? null,
});

export const groupMovesByMethod = (
  moves: PokemonMove[],
): Record<string, GroupedMove[]> => {
  const byMethod: Record<string, Map<string, GroupedMove>> = {};

  for (const entry of moves) {
    const method = entry.moveLearnMethod.name;
    if (!byMethod[method]) byMethod[method] = new Map();
    const bucket = byMethod[method];
    const existing = bucket.get(entry.move.name);

    if (!existing) {
      bucket.set(entry.move.name, buildGroupedMove(entry));
    } else if (method === "level-up" && entry.level > 0) {
      if (existing.level === 0 || entry.level < existing.level) {
        existing.level = entry.level;
      }
    }
  }

  const result: Record<string, GroupedMove[]> = {};
  for (const [method, bucket] of Object.entries(byMethod)) {
    const list = Array.from(bucket.values());
    list.sort((a, b) => {
      if (method === "level-up" && a.level !== b.level) {
        return a.level - b.level;
      }
      return a.name.localeCompare(b.name);
    });
    result[method] = list;
  }
  return result;
};
