import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";
import { EvolutionSpecies } from "@/types/pokemonDataTypes";

export interface EvolutionChainResponse {
  chain: {
    id: number;
    species: EvolutionSpecies[];
  } | null;
}

const EVOLUTION_CHAIN_QUERY = `query evolutionChain($chainId: Int!) {
  chain: evolutionchain(where: {id: {_eq: $chainId}}, limit: 1) {
    id
    species: pokemonspecies(order_by: {id: asc}) {
      id
      name
      evolves_from_species_id
      evolutions: pokemonevolutions {
        min_level
        min_happiness
        min_affection
        min_beauty
        needs_overworld_rain
        time_of_day
        turn_upside_down
        gender_id
        relative_physical_stats
        trigger: evolutiontrigger { name }
        item: item { name }
        heldItem: ItemByHeldItemId { name }
        knownMove: move { name }
        knownMoveType: type { name }
        location: location { name }
        partySpecies: PokemonspecyByPartySpeciesId { name }
        partyType: TypeByPartyTypeId { name }
        tradeSpecies: PokemonspecyByTradeSpeciesId { name }
      }
    }
  }
}`;

export const useEvolutionChain = (chainId: number | null | undefined) =>
  useQuery({
    queryKey: ["evolution-chain", chainId],
    queryFn: ({ signal }) =>
      // v1beta2 has no *_by_pk roots: fetch a 1-row list, unwrap it.
      fetchGraphQL<{ chain: NonNullable<EvolutionChainResponse["chain"]>[] }>(
        EVOLUTION_CHAIN_QUERY,
        { chainId },
        signal,
      ).then((d): EvolutionChainResponse => ({ chain: d.chain[0] ?? null })),
    enabled: typeof chainId === "number" && chainId > 0,
    staleTime: Infinity,
  });
