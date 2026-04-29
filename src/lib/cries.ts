const CRY_BASE =
  "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon";

export const cryUrl = (pokemonId: number, variant: "latest" | "legacy" = "latest") =>
  `${CRY_BASE}/${variant}/${pokemonId}.ogg`;
