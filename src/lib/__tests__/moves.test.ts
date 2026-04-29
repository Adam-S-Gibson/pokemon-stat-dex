import { describe, expect, it } from "vitest";
import { groupMovesByMethod } from "@/lib/moves";
import { PokemonMove } from "@/types/pokemonDataTypes";

const move = (
  overrides: {
    name: string;
    level?: number;
    method?: string;
    versionGroup?: string;
  },
): PokemonMove => ({
  level: overrides.level ?? 0,
  moveLearnMethod: { name: overrides.method ?? "level-up" },
  versionGroup: {
    name: overrides.versionGroup ?? "sword-shield",
    generation_id: 8,
  },
  move: {
    name: overrides.name,
    power: null,
    accuracy: null,
    pp: null,
    moveType: { name: "normal" },
    damageClass: { name: "physical" },
  },
});

describe("groupMovesByMethod", () => {
  it("buckets by learn method", () => {
    const moves = [
      move({ name: "tackle", level: 1 }),
      move({ name: "vine-whip", level: 13, method: "level-up" }),
      move({ name: "flash", method: "machine" }),
      move({ name: "wish", method: "egg" }),
    ];
    const grouped = groupMovesByMethod(moves);
    expect(Object.keys(grouped).sort()).toEqual(["egg", "level-up", "machine"]);
    expect(grouped["level-up"].map((m) => m.name)).toEqual([
      "tackle",
      "vine-whip",
    ]);
  });

  it("sorts level-up by level, asc", () => {
    const moves = [
      move({ name: "solar-beam", level: 40 }),
      move({ name: "tackle", level: 1 }),
      move({ name: "leech-seed", level: 7 }),
    ];
    const grouped = groupMovesByMethod(moves);
    expect(grouped["level-up"].map((m) => m.name)).toEqual([
      "tackle",
      "leech-seed",
      "solar-beam",
    ]);
  });

  it("keeps lowest non-zero level when duplicates exist", () => {
    const moves = [
      move({ name: "tackle", level: 5 }),
      move({ name: "tackle", level: 1 }),
      move({ name: "tackle", level: 0 }),
    ];
    const grouped = groupMovesByMethod(moves);
    expect(grouped["level-up"]).toHaveLength(1);
    expect(grouped["level-up"][0].level).toBe(1);
  });
});
