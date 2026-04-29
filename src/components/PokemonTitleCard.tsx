import { Card } from "@/components/ui/card";
import { TypeChip } from "@/components/TypeChip";
import { formatName } from "@/lib/utils";

interface TitleCardProps {
  imageSrc?: string;
  shinyImageSrc?: string | null;
  pokemonName?: string;
  formName?: string;
  pokemonTypes?: string[];
  shiny?: boolean;
  onToggleShiny?: () => void;
}

const EMPTY_TYPES: readonly string[] = [];

const formatFormSuffix = (form: string): string =>
  form
    .split("-")
    .map((part) => formatName(part))
    .join(" ");

export const PokemonTitleCard = ({
  imageSrc,
  shinyImageSrc,
  pokemonName,
  formName,
  pokemonTypes = EMPTY_TYPES as string[],
  shiny = false,
  onToggleShiny,
}: TitleCardProps) => {
  if (!pokemonName) {
    return (
      <Card className="h-full flex items-center justify-center p-6">
        <p className="text-lg">No Pokémon data available.</p>
      </Card>
    );
  }

  const baseName = formatName(pokemonName);
  const displayName = formName
    ? `${baseName} · ${formatFormSuffix(formName)}`
    : baseName;
  const displaySrc = shiny && shinyImageSrc ? shinyImageSrc : imageSrc;

  return (
    <Card className="h-full flex flex-col items-center justify-center p-6">
      <div className="w-3/4 aspect-square flex items-center justify-center bg-(--color-gb-screen-light) border-2 border-(--color-gb-ink) relative">
        <img
          alt={displayName}
          className="object-contain w-full h-full p-4"
          src={displaySrc}
          fetchPriority="high"
          loading="eager"
          decoding="async"
        />
        {onToggleShiny && shinyImageSrc && (
          <button
            type="button"
            onClick={onToggleShiny}
            aria-pressed={shiny}
            className={`absolute top-2 right-2 font-pixel text-[0.55rem] uppercase px-2 py-1 border-2 border-(--color-gb-ink) ${
              shiny
                ? "bg-(--color-gb-ink) text-(--color-gb-off)"
                : "bg-(--color-gb-off) text-(--color-gb-ink)"
            }`}
          >
            ✨ Shiny
          </button>
        )}
      </div>
      <h1 className="font-pixel text-base md:text-lg mt-6 text-center">
        {displayName}
      </h1>
      <div className="flex flex-wrap justify-center gap-2 p-2">
        {pokemonTypes.map((type) => (
          <TypeChip key={type} type={type} size="md" />
        ))}
      </div>
    </Card>
  );
};
