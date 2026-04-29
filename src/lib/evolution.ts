import { EvolutionDetail, EvolutionSpecies } from "@/types/pokemonDataTypes";
import { formatName } from "@/lib/utils";

export interface EvolutionNode {
  id: number;
  name: string;
  triggerFromParent: string | null;
  children: EvolutionNode[];
}

export const buildEvolutionTree = (
  species: EvolutionSpecies[],
): EvolutionNode[] => {
  const bySpecies = new Map<number, EvolutionSpecies>();
  species.forEach((s) => bySpecies.set(s.id, s));

  const makeNode = (s: EvolutionSpecies, parentId: number | null): EvolutionNode => {
    const triggerFromParent =
      parentId === null
        ? null
        : formatEvolutionTrigger(s.evolutions[0] ?? null);
    const children = species
      .filter((child) => child.evolves_from_species_id === s.id)
      .map((child) => makeNode(child, s.id));
    return {
      id: s.id,
      name: s.name,
      triggerFromParent,
      children,
    };
  };

  return species
    .filter((s) => s.evolves_from_species_id === null)
    .map((s) => makeNode(s, null));
};

const TIME_OF_DAY: Record<string, string> = {
  day: "Day",
  night: "Night",
  dusk: "Dusk",
};

export const formatEvolutionTrigger = (
  detail: EvolutionDetail | null,
): string => {
  if (!detail) return "Evolves";
  const parts: string[] = [];
  const trigger = detail.trigger?.name;

  if (trigger === "level-up") {
    if (detail.min_level !== null) parts.push(`Lv ${detail.min_level}`);
    else parts.push("Level up");
  } else if (trigger === "use-item" && detail.item) {
    parts.push(formatItem(detail.item.name));
  } else if (trigger === "trade") {
    parts.push("Trade");
    if (detail.heldItem) parts.push(`holding ${formatItem(detail.heldItem.name)}`);
    if (detail.tradeSpecies) parts.push(`for ${formatName(detail.tradeSpecies.name)}`);
  } else if (trigger === "shed") {
    parts.push("Level 20 (Shed)");
  } else if (trigger) {
    parts.push(
      trigger
        .split("-")
        .map((w) => formatName(w))
        .join(" "),
    );
  }

  if (detail.min_happiness !== null) parts.push("high friendship");
  if (detail.min_affection !== null) parts.push("high affection");
  if (detail.min_beauty !== null) parts.push("high beauty");
  if (detail.needs_overworld_rain) parts.push("in rain");
  if (detail.time_of_day) {
    const tod = TIME_OF_DAY[detail.time_of_day];
    if (tod) parts.push(tod);
  }
  if (detail.location) parts.push(`at ${formatName(detail.location.name)}`);
  if (detail.knownMove) parts.push(`knowing ${formatName(detail.knownMove.name)}`);
  if (detail.knownMoveType)
    parts.push(`${formatName(detail.knownMoveType.name)}-type move`);
  if (detail.partySpecies)
    parts.push(`w/ ${formatName(detail.partySpecies.name)} in party`);
  if (detail.partyType)
    parts.push(`w/ ${formatName(detail.partyType.name)}-type in party`);
  if (detail.gender_id === 1) parts.push("female");
  if (detail.gender_id === 2) parts.push("male");
  if (detail.relative_physical_stats === 1) parts.push("Atk > Def");
  if (detail.relative_physical_stats === -1) parts.push("Def > Atk");
  if (detail.relative_physical_stats === 0) parts.push("Atk = Def");
  if (detail.turn_upside_down) parts.push("device upside-down");

  return parts.join(", ") || "Evolves";
};

const formatItem = (name: string) =>
  name
    .split("-")
    .map((w) => formatName(w))
    .join(" ");
