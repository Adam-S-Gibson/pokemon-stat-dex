# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `pnpm dev` — Vite dev server.
- `pnpm build` — type-check (`tsc`) then Vite production build to `dist/`.
- `pnpm lint` — ESLint over `ts,tsx` with `--max-warnings 0 --fix`.
- `pnpm preview` — preview built output.
- `pnpm deploy` — publish `dist/` to GitHub Pages (`gh-pages -d dist`).

Package manager is pnpm (see `pnpm-lock.yaml`). No test suite is configured.

## Architecture

Single-page React 19 + TypeScript + Vite app that renders Pokémon stats fetched from the PokeAPI GraphQL beta endpoint. Styled with Tailwind + shadcn/ui primitives (Radix + cmdk).

State flow:
- `src/App.tsx` owns the two pieces of global state (`currentPokemon`, `max`) and exposes them through `PokemonContext` (`src/Providers/PokemonProvider.tsx`). There is no router, no data-fetching library, no Redux.
- `src/components/AppContainer.tsx` (`Main`) lays out `NavigationBar` + `ContentArea`.
- `src/components/NavigationBar.tsx` — prev/next buttons + logo reset to id 1, renders `SearchBar`.
- `src/components/SearchBar.tsx` — shadcn `Popover` + `Command` combobox; fetches the full Pokémon list keyed on `max`.
- `src/components/ContentArea.tsx` — data-fetch component: re-fetches on every `currentPokemon` change, normalises response to the `Pokemon` shape, feeds `PokemonTitleCard`, `StatsCard`, `AlternativeForms`.
- Pokémon are keyed by `pokemon_species_id` (not `id`), because alternative forms share a species id but have distinct `id`s.

GraphQL access is centralised in `src/lib/pokeapi.ts` (endpoint URL, `fetchGraphQL<T>()`, query strings).

Types live in `src/types/pokemonDataTypes.ts`. `Pokemon` is the normalised shape consumed by components (with `officialArtwork: string | null` flattened from the raw sprite JSON). `PokemonForm` / `PokemonResponse` model the raw GraphQL shape.

## Conventions

- Path alias `@/*` → `src/*` (configured in both `tsconfig.json` and `vite.config.ts`). Always import via `@/…`, not relative paths.
- shadcn/ui is configured via `components.json` (style `default`, base color `slate`, CSS variables on). New shadcn components land under `src/components/ui/`.
- `vite.config.ts` sets `base: "./"` so the built bundle works from the GitHub Pages subpath — don't change this without also updating the deploy target.
- ESLint runs with `--max-warnings 0`; lint cannot be yellow. The `--fix` in the script will rewrite files on run.
