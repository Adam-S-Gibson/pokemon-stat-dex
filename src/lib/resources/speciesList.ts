import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";

export interface PokemonListResponse {
  pokemonList: Array<{ id: number; name: string }>;
}

const POKEMON_LIST_QUERY = `query pokemonList {
  pokemonList: pokemonspecies(order_by: {id: asc}) {
    id
    name
  }
}`;

export const useSpeciesList = () =>
  useQuery({
    queryKey: ["species-list"],
    queryFn: ({ signal }) =>
      fetchGraphQL<PokemonListResponse>(POKEMON_LIST_QUERY, {}, signal),
    staleTime: Infinity,
  });
