import { describe, expect, it } from "vitest";
import { buildEvolutionTree, formatEvolutionTrigger } from "@/lib/evolution";
import { EvolutionDetail, EvolutionSpecies } from "@/types/pokemonDataTypes";

const detail = (
  overrides: Partial<EvolutionDetail> = {},
): EvolutionDetail => ({
  min_level: null,
  min_happiness: null,
  min_affection: null,
  min_beauty: null,
  needs_overworld_rain: false,
  time_of_day: "",
  turn_upside_down: false,
  gender_id: null,
  relative_physical_stats: null,
  trigger: null,
  item: null,
  heldItem: null,
  knownMove: null,
  knownMoveType: null,
  location: null,
  partySpecies: null,
  partyType: null,
  tradeSpecies: null,
  ...overrides,
});

describe("buildEvolutionTree", () => {
  it("builds Bulbasaur → Ivysaur → Venusaur chain", () => {
    const species: EvolutionSpecies[] = [
      {
        id: 1,
        name: "bulbasaur",
        evolves_from_species_id: null,
        evolutions: [],
      },
      {
        id: 2,
        name: "ivysaur",
        evolves_from_species_id: 1,
        evolutions: [detail({ min_level: 16, trigger: { name: "level-up" } })],
      },
      {
        id: 3,
        name: "venusaur",
        evolves_from_species_id: 2,
        evolutions: [detail({ min_level: 32, trigger: { name: "level-up" } })],
      },
    ];
    const trees = buildEvolutionTree(species);
    expect(trees).toHaveLength(1);
    expect(trees[0].name).toBe("bulbasaur");
    expect(trees[0].children[0].name).toBe("ivysaur");
    expect(trees[0].children[0].triggerFromParent).toBe("Lv 16");
    expect(trees[0].children[0].children[0].name).toBe("venusaur");
  });

  it("handles split evolutions (Eevee-style)", () => {
    const species: EvolutionSpecies[] = [
      {
        id: 133,
        name: "eevee",
        evolves_from_species_id: null,
        evolutions: [],
      },
      {
        id: 134,
        name: "vaporeon",
        evolves_from_species_id: 133,
        evolutions: [
          detail({ trigger: { name: "use-item" }, item: { name: "water-stone" } }),
        ],
      },
      {
        id: 135,
        name: "jolteon",
        evolves_from_species_id: 133,
        evolutions: [
          detail({ trigger: { name: "use-item" }, item: { name: "thunder-stone" } }),
        ],
      },
    ];
    const trees = buildEvolutionTree(species);
    expect(trees[0].children).toHaveLength(2);
    expect(trees[0].children[0].triggerFromParent).toContain("Water Stone");
    expect(trees[0].children[1].triggerFromParent).toContain("Thunder Stone");
  });
});

describe("formatEvolutionTrigger", () => {
  it("handles level-up with min_level", () => {
    expect(
      formatEvolutionTrigger(
        detail({ trigger: { name: "level-up" }, min_level: 20 }),
      ),
    ).toBe("Lv 20");
  });

  it("handles trade with held item", () => {
    const out = formatEvolutionTrigger(
      detail({
        trigger: { name: "trade" },
        heldItem: { name: "kings-rock" },
      }),
    );
    expect(out).toContain("Trade");
    expect(out).toContain("Kings Rock");
  });

  it("handles friendship level-up", () => {
    const out = formatEvolutionTrigger(
      detail({
        trigger: { name: "level-up" },
        min_happiness: 220,
      }),
    );
    expect(out).toContain("Level up");
    expect(out).toContain("friendship");
  });

  it("returns default for null detail", () => {
    expect(formatEvolutionTrigger(null)).toBe("Evolves");
  });
});
