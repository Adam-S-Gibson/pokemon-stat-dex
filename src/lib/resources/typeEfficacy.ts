import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";
import { TypeEfficacyRow, TypeEntry } from "@/types/pokemonDataTypes";

export interface TypeEfficacyResponse {
  types: TypeEntry[];
  efficacy: TypeEfficacyRow[];
}

const TYPE_EFFICACY_QUERY = `query typeEfficacy {
  types: type(where: {id: {_lte: 18}}, order_by: {id: asc}) {
    id
    name
  }
  efficacy: typeefficacy {
    damage_factor
    damage_type_id
    target_type_id
  }
}`;

export const useTypeEfficacy = () =>
  useQuery({
    queryKey: ["type-efficacy"],
    queryFn: ({ signal }) =>
      fetchGraphQL<TypeEfficacyResponse>(TYPE_EFFICACY_QUERY, {}, signal),
    staleTime: Infinity,
  });
