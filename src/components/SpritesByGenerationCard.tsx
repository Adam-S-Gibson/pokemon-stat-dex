import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { GenerationSprites } from "@/types/pokemonDataTypes";
import { generationLabel } from "@/lib/generations";
import { formatName } from "@/lib/utils";

interface FormSprites {
  label: string;
  generations: GenerationSprites[];
}

interface SpritesByGenerationCardProps {
  forms: FormSprites[];
  pokemonName?: string;
  shiny?: boolean;
  onToggleShiny?: () => void;
}

const GAME_LABELS: Record<string, string> = {
  "red-blue": "Red/Blue",
  yellow: "Yellow",
  gold: "Gold",
  silver: "Silver",
  crystal: "Crystal",
  "ruby-sapphire": "Ruby/Sapphire",
  emerald: "Emerald",
  "firered-leafgreen": "FireRed/LeafGreen",
  "diamond-pearl": "Diamond/Pearl",
  platinum: "Platinum",
  "heartgold-soulsilver": "HeartGold/SoulSilver",
  "black-white": "Black/White",
  colosseum: "Colosseum",
  xd: "XD: Gale of Darkness",
  "x-y": "X/Y",
  "omegaruby-alphasapphire": "Omega Ruby/Alpha Sapphire",
  "ultra-sun-ultra-moon": "Ultra Sun/Ultra Moon",
  icons: "HOME",
  home: "Pokémon HOME",
};

const sectionLabel = (key: string, gen: number): string =>
  key === "home" ? "Pokémon HOME (3D render)" : generationLabel(gen);

const formatGameLabel = (key: string): string =>
  GAME_LABELS[key] ??
  key
    .split("-")
    .map((word) => formatName(word))
    .join(" ");

export const SpritesByGenerationCard = ({
  forms,
  pokemonName,
  shiny = false,
  onToggleShiny,
}: SpritesByGenerationCardProps) => {
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  const populated = useMemo(
    () =>
      forms
        .map((f) => ({
          ...f,
          generations: f.generations
            .map((gen) => ({
              ...gen,
              games: gen.games.filter((g) => {
                const url = shiny && g.shinyUrl ? g.shinyUrl : g.url;
                return !broken.has(url);
              }),
            }))
            .filter((gen) => gen.games.length > 0),
        }))
        .filter((f) => f.generations.length > 0),
    [forms, shiny, broken],
  );
  const [activeLabel, setActiveLabel] = useState<string | undefined>();

  const markBroken = (url: string) =>
    setBroken((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });

  if (populated.length === 0) return null;

  const active =
    populated.find((f) => f.label === activeLabel) ?? populated[0];
  const displayName = pokemonName ? formatName(pokemonName) : "Pokémon";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-pixel text-base md:text-lg">
            Sprites by Generation
          </h2>
          {onToggleShiny && (
            <button
              type="button"
              onClick={onToggleShiny}
              aria-pressed={shiny}
              className={`font-pixel text-[0.55rem] uppercase px-2 py-1 border-2 border-(--color-gb-ink) ${
                shiny
                  ? "bg-(--color-gb-ink) text-(--color-gb-off)"
                  : "bg-(--color-gb-off) text-(--color-gb-ink)"
              }`}
            >
              ✨ Shiny
            </button>
          )}
        </div>
        {populated.length > 1 && (
          <div
            role="tablist"
            aria-label="Form"
            className="flex flex-wrap gap-1 mt-3"
          >
            {populated.map((form) => {
              const selected = form.label === active.label;
              return (
                <button
                  key={form.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveLabel(form.label)}
                  className={
                    "font-pixel text-[0.65rem] uppercase tracking-wide px-3 py-1 border-2 border-(--color-gb-ink) " +
                    (selected
                      ? "bg-(--color-gb-ink) text-(--color-gb-off)"
                      : "bg-(--color-gb-off) text-(--color-gb-ink)")
                  }
                >
                  {formatName(form.label)}
                </button>
              );
            })}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {active.generations.map((gen) => (
          <section
            key={gen.generationKey}
            className="[content-visibility:auto] [contain-intrinsic-size:auto_300px]"
          >
            <h3 className="font-pixel text-[0.65rem] uppercase tracking-wide mb-3 text-(--color-gb-shadow)">
              {sectionLabel(gen.generationKey, gen.generation)}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {gen.games.map((game) => {
                const blendOutWhite = gen.generation <= 2;
                const url = shiny && game.shinyUrl ? game.shinyUrl : game.url;
                return (
                  <figure
                    key={game.gameKey}
                    className="flex flex-col items-center justify-center p-3 bg-(--color-gb-off) border-2 border-(--color-gb-ink)"
                  >
                    <img
                      src={url}
                      alt={`${displayName} ${active.label} sprite from ${formatGameLabel(game.gameKey)}`}
                      width={96}
                      height={96}
                      loading="lazy"
                      onError={() => markBroken(url)}
                      className="h-20 w-20 object-contain"
                      style={
                        blendOutWhite ? { mixBlendMode: "multiply" } : undefined
                      }
                    />
                    <figcaption className="text-sm mt-2 text-center text-(--color-gb-shadow)">
                      {formatGameLabel(game.gameKey)}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
      </CardContent>
    </Card>
  );
};
