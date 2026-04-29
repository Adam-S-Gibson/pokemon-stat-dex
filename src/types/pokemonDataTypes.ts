export interface PokemonStat {
  base_stat: number;
  pokemonStat: { name: string };
}

export interface PokemonType {
  pokemonType: { name: string };
}

export interface PokemonAbility {
  is_hidden: boolean;
  slot: number;
  ability: {
    name: string;
    abilityEffectTexts: Array<{
      short_effect: string;
      effect: string;
    }>;
  };
}

export interface PokemonMoveDetails {
  name: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  moveType: { name: string };
  damageClass: { name: string } | null;
  flavorTexts?: Array<{ flavor_text: string }>;
  moveEffect?: {
    effectTexts: Array<{ short_effect: string }>;
  } | null;
}

export interface PokemonMove {
  level: number;
  moveLearnMethod: { name: string };
  versionGroup: { name: string; generation_id: number };
  move: PokemonMoveDetails;
}

export interface GameSprite {
  gameKey: string;
  url: string;
  shinyUrl: string | null;
}

export interface GenerationSprites {
  generation: number;
  generationKey: string;
  games: GameSprite[];
}

export interface SpriteVariant {
  normal: string | null;
  shiny: string | null;
  back?: string | null;
  backShiny?: string | null;
  female?: string | null;
  femaleShiny?: string | null;
}

export interface Pokemon {
  pokemon_species_id: number;
  id: number;
  name: string;
  formName?: string;
  isDefault: boolean;
  height: number;
  weight: number;
  baseExperience: number | null;
  pokemonStats: PokemonStat[];
  pokemonTypes: PokemonType[];
  pokemonAbilities: PokemonAbility[];
  pokemonMoves: PokemonMove[];
  officialArtwork: string | null;
  officialArtworkShiny: string | null;
  homeRender: string | null;
  homeRenderShiny: string | null;
  spriteVariants: SpriteVariant;
  spriteGenerations: GenerationSprites[];
}

export interface SpeciesData {
  id: number;
  name: string;
  capture_rate: number | null;
  base_happiness: number | null;
  gender_rate: number;
  hatch_counter: number | null;
  evolution_chain_id: number | null;
  generation_id: number | null;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  growthRate: { name: string } | null;
  eggGroups: Array<{ eggGroup: { name: string } }>;
  names: Array<{ name: string; genus: string }>;
  flavorTexts: Array<{
    flavor_text: string;
    version: {
      name: string;
      versionGroup: { name: string; generation_id: number } | null;
    } | null;
  }>;
}

interface RawSpriteGame {
  front_default?: string | null;
  front_shiny?: string | null;
}

interface RawSpriteOther {
  "official-artwork": {
    front_default: string | null;
    front_shiny: string | null;
  };
  home?: {
    front_default: string | null;
    front_shiny?: string | null;
    front_female?: string | null;
    front_shiny_female?: string | null;
  };
}

export interface RawSprites {
  front_default?: string | null;
  front_shiny?: string | null;
  front_female?: string | null;
  front_shiny_female?: string | null;
  back_default?: string | null;
  back_shiny?: string | null;
  back_female?: string | null;
  back_shiny_female?: string | null;
  other: RawSpriteOther;
  versions?: Record<string, Record<string, RawSpriteGame | null | undefined>>;
}

export interface PokemonForm {
  form_name: string;
  is_default: boolean;
  pokemonInfo: {
    pokemon_species_id: number;
    id: number;
    name: string;
    height: number;
    weight: number;
    base_experience: number | null;
    pokemonSpecy: { name: string };
    pokemonStats: PokemonStat[];
    pokemonTypes: PokemonType[];
    pokemonAbilities: PokemonAbility[];
    pokemonSprite: Array<{ sprites: RawSprites }>;
  };
}

export interface PokemonCoreResponse {
  pokemon: { forms: PokemonForm[] };
  species: SpeciesData | null;
  pokemonCount: { aggregate: { count: number } };
}

export interface PokemonMovesForm {
  form_name: string;
  pokemonInfo: {
    id: number;
    pokemonMoves: PokemonMove[];
  };
}

export interface PokemonMovesResponse {
  pokemon: { forms: PokemonMovesForm[] };
}

export interface EvolutionDetail {
  min_level: number | null;
  min_happiness: number | null;
  min_affection: number | null;
  min_beauty: number | null;
  needs_overworld_rain: boolean;
  time_of_day: string;
  turn_upside_down: boolean;
  gender_id: number | null;
  relative_physical_stats: number | null;
  trigger: { name: string } | null;
  item: { name: string } | null;
  heldItem: { name: string } | null;
  knownMove: { name: string } | null;
  knownMoveType: { name: string } | null;
  location: { name: string } | null;
  partySpecies: { name: string } | null;
  partyType: { name: string } | null;
  tradeSpecies: { name: string } | null;
}

export interface EvolutionSpecies {
  id: number;
  name: string;
  evolves_from_species_id: number | null;
  evolutions: EvolutionDetail[];
}

export interface EvolutionChainResponse {
  chain: {
    id: number;
    species: EvolutionSpecies[];
  } | null;
}

export interface TypeEfficacyRow {
  damage_factor: number;
  damage_type_id: number;
  target_type_id: number;
}

export interface TypeEntry {
  id: number;
  name: string;
}

export interface TypeEfficacyResponse {
  types: TypeEntry[];
  efficacy: TypeEfficacyRow[];
}

export interface EncounterSlot {
  rarity: number | null;
  encounterMethod: { name: string };
}

export interface EncounterRecord {
  min_level: number;
  max_level: number;
  version: { name: string };
  locationArea: {
    name: string;
    location: { name: string } | null;
  };
  slot: EncounterSlot | null;
}

export interface EncountersResponse {
  encounters: EncounterRecord[];
}
