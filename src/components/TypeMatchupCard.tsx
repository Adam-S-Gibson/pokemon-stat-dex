import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TypeChip } from "@/components/TypeChip";
import { useTypeEfficacy } from "@/lib/resources/typeEfficacy";
import {
  BUCKET_ORDER,
  computeDefenseMatchups,
  groupMatchups,
} from "@/lib/typeEfficacy";

interface TypeMatchupCardProps {
  defenderTypes: string[];
}

const BUCKET_DESCRIPTIONS: Record<string, string> = {
  "4×": "4× damage from",
  "2×": "2× damage from",
  "½×": "½× damage from",
  "¼×": "¼× damage from",
  "0×": "Immune to",
};

export const TypeMatchupCard = ({
  defenderTypes,
}: TypeMatchupCardProps) => {
  const efficacyQuery = useTypeEfficacy();
  const loading = efficacyQuery.isLoading || defenderTypes.length === 0;
  const matchups = computeDefenseMatchups(efficacyQuery.data, defenderTypes);
  const grouped = groupMatchups(matchups);

  return (
    <Card>
      <CardHeader>
        <h2 className="font-pixel text-base md:text-lg">Type Matchups</h2>
        <p className="text-sm text-(--color-gb-shadow) mt-1">
          Damage taken as a defender.
        </p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-base text-(--color-gb-shadow)">Loading…</p>
        ) : matchups.length === 0 ? (
          <p className="text-base text-(--color-gb-shadow)">
            No notable weaknesses or resistances.
          </p>
        ) : (
          <div className="space-y-4">
            {BUCKET_ORDER.filter((b) => grouped[b]?.length).map((bucket) => (
              <div key={bucket}>
                <div className="font-pixel text-[0.6rem] uppercase tracking-wide mb-2 text-(--color-gb-shadow)">
                  {BUCKET_DESCRIPTIONS[bucket] ?? bucket}
                </div>
                <div className="flex flex-wrap gap-2">
                  {grouped[bucket].map((t) => (
                    <TypeChip key={t} type={t} size="md" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
