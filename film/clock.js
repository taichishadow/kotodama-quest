// 錄實際遊戲畫面時，把時間換成一格一格走，錄出來才不會掉格
{
  let now = 0, n = 0, seed = 7, raf = []; const timers = new Map(), base = 1767200000000, real = new MessageChannel(), wake = [];
  real.port1.onmessage = () => wake.shift()(); const breathe = () => new Promise(r => { wake.push(r); real.port2.postMessage(0); });
  Math.random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  Date.now = () => base + now; performance.now = () => now;
  window.setTimeout = (fn, ms = 0) => { timers.set(++n, [now + Math.max(0, ms), fn]); return n; }; window.clearTimeout = i => timers.delete(i);
  window.setInterval = () => 0; window.requestAnimationFrame = fn => raf.push(fn); window.cancelAnimationFrame = () => {};
  const old = new WeakSet();
  window.step = async dt => {
    const end = now + dt;
    for (;;) {
      await breathe();
      const next = [...timers].filter(x => x[1][0] <= end).sort((a, b) => a[1][0] - b[1][0] || a[0] - b[0])[0];
      if (!next) break;
      timers.delete(next[0]); now = Math.max(now, next[1][0]); next[1][1]();
    }
    now = end; const q = raf; raf = []; q.forEach(f => f(now));
    for (const a of document.getAnimations()) {
      if (a.playState === 'paused' || a.playState === 'finished') continue;
      const t = (old.has(a) ? a.currentTime : 0) + dt; old.add(a); a.playbackRate = 0; a.currentTime = t;
      if (t >= a.effect.getComputedTiming().endTime) { a.playbackRate = 1; a.finish(); }
    }
    await breathe();
  };
}
