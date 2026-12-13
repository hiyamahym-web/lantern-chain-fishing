// Lantern Chain Fishing — the countable content: 24 fish, 6 spots, 12 shop items.
// Signature mechanic, in one sentence: hook a fish inside the perfect timing
// window to build the Lantern Chain — each chain step lights another paper
// lantern along the pier and draws rarer fish to the light, and at max chain
// (x8) every lantern burns and the Golden Koi surfaces.

export const W = 1280, H = 960;
export const MAX_CHAIN = 8;
export const RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLOR = ['#b8c7d9', '#7fd8a4', '#5ec8e6', '#c792ea', '#ffd54a'];

// 24 species: name, rarity tier 0-4, weight kg range, base coins, body colours,
// favourite spot indexes, and the hours it feeds (spot clock).
export const FISH = [
  ['Snow Minnow',        0, 0.1, 0.4,   6, '#cfe3f2', '#7fa8c9', [0,1,3], 'all day'],
  ['Paper Perch',        0, 0.3, 0.9,  12, '#f2d8a7', '#c98f4e', [0,1],   'dawn'],
  ['Reed Roach',         0, 0.2, 0.8,  10, '#d9e6c3', '#8aa864', [1,3],   'morning'],
  ['Ice Smelt',          0, 0.1, 0.5,   9, '#e8f4ff', '#9fc6e8', [4,1],   'night'],
  ['Dusk Dace',          0, 0.3, 1.0,  14, '#f2c4a7', '#c97e5a', [0,2],   'dusk'],
  ['Pinecone Bream',     0, 0.5, 1.6,  18, '#e6d3ae', '#a9825a', [3,1],   'morning'],
  ['Lantern Gudgeon',    1, 0.2, 0.7,  26, '#ffe3a3', '#e0a83e', [0,5],   'dusk'],
  ['Moonlit Trout',      1, 0.6, 2.2,  38, '#bcd8f0', '#5a86b8', [2,3],   'night'],
  ['Frost Pike',         1, 1.0, 3.5,  46, '#cfe8dd', '#5f9a80', [1,4],   'dawn'],
  ['Ember Char',         1, 0.5, 1.8,  42, '#f6b48a', '#d96f3e', [2,0],   'dusk'],
  ['Aurora Herring',     1, 0.3, 1.1,  34, '#b8f0dc', '#4fb894', [4,2],   'night'],
  ['Squirrelfish',       1, 0.4, 1.4,  36, '#f0c8a0', '#b87a48', [3,0],   'morning'],
  ['Crystal Carp',       2, 1.2, 4.0,  85, '#d8f2ff', '#6fb6d9', [5,2],   'night'],
  ['Velvet Eel',         2, 0.8, 2.8,  78, '#c9b8e8', '#7a63b0', [1,2],   'night'],
  ['Starfall Salmon',    2, 1.5, 5.0, 110, '#f6c9d4', '#d97a94', [2,3],   'dawn'],
  ['Paper Crane Fish',   2, 0.4, 1.2,  95, '#ffffff', '#e8a0b4', [5,0],   'dusk'],
  ['Glacier Sturgeon',   2, 3.0, 9.0, 140, '#b8cdd9', '#5f7f94', [4,1],   'morning'],
  ['Lanternfish Royal',  3, 0.6, 2.0, 220, '#ffe9a8', '#e8a020', [0,5],   'dusk'],
  ['Aurora Koi',         3, 1.0, 3.6, 260, '#a8f0e0', '#3fae94', [4,5],   'night'],
  ['Moon Rabbitfish',    3, 0.7, 2.4, 240, '#f2e8ff', '#9a7fd0', [2,5],   'night'],
  ['Ember Dragonfish',   3, 2.0, 6.5, 320, '#f6a88a', '#c94f2e', [2,4],   'dusk'],
  ['Snow Queen Trout',   3, 1.4, 4.4, 300, '#eef6ff', '#8fb8dd', [3,4],   'dawn'],
  ['Shrine Guardian Carp',4, 4.0,12.0, 650, '#f6d8a8', '#c98a3e', [5],     'dusk'],
  ['The Golden Koi',     4, 2.5, 7.7, 999, '#ffd54a', '#e8960c', [5,0],   'max chain'],
];

// 6 fishing spots: each changes the sky, the water, the clock and the fish.
export const SPOTS = [
  { name: 'Lantern Pier',        time: 'Dusk 17:40',  sky: ['#2b2a5e', '#7a4a7e', '#e88a5a'], water: ['#2e4a7e', '#16294e'], hill: '#3a3568', unlock: 0 },
  { name: 'Frozen Reed Bay',     time: 'Dawn 06:10',  sky: ['#7ea8c9', '#c9d9e8', '#f6d9b8'], water: ['#5a86a8', '#2e4a66'], hill: '#5a7396', unlock: 0 },
  { name: 'Moonlit Falls',       time: 'Night 22:30', sky: ['#101638', '#2b3568', '#4a5a96'], water: ['#24365e', '#101c38'], hill: '#232c52', unlock: 120 },
  { name: 'Snowpine Cove',       time: 'Morning 09:00', sky: ['#8fc3e8', '#cfe8f6', '#ffffff'], water: ['#4a86b0', '#24506e'], hill: '#4a7396', unlock: 200 },
  { name: 'Aurora Ice Hole',     time: 'Night 23:50', sky: ['#0a1a2e', '#14365e', '#1e6e5e'], water: ['#16324e', '#0a1c30'], hill: '#18304a', unlock: 350 },
  { name: 'Golden Koi Shrine',   time: 'Dusk 18:20',  sky: ['#3a2a5e', '#96506e', '#f6a85a'], water: ['#3a3a6e', '#1c1c42'], hill: '#453a6e', unlock: 600 },
];

// 12 shop items: 6 baits that bend the odds, 6 upgrades that change the cast.
export const SHOP = [
  ['Mochi Bait',        'bait',    20, 'Common fish bite twice as fast'],
  ['Lantern Moth',      'bait',    60, 'Rare fish drawn to the light +30%'],
  ['Star Anise Dough',  'bait',   120, 'Epic fish appear at any spot'],
  ['Golden Crumb',      'bait',   300, 'Legendary chance x3 while it lasts'],
  ['Aurora Glow Worm',  'bait',   180, 'Night spots: perfect window +40%'],
  ['Shrine Rice Cake',  'bait',   450, 'The Golden Koi will surface sooner'],
  ['Bamboo Rod +1',     'upgrade', 150, 'Cast further, heavier fish hold on'],
  ['Silk Line',         'upgrade', 220, 'Tension green zone 25% wider'],
  ['Brass Reel',        'upgrade', 320, 'Reel 30% faster, fish tire sooner'],
  ['Lantern Oil',       'upgrade', 260, 'Chain survives one missed hook'],
  ['Lucky Acorn Charm', 'upgrade', 400, 'Every catch worth +15% coins'],
  ['Big Wicker Creel',  'upgrade', 500, 'Log records 2x, day bonus +200'],
];

export const CONTROLS = 'SPACE cast/hook/reel · ←→ spot · B shop · L log · G guide';
