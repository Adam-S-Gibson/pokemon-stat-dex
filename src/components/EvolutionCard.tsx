import { Link } from "react-router";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EvolutionNode, buildEvolutionTree } from "@/lib/evolution";
import { useEvolutionChain } from "@/lib/resources/evolutionChain";
import { pixelSpriteUrl } from "@/lib/sprites";
import { formatName } from "@/lib/utils";

interface EvolutionCardProps {
  chainId: number | null;
  currentSpeciesId?: number;
  shiny?: boolean;
}

const Node = ({
  node,
  currentSpeciesId,
  shiny,
}: {
  node: EvolutionNode;
  currentSpeciesId?: number;
  shiny?: boolean;
}) => {
  const isCurrent = node.id === currentSpeciesId;
  const body = (
    <>
      <img
        src={pixelSpriteUrl(node.id, shiny)}
        alt={formatName(node.name)}
        width={96}
        height={96}
        loading="lazy"
        className="h-20 w-20 object-contain"
      />
      <span className="font-pixel text-[0.5rem] mt-1 text-(--color-gb-shadow)">
        #{String(node.id).padStart(4, "0")}
      </span>
      <span className="text-base">{formatName(node.name)}</span>
    </>
  );
  return (
    <Link
      to={`/pokemon/${node.id}`}
      className={`flex flex-col items-center p-2 border-2 border-(--color-gb-ink) transition-transform hover:-translate-y-1 ${
        isCurrent ? "bg-(--color-gb-screen-light)" : "bg-(--color-gb-off)"
      }`}
    >
      {body}
    </Link>
  );
};

const Branch = ({
  node,
  currentSpeciesId,
  shiny,
}: {
  node: EvolutionNode;
  currentSpeciesId?: number;
  shiny?: boolean;
}) => (
  <div className="flex items-center gap-3 md:gap-4">
    <Node node={node} currentSpeciesId={currentSpeciesId} shiny={shiny} />
    {node.children.length > 0 && (
      <div className="flex flex-col gap-3">
        {node.children.map((child) => (
          <div key={child.id} className="flex items-center gap-3 md:gap-4">
            <div className="flex flex-col items-center text-center">
              <span className="font-pixel text-[0.5rem] uppercase text-(--color-gb-shadow) whitespace-normal max-w-32">
                {child.triggerFromParent}
              </span>
              <span className="text-base leading-none">→</span>
            </div>
            <Branch
              node={child}
              currentSpeciesId={currentSpeciesId}
              shiny={shiny}
            />
          </div>
        ))}
      </div>
    )}
  </div>
);

export const EvolutionCard = ({
  chainId,
  currentSpeciesId,
  shiny,
}: EvolutionCardProps) => {
  const chainQuery = useEvolutionChain(chainId);
  const loading = chainQuery.isLoading;
  const species = chainQuery.data?.chain?.species;
  const trees = species ? buildEvolutionTree(species) : [];
  const hasEvolutions = trees.some(
    (t) => t.children.length > 0 || trees.length > 1,
  );

  return (
    <Card>
      <CardHeader>
        <h2 className="font-pixel text-base md:text-lg">Evolution Chain</h2>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-base text-(--color-gb-shadow)">Loading…</p>
        ) : !hasEvolutions ? (
          <p className="text-base text-(--color-gb-shadow)">
            This Pokémon does not evolve.
          </p>
        ) : (
          <div className="overflow-x-auto py-2">
            <div className="flex flex-col gap-4 w-fit mx-auto">
              {trees.map((tree) => (
                <Branch
                  key={tree.id}
                  node={tree}
                  currentSpeciesId={currentSpeciesId}
                  shiny={shiny}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
