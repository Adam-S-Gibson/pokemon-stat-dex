import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useGenerations } from "@/lib/resources/generations";
import { generationLabel } from "@/lib/generations";
import { pixelSpriteUrl } from "@/lib/sprites";
import { formatName } from "@/lib/utils";

const padId = (id: number) => String(id).padStart(4, "0");

export const HomePage = () => {
  const { data, isLoading, isError, error, refetch } = useGenerations();
  const generations = useMemo(() => data?.generations ?? [], [data]);
  const [selectedGen, setSelectedGen] = useState<number>(1);
  const [filter, setFilter] = useState("");
  const deferredFilter = useDeferredValue(filter);

  const currentSpecies = useMemo(() => {
    const all = generations.find((g) => g.id === selectedGen)?.species ?? [];
    const q = deferredFilter.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (s) => s.name.includes(q) || String(s.id).padStart(4, "0").includes(q),
    );
  }, [generations, selectedGen, deferredFilter]);

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const schedule =
      w.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = w.cancelIdleCallback ?? window.clearTimeout;
    const id = schedule(() => {
      void import("@/components/SearchBar");
    });
    return () => cancel(id as number);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4">
      <header className="w-full max-w-6xl mb-8 text-center">
        <h1 className="font-pixel text-xl md:text-3xl leading-tight">
          National
          <br className="md:hidden" /> Pokédex
        </h1>
        <p className="mt-3 text-lg text-(--color-gb-shadow)">
          Pick a generation, choose a Pokémon.
        </p>
      </header>

      {isError && (
        <div className="pixel-panel-flat p-4 mb-6 max-w-md text-center">
          <p className="mb-3">Failed to load: {(error as Error)?.message}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="pixel-button"
          >
            Retry
          </button>
        </div>
      )}

      <nav
        aria-label="Generations"
        className="w-full max-w-6xl flex flex-wrap justify-center gap-3 mb-4"
      >
        {generations.map((gen) => {
          const isActive = gen.id === selectedGen;
          return (
            <button
              key={gen.id}
              type="button"
              onClick={() => setSelectedGen(gen.id)}
              aria-pressed={isActive}
              className="pixel-button"
            >
              {generationLabel(gen.id)}
            </button>
          );
        })}
      </nav>

      <div className="w-full max-w-md mb-8">
        <label htmlFor="pokemon-filter" className="sr-only">
          Filter Pokémon
        </label>
        <input
          id="pokemon-filter"
          type="search"
          placeholder="Filter Pokémon..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="pixel-panel-flat w-full bg-(--color-gb-off) px-3 py-2 text-lg text-(--color-gb-ink) placeholder:text-(--color-gb-shadow) outline-none focus:shadow-[4px_4px_0_var(--color-gb-ink)]"
        />
      </div>

      {isLoading && (
        <p className="font-pixel text-xs text-(--color-gb-shadow) mb-8">
          Loading Pokédex…
        </p>
      )}

      {!isLoading && currentSpecies.length === 0 && filter.trim() !== "" && (
        <p className="font-pixel text-xs text-(--color-gb-shadow) mb-8">
          No Pokémon match &quot;{filter}&quot;.
        </p>
      )}

      <section
        aria-label={`Generation ${selectedGen} Pokémon`}
        className="w-full max-w-6xl grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3"
      >
        {currentSpecies.map((species) => (
          <Link
            key={species.id}
            to={`/pokemon/${species.id}`}
            className="pixel-panel-flat group flex flex-col items-center p-2 transition-transform duration-200 hover:-translate-y-1 hover:scale-110 hover:shadow-[4px_4px_0_var(--color-gb-ink)] hover:z-10 focus:outline-none focus:ring-2 focus:ring-(--color-gb-ink)"
          >
            <img
              src={pixelSpriteUrl(species.id)}
              alt={formatName(species.name)}
              width={96}
              height={96}
              loading="lazy"
              className="h-20 w-20 object-contain"
            />
            <span className="font-pixel text-[0.55rem] mt-1 text-(--color-gb-shadow)">
              #{padId(species.id)}
            </span>
            <span className="text-base text-(--color-gb-ink) truncate max-w-full">
              {formatName(species.name)}
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
};
