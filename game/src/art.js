// Lantern-lit paper-cut winter lake: every creature is cut-paper shapes with
// thick ink outlines, halftone dots and flat colour — drawn, never loaded.
import { FISH } from './config.js';

export function paper(ctx, path, fill, ink = 'rgba(24,20,48,0.85)', lw = 3) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.stroke();
}

export function halftone(ctx, x, y, w, h, colour, gap = 14, r = 1.6) {
  ctx.fillStyle = colour;
  for (let yy = y; yy < y + h; yy += gap)
    for (let xx = x + ((yy / gap | 0) % 2) * gap / 2; xx < x + w; xx += gap) {
      ctx.beginPath(); ctx.arc(xx, yy, r, 0, 6.29); ctx.fill();
    }
}

// One paper-cut fish, facing right, centred at (x,y), length `len`.
export function drawFish(ctx, fishIdx, x, y, len, flip = 1, alpha = 1, t = 0) {
  const f = FISH[fishIdx], body = f[5], fin = f[6];
  const wig = Math.sin(t * 6 + x * 0.01) * len * 0.05;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  // tail
  paper(ctx, c => { c.moveTo(-len * 0.38, 0); c.lineTo(-len * 0.62, -len * 0.26 + wig); c.lineTo(-len * 0.56, 0); c.lineTo(-len * 0.62, len * 0.26 + wig); c.closePath(); }, fin);
  // body
  paper(ctx, c => {
    c.moveTo(-len * 0.42, 0);
    c.quadraticCurveTo(-len * 0.1, -len * 0.34, len * 0.3, -len * 0.16);
    c.quadraticCurveTo(len * 0.52, 0, len * 0.3, len * 0.16);
    c.quadraticCurveTo(-len * 0.1, len * 0.34, -len * 0.42, 0);
  }, body);
  // belly + stripes
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, len * 0.1, len * 0.36, len * 0.17, 0, 0, 6.29); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-len / 2, 0, len, len / 2);
  ctx.fillStyle = fin; ctx.globalAlpha = alpha * 0.75;
  for (let i = -2; i <= 2; i++) ctx.fillRect(i * len * 0.16 - 3, -len * 0.3, 7, len * 0.6);
  ctx.restore(); ctx.globalAlpha = alpha;
  // dorsal + pectoral fins
  paper(ctx, c => { c.moveTo(-len * 0.12, -len * 0.26); c.quadraticCurveTo(len * 0.05, -len * 0.4, len * 0.2, -len * 0.2); c.closePath(); }, fin, 'rgba(24,20,48,0.7)', 2.5);
  paper(ctx, c => { c.moveTo(len * 0.08, len * 0.12); c.quadraticCurveTo(len * 0.2, len * 0.34 + wig * 0.4, len * 0.3, len * 0.14); c.closePath(); }, fin, 'rgba(24,20,48,0.7)', 2.5);
  // gill, eye, mouth, sparkle for rare tiers
  ctx.strokeStyle = 'rgba(24,20,48,0.65)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(len * 0.22, 0, len * 0.15, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.34, -len * 0.07, len * 0.042, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#1c1838'; ctx.beginPath(); ctx.arc(len * 0.35, -len * 0.07, len * 0.022, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#1c1838'; ctx.beginPath(); ctx.arc(len * 0.46, len * 0.03, len * 0.05, 0.4, 2.2); ctx.stroke();
  if (f[1] >= 2) {
    ctx.fillStyle = f[1] >= 4 ? '#fff3b0' : 'rgba(255,255,255,0.9)';
    for (const [sx, sy] of [[-0.2, -0.34], [0.05, -0.42], [0.32, -0.3]]) {
      const px = sx * len, py = sy * len, r = len * 0.045;
      ctx.beginPath();
      ctx.moveTo(px, py - r); ctx.lineTo(px + r * 0.3, py - r * 0.3); ctx.lineTo(px + r, py);
      ctx.lineTo(px + r * 0.3, py + r * 0.3); ctx.lineTo(px, py + r); ctx.lineTo(px - r * 0.3, py + r * 0.3);
      ctx.lineTo(px - r, py); ctx.lineTo(px - r * 0.3, py - r * 0.3); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

// A glowing paper lantern on its post; lit ones throw warm light on the water.
export function drawLantern(ctx, x, y, lit, t, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (lit) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 95);
    g.addColorStop(0, 'rgba(255,196,86,0.55)'); g.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 95, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#3a2c4e'; ctx.fillRect(-3, 14, 6, 74);            // post
  ctx.fillRect(-20, -30, 40, 7);                                     // cap
  const flick = lit ? Math.sin(t * 9 + x) * 0.06 : 0;
  paper(ctx, c => { c.ellipse(0, 0, 21, 26, 0, 0, 6.29); },
    lit ? `rgba(255,${205 + flick * 200 | 0},110,1)` : '#8d93ad', 'rgba(24,20,48,0.9)', 3);
  ctx.strokeStyle = 'rgba(146,84,32,0.8)'; ctx.lineWidth = 2;
  for (const dx of [-13, 0, 13]) { ctx.beginPath(); ctx.ellipse(dx * 0.55, 0, Math.abs(dx) * 0.72 + 4, 25, 0, 0, 6.29); ctx.stroke(); }
  ctx.fillStyle = '#c94f2e'; ctx.fillRect(-3, 26, 6, 16);            // tassel
  ctx.restore();
}

// The fluffy pink angler in a lavender knit and scarf, rod in paw.
export function drawAngler(ctx, x, y, t, rodTip, straining) {
  ctx.save(); ctx.translate(x, y);
  const bob = Math.sin(t * 2.2) * 2;
  // tail fluff
  paper(ctx, c => { c.ellipse(-34, -18 + bob, 26, 20, -0.6, 0, 6.29); }, '#f6c9d9');
  // body: lavender knit sweater
  paper(ctx, c => { c.ellipse(0, -34 + bob, 36, 40, 0, 0, 6.29); }, '#b8a6e0');
  halftone(ctx, -30, -66 + bob, 60, 60, 'rgba(255,255,255,0.35)', 11, 1.5);
  ctx.fillStyle = '#e88ab0'; ctx.fillRect(-36, -16 + bob, 72, 9);    // sweater hem
  // head: round cream fluff, pink ears
  paper(ctx, c => { c.moveTo(-24, -104 + bob); c.lineTo(-34, -138 + bob); c.lineTo(-6, -118 + bob); c.closePath(); }, '#f6a8c4');
  paper(ctx, c => { c.moveTo(24, -104 + bob); c.lineTo(34, -138 + bob); c.lineTo(6, -118 + bob); c.closePath(); }, '#f6a8c4');
  paper(ctx, c => { c.arc(0, -92 + bob, 38, 0, 6.29); }, '#fff2e2');
  // dusty-pink scarf + mittens
  paper(ctx, c => { c.ellipse(0, -58 + bob, 34, 13, 0, 0, 6.29); }, '#d98aa8');
  paper(ctx, c => { c.moveTo(18, -52 + bob); c.lineTo(34, -52 + bob); c.lineTo(30, -18 + bob); c.lineTo(16, -22 + bob); c.closePath(); }, '#d98aa8');
  // face: determined fishing expression
  ctx.fillStyle = '#2b2340';
  ctx.beginPath(); ctx.arc(12, -94 + bob, 3.6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(-10, -94 + bob, 3.6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#2b2340'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(1, -82 + bob, 7, straining ? 3.4 : 0.3, straining ? 6.0 : 2.6); ctx.stroke();
  ctx.fillStyle = 'rgba(244,140,170,0.75)';
  ctx.beginPath(); ctx.ellipse(-22, -84 + bob, 8, 5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, -84 + bob, 8, 5, 0, 0, 6.29); ctx.fill();
  // paws gripping the rod
  paper(ctx, c => { c.arc(30, -44 + bob, 11, 0, 6.29); }, '#d98aa8');
  paper(ctx, c => { c.arc(46, -56 + bob, 10, 0, 6.29); }, '#d98aa8');
  // boots
  paper(ctx, c => { c.ellipse(-16, 2, 15, 8, 0, 0, 6.29); }, '#7a4a5e');
  paper(ctx, c => { c.ellipse(16, 2, 15, 8, 0, 0, 6.29); }, '#7a4a5e');
  ctx.restore();
  // rod: a bending bamboo arc from paws to tip
  const bend = straining ? 46 : 14;
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 24, y - 38);
  ctx.quadraticCurveTo(x + 150, y - 150 + bend, rodTip.x, rodTip.y); ctx.stroke();
  ctx.strokeStyle = '#c98f4e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 24, y - 40);
  ctx.quadraticCurveTo(x + 150, y - 152 + bend, rodTip.x, rodTip.y - 2); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a84c'; ctx.beginPath(); ctx.arc(x + 52, y - 34, 10, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#5e4a1e'; ctx.lineWidth = 2.5; ctx.stroke();
}

// Maron the squirrel companion, guarding the acorn bucket.
export function drawSquirrel(ctx, x, y, t, excited) {
  ctx.save(); ctx.translate(x, y);
  const hop = excited ? Math.abs(Math.sin(t * 8)) * 10 : Math.sin(t * 2.6) * 1.5;
  ctx.translate(0, -hop);
  paper(ctx, c => { c.ellipse(-20, -34, 13, 30, 0.5, 0, 6.29); }, '#c98a5a'); // big tail
  paper(ctx, c => { c.ellipse(0, -18, 17, 20, 0, 0, 6.29); }, '#e0aa72');
  paper(ctx, c => { c.ellipse(2, -12, 10, 13, 0, 0, 6.29); }, '#fff0dc');
  paper(ctx, c => { c.moveTo(-10, -52); c.lineTo(-14, -70); c.lineTo(-2, -58); c.closePath(); }, '#c98a5a');
  paper(ctx, c => { c.moveTo(10, -52); c.lineTo(14, -70); c.lineTo(2, -58); c.closePath(); }, '#c98a5a');
  paper(ctx, c => { c.arc(0, -44, 16, 0, 6.29); }, '#e8b882');
  ctx.fillStyle = '#2b2340';
  ctx.beginPath(); ctx.arc(6, -46, 2.6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(-5, -46, 2.6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#2b2340'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1, -38, 4, 0.3, 2.8); ctx.stroke();
  // held acorn
  paper(ctx, c => { c.ellipse(12, -22, 6, 8, 0.4, 0, 6.29); }, '#a86e34');
  ctx.fillStyle = '#6e4a22'; ctx.beginPath(); ctx.ellipse(10, -29, 7, 4, 0.4, 0, 6.29); ctx.fill();
  ctx.restore();
}

export function drawPine(ctx, x, y, s, colour, snow = '#eef4fb') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#4a3628'; ctx.fillRect(-4, -18, 8, 20);
  for (let i = 0; i < 3; i++) {
    const w = 44 - i * 11, yy = -14 - i * 30;
    paper(ctx, c => { c.moveTo(-w, yy); c.lineTo(0, yy - 46); c.lineTo(w, yy); c.closePath(); }, colour, 'rgba(20,24,44,0.55)', 2.5);
    ctx.fillStyle = snow;
    ctx.beginPath(); ctx.moveTo(-w * 0.55, yy - 16); ctx.lineTo(0, yy - 46); ctx.lineTo(w * 0.55, yy - 16);
    ctx.quadraticCurveTo(0, yy - 8, -w * 0.55, yy - 16); ctx.fill();
  }
  ctx.restore();
}
