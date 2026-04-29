import { describe, expect, it } from "vitest";
import { extractSpriteGenerations, normalizePokemon } from "@/lib/normalize";
import { PokemonForm, RawSprites } from "@/types/pokemonDataTypes";

const mockRawSprites = (): RawSprites => ({
  front_default: "front.png",
  front_shiny: "front_shiny.png",
  back_default: "back.png",
  back_shiny: "back_shiny.png",
  other: {
    "official-artwork": {
      front_default: "art.png",
      front_shiny: "art_shiny.png",
    },
    home: {
      front_default: "home.png",
      front_shiny: "home_shiny.png",
    },
  },
  versions: {
    "generation-i": {
      "red-blue": { front_default: "rb.png", front_shiny: null },
      yellow: { front_default: "yl.png", front_shiny: null },
    },
    "generation-v": {
      "black-white": {
        front_default: "bw.png",
        front_shiny: "bw_shiny.png",
      },
    },
    "generation-ii": {
      gold: { front_default: null, front_shiny: null },
    },
  },
});

describe("extractSpriteGenerations", () => {
  it("returns empty for undefined", () => {
    expect(extractSpriteGenerations(undefined)).toEqual([]);
  });

  it("sorts by generation, filters empty games, appends home entry", () => {
    const out = extractSpriteGenerations(mockRawSprites());
    const keys = out.map((g) => g.generationKey);
    expect(keys).toEqual(["generation-i", "generation-v", "home"]);
    expect(out[0].games.map((g) => g.gameKey)).toEqual(["red-blue", "yellow"]);
    expect(out[2].games[0].url).toBe("home.png");
    expect(out[2].games[0].shinyUrl).toBe("home_shiny.png");
  });

  it("captures shiny variants when present", () => {
    const out = extractSpriteGenerations(mockRawSprites());
    const genV = out.find((g) => g.generationKey === "generation-v")!;
    expect(genV.games[0].shinyUrl).toBe("bw_shiny.png");
  });
});

describe("normalizePokemon", () => {
  const makeForm = (): PokemonForm => ({
    form_name: "",
    is_default: true,
    pokemonInfo: {
      pokemon_species_id: 1,
      id: 1,
      name: "bulbasaur",
      height: 7,
      weight: 69,
      base_experience: 64,
      pokemonSpecy: { name: "bulbasaur" },
      pokemonStats: [],
      pokemonTypes: [],
      pokemonAbilities: [],
      pokemonSprite: [{ sprites: mockRawSprites() }],
    },
  });

  it("flattens artwork + shiny variants", () => {
    const p = normalizePokemon(makeForm());
    expect(p.officialArtwork).toBe("art.png");
    expect(p.officialArtworkShiny).toBe("art_shiny.png");
    expect(p.homeRender).toBe("home.png");
    expect(p.homeRenderShiny).toBe("home_shiny.png");
    expect(p.spriteVariants.normal).toBe("front.png");
    expect(p.spriteVariants.back).toBe("back.png");
    expect(p.spriteVariants.backShiny).toBe("back_shiny.png");
  });

  it("preserves isDefault + height/weight", () => {
    const p = normalizePokemon(makeForm());
    expect(p.isDefault).toBe(true);
    expect(p.height).toBe(7);
    expect(p.weight).toBe(69);
    expect(p.baseExperience).toBe(64);
  });
});
