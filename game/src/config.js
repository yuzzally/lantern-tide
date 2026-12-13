// Lantern Tide data: the fish of Lantern Cove, the tackle shop, and the shape of a day.
// Every name, price and colour here is invented for this game.

export const VIEW = { w: 1280, h: 720 };
export const WATER_Y = 438;          // where the lagoon surface sits on screen
export const PIER = { x: 118, deckY: 402, rodTipX: 252, rodTipY: 268 };
export const DAY_SECONDS = 210;      // one dusk of fishing, sun sliding to the hills
export const GOAL_COINS = 320;       // what Mina owes the lantern guild by dark

// zone: 0 = reed shallows (near), 1 = open lagoon, 2 = the deep lantern glow (far).
// pull: how hard it fights on the reel. sparkle: how strongly the golden lure calls it.
export const FISH = [
  { id: "sprat",   name: "Copper Sprat",   zone: 0, rarity: "common",   kg: [0.2, 0.7],  coins: 6,   pull: 0.55, body: "#e08a4c", belly: "#ffd9a8", fin: "#b45f2e", pattern: "plain" },
  { id: "perch",   name: "Reed Perch",     zone: 0, rarity: "common",   kg: [0.4, 1.4],  coins: 11,  pull: 0.75, body: "#7fae56", belly: "#e6f0b8", fin: "#4e7a34", pattern: "bars" },
  { id: "minnow",  name: "Glass Minnow",   zone: 0, rarity: "uncommon", kg: [0.1, 0.4],  coins: 18,  pull: 0.45, body: "#bfe6ef", belly: "#ffffff", fin: "#7fc4d8", pattern: "shine" },
  { id: "bream",   name: "Ember Bream",    zone: 1, rarity: "common",   kg: [0.8, 2.6],  coins: 22,  pull: 1.0,  body: "#c96f4a", belly: "#f4c98b", fin: "#8f4426", pattern: "scales" },
  { id: "trout",   name: "Dusk Trout",     zone: 1, rarity: "uncommon", kg: [0.9, 3.2],  coins: 38,  pull: 1.25, body: "#5d7fa8", belly: "#f2d7c9", fin: "#3c5878", pattern: "spots" },
  { id: "pike",    name: "Lantern Pike",   zone: 1, rarity: "rare",     kg: [1.8, 5.5],  coins: 74,  pull: 1.7,  body: "#4f8f6d", belly: "#d9edc0", fin: "#2f6447", pattern: "bars" },
  { id: "eel",     name: "Velvet Eel",     zone: 2, rarity: "uncommon", kg: [1.2, 4.0],  coins: 56,  pull: 1.5,  body: "#5a4a7a", belly: "#b8a6d9", fin: "#3a2f55", pattern: "eel" },
  { id: "koi",     name: "Moon Koi",       zone: 2, rarity: "rare",     kg: [2.0, 6.0],  coins: 130, pull: 1.9,  body: "#f2ede2", belly: "#ffffff", fin: "#d8cfba", pattern: "koi" },
  { id: "sturgeon",name: "Old Bell Sturgeon", zone: 2, rarity: "rare",  kg: [4.5, 11.0], coins: 165, pull: 2.3,  body: "#6d7b8c", belly: "#c3cedb", fin: "#48566a", pattern: "plates" },
  { id: "aurora",  name: "Aurora Serpentfish", zone: 2, rarity: "legendary", kg: [3.0, 8.0], coins: 320, pull: 2.6, body: "#37c8b4", belly: "#d2fff2", fin: "#8a6fe8", pattern: "aurora" },
];

export const RARITY_WEIGHT = { common: 46, uncommon: 26, rare: 11, legendary: 3 };
export const RARITY_COLOR = { common: "#cfe3d8", uncommon: "#8fe3b0", rare: "#ffd166", legendary: "#ff9de2" };

// The tackle shop on the pier. Each upgrade has three tiers; prices climb per tier.
export const UPGRADES = [
  { id: "rod",     name: "Bamboo Rod",    icon: "rod",     prices: [40, 90, 170],  blurb: "Reels fish in faster" },
  { id: "line",    name: "Silk Line",     icon: "line",    prices: [35, 80, 150],  blurb: "Tension climbs slower" },
  { id: "lure",    name: "Golden Lure",   icon: "lure",    prices: [45, 100, 190], blurb: "Rare fish bite sooner" },
  { id: "lantern", name: "Bright Lantern",icon: "lantern", prices: [30, 70, 130],  blurb: "Fish gather quicker" },
];

export const TIPS = [
  "Cast far, into the lantern glow, for the deep-water fish.",
  "When the bobber dips and the bell rings, hook at once.",
  "Reel in bursts. A red tension bar means the line is about to snap.",
  "Let go while a big fish surges, then reel as it tires.",
  "The shop sells better tackle. Coins in the log are yours to spend.",
];
