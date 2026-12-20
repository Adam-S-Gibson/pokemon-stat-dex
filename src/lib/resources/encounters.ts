import { useQuery } from "@tanstack/react-query";
import { fetchGraphQL } from "@/lib/pokeapi";
import { EncounterRecord } from "@/types/pokemonDataTypes";

export interface EncountersResponse {
  encounters: EncounterRecord[];
}

const ENCOUNTERS_QUERY = `query encounters($pokemonId: Int!) {
  encounters: encounter(
    where: { pokemon: { pokemon_species_id: { _eq: $pokemonId } } }
    order_by: [{version_id: asc}, {location_area_id: asc}]
    limit: 500
  ) {
    min_level
    max_level
    version: version { name }
    locationArea: locationarea {
      name
      location: location { name }
    }
    slot: encounterslot {
      rarity
      encounterMethod: encountermethod { name }
    }
  }
}`;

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
