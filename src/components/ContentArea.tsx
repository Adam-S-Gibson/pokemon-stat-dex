import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { AbilitiesCard } from "@/components/AbilitiesCard";
import { AlternativeForms } from "@/components/AlternativeForms";
import { EvolutionCard } from "@/components/EvolutionCard";
import { LazyMount } from "@/components/LazyMount";
import { NotFoundPage } from "@/components/NotFoundPage";
import { PokedexEntryCard } from "@/components/PokedexEntryCard";
import { PokemonTitleCard } from "@/components/PokemonTitleCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { SpeciesCard } from "@/components/SpeciesCard";
import { SpritesByGenerationCard } from "@/components/SpritesByGenerationCard";
import { StatsCard } from "@/components/StatsCard";
import { TypeMatchupCard } from "@/components/TypeMatchupCard";
import {
  useEncounters,
  useEvolutionChain,
  usePokemonCore,
  usePokemonMoves,
  useTypeEfficacy,
} from "@/lib/queries";
import { normalizePokemon } from "@/lib/normalize";
import { formatName } from "@/lib/utils";
import {
  VERSIONS_BY_GENERATION,
  VERSION_TO_GENERATION,
} from "@/lib/versionGroups";

const MovesCard = lazy(() =>
  import("@/components/MovesCard").then((m) => ({ default: m.MovesCard })),
);
const EncountersCard = lazy(() =>
  import("@/components/EncountersCard").then((m) => ({
    default: m.EncountersCard,
  })),
);

const PLACEHOLDER_IMAGE = "https://placehold.co/400";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const generationLabel = (gen: number): string =>
  gen >= 1 && gen <= ROMAN.length ? `Gen ${ROMAN[gen - 1]}` : `Gen ${gen}`;
const LATEST_GENERATION = 9;

const formHref = (speciesId: number, formName: string): string =>
  formName ? `/pokemon/${speciesId}/${formName}` : `/pokemon/${speciesId}`;

const CardSkeleton = ({ className = "" }: { className?: string }) => (
  <Skeleton className={`h-64 w-full ${className}`} />
);

export const ContentArea = () => {
  const { id, form: formParam } = useParams<{ id: string; form?: string }>();
  const speciesId = Number(id);
  const [shiny, setShiny] = useState(false);

  const validId = Number.isInteger(speciesId) && speciesId > 0;
  const core = usePokemonCore(validId ? speciesId : 0);
  const moves = usePokemonMoves(validId ? speciesId : 0);
  const chainId = core.data?.species?.evolution_chain_id ?? null;
  const evolution = useEvolutionChain(chainId);
  const efficacy = useTypeEfficacy();
  const encounters = useEncounters(validId ? speciesId : 0);

  const forms =
    core.data?.pokemon.forms.map(normalizePokemon) ?? [];
  const activeForm =
    (formParam
      ? forms.find((f) => f.formName === formParam)
      : forms.find((f) => f.isDefault)) ?? forms[0];
  const altForms = activeForm
    ? forms.filter((f) => f !== activeForm)
    : [];
  const pokemon = activeForm;
  const species = core.data?.species ?? null;

  const movesForForm = moves.data?.pokemon.forms.find(
    (f) => f.form_name === (pokemon?.formName ?? ""),
  );
  const moveList = movesForForm?.pokemonInfo.pokemonMoves ?? [];

  const introGen = species?.generation_id ?? null;
  const availableGenerations = useMemo(() => {
    if (introGen === null) return [];
    const gens: number[] = [];
    for (let g = introGen; g <= LATEST_GENERATION; g++) gens.push(g);
    return gens;
  }, [introGen]);

  const [selectedGen, setSelectedGen] = useState<number | null>(null);
  useEffect(() => {
    if (introGen === null) return;
    setSelectedGen((prev) => {
      if (prev === null) return LATEST_GENERATION;
      if (prev < introGen) return introGen;
      return prev;
    });
  }, [introGen]);

  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  useEffect(() => {
    if (selectedGen === null) return;
    setSelectedVersion((prev) => {
      if (prev && VERSION_TO_GENERATION[prev] === selectedGen) return prev;
      const versions = VERSIONS_BY_GENERATION[selectedGen] ?? [];
      return versions[versions.length - 1] ?? null;
    });
  }, [selectedGen]);

  useEffect(() => {
    if (!pokemon) return;
    setDocumentTitle(`${formatName(pokemon.name)} · Pokédex`);
    const flavor = species?.flavorTexts[0]?.flavor_text;
    if (flavor) {
      setMetaTag("description", flavor.replace(/\s+/g, " ").trim());
    }
  }, [pokemon, species]);

  if (!validId) return <NotFoundPage />;
  if (
    core.isSuccess &&
    (core.data.pokemon.forms.length === 0 || !core.data.species)
  ) {
    return <NotFoundPage />;
  }

  const typeNames = pokemon?.pokemonTypes.map((t) => t.pokemonType.name) ?? [];
  const titleArtwork = pokemon?.officialArtwork ?? PLACEHOLDER_IMAGE;
  const titleArtworkShiny = pokemon?.officialArtworkShiny ?? null;

  return (
    <div className="w-full max-w-5xl">
      <main className="flex flex-col md:flex-row grow gap-2">
        <div className="md:w-1/2 md:p-2">
          {pokemon ? (
            <PokemonTitleCard
              imageSrc={titleArtwork}
              shinyImageSrc={titleArtworkShiny}
              pokemonName={pokemon.name}
              formName={pokemon.formName || undefined}
              pokemonTypes={typeNames}
              shiny={shiny}
              onToggleShiny={() => setShiny((s) => !s)}
            />
          ) : (
            <Skeleton className="h-[400px] w-full" />
          )}
        </div>
        <div className="md:w-1/2 md:p-2">
          {pokemon ? <StatsCard pokemon={pokemon} /> : <CardSkeleton />}
        </div>
      </main>

      <aside className="mt-4">
        <AlternativeForms
          images={altForms.map((form) => ({
            imageUrl:
              (shiny && form.officialArtworkShiny
                ? form.officialArtworkShiny
                : form.officialArtwork) ?? PLACEHOLDER_IMAGE,
            imageAltText: form.formName || form.name,
            href: formHref(speciesId, form.formName ?? ""),
          }))}
        />
      </aside>

      <hr className="pixel-divider my-4" />

      {availableGenerations.length > 0 && selectedGen !== null && (
        <section className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-pixel text-[0.55rem] uppercase tracking-wide">
            Generation
          </span>
          <div
            role="tablist"
            aria-label="Generation"
            className="flex flex-wrap gap-2"
          >
            {availableGenerations.map((gen) => {
              const isActive = gen === selectedGen;
              return (
                <button
                  key={gen}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-pressed={isActive}
                  onClick={() => setSelectedGen(gen)}
                  className={`pixel-button text-[0.55rem]! ${
                    isActive ? "bg-(--color-gb-screen-light)" : ""
                  }`}
                >
                  {generationLabel(gen)}
                </button>
              );
            })}
          </div>
          <span className="font-pixel text-[0.5rem] uppercase text-(--color-gb-shadow) ml-auto">
            Scopes Pokédex / Moves / Encounters
          </span>
        </section>
      )}

      <section className="mt-4">
        <PokedexEntryCard species={species} generationId={selectedGen} />
      </section>

      <section className="mt-4">
        {pokemon ? (
          <SpeciesCard species={species} pokemon={pokemon} />
        ) : (
          <CardSkeleton />
        )}
      </section>

      <section className="mt-4">
        {pokemon ? (
          <AbilitiesCard abilities={pokemon.pokemonAbilities} />
        ) : (
          <CardSkeleton />
        )}
      </section>

      <section className="mt-4">
        <TypeMatchupCard
          efficacy={efficacy.data}
          defenderTypes={typeNames}
          loading={efficacy.isLoading || !pokemon}
        />
      </section>

      <section className="mt-4">
        <EvolutionCard
          species={evolution.data?.chain?.species ?? undefined}
          loading={evolution.isLoading}
          currentSpeciesId={speciesId}
          shiny={shiny}
        />
      </section>

      <section className="mt-4">
        <SpritesByGenerationCard
          forms={
            pokemon
              ? [
                  {
                    label: pokemon.formName || pokemon.name,
                    generations: pokemon.spriteGenerations,
                  },
                  ...altForms.map((form) => ({
                    label: form.formName || form.name,
                    generations: form.spriteGenerations,
                  })),
                ]
              : []
          }
          pokemonName={pokemon?.name}
          shiny={shiny}
          onToggleShiny={() => setShiny((s) => !s)}
        />
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            <MovesCard
              moves={moveList}
              loading={moves.isLoading}
              generationId={selectedGen}
              version={selectedVersion}
              onVersionChange={setSelectedVersion}
            />
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4 mb-8">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            <EncountersCard
              encounters={encounters.data?.encounters}
              loading={encounters.isLoading}
              firstGenerationId={species?.generation_id ?? null}
              generationId={selectedGen}
              version={selectedVersion}
              onVersionChange={setSelectedVersion}
            />
          </Suspense>
        </LazyMount>
      </section>
    </div>
  );
};

const setDocumentTitle = (title: string) => {
  const el = document.querySelector("title");
  if (el) el.textContent = title;
  else {
    const created = document.createElement("title");
    created.textContent = title;
    document.head.appendChild(created);
  }
};

const setMetaTag = (name: string, content: string) => {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.name = name;
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
};
