import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";
import { PokemonForm, SpeciesData } from "@/types/pokemonDataTypes";

export interface PokemonCoreResponse {
  pokemon: { forms: PokemonForm[] };
  species: SpeciesData | null;
}

const POKEMON_CORE_QUERY = `query pokemonCoreById($pokemonId: Int!) {
  pokemon: pokemonform_aggregate(
    where: { pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{ is_default: desc }, { form_order: asc }]
  ) {
    forms: nodes {
      form_name
      is_default
      pokemonInfo: pokemon {
        pokemon_species_id
        id
        name
        height
        weight
        base_experience
        pokemonSpecy: pokemonspecy { name }
        pokemonStats: pokemonstats {
          base_stat
          pokemonStat: stat { name }
        }
        pokemonTypes: pokemontypes {
          pokemonType: type { name }
        }
        pokemonAbilities: pokemonabilities(order_by: {slot: asc}) {
          is_hidden
          slot
          ability: ability {
            name
            abilityEffectTexts: abilityeffecttexts(where: {language_id: {_eq: 9}}, limit: 1) {
              short_effect
              effect
            }
          }
        }
        pokemonSprite: pokemonsprites { sprites }
      }
    }
  }
  species: pokemonspecies(where: {id: {_eq: $pokemonId}}, limit: 1) {
    id
    name
    capture_rate
    base_happiness
    gender_rate
    hatch_counter
    evolution_chain_id
    generation_id
    is_baby
    is_legendary
    is_mythical
    growthRate: growthrate { name }
    eggGroups: pokemonegggroups {
      eggGroup: egggroup { name }
    }
    names: pokemonspeciesnames(where: {language_id: {_eq: 9}}, limit: 1) {
      name
      genus
    }
    flavorTexts: pokemonspeciesflavortexts(
      where: {language_id: {_eq: 9}}
      order_by: {version_id: desc}
    ) {
      flavor_text
      version: version {
        name
        versionGroup: versiongroup {
          name
          generation_id
        }
      }
    }
  }
}`;

export const usePokemonCore = (speciesId: number) =>
  useQuery({
    queryKey: ["pokemon-core", speciesId],
    queryFn: ({ signal }) =>
      // v1beta2 has no *_by_pk roots: fetch a 1-row list, unwrap it.
      fetchGraphQL<Omit<PokemonCoreResponse, "species"> & { species: SpeciesData[] }>(
        POKEMON_CORE_QUERY,
        { pokemonId: speciesId },
        signal,
      ).then((d): PokemonCoreResponse => ({ ...d, species: d.species[0] ?? null })),
    enabled: speciesId > 0,
  });
