import { useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SpeciesData, Pokemon } from "@/types/pokemonDataTypes";
import { cryUrl } from "@/lib/cries";
import { formatName } from "@/lib/utils";

interface SpeciesCardProps {
  species?: SpeciesData | null;
  pokemon?: Pokemon;
}

const decimetresToDisplay = (dm: number) => {
  const m = dm / 10;
  const ft = m * 3.28084;
  const feet = Math.floor(ft);
  const inches = Math.round((ft - feet) * 12);
  return `${m.toFixed(1)} m (${feet}′${inches.toString().padStart(2, "0")}″)`;
};

const hectogramsToDisplay = (hg: number) => {
  const kg = hg / 10;
  const lb = kg * 2.20462;
  return `${kg.toFixed(1)} kg (${lb.toFixed(1)} lb)`;
};

const genderRatio = (genderRate: number) => {
  if (genderRate === -1) return "Genderless";
  const femalePct = (genderRate / 8) * 100;
  const malePct = 100 - femalePct;
  return `♂ ${malePct.toFixed(1)}% / ♀ ${femalePct.toFixed(1)}%`;
};

const formatGrowthRate = (name: string) =>
  name
    .split("-")
    .map((w) => formatName(w))
    .join(" ");

export const SpeciesCard = ({ species, pokemon }: SpeciesCardProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (!species || !pokemon) {
    return (
      <Card>
        <CardHeader>
          <h2 className="font-pixel text-base md:text-lg">Species</h2>
        </CardHeader>
        <CardContent>
          <p className="text-base text-(--color-gb-shadow)">Loading…</p>
        </CardContent>
      </Card>
    );
  }

  const genus = species.names[0]?.genus;
  const eggGroups = species.eggGroups
    .map((g) => formatName(g.eggGroup.name))
    .join(", ");
  const tags: string[] = [];
  if (species.is_baby) tags.push("Baby");
  if (species.is_legendary) tags.push("Legendary");
  if (species.is_mythical) tags.push("Mythical");

  const playCry = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(cryUrl(species.id));
      audioRef.current.volume = 0.4;
    }
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };

  const rows: Array<{ label: string; value: string }> = [
    { label: "Height", value: decimetresToDisplay(pokemon.height) },
    { label: "Weight", value: hectogramsToDisplay(pokemon.weight) },
    { label: "Gender", value: genderRatio(species.gender_rate) },
    {
      label: "Capture Rate",
      value:
        species.capture_rate !== null ? `${species.capture_rate}/255` : "—",
    },
    {
      label: "Base Happiness",
      value:
        species.base_happiness !== null
          ? String(species.base_happiness)
          : "—",
    },
    {
      label: "Growth Rate",
      value: species.growthRate
        ? formatGrowthRate(species.growthRate.name)
        : "—",
    },
    { label: "Egg Groups", value: eggGroups || "—" },
    {
      label: "Hatch Cycles",
      value:
        species.hatch_counter !== null ? String(species.hatch_counter) : "—",
    },
    {
      label: "Base XP",
      value:
        pokemon.baseExperience !== null ? String(pokemon.baseExperience) : "—",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-pixel text-base md:text-lg">
            {genus ?? "Pokémon"}
          </h2>
          <button
            type="button"
            onClick={playCry}
            className="pixel-button text-[0.6rem]!"
            aria-label="Play cry"
          >
            ♪ Cry
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex gap-2 mt-2">
            {tags.map((t) => (
              <span
                key={t}
                className="font-pixel text-[0.55rem] uppercase px-2 py-0.5 border-2 border-(--color-gb-ink) bg-(--color-gb-screen-light)"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 text-base">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="font-pixel text-[0.55rem] uppercase tracking-wide text-(--color-gb-shadow)">
                {label}
              </dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
};
