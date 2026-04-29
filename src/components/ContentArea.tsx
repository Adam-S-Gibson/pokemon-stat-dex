import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { AlternativeForms } from "@/components/AlternativeForms";
import { LazyMount } from "@/components/LazyMount";
import { NotFoundPage } from "@/components/NotFoundPage";
import { PokemonTitleCard } from "@/components/PokemonTitleCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatsCard } from "@/components/StatsCard";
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

const AbilitiesCard = lazy(() =>
  import("@/components/AbilitiesCard").then((m) => ({
    default: m.AbilitiesCard,
  })),
);
const EvolutionCard = lazy(() =>
  import("@/components/EvolutionCard").then((m) => ({
    default: m.EvolutionCard,
  })),
);
const PokedexEntryCard = lazy(() =>
  import("@/components/PokedexEntryCard").then((m) => ({
    default: m.PokedexEntryCard,
  })),
);
const SpeciesCard = lazy(() =>
  import("@/components/SpeciesCard").then((m) => ({ default: m.SpeciesCard })),
);
const SpritesByGenerationCard = lazy(() =>
  import("@/components/SpritesByGenerationCard").then((m) => ({
    default: m.SpritesByGenerationCard,
  })),
);
const TypeMatchupCard = lazy(() =>
  import("@/components/TypeMatchupCard").then((m) => ({
    default: m.TypeMatchupCard,
  })),
);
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

  const forms = core.data?.pokemon.forms.map(normalizePokemon) ?? [];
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

  const [genOverride, setGenOverride] = useState<number | null>(null);
  const [versionOverride, setVersionOverride] = useState<string | null>(null);

  const selectedGen: number | null =
    introGen === null
      ? null
      : genOverride === null
        ? LATEST_GENERATION
        : Math.max(genOverride, introGen);

  const selectedVersion: string | null = (() => {
    if (selectedGen === null) return null;
    if (
      versionOverride &&
      VERSION_TO_GENERATION[versionOverride] === selectedGen
    ) {
      return versionOverride;
    }
    const versions = VERSIONS_BY_GENERATION[selectedGen] ?? [];
    return versions[versions.length - 1] ?? null;
  })();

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
    <div className="w-full max-w-5xl px-3 sm:px-4">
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
                  onClick={() => setGenOverride(gen)}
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
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            <PokedexEntryCard species={species} generationId={selectedGen} />
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            {pokemon ? (
              <SpeciesCard species={species} pokemon={pokemon} />
            ) : (
              <CardSkeleton />
            )}
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            {pokemon ? (
              <AbilitiesCard abilities={pokemon.pokemonAbilities} />
            ) : (
              <CardSkeleton />
            )}
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            <TypeMatchupCard
              efficacy={efficacy.data}
              defenderTypes={typeNames}
              loading={efficacy.isLoading || !pokemon}
            />
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            <EvolutionCard
              species={evolution.data?.chain?.species ?? undefined}
              loading={evolution.isLoading}
              currentSpeciesId={speciesId}
              shiny={shiny}
            />
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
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
          </Suspense>
        </LazyMount>
      </section>

      <section className="mt-4">
        <LazyMount fallback={<CardSkeleton />}>
          <Suspense fallback={<CardSkeleton />}>
            <MovesCard
              moves={moveList}
              loading={moves.isLoading}
              generationId={selectedGen}
              version={selectedVersion}
              onVersionChange={setVersionOverride}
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
              onVersionChange={setVersionOverride}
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
