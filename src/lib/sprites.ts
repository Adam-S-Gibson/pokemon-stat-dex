const SPRITE_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

const ANIMATED_SPRITE_MAX_ID = 649;

export const pixelSpriteUrl = (id: number, shiny = false): string => {
  if (id <= ANIMATED_SPRITE_MAX_ID) {
    const tail = shiny ? "shiny/" : "";
    return `${SPRITE_BASE}/versions/generation-v/black-white/animated/${tail}${id}.gif`;
  }
  return shiny ? `${SPRITE_BASE}/shiny/${id}.png` : `${SPRITE_BASE}/${id}.png`;
};

export const staticSpriteUrl = (id: number, shiny = false): string =>
  shiny ? `${SPRITE_BASE}/shiny/${id}.png` : `${SPRITE_BASE}/${id}.png`;
