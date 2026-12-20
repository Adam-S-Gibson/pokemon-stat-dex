import { useMemo } from "react";
import { usePokemonCore } from "@/lib/resources/pokemonCore";
import { normalizePokemon } from "@/lib/normalize";
import { Pokemon, SpeciesData } from "@/types/pokemonDataTypes";

export type PokemonDetailStatus =
  | "invalid"
  | "loading"
  | "ready"
  | "not-found"
  | "error";

export interface PokemonDetail {
  speciesId: number;
  activeForm: Pokemon | null;
  altForms: Pokemon[];
  species: SpeciesData | null;
  evolutionChainId: number | null;
  status: PokemonDetailStatus;
  error: Error | null;
}

const pickActiveForm = (
  forms: Pokemon[],
  formParam: string | undefined,
): Pokemon | null => {
  if (forms.length === 0) return null;
  if (formParam) {
    const match = forms.find((f) => f.formName === formParam);
    if (match) return match;
  }
  return forms.find((f) => f.isDefault) ?? forms[0];
};

export const usePokemonDetail = (
  speciesId: number,
  formParam?: string,
): PokemonDetail => {
  const validId = Number.isInteger(speciesId) && speciesId > 0;
  const core = usePokemonCore(validId ? speciesId : 0);

  return useMemo<PokemonDetail>(() => {
    if (!validId) {
      return {
        speciesId,
        activeForm: null,
        altForms: [],
        species: null,
        evolutionChainId: null,
        status: "invalid",
        error: null,
      };
    }

    if (core.isError) {
      return {
        speciesId,
        activeForm: null,
        altForms: [],
        species: null,
        evolutionChainId: null,
        status: "error",
        error: core.error as Error,
      };
    }

    if (!core.data) {
      return {
        speciesId,
        activeForm: null,
        altForms: [],
        species: null,
        evolutionChainId: null,
        status: "loading",
        error: null,
      };
    }

    const forms = core.data.pokemon.forms.map(normalizePokemon);
    const species = core.data.species;

    if (forms.length === 0 || !species) {
      return {
        speciesId,
        activeForm: null,
        altForms: [],
        species: null,
        evolutionChainId: null,
        status: "not-found",
        error: null,
      };
    }

    const activeForm = pickActiveForm(forms, formParam);
    const altForms = activeForm
      ? forms.filter((f) => f !== activeForm)
      : [];

    return {
      speciesId,
      activeForm,
      altForms,
      species,
      evolutionChainId: species.evolution_chain_id ?? null,
      status: "ready",
      error: null,
    };
  }, [validId, speciesId, formParam, core.data, core.isError, core.error]);
};
