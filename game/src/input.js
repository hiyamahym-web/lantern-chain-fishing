// Keyboard + mouse: SPACE (or hold mouse) casts, hooks and reels;
// arrows/1-6 change spot, B shop, L log, G guide, M mute.
export function bindInput(lake, sfx, toggleMute) {
  const input = { reel: false };
  let spaceDown = false;

  function press() {
    if (lake.state === 'shop' || lake.state === 'log') { lake.state = 'ready'; return; }
    if (lake.state === 'caught') { lake.state = 'ready'; lake.startPower(); return; }
    if (lake.state === 'ready') lake.startPower();
    else if (lake.state === 'bite') {
      const q = lake.pressHook();
      if (q === 'perfect') sfx.perfect(); else if (q === 'good') sfx.good(); else sfx.miss();
    }
    input.reel = true;
  }
  function release() {
    if (lake.state === 'power') { lake.releaseCast(); sfx.cast(); setTimeout(() => sfx.splash(), 260); }
    input.reel = false;
  }

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (e.code === 'Space') { e.preventDefault(); if (!spaceDown) { spaceDown = true; press(); } }
    else if (k === 'arrowright') lake.chooseSpot(Math.min(5, lake.spot + 1));
    else if (k === 'arrowleft') lake.chooseSpot(Math.max(0, lake.spot - 1));
    else if (k >= '1' && k <= '6') lake.chooseSpot(+k - 1);
    else if (k === 'b') lake.state = lake.state === 'shop' ? 'ready' : 'shop';
    else if (k === 'l') lake.state = lake.state === 'log' ? 'ready' : 'log';
    else if (k === 'g') lake.guide = !lake.guide;
    else if (k === 'm') toggleMute();
    else if (lake.state === 'shop' && k === 'arrowdown') lake.shopCursor = (lake.shopCursor + 1) % 12;
    else if (lake.state === 'shop' && k === 'arrowup') lake.shopCursor = (lake.shopCursor + 11) % 12;
    else if (lake.state === 'shop' && k === 'enter') { if (lake.buy(lake.shopCursor)) sfx.coin(); }
  });
  window.addEventListener('keyup', e => {
    if (e.code === 'Space') { spaceDown = false; release(); }
  });
  window.addEventListener('mousedown', e => { if (e.button === 0) press(); });
  window.addEventListener('mouseup', () => release());
  return input;
}
