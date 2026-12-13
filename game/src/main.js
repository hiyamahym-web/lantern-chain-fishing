// Lantern Chain Fishing — hook in the perfect window to light the lanterns,
// draw rarer fish to the glow, and surface the Golden Koi at max chain x8.
// 24 fish · 6 spots · 12 baits & upgrades · lantern-lit paper-cut winter lake.
import { W, H } from './config.js';
import { Lake } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { sfx, toggleMute } from './sound.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const lake = new Lake(Number(params.get('seed') || 7));
const shot = params.get('shot');
if (shot) stageShot(shot, lake);
const input = bindInput(lake, sfx, toggleMute);

function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + 'px';
  canvas.style.height = H * scale + 'px';
}
addEventListener('resize', fit); fit();

let last = performance.now(), wasBite = false, wasCaught = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) {
    lake.update(dt, input);
    if (lake.state === 'bite' && !wasBite) sfx.bite();
    wasBite = lake.state === 'bite';
    if (lake.caught !== wasCaught) { wasCaught = lake.caught; sfx.catch(); setTimeout(() => sfx.coin(), 350); }
  }
  render(ctx, lake);
  const status = document.getElementById('status');
  if (status) status.textContent = lake.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
