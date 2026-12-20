import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";
import { PokemonMove } from "@/types/pokemonDataTypes";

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

const POKEMON_MOVES_QUERY = `query pokemonMovesById($pokemonId: Int!) {
  pokemon: pokemonform_aggregate(
    where: { pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{ is_default: desc }, { form_order: asc }]
  ) {
    forms: nodes {
      form_name
      pokemonInfo: pokemon {
        id
        pokemonMoves: pokemonmoves(
          order_by: [{level: asc}, {move_id: asc}]
        ) {
          level
          moveLearnMethod: movelearnmethod { name }
          versionGroup: versiongroup { name generation_id }
          move: move {
            name
            power
            accuracy
            pp
            moveType: type { name }
            damageClass: movedamageclass { name }
            flavorTexts: moveflavortexts(
              where: {language_id: {_eq: 9}}
              order_by: {version_group_id: desc}
              limit: 1
            ) {
              flavor_text
            }
            moveEffect: moveeffect {
              effectTexts: moveeffecteffecttexts(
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

export const usePokemonMoves = (speciesId: number, enabled = true) =>
  useQuery({
    queryKey: ["pokemon-moves", speciesId],
    queryFn: ({ signal }) =>
      fetchGraphQL<PokemonMovesResponse>(
        POKEMON_MOVES_QUERY,
        { pokemonId: speciesId },
        signal,
      ),
    enabled: enabled && speciesId > 0,
  });
