import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PokemonAbility } from "@/types/pokemonDataTypes";
import { formatName } from "@/lib/utils";

interface AbilitiesCardProps {
  abilities?: PokemonAbility[];
}

const formatAbilityName = (name: string) =>
  name
    .split("-")
    .map((w) => formatName(w))
    .join(" ");

export const AbilitiesCard = ({ abilities = [] }: AbilitiesCardProps) => {
  if (abilities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="font-pixel text-base md:text-lg">Abilities</h2>
        </CardHeader>
        <CardContent>
          <p className="text-base text-(--color-gb-shadow)">No abilities.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="font-pixel text-base md:text-lg">Abilities</h2>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {abilities.map((a) => {
            const effect = a.ability.abilityEffectTexts[0]?.short_effect;
            return (
              <li
                key={`${a.slot}-${a.ability.name}`}
                className="pixel-panel-flat p-3 bg-(--color-gb-off)"
              >
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-pixel text-[0.7rem] uppercase">
                    {formatAbilityName(a.ability.name)}
                  </span>
                  {a.is_hidden && (
                    <span className="font-pixel text-[0.5rem] uppercase px-2 py-0.5 border-2 border-(--color-gb-ink) bg-(--color-gb-ink) text-(--color-gb-off)">
                      Hidden
                    </span>
                  )}
                </div>
                {effect && (
                  <p className="text-base text-(--color-gb-ink)">{effect}</p>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
};
