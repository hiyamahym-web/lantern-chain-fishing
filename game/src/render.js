// Rendering the lantern-lit paper-cut winter lake: layered cut-paper sky,
// pier with 8 chain lanterns, water with swimming shadows, HUD, catch log,
// shop, and the numbered guide badges that explain the chain at a glance.
import { W, H, FISH, SPOTS, SHOP, RARITY, RARITY_COLOR, MAX_CHAIN, CONTROLS } from './config.js';
import { drawFish, drawLantern, drawAngler, drawSquirrel, drawPine, paper, halftone } from './art.js';

const INK = '#241f42';
export const LANTERN_X = i => 92 + i * 152;          // 8 lanterns along the pier
export const PIER_Y = 548, WATER_Y = 560;

function text(ctx, s, x, y, size = 20, colour = '#fff', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(20,16,44,0.55)'; ctx.fillText(s, x + 2, y + 2);
  ctx.fillStyle = colour; ctx.fillText(s, x, y);
}
function panel(ctx, x, y, w, h, fill = 'rgba(255,248,232,0.96)') {
  ctx.save();
  ctx.shadowColor = 'rgba(10,8,32,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  paper(ctx, c => { c.roundRect(x, y, w, h, 18); }, fill, INK, 3.5);
  ctx.restore();
}
function badge(ctx, n, x, y) {
  ctx.fillStyle = '#e8483e'; ctx.beginPath(); ctx.arc(x, y, 17, 0, 6.29); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  text(ctx, String(n), x, y + 1, 19, '#fff', 'center', 900);
}
function callout(ctx, n, x, y, label, tx, ty) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
  const w = ctx.measureText(label).width;
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  const bw = ctx.measureText(label).width + 58;
  panel(ctx, x - bw / 2, y - 24, bw, 48, 'rgba(36,31,66,0.92)');
  badge(ctx, n, x - bw / 2 + 27, y);
  text(ctx, label, x - bw / 2 + 52, y + 1, 19, '#ffe9b8');
}

export function render(ctx, lake) {
  const spot = lake.spotDef(), t = lake.t;
  drawSky(ctx, lake, spot, t);
  drawWater(ctx, lake, spot, t);
  drawPier(ctx, lake, t);
  drawLineAndFish(ctx, lake, t);
  drawHud(ctx, lake);
  if (lake.state === 'shop') drawShop(ctx, lake);
  if (lake.state === 'log') drawLog(ctx, lake);
  if (lake.state === 'caught' && lake.lastCatch) drawCatchCard(ctx, lake);
  if (lake.guide) drawGuide(ctx, lake);
  drawBottomBar(ctx, lake);
}

function drawSky(ctx, lake, spot, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, spot.sky[0]); g.addColorStop(0.62, spot.sky[1]); g.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // stars + moon
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173.3) % W, y = (i * 97.7) % 330, r = 1 + (i % 3) * 0.7;
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const mg = ctx.createRadialGradient(1120, 118, 8, 1120, 118, 130);
  mg.addColorStop(0, 'rgba(255,244,200,0.8)'); mg.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1120, 118, 130, 0, 6.29); ctx.fill();
  paper(ctx, c => { c.arc(1120, 118, 46, 0, 6.29); }, '#fdf3d0', 'rgba(120,96,40,0.6)', 3);
  ctx.fillStyle = 'rgba(220,196,140,0.7)';
  for (const [dx, dy, r] of [[-14, -8, 9], [16, 14, 7], [4, -24, 5]]) { ctx.beginPath(); ctx.arc(1120 + dx, 118 + dy, r, 0, 6.29); ctx.fill(); }
  // aurora ribbons on night spots
  if (lake.spot === 4 || lake.spot === 2) {
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const y = 90 + band * 44 + Math.sin(x * 0.006 + t * 0.7 + band * 1.7) * 34;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath();
      ctx.fillStyle = ['rgba(84,240,190,0.20)', 'rgba(120,200,255,0.16)', 'rgba(200,140,255,0.13)'][band];
      ctx.fill();
    }
  }
  // paper-cut mountain layers with snow caps
  const layers = [[spot.hill, 392, 0.9], ['rgba(28,26,58,0.85)', 452, 1.25]];
  layers.forEach(([colour, base, amp], li) => {
    ctx.beginPath(); ctx.moveTo(0, WATER_Y);
    const peaks = [];
    for (let x = 0; x <= W; x += 80) {
      const y = base - Math.abs(Math.sin(x * 0.004 + li * 2.4)) * 150 * amp - ((x * 37 + li * 91) % 53);
      peaks.push([x, y]); ctx.lineTo(x, y);
    }
    ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
    ctx.fillStyle = 'rgba(240,246,255,0.92)';
    for (const [x, y] of peaks) if (y < base - 90 * amp) {
      ctx.beginPath(); ctx.moveTo(x - 26, y + 30); ctx.lineTo(x, y); ctx.lineTo(x + 26, y + 30);
      ctx.quadraticCurveTo(x, y + 18, x - 26, y + 30); ctx.fill();
    }
  });
  // pine shore + shrine gate silhouette at the shrine spot
  for (let i = 0; i < 16; i++) {
    const x = 30 + i * 82 + (i % 3) * 14;
    drawPine(ctx, x, WATER_Y - 6 - (i % 4) * 7, 0.75 + (i % 3) * 0.22, i % 2 ? '#2c4a5e' : '#24404e');
  }
  if (lake.spot === 5) {
    ctx.fillStyle = '#b8402e';
    ctx.fillRect(1010, 356, 18, 196); ctx.fillRect(1150, 356, 18, 196);
    ctx.beginPath(); ctx.moveTo(972, 344); ctx.quadraticCurveTo(1089, 318, 1206, 344);
    ctx.lineTo(1206, 366); ctx.quadraticCurveTo(1089, 342, 972, 366); ctx.closePath(); ctx.fill();
    ctx.fillRect(996, 404, 186, 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(996, 404, 186, 14);
  }
  if (lake.spot === 2) { // waterfall
    const wg = ctx.createLinearGradient(0, 300, 0, WATER_Y);
    wg.addColorStop(0, 'rgba(190,225,255,0.9)'); wg.addColorStop(1, 'rgba(140,200,245,0.55)');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.moveTo(1052, 300); ctx.quadraticCurveTo(1090, 430, 1076, WATER_Y);
    ctx.lineTo(1150, WATER_Y); ctx.quadraticCurveTo(1140, 430, 1128, 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1072 + i * 18, 320); ctx.quadraticCurveTo(1084 + i * 18, 440, 1080 + i * 18, 548); ctx.stroke(); }
  }
}

function drawWater(ctx, lake, spot, t) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, spot.water[0]); g.addColorStop(1, spot.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // moon + lantern reflections
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 14 + i * 8.4, wob = Math.sin(t * 2 + i * 1.3) * 16;
    ctx.fillStyle = `rgba(255,240,190,${0.34 - i * 0.006})`;
    ctx.fillRect(1120 - 34 + wob - i, y, 68 + i * 2, 3.4);
  }
  for (let i = 0; i < lake.chain; i++) {
    const x = LANTERN_X(i);
    for (let j = 0; j < 12; j++) {
      ctx.fillStyle = `rgba(255,190,90,${0.30 - j * 0.022})`;
      ctx.fillRect(x - 15 + Math.sin(t * 3 + j + i) * 9, WATER_Y + 16 + j * 13, 30, 3);
    }
  }
  // cut-paper wave bands
  for (let band = 0; band < 5; band++) {
    ctx.beginPath();
    const baseY = WATER_Y + 44 + band * 72;
    for (let x = 0; x <= W; x += 40) {
      const y = baseY + Math.sin(x * 0.014 + t * (0.9 + band * 0.22) + band * 2) * 7;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(200,230,255,${0.20 - band * 0.025})`; ctx.lineWidth = 3.4; ctx.stroke();
  }
  // swimming fish shadows under the surface — rarer ones gather near lantern light
  for (const s of lake.swimmers) {
    const nearLight = lake.chain > 0 && Math.abs(s.x * W - LANTERN_X(Math.min(lake.chain - 1, 7))) < 330;
    drawFish(ctx, s.fish, s.x * W, WATER_Y + 46 + s.y * 290, s.size * (nearLight ? 1.25 : 1),
      s.dir, nearLight ? 0.62 : 0.34, t + s.ph);
  }
  // ice floes + reeds
  for (const [x, y, w] of [[120, 640, 150], [980, 706, 190], [560, 838, 220], [90, 856, 170], [1120, 858, 150]]) {
    paper(ctx, c => {
      c.moveTo(x, y); c.lineTo(x + w * 0.3, y - 13); c.lineTo(x + w * 0.72, y - 9);
      c.lineTo(x + w, y + 3); c.lineTo(x + w * 0.6, y + 14); c.lineTo(x + w * 0.2, y + 12); c.closePath();
    }, 'rgba(232,244,255,0.92)', 'rgba(90,130,170,0.7)', 2.5);
  }
  ctx.strokeStyle = 'rgba(62,110,94,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 14 + i * 10 + (i % 5) * 260, sway = Math.sin(t * 1.6 + i) * 6;
    ctx.beginPath(); ctx.moveTo(x, 700 + (i % 4) * 46);
    ctx.quadraticCurveTo(x + sway, 640 + (i % 4) * 46, x + sway * 1.8, 596 + (i % 4) * 46); ctx.stroke();
  }
  // falling snow
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const f of lake.snow) { ctx.beginPath(); ctx.arc(f.x * W, f.y * H, f.r, 0, 6.29); ctx.fill(); }
}

function drawPier(ctx, lake, t) {
  // wooden pier across the waterline
  ctx.fillStyle = '#6e4a34'; ctx.fillRect(0, PIER_Y, W, 20);
  ctx.fillStyle = '#8a5f42';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x + 2, PIER_Y + 2, 58, 16);
  ctx.strokeStyle = 'rgba(40,26,18,0.8)'; ctx.lineWidth = 2.5;
  ctx.strokeRect(-4, PIER_Y, W + 8, 20);
  ctx.fillStyle = 'rgba(244,248,255,0.95)'; ctx.fillRect(0, PIER_Y - 5, W, 6); // snow on pier
  for (let x = 60; x < W; x += 190) { ctx.fillStyle = '#54382a'; ctx.fillRect(x, PIER_Y + 18, 16, 66); }
  // the 8 chain lanterns — lit ones burn, the rest wait dark
  for (let i = 0; i < MAX_CHAIN; i++) drawLantern(ctx, LANTERN_X(i), PIER_Y - 96, i < lake.chain, t, 1);
  // rope between lantern posts
  ctx.strokeStyle = 'rgba(30,26,56,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < MAX_CHAIN; i++) {
    const x = LANTERN_X(i);
    i === 0 ? ctx.moveTo(x, PIER_Y - 122) : ctx.quadraticCurveTo(x - 76, PIER_Y - 98, x, PIER_Y - 122);
  }
  ctx.stroke();
  // creel bucket + acorns beside the angler
  paper(ctx, c => { c.moveTo(392, PIER_Y - 44); c.lineTo(446, PIER_Y - 44); c.lineTo(438, PIER_Y); c.lineTo(400, PIER_Y); c.closePath(); }, '#b8874e');
  ctx.strokeStyle = 'rgba(90,58,28,0.8)'; ctx.lineWidth = 2.5;
  for (const yy of [-34, -22, -10]) { ctx.beginPath(); ctx.moveTo(396, PIER_Y + yy); ctx.lineTo(442, PIER_Y + yy); ctx.stroke(); }
  drawFish(ctx, 6, 419, PIER_Y - 50, 52, 1, 1, t); // a caught fish peeking out
  drawSquirrel(ctx, 492, PIER_Y, t, lake.state === 'reel' || lake.state === 'caught');
}

function rodTip(lake) {
  if (lake.state === 'power') return { x: 470 - lake.power * 90, y: 330 + lake.power * 60 };
  if (lake.state === 'reel') return { x: 560, y: 392 };
  return { x: 540, y: 372 };
}

function drawLineAndFish(ctx, lake, t) {
  const tip = rodTip(lake);
  drawAngler(ctx, 268, PIER_Y, t, tip, lake.state === 'reel');
  const inWater = ['wait', 'bite', 'reel'].includes(lake.state);
  if (inWater || lake.state === 'power') {
    const target = lake.state === 'reel' && lake.hooked
      ? { x: lake.hooked.x, y: lake.hooked.y - 14 }
      : { x: lake.bobber.x || 760, y: (lake.bobber.y || 660) + Math.sin(t * 3) * 4 };
    // the line: taut and singing while reeling, a lazy curve while waiting
    ctx.strokeStyle = lake.state === 'reel' ? 'rgba(255,255,255,0.95)' : 'rgba(240,246,255,0.8)';
    ctx.lineWidth = lake.state === 'reel' ? 2.6 : 2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = lake.state === 'reel' ? 6 : 90;
    ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) - 40 + sag, target.x, target.y);
    ctx.stroke();
    if (lake.state !== 'reel') {
      // bobber + ripples; bite ring shrinks toward the gold perfect window
      for (let i = 0; i < 3; i++) {
        const r = 16 + ((t * 26 + i * 17) % 52);
        ctx.strokeStyle = `rgba(220,240,255,${0.55 - r / 130})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(target.x, target.y + 8, r * 1.5, r * 0.42, 0, 0, 6.29); ctx.stroke();
      }
      paper(ctx, c => { c.arc(target.x, target.y, 11, 0, 6.29); }, '#e8483e', INK, 3);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(target.x, target.y - 4, 11, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffd54a'; ctx.fillRect(target.x - 2, target.y - 30, 4, 20);
      if (lake.state === 'bite') {
        const phase = lake.biteWindow / 1.15;
        const ringR = 96 - phase * 62;
        ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(target.x, target.y + 8, 58, 19, 0, 0, 6.29); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(target.x, target.y + 8, ringR, ringR * 0.33, 0, 0, 6.29); ctx.stroke();
        text(ctx, '!', target.x, target.y - 62, 52, '#ffd54a', 'center', 900);
        text(ctx, 'HOOK IN THE GOLD!', target.x, target.y - 104, 24, '#fff', 'center', 900);
      }
    }
  }
  if (lake.state === 'reel' && lake.hooked) {
    const f = FISH[lake.hooked.fish];
    const len = 120 + f[1] * 34 + lake.hooked.kg * 7;
    // splash crown where the fish breaks the surface
    ctx.fillStyle = 'rgba(230,246,255,0.9)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI, r = 34 + Math.sin(t * 11 + i * 2) * 12;
      ctx.beginPath();
      ctx.arc(lake.hooked.x + Math.cos(a) * len * 0.42, WATER_Y + 66 - Math.sin(a) * r * 0.5, 4.5, 0, 6.29);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(lake.hooked.x, lake.hooked.y);
    ctx.rotate(Math.sin(t * 5.2) * 0.22 - 0.12);
    drawFish(ctx, lake.hooked.fish, 0, 0, len, -1, 1, t);
    ctx.restore();
    drawTensionMeter(ctx, lake);
  }
  if (lake.state === 'power') drawPowerMeter(ctx, lake);
}

function drawPowerMeter(ctx, lake) {
  panel(ctx, 470, 250, 340, 74);
  text(ctx, 'CAST POWER', 640, 272, 19, INK, 'center', 900);
  ctx.fillStyle = '#e4dcc8'; ctx.fillRect(496, 290, 288, 20);
  const g = ctx.createLinearGradient(496, 0, 784, 0);
  g.addColorStop(0, '#7fd8a4'); g.addColorStop(0.75, '#ffd54a'); g.addColorStop(1, '#e8483e');
  ctx.fillStyle = g; ctx.fillRect(496, 290, 288 * lake.power, 20);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(496, 290, 288, 20);
}

function drawTensionMeter(ctx, lake) {
  const x = 880, y = 250, w = 330;
  panel(ctx, x - 18, y - 44, w + 36, 118);
  text(ctx, 'LINE TENSION — keep it green!', x + w / 2, y - 20, 19, INK, 'center', 900);
  ctx.fillStyle = '#e8483e'; ctx.fillRect(x, y, w, 24);
  ctx.fillStyle = '#ffd54a'; ctx.fillRect(x + w * 0.18, y, w * 0.64, 24);
  ctx.fillStyle = '#43c46e'; ctx.fillRect(x + w * 0.34, y, w * 0.34, 24);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, 24);
  const nx = x + Math.min(1, lake.tension) * w;
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, y - 4, 4, 32);
  text(ctx, lake.hooked ? FISH[lake.hooked.fish][0] + ' · ' + lake.hooked.kg + ' kg' : '', x + w / 2, y + 48, 20, INK, 'center', 800);
}

function drawHud(ctx, lake) {
  // top title bar
  ctx.fillStyle = 'rgba(28,24,58,0.92)'; ctx.fillRect(0, 0, W, 66);
  ctx.fillStyle = '#ffd54a'; ctx.fillRect(0, 66, W, 4);
  text(ctx, '🏮 LANTERN CHAIN FISHING', 22, 26, 27, '#ffe9b8', 'left', 900);
  text(ctx, '24 Fish · 6 Spots · 12 Baits & Upgrades', 24, 52, 15, '#cfe0ff', 'left', 800);
  // coins / catch count / day worth
  const chips = [
    ['🪙 ' + lake.coins, '#ffd54a'],
    ['🎣 ' + lake.caught + '/' + lake.casts + ' casts', '#fff'],
    ['📖 Species ' + lake.speciesFound() + '/24', '#b8f0dc'],
    ['Day ' + lake.dayWorth() + ' 🪙 · ' + lake.dayKg + ' kg', '#ffc9d9'],
  ];
  let cx = W - 18;
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  for (const [label, colour] of chips.reverse()) {
    const w = ctx.measureText(label).width + 26;
    cx -= w;
    panel(ctx, cx, 12, w, 42, 'rgba(52,46,96,0.95)');
    text(ctx, label, cx + w / 2, 34, 19, colour, 'center', 800);
    cx -= 10;
  }
  // chain banner under the bar
  if (lake.chain > 0 && lake.state !== 'shop' && lake.state !== 'log') {
    const label = lake.chain >= MAX_CHAIN
      ? '★ MAX CHAIN x8 — ALL LANTERNS LIT · GOLDEN KOI SURFACES ★'
      : '🏮 LANTERN CHAIN x' + lake.chain + ' · ' + lake.chain + '/' + MAX_CHAIN + ' lanterns lit · catch value x' + lake.chainMult().toFixed(2) + ' · rarer fish drawn to the light';
    ctx.font = '900 22px "Trebuchet MS", Verdana, sans-serif';
    const w = ctx.measureText(label).width + 44;
    panel(ctx, W / 2 - w / 2, 82, w, 46, lake.chain >= MAX_CHAIN ? 'rgba(255,196,64,0.97)' : 'rgba(255,248,232,0.96)');
    text(ctx, label, W / 2, 106, 22, lake.chain >= MAX_CHAIN ? '#5e3a00' : '#8a4a12', 'center', 900);
  }
  // spot tabs
  if (lake.state === 'shop' || lake.state === 'log') return;
  SPOTS.forEach((s, i) => {
    const x = 18 + i * 208, y = 140, active = i === lake.spot;
    panel(ctx, x, y, 198, 52, active ? 'rgba(255,213,74,0.97)' : 'rgba(36,31,66,0.78)');
    text(ctx, (i + 1) + ' ' + s.name, x + 99, y + 18, 16.5, active ? INK : '#e8eeff', 'center', 900);
    text(ctx, s.time + (s.unlock && !lake.owned.has('spot' + i) ? ' · 🔒 ' + s.unlock : ''), x + 99, y + 38, 14.5, active ? '#6e4a12' : '#aebadd', 'center', 700);
  });
  // bait chip
  panel(ctx, 18, 204, 352, 44, 'rgba(36,31,66,0.82)');
  text(ctx, 'Bait: ' + SHOP[lake.bait][0] + '   [B] shop  [L] log', 194, 227, 16.5, '#ffe9b8', 'center', 800);
}

function drawCatchCard(ctx, lake) {
  const c = lake.lastCatch, f = FISH[c.fish];
  panel(ctx, 390, 196, 500, 300);
  text(ctx, c.perfect ? '★ PERFECT HOOK — LANTERN LIT! ★' : 'CAUGHT!', 640, 232, 27, c.perfect ? '#c96a00' : INK, 'center', 900);
  drawFish(ctx, c.fish, 640, 322, 240, 1, 1, lake.t);
  text(ctx, f[0], 640, 408, 32, INK, 'center', 900);
  text(ctx, RARITY[f[1]] + ' · ' + c.kg + ' kg · +' + c.coins + ' coins' + (c.isRecord ? ' · NEW RECORD!' : ''),
    640, 444, 21, RARITY_COLOR[f[1]] === '#b8c7d9' ? '#5a7396' : '#8a5a00', 'center', 900);
  text(ctx, 'Catch #' + lake.caught + ' today · chain x' + lake.chain + ' · species ' + lake.speciesFound() + '/24',
    640, 474, 18, '#5a5478', 'center', 700);
}

function drawLog(ctx, lake) {
  panel(ctx, 190, 108, 900, 700);
  text(ctx, '📖 CATCH LOG — what the day was worth', 640, 148, 30, INK, 'center', 900);
  text(ctx, 'Caught ' + lake.caught + ' fish · ' + lake.dayKg + ' kg · day worth ' + lake.dayWorth() +
    ' coins · best chain x' + lake.bestChain + ' · perfect hooks ' + lake.perfects + ' · species ' + lake.speciesFound() + '/24',
    640, 184, 19, '#6e4a12', 'center', 800);
  // species grid 24: found ones in colour, missing as silhouettes
  FISH.forEach((f, i) => {
    const col = i % 6, row = (i / 6) | 0;
    const x = 232 + col * 142, y = 252 + row * 108;
    const rec = lake.records.get(i);
    panel(ctx, x - 64, y - 44, 128, 96, rec ? '#fffdf4' : 'rgba(220,222,235,0.9)');
    drawFish(ctx, i, x, y - 12, 92, 1, rec ? 1 : 0.22, lake.t);
    text(ctx, rec ? f[0] : '???', x, y + 26, 13.5, rec ? INK : '#8a90ad', 'center', 800);
    text(ctx, rec ? 'x' + rec.count + ' · best ' + rec.bestKg + 'kg' : RARITY[f[1]], x, y + 42, 12.5,
      rec ? '#8a5a00' : '#9aa0ba', 'center', 700);
  });
  const recent = lake.log.slice(0, 3).map(c => FISH[c.fish][0] + ' ' + c.kg + 'kg +' + c.coins + '🪙').join('   ·   ');
  text(ctx, 'Latest: ' + (recent || 'nothing yet — cast!'), 640, 716, 16.5, '#5a5478', 'center', 700);
  text(ctx, 'L / SPACE to close', 640, 762, 17, '#8a84a8', 'center', 700);
}

function drawShop(ctx, lake) {
  panel(ctx, 150, 100, 980, 716);
  text(ctx, '🏮 LANTERN SHOP — 6 baits · 6 upgrades', 640, 140, 31, INK, 'center', 900);
  text(ctx, 'You have 🪙 ' + lake.coins + ' · day worth so far ' + lake.dayWorth() + ' coins · ↑↓ choose · ENTER buy · B close',
    640, 176, 19, '#6e4a12', 'center', 800);
  SHOP.forEach((item, i) => {
    const col = i < 6 ? 0 : 1, row = i % 6;
    const x = 196 + col * 486, y = 216 + row * 94;
    const owned = lake.owned.has(i), cursor = lake.shopCursor === i;
    panel(ctx, x, y, 452, 82, cursor ? '#ffe9a8' : owned ? '#e6f4e2' : '#fffdf4');
    if (cursor) { ctx.strokeStyle = '#e8483e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, 452, 82, 18); ctx.stroke(); }
    text(ctx, (item[1] === 'bait' ? '🪱 ' : '⚙️ ') + item[0], x + 22, y + 26, 21, INK, 'left', 900);
    text(ctx, item[3], x + 22, y + 56, 16.5, '#5a5478', 'left', 700);
    text(ctx, owned && item[1] === 'upgrade' ? 'OWNED ✓' : owned && lake.bait === i ? 'EQUIPPED' : '🪙 ' + item[2],
      x + 430, y + 28, 20, owned ? '#2e8a4e' : '#b87a00', 'right', 900);
  });
}

function drawGuide(ctx, lake) {
  callout(ctx, 1, 320, 296, 'Perfect hook lights a lantern', 268, 400);
  callout(ctx, 2, 640, 300, 'Chain x' + Math.max(1, lake.chain) + ': rarer fish, x' + (1 + Math.max(1, lake.chain) * 0.25).toFixed(2) + ' value', LANTERN_X(Math.max(0, lake.chain - 1)), PIER_Y - 96);
  callout(ctx, 3, 980, 372, 'Keep tension in the green', 1045, 290);
  callout(ctx, 4, 1010, 470, 'Fish on the line — land it!', lake.hooked ? lake.hooked.x : 820, lake.hooked ? lake.hooked.y : 640);
  callout(ctx, 5, 300, 700, '24 fish · 6 spots · log & shop', 492, PIER_Y - 30);
  callout(ctx, 6, 920, 830, 'Max chain x8: Golden Koi!', 820, 700);
}

function drawBottomBar(ctx, lake) {
  ctx.fillStyle = 'rgba(28,24,58,0.94)'; ctx.fillRect(0, H - 92, W, 92);
  ctx.fillStyle = '#ffd54a'; ctx.fillRect(0, H - 92, W, 4);
  text(ctx, '🎙 ' + lake.commentary, 24, H - 62, 21, '#ffe9b8', 'left', 800);
  text(ctx, lake.message, 24, H - 28, 19, '#fff', 'left', 700);
  text(ctx, CONTROLS, W - 24, H - 28, 15.5, '#aebadd', 'right', 700);
}
