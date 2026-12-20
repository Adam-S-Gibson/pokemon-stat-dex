import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";

export interface GenerationsResponse {
  generations: Array<{
    id: number;
    name: string;
    species: Array<{ id: number; name: string }>;
  }>;
}

const GENERATIONS_QUERY = `query generationsGrid {
  generations: generation(order_by: {id: asc}) {
    id
    name
    species: pokemonspecies(order_by: {id: asc}) {
      id
      name
    }
  }
}`;

export const useGenerations = () =>
  useQuery({
    queryKey: ["generations"],
    queryFn: ({ signal }) =>
      fetchGraphQL<GenerationsResponse>(GENERATIONS_QUERY, {}, signal),
    staleTime: Infinity,
  });
