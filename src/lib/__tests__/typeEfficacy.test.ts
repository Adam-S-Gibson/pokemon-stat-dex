import { describe, expect, it } from "vitest";
import {
  computeDefenseMatchups,
  groupMatchups,
} from "@/lib/typeEfficacy";
import { TypeEfficacyResponse } from "@/lib/resources/typeEfficacy";

const mockEfficacy = (): TypeEfficacyResponse => ({
  types: [
    { id: 1, name: "normal" },
    { id: 2, name: "fighting" },
    { id: 3, name: "flying" },
    { id: 4, name: "poison" },
    { id: 5, name: "ground" },
    { id: 12, name: "grass" },
    { id: 13, name: "electric" },
    { id: 10, name: "fire" },
    { id: 11, name: "water" },
    { id: 14, name: "psychic" },
    { id: 15, name: "ice" },
  ],
  efficacy: [
    // fighting → normal ×2
    { damage_factor: 200, damage_type_id: 2, target_type_id: 1 },
    // ghost → normal ×0 (skipped — no ghost type in mock)
    // grass → poison ×0.5
    { damage_factor: 50, damage_type_id: 12, target_type_id: 4 },
    // fire → grass ×2, poison ×1
    { damage_factor: 200, damage_type_id: 10, target_type_id: 12 },
    // flying → grass ×2
    { damage_factor: 200, damage_type_id: 3, target_type_id: 12 },
    // ice → grass ×2, poison ×1
    { damage_factor: 200, damage_type_id: 15, target_type_id: 12 },
    // psychic → poison ×2
    { damage_factor: 200, damage_type_id: 14, target_type_id: 4 },
    // ground → poison ×2, grass ×1
    { damage_factor: 200, damage_type_id: 5, target_type_id: 4 },
    // water → grass ×0.5
    { damage_factor: 50, damage_type_id: 11, target_type_id: 12 },
    // electric → grass ×0.5
    { damage_factor: 50, damage_type_id: 13, target_type_id: 12 },
    // grass → grass ×0.5
    { damage_factor: 50, damage_type_id: 12, target_type_id: 12 },
  ],
});

describe("computeDefenseMatchups", () => {
  it("returns empty when no data", () => {
    expect(computeDefenseMatchups(undefined, ["grass"])).toEqual([]);
    expect(computeDefenseMatchups(mockEfficacy(), [])).toEqual([]);
  });

  it("multiplies factors across dual types (grass/poison)", () => {
    const out = computeDefenseMatchups(mockEfficacy(), ["grass", "poison"]);
    const map = new Map(out.map((m) => [m.type, m.multiplier]));
    expect(map.get("fire")).toBeCloseTo(2);
    expect(map.get("flying")).toBeCloseTo(2);
    expect(map.get("ice")).toBeCloseTo(2);
    expect(map.get("psychic")).toBeCloseTo(2);
    expect(map.get("water")).toBeCloseTo(0.5);
    expect(map.get("electric")).toBeCloseTo(0.5);
    expect(map.get("grass")).toBeCloseTo(0.25);
    expect(map.get("ground")).toBeCloseTo(2);
  });

  it("filters out neutral (×1) matchups", () => {
    const out = computeDefenseMatchups(mockEfficacy(), ["grass"]);
    expect(out.every((m) => m.multiplier !== 1)).toBe(true);
  });
});

describe("groupMatchups", () => {
  it("buckets multipliers into labels", () => {
    const buckets = groupMatchups([
      { type: "fire", multiplier: 4 },
      { type: "flying", multiplier: 2 },
      { type: "water", multiplier: 0.5 },
      { type: "grass", multiplier: 0.25 },
      { type: "ground", multiplier: 0 },
    ]);
    expect(buckets["4×"]).toEqual(["fire"]);
    expect(buckets["2×"]).toEqual(["flying"]);
    expect(buckets["½×"]).toEqual(["water"]);
    expect(buckets["¼×"]).toEqual(["grass"]);
    expect(buckets["0×"]).toEqual(["ground"]);
  });
});
