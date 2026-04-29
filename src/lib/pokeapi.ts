const API_URL = "https://beta.pokeapi.co/graphql/v1beta";

export async function fetchGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`GraphQL request failed: ${response.status}`);
  }

  const json = await response.json();
  if (json.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  return json.data as T;
}

export const POKEMON_CORE_QUERY = `query pokemonCoreById($pokemonId: Int!) {
  pokemon: pokemon_v2_pokemonform_aggregate(
    where: { pokemon_v2_pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{ is_default: desc }, { form_order: asc }]
  ) {
    forms: nodes {
      form_name
      is_default
      pokemonInfo: pokemon_v2_pokemon {
        pokemon_species_id
        id
        name
        height
        weight
        base_experience
        pokemonSpecy: pokemon_v2_pokemonspecy { name }
        pokemonStats: pokemon_v2_pokemonstats {
          base_stat
          pokemonStat: pokemon_v2_stat { name }
        }
        pokemonTypes: pokemon_v2_pokemontypes {
          pokemonType: pokemon_v2_type { name }
        }
        pokemonAbilities: pokemon_v2_pokemonabilities(order_by: {slot: asc}) {
          is_hidden
          slot
          ability: pokemon_v2_ability {
            name
            abilityEffectTexts: pokemon_v2_abilityeffecttexts(where: {language_id: {_eq: 9}}, limit: 1) {
              short_effect
              effect
            }
          }
        }
        pokemonSprite: pokemon_v2_pokemonsprites { sprites }
      }
    }
  }
  species: pokemon_v2_pokemonspecies_by_pk(id: $pokemonId) {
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
    growthRate: pokemon_v2_growthrate { name }
    eggGroups: pokemon_v2_pokemonegggroups {
      eggGroup: pokemon_v2_egggroup { name }
    }
    names: pokemon_v2_pokemonspeciesnames(where: {language_id: {_eq: 9}}, limit: 1) {
      name
      genus
    }
    flavorTexts: pokemon_v2_pokemonspeciesflavortexts(
      where: {language_id: {_eq: 9}}
      order_by: {version_id: desc}
    ) {
      flavor_text
      version: pokemon_v2_version {
        name
        versionGroup: pokemon_v2_versiongroup {
          name
          generation_id
        }
      }
    }
  }
  pokemonCount: pokemon_v2_pokemonspecies_aggregate {
    aggregate { count }
  }
}`;

export const POKEMON_MOVES_QUERY = `query pokemonMovesById($pokemonId: Int!) {
  pokemon: pokemon_v2_pokemonform_aggregate(
    where: { pokemon_v2_pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{ is_default: desc }, { form_order: asc }]
  ) {
    forms: nodes {
      form_name
      pokemonInfo: pokemon_v2_pokemon {
        id
        pokemonMoves: pokemon_v2_pokemonmoves(
          order_by: [{level: asc}, {move_id: asc}]
        ) {
          level
          moveLearnMethod: pokemon_v2_movelearnmethod { name }
          versionGroup: pokemon_v2_versiongroup { name generation_id }
          move: pokemon_v2_move {
            name
            power
            accuracy
            pp
            moveType: pokemon_v2_type { name }
            damageClass: pokemon_v2_movedamageclass { name }
            flavorTexts: pokemon_v2_moveflavortexts(
              where: {language_id: {_eq: 9}}
              order_by: {version_group_id: desc}
              limit: 1
            ) {
              flavor_text
            }
            moveEffect: pokemon_v2_moveeffect {
              effectTexts: pokemon_v2_moveeffecteffecttexts(
                where: {language_id: {_eq: 9}}
                limit: 1
              ) {
                short_effect
              }
            }
          }
        }
      }
    }
  }
}`;

export const POKEMON_LIST_QUERY = `query pokemonList {
  pokemonList: pokemon_v2_pokemonspecies(order_by: {id: asc}) {
    id
    name
  }
}`;

export const GENERATIONS_QUERY = `query generationsGrid {
  generations: pokemon_v2_generation(order_by: {id: asc}) {
    id
    name
    species: pokemon_v2_pokemonspecies(order_by: {id: asc}) {
      id
      name
    }
  }
}`;

export const EVOLUTION_CHAIN_QUERY = `query evolutionChain($chainId: Int!) {
  chain: pokemon_v2_evolutionchain_by_pk(id: $chainId) {
    id
    species: pokemon_v2_pokemonspecies(order_by: {id: asc}) {
      id
      name
      evolves_from_species_id
      evolutions: pokemon_v2_pokemonevolutions {
        min_level
        min_happiness
        min_affection
        min_beauty
        needs_overworld_rain
        time_of_day
        turn_upside_down
        gender_id
        relative_physical_stats
        trigger: pokemon_v2_evolutiontrigger { name }
        item: pokemon_v2_item { name }
        heldItem: pokemonV2ItemByHeldItemId { name }
        knownMove: pokemon_v2_move { name }
        knownMoveType: pokemon_v2_type { name }
        location: pokemon_v2_location { name }
        partySpecies: pokemonV2PokemonspecyByPartySpeciesId { name }
        partyType: pokemonV2TypeByPartyTypeId { name }
        tradeSpecies: pokemonV2PokemonspecyByTradeSpeciesId { name }
      }
    }
  }
}`;

export const TYPE_EFFICACY_QUERY = `query typeEfficacy {
  types: pokemon_v2_type(where: {id: {_lte: 18}}, order_by: {id: asc}) {
    id
    name
  }
  efficacy: pokemon_v2_typeefficacy {
    damage_factor
    damage_type_id
    target_type_id
  }
}`;

export const ENCOUNTERS_QUERY = `query encounters($pokemonId: Int!) {
  encounters: pokemon_v2_encounter(
    where: { pokemon_v2_pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{version_id: asc}, {location_area_id: asc}]
    limit: 500
  ) {
    min_level
    max_level
    version: pokemon_v2_version { name }
    locationArea: pokemon_v2_locationarea {
      name
      location: pokemon_v2_location { name }
    }
    slot: pokemon_v2_encounterslot {
      rarity
      encounterMethod: pokemon_v2_encountermethod { name }
    }
  }
}`;
