// Staged screenshot scenes (?shot=cover|log|shop|koi): each sets a real game
// state the same objects live play uses — mid-reel at chain x5 with the guide
// badges on, a filled catch log, the 12-item shop, and the max-chain Golden
// Koi — then freezes time so the frame is the game's own render.
import { FISH } from './config.js';

function fillLog(lake, entries) {
  for (const [fish, kg, coins, perfect] of entries) {
    const rec = lake.records.get(fish) || { count: 0, bestKg: 0 };
    rec.count++; rec.bestKg = Math.max(rec.bestKg, kg); lake.records.set(fish, rec);
    lake.log.push({ fish, kg, coins, spot: lake.spot, perfect, isRecord: true });
  }
  lake.log.reverse();
}

export function stageShot(name, lake) {
  lake.t = 12.4;
  if (name === 'log') {
    lake.spot = 2; lake.chain = 4; lake.bestChain = 6; lake.perfects = 5;
    lake.coins = 618; lake.casts = 16; lake.caught = 13; lake.dayCoins = 1042; lake.dayKg = 31.6;
    fillLog(lake, [
      [0, 0.3, 8, false], [1, 0.8, 16, true], [4, 0.9, 22, false], [6, 0.6, 44, true],
      [7, 2.0, 71, true], [9, 1.6, 79, false], [11, 1.2, 67, true], [12, 3.4, 168, true],
      [14, 4.6, 214, false], [15, 1.1, 188, true], [17, 1.8, 412, true], [19, 2.2, 468, true],
      [10, 1.0, 63, false],
    ]);
    lake.state = 'log';
    lake.commentary = 'Thirteen fish in the creel and the moon is still young.';
    lake.message = 'The log shows what the day was worth: 1,042 coins and counting.';
    return;
  }
  if (name === 'shop') {
    lake.spot = 0; lake.chain = 3; lake.bestChain = 5; lake.perfects = 4;
    lake.coins = 842; lake.casts = 11; lake.caught = 9; lake.dayCoins = 796; lake.dayKg = 18.2;
    lake.owned = new Set([0, 1, 6, 9, 'spot0', 'spot1', 'spot2']);
    lake.bait = 1; lake.shopCursor = 3; lake.state = 'shop';
    fillLog(lake, [[1,0.8,16,true],[6,0.6,44,true],[7,2.0,71,true],[9,1.6,79,false],[11,1.2,67,true],[12,3.4,168,true],[14,4.6,214,false],[15,1.1,188,true],[17,1.8,412,true]]);
    lake.commentary = 'Spending the day\'s catch where it counts: better bait, brighter lanterns.';
    lake.message = 'Golden Crumb triples Legendary odds — the Golden Koi is listening.';
    return;
  }
  if (name === 'koi') {
    lake.spot = 5; lake.chain = 8; lake.bestChain = 8; lake.perfects = 8;
    lake.coins = 1218; lake.casts = 18; lake.caught = 15; lake.dayCoins = 1684; lake.dayKg = 42.9;
    lake.owned = new Set([0, 1, 3, 5, 6, 7, 8, 9, 'spot0', 'spot1', 'spot2', 'spot3', 'spot4', 'spot5']);
    lake.bait = 5; lake.state = 'reel';
    fillLog(lake, [[1,0.8,16,true],[6,0.6,44,true],[7,2.0,71,true],[9,1.6,79,false],[11,1.2,67,true],[12,3.4,168,true],[14,4.6,214,false],[15,1.1,188,true],[17,1.8,412,true],[18,3.2,520,true],[19,2.2,468,true],[22,9.4,980,true]]);
    lake.bobber = { x: 900, y: 700 };
    lake.hooked = { fish: 23, kg: 7.7, quality: 'perfect', x: 848, y: 618 };
    lake.tension = 0.52; lake.fishDist = 0.55;
    lake.commentary = 'MAX CHAIN x8 — every lantern burns and the Golden Koi has surfaced!';
    lake.message = 'Hold SPACE to reel, release when it runs — keep tension in the green!';
    return;
  }
  // cover: mid-reel highlight at chain x5, guide badges explaining the chain
  lake.spot = 0; lake.chain = 5; lake.bestChain = 5; lake.perfects = 5;
  lake.coins = 486; lake.casts = 9; lake.caught = 7; lake.dayCoins = 612; lake.dayKg = 14.8;
  lake.owned = new Set([0, 1, 6, 'spot0', 'spot1', 'spot2']);
  lake.bait = 1; lake.state = 'reel'; lake.guide = true;
  lake.bobber = { x: 880, y: 696 };
  lake.hooked = { fish: 17, kg: 1.9, quality: 'perfect', x: 826, y: 624 };
  lake.tension = 0.5; lake.fishDist = 0.6;
  fillLog(lake, [[1, 0.8, 16, true], [6, 0.6, 44, true], [7, 2.0, 71, true], [12, 3.4, 168, true]]);
  lake.commentary = 'PERFECT HOOK! Lantern 5 lights — a Lanternfish Royal took the moth!';
  lake.message = 'Hold SPACE to reel, release when it runs — keep tension in the green!';
}
