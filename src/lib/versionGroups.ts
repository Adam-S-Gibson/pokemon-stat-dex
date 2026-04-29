export const VERSIONS_BY_GENERATION: Record<number, string[]> = {
  1: ["red", "blue", "yellow"],
  2: ["gold", "silver", "crystal"],
  3: ["ruby", "sapphire", "emerald", "firered", "leafgreen"],
  4: ["diamond", "pearl", "platinum", "heartgold", "soulsilver"],
  5: ["black", "white", "black-2", "white-2"],
  6: ["x", "y", "omega-ruby", "alpha-sapphire"],
  7: [
    "sun",
    "moon",
    "ultra-sun",
    "ultra-moon",
    "lets-go-pikachu",
    "lets-go-eevee",
  ],
  8: [
    "sword",
    "shield",
    "brilliant-diamond",
    "shining-pearl",
    "legends-arceus",
  ],
  9: ["scarlet", "violet"],
};

export const VERSION_GROUP_TO_VERSIONS: Record<string, string[]> = {
  "red-blue": ["red", "blue"],
  yellow: ["yellow"],
  "gold-silver": ["gold", "silver"],
  crystal: ["crystal"],
  "ruby-sapphire": ["ruby", "sapphire"],
  emerald: ["emerald"],
  "firered-leafgreen": ["firered", "leafgreen"],
  "diamond-pearl": ["diamond", "pearl"],
  platinum: ["platinum"],
  "heartgold-soulsilver": ["heartgold", "soulsilver"],
  "black-white": ["black", "white"],
  "black-2-white-2": ["black-2", "white-2"],
  colosseum: [],
  xd: [],
  "x-y": ["x", "y"],
  "omega-ruby-alpha-sapphire": ["omega-ruby", "alpha-sapphire"],
  "sun-moon": ["sun", "moon"],
  "ultra-sun-ultra-moon": ["ultra-sun", "ultra-moon"],
  "lets-go-pikachu-lets-go-eevee": ["lets-go-pikachu", "lets-go-eevee"],
  "sword-shield": ["sword", "shield"],
  "brilliant-diamond-and-shining-pearl": [
    "brilliant-diamond",
    "shining-pearl",
  ],
  "legends-arceus": ["legends-arceus"],
  "scarlet-violet": ["scarlet", "violet"],
};

export const VERSION_TO_GROUP: Record<string, string> = (() => {
  const out: Record<string, string> = {};
  for (const [group, versions] of Object.entries(VERSION_GROUP_TO_VERSIONS)) {
    for (const v of versions) out[v] = group;
  }
  return out;
})();

export const VERSION_TO_GENERATION: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  for (const [gen, versions] of Object.entries(VERSIONS_BY_GENERATION)) {
    for (const v of versions) out[v] = Number(gen);
  }
  return out;
})();
