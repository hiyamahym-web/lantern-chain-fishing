// The lake's rules: casting, the bite, the perfect-hook window, the Lantern
// Chain, tension reeling, the catch log and the shop economy.
import { FISH, SPOTS, SHOP, MAX_CHAIN } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export class Lake {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.spot = 0; this.bait = 0; this.owned = new Set([0]);
    this.coins = 140; this.casts = 0; this.caught = 0; this.escaped = 0;
    this.chain = 0; this.bestChain = 0; this.perfects = 0;
    this.dayCoins = 0; this.dayKg = 0;
    this.log = [];            // {fish, kg, coins, spot, perfect}
    this.records = new Map(); // fish index -> {count, bestKg}
    this.state = 'ready';     // ready|power|cast|wait|bite|reel|caught|shop|log
    this.t = 0; this.power = 0; this.powerDir = 1;
    this.bobber = { x: 0, y: 0 }; this.biteAt = 0; this.biteWindow = 0;
    this.hooked = null; this.tension = 0.5; this.fishDist = 1; this.fishRun = 0;
    this.lastCatch = null; this.message = 'Hold SPACE to cast toward the lantern light.';
    this.commentary = 'Dusk on Lantern Pier. The paper lanterns are waking up.';
    this.guide = false; this.shopCursor = 0; this.chainShield = false;
    this.swimmers = Array.from({ length: 14 }, (_, i) => ({
      x: this.rng(), y: 0.15 + this.rng() * 0.75, v: 0.008 + this.rng() * 0.02,
      dir: i % 2 ? 1 : -1, size: 14 + this.rng() * 30, fish: (this.rng() * 24) | 0, ph: this.rng() * 6.28,
    }));
    this.snow = Array.from({ length: 130 }, () => ({ x: this.rng(), y: this.rng(), v: 0.02 + this.rng() * 0.05, r: 1 + this.rng() * 2.4 }));
  }

  spotDef() { return SPOTS[this.spot]; }
  chainMult() { return 1 + this.chain * 0.25; }

  chooseSpot(i) {
    if (i < 0 || i >= SPOTS.length || this.state === 'reel') return;
    if (this.coins + this.dayCoins < SPOTS[i].unlock && !this.owned.has('spot' + i)) {
      this.message = SPOTS[i].name + ' opens after earning ' + SPOTS[i].unlock + ' coins in a day.';
      return;
    }
    this.owned.add('spot' + i); this.spot = i; this.state = 'ready';
    this.commentary = SPOTS[i].name + ' — ' + SPOTS[i].time + '. New water, new fish.';
    this.message = 'Hold SPACE to cast at ' + SPOTS[i].name + '.';
  }

  startPower() { if (this.state === 'ready') { this.state = 'power'; this.power = 0; this.powerDir = 1; } }

  releaseCast() {
    if (this.state !== 'power') return;
    this.state = 'wait'; this.casts++;
    this.bobber.x = 430 + this.power * 640;
    this.bobber.y = 585 + this.power * 150;
    const fast = this.bait === 0 ? 0.55 : 1;
    this.biteAt = this.t + (1.6 + this.rng() * 3.2) * fast;
    this.message = 'The bobber settles… watch for the ring, then SPACE in the gold window!';
    this.commentary = 'Cast ' + this.casts + ' lands ' + Math.round(8 + this.power * 22) + ' m out, under lantern ' + Math.min(MAX_CHAIN, this.chain + 1) + '.';
  }

  // Which fish the light draws: chain and bait bend rarity upward.
  drawFish() {
    const luck = this.chain * 0.16 + (this.bait === 1 ? 0.3 : 0) + (this.bait === 3 ? 0.8 : 0);
    const pool = [];
    FISH.forEach((f, i) => {
      const home = f[7].includes(this.spot) ? 3 : 0.35;
      const golden = i === 23;
      let w = home * [26, 13, 5.5, 2.2, 0.7][f[1]] * (1 + luck * f[1]);
      if (golden) w = this.chain >= MAX_CHAIN ? 60 : (this.bait === 5 ? 1.2 : 0.02);
      if (f[1] >= 3 && this.bait !== 2 && !f[7].includes(this.spot)) w *= 0.15;
      pool.push([i, w]);
    });
    let total = pool.reduce((a, p) => a + p[1], 0), r = this.rng() * total;
    for (const [i, w] of pool) { if ((r -= w) <= 0) return i; }
    return 0;
  }

  update(dt, input) {
    this.t += dt;
    for (const s of this.swimmers) { s.x += s.v * s.dir * dt; if (s.x > 1.08) s.x = -0.08; if (s.x < -0.08) s.x = 1.08; }
    for (const f of this.snow) { f.y += f.v * dt; f.x += Math.sin(this.t + f.y * 9) * 0.0004; if (f.y > 1) { f.y = -0.02; f.x = this.rng(); } }

    if (this.state === 'power') {
      this.power += this.powerDir * dt * 1.15;
      if (this.power > 1) { this.power = 1; this.powerDir = -1; }
      if (this.power < 0) { this.power = 0; this.powerDir = 1; }
    }
    if (this.state === 'wait' && this.t >= this.biteAt) {
      this.state = 'bite'; this.biteWindow = 0;
      this.pendingFish = this.drawFish();
      this.message = 'A bite! SPACE when the shrinking ring meets the gold!';
    }
    if (this.state === 'bite') {
      this.biteWindow += dt;
      if (this.biteWindow > 1.15) this.missHook('Too slow — the ring closed and the fish slipped away.');
    }
    if (this.state === 'reel') this.updateReel(dt, input);
  }

  // The perfect-hook window: ring phase 0..1, gold at 0.62.
  hookQuality() {
    const phase = this.biteWindow / 1.15;
    const wide = this.bait === 4 && this.spotDef().time.startsWith('Night') ? 1.4 : 1;
    const d = Math.abs(phase - 0.62);
    if (d < 0.09 * wide) return 'perfect';
    if (d < 0.3 * wide) return 'good';
    return 'early';
  }

  pressHook() {
    if (this.state !== 'bite') return null;
    const q = this.hookQuality();
    if (q === 'early') { this.missHook('Too early! The hook splashed empty.'); return 'early'; }
    const fi = this.pendingFish, f = FISH[fi];
    const kg = +(f[2] + this.rng() * (f[3] - f[2])).toFixed(1);
    this.hooked = { fish: fi, kg, quality: q, x: this.bobber.x, y: this.bobber.y };
    this.state = 'reel'; this.tension = 0.45; this.fishDist = 1; this.fishRun = 0;
    if (q === 'perfect') {
      this.perfects++;
      this.chain = Math.min(MAX_CHAIN, this.chain + 1);
      this.bestChain = Math.max(this.bestChain, this.chain);
      this.commentary = this.chain >= MAX_CHAIN
        ? 'MAX CHAIN x8 — every lantern burns! Something golden is rising…'
        : 'PERFECT HOOK! Lantern ' + this.chain + ' lights. Rarer fish drift toward the glow.';
    } else this.commentary = 'Hooked! Keep the tension needle in the green to land it.';
    this.message = 'Hold SPACE to reel, release when it runs — keep tension in the green!';
    return q;
  }

  missHook(why) {
    this.state = 'ready'; this.escaped++;
    if (this.chain > 0 && this.owned.has(9) && !this.chainShield) {
      this.chainShield = true; this.commentary = 'Lantern Oil saves the chain — the flames hold at x' + this.chain + '.';
    } else if (this.chain > 0) {
      this.chain = Math.max(0, this.chain - 2);
      this.commentary = 'The chain dims to x' + this.chain + '. Two lanterns go dark.';
    }
    this.message = why + ' Hold SPACE to cast again.';
  }

  updateReel(dt, input) {
    const f = FISH[this.hooked.fish];
    const strength = 0.35 + f[1] * 0.16 + this.hooked.kg * 0.03;
    this.fishRun -= dt;
    if (this.fishRun <= -1.4 - this.rng()) this.fishRun = 0.7 + this.rng() * 0.7; // a run
    const running = this.fishRun > 0;
    if (input.reel) { this.tension += dt * (running ? 1.5 : 0.55) * strength; this.fishDist -= dt * (this.owned.has(8) ? 0.34 : 0.26); }
    else { this.tension -= dt * 0.8; this.fishDist += dt * (running ? 0.16 : 0.03); }
    this.tension = Math.max(0, Math.min(1.15, this.tension));
    this.hooked.x += ((330 + this.fishDist * (this.bobber.x - 330)) - this.hooked.x) * dt * 3;
    this.hooked.y = 600 + Math.sin(this.t * 7) * 26 - (1 - this.fishDist) * 90;
    if (this.tension >= 1.1) { this.hooked = null; this.missHook('SNAP! The line broke at red tension.'); return; }
    if (this.fishDist <= 0.02) this.landFish();
    if (this.fishDist > 1.25) { this.hooked = null; this.missHook('It ran to deep water and shook the hook.'); }
  }

  landFish() {
    const { fish, kg, quality } = this.hooked, f = FISH[fish];
    let coins = Math.round(f[4] * (0.7 + kg / Math.max(0.2, f[3])) * this.chainMult());
    if (this.owned.has(10)) coins = Math.round(coins * 1.15);
    this.coins += coins; this.dayCoins += coins; this.dayKg = +(this.dayKg + kg).toFixed(1);
    this.caught++;
    const rec = this.records.get(fish) || { count: 0, bestKg: 0 };
    rec.count++; rec.bestKg = Math.max(rec.bestKg, kg); this.records.set(fish, rec);
    this.lastCatch = { fish, kg, coins, spot: this.spot, perfect: quality === 'perfect', isRecord: kg >= rec.bestKg };
    this.log.unshift(this.lastCatch);
    this.hooked = null; this.state = 'caught';
    this.commentary = f[0] + ' landed — ' + kg + ' kg, +' + coins + ' coins at chain x' + this.chain + '.';
    this.message = 'SPACE to cast again · B shop · L catch log · ←→ change spot';
  }

  buy(i) {
    const item = SHOP[i];
    if (this.owned.has(i) && item[1] === 'upgrade') { this.message = item[0] + ' already owned.'; return false; }
    if (this.coins < item[2]) { this.message = 'Not enough coins for ' + item[0] + ' (' + item[2] + ').'; return false; }
    this.coins -= item[2]; this.owned.add(i);
    if (item[1] === 'bait') this.bait = i;
    this.message = 'Bought ' + item[0] + ' — ' + item[3] + '.';
    return true;
  }

  dayWorth() { return this.dayCoins + (this.owned.has(11) ? 200 : 0); }
  speciesFound() { return this.records.size; }
}
