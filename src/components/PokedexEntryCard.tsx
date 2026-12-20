import { useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SpeciesData } from "@/types/pokemonDataTypes";
import { useVersionSelector } from "@/lib/useVersionSelector";
import { formatName } from "@/lib/utils";

interface PokedexEntryCardProps {
  species?: SpeciesData | null;
}

const cleanFlavor = (text: string) =>
  text.replace(/\f/g, " ").replace(/\n/g, " ").replace(/\s+/g, " ").trim();

interface MergedEntry {
  text: string;
  versions: string[];
}

export const PokedexEntryCard = ({
  species,
}: PokedexEntryCardProps) => {
  const { gen: generationId } = useVersionSelector();
  const entries = useMemo<MergedEntry[]>(() => {
    if (!species || generationId === null) return [];
    const matches = species.flavorTexts.filter(
      (f) => f.version?.versionGroup?.generation_id === generationId,
    );
    const byText = new Map<string, MergedEntry>();
    for (const f of matches) {
      const text = cleanFlavor(f.flavor_text);
      const versionName = f.version?.name ?? "";
      const existing = byText.get(text);
      if (existing) {
        if (versionName && !existing.versions.includes(versionName)) {
          existing.versions.push(versionName);
        }
      } else {
        byText.set(text, {
          text,
          versions: versionName ? [versionName] : [],
        });
      }
    }
    return Array.from(byText.values());
  }, [species, generationId]);

  return (
    <Card>
      <CardHeader>
        <h2 className="font-pixel text-base md:text-lg">Pokédex Entries</h2>
      </CardHeader>
      <CardContent>
        {!species ? (
          <p className="text-base text-(--color-gb-shadow)">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-base text-(--color-gb-shadow)">
            No Pokédex entry recorded for this generation.
          </p>
        ) : (
          <ul className="flex flex-col">
            {entries.map((entry, idx) => (
              <li key={entry.text} className="flex flex-col gap-1">
                {idx > 0 && <hr className="pixel-divider my-4" />}
                <p className="text-base leading-relaxed italic">
                  &ldquo;{entry.text}&rdquo;
                </p>
                {entry.versions.length > 0 && (
                  <span className="font-pixel text-[0.55rem] uppercase tracking-wide text-(--color-gb-shadow)">
                    {entry.versions
                      .map((v) => `Pokémon ${formatName(v)}`)
                      .join(" · ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
