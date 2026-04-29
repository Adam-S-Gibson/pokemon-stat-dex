import { useQuery } from "@tanstack/react-query";
import {
  ENCOUNTERS_QUERY,
  EVOLUTION_CHAIN_QUERY,
  GENERATIONS_QUERY,
  POKEMON_CORE_QUERY,
  POKEMON_LIST_QUERY,
  POKEMON_MOVES_QUERY,
  TYPE_EFFICACY_QUERY,
  fetchGraphQL,
} from "@/lib/pokeapi";
import {
  EncountersResponse,
  EvolutionChainResponse,
  PokemonCoreResponse,
  PokemonMovesResponse,
  TypeEfficacyResponse,
} from "@/types/pokemonDataTypes";

interface GenerationsResponse {
  generations: Array<{
    id: number;
    name: string;
    species: Array<{ id: number; name: string }>;
  }>;
}

interface PokemonListResponse {
  pokemonList: Array<{ id: number; name: string }>;
}

export const useGenerations = () =>
  useQuery({
    queryKey: ["generations"],
    queryFn: ({ signal }) =>
      fetchGraphQL<GenerationsResponse>(GENERATIONS_QUERY, {}, signal),
    staleTime: Infinity,
  });

export const useSpeciesList = () =>
  useQuery({
    queryKey: ["species-list"],
    queryFn: ({ signal }) =>
      fetchGraphQL<PokemonListResponse>(POKEMON_LIST_QUERY, {}, signal),
    staleTime: Infinity,
  });

export const usePokemonCore = (speciesId: number) =>
  useQuery({
    queryKey: ["pokemon-core", speciesId],
    queryFn: ({ signal }) =>
      fetchGraphQL<PokemonCoreResponse>(
        POKEMON_CORE_QUERY,
        { pokemonId: speciesId },
        signal,
      ),
    enabled: speciesId > 0,
  });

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

export const useEvolutionChain = (chainId: number | null | undefined) =>
  useQuery({
    queryKey: ["evolution-chain", chainId],
    queryFn: ({ signal }) =>
      fetchGraphQL<EvolutionChainResponse>(
        EVOLUTION_CHAIN_QUERY,
        { chainId },
        signal,
      ),
    enabled: typeof chainId === "number" && chainId > 0,
    staleTime: Infinity,
  });

export const useTypeEfficacy = () =>
  useQuery({
    queryKey: ["type-efficacy"],
    queryFn: ({ signal }) =>
      fetchGraphQL<TypeEfficacyResponse>(TYPE_EFFICACY_QUERY, {}, signal),
    staleTime: Infinity,
  });

export const useEncounters = (speciesId: number, enabled = true) =>
  useQuery({
    queryKey: ["encounters", speciesId],
    queryFn: ({ signal }) =>
      fetchGraphQL<EncountersResponse>(
        ENCOUNTERS_QUERY,
        { pokemonId: speciesId },
        signal,
      ),
    enabled: enabled && speciesId > 0,
  });
