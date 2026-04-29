import { parseGenerationKey } from "@/lib/generations";
import {
  GenerationSprites,
  Pokemon,
  PokemonForm,
  RawSprites,
  SpriteVariant,
} from "@/types/pokemonDataTypes";

export const extractSpriteGenerations = (
  sprites: RawSprites | undefined,
): GenerationSprites[] => {
  if (!sprites) return [];
  const perGen: GenerationSprites[] = Object.entries(sprites.versions ?? {})
    .map(([generationKey, games]) => ({
      generationKey,
      generation: parseGenerationKey(generationKey),
      games: Object.entries(games ?? {})
        .map(([gameKey, game]) => ({
          gameKey,
          url: game?.front_default ?? null,
          shinyUrl: game?.front_shiny ?? null,
        }))
        .filter(
          (g): g is { gameKey: string; url: string; shinyUrl: string | null } =>
            g.url !== null,
        ),
    }))
    .filter((entry) => entry.games.length > 0)
    .sort((a, b) => a.generation - b.generation);

  const homeUrl = sprites.other.home?.front_default ?? null;
  if (homeUrl) {
    perGen.push({
      generationKey: "home",
      generation: 99,
      games: [
        {
          gameKey: "home",
          url: homeUrl,
          shinyUrl: sprites.other.home?.front_shiny ?? null,
        },
      ],
    });
  }
  return perGen;
};

const extractSpriteVariants = (sprites: RawSprites | undefined): SpriteVariant => ({
  normal: sprites?.front_default ?? null,
  shiny: sprites?.front_shiny ?? null,
  back: sprites?.back_default ?? null,
  backShiny: sprites?.back_shiny ?? null,
  female: sprites?.front_female ?? null,
  femaleShiny: sprites?.front_shiny_female ?? null,
});

export const normalizePokemon = (form: PokemonForm): Pokemon => {
  const { pokemonInfo, form_name, is_default } = form;
  const rawSprites = pokemonInfo.pokemonSprite[0]?.sprites;
  const artwork = rawSprites?.other["official-artwork"].front_default ?? null;
  const artworkShiny = rawSprites?.other["official-artwork"].front_shiny ?? null;
  const home = rawSprites?.other.home?.front_default ?? null;
  const homeShiny = rawSprites?.other.home?.front_shiny ?? null;

  return {
    pokemon_species_id: pokemonInfo.pokemon_species_id,
    id: pokemonInfo.id,
    name: pokemonInfo.pokemonSpecy.name,
    formName: form_name,
    isDefault: is_default,
    height: pokemonInfo.height,
    weight: pokemonInfo.weight,
    baseExperience: pokemonInfo.base_experience,
    pokemonStats: pokemonInfo.pokemonStats,
    pokemonTypes: pokemonInfo.pokemonTypes,
    pokemonAbilities: pokemonInfo.pokemonAbilities,
    pokemonMoves: [],
    officialArtwork: artwork,
    officialArtworkShiny: artworkShiny,
    homeRender: home,
    homeRenderShiny: homeShiny,
    spriteVariants: extractSpriteVariants(rawSprites),
    spriteGenerations: extractSpriteGenerations(rawSprites),
  };
};
