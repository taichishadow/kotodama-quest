'use strict';
// 音效、背景音樂（程式合成）與日語發音（預錄語音檔，載入失敗才用裝置內建語音）
const Snd = (() => {
  let ctx, bus, timer, next = 0, step = 0, voice = null, off = false;
  const on = k => DB.set[k];
  function start() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ctx = new C(); bus = ctx.createGain(); bus.gain.value = .5; bus.connect(ctx.destination);
    }
    if (ctx.state === 'suspended' && !document.hidden && !off) ctx.resume();
    // 手機要在第一次點擊時播過，之後才能自動發音
    if (!ready) { ready = true; clip.src = MUTE; clip.play().catch(() => {}); }
    if (!timer) timer = setInterval(music, 150);
  }
  function tone(f, t, len, vol, type = 'triangle', to) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02);
  }
  // 都節音階，輕輕的琴聲
  const SCALE = [293.7, 311.1, 392, 440, 466.2, 587.3, 622.3];
  const TUNE = [0, -1, 2, -1, 3, 4, 3, -1, 2, -1, 1, 0, -1, -1, 0, -1, 3, -1, 5, -1, 4, 3, 2, -1, 3, -1, 1, -1, 0, -1, -1, -1];
  function music() {
    if (!on('music') || ctx.state !== 'running') { next = 0; return; }
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .4) {
      const n = TUNE[step % TUNE.length];
      if (n >= 0) tone(SCALE[n], next, .9, .07);
      if (step % 8 === 0) tone(SCALE[step % 16 ? 2 : 0] / 2, next, 1.4, .07, 'sine');
      step++; next += .3;
    }
  }
  const FX = {
    tap: t => tone(660, t, .06, .1),
    good: t => { tone(660, t, .12, .2); tone(990, t + .08, .2, .2); },
    bad: t => tone(200, t, .3, .2, 'sawtooth', 110),
    hit: t => tone(180, t, .18, .5, 'square', 50),
    crit: t => { tone(260, t, .22, .5, 'square', 50); tone(1320, t, .25, .15); },
    block: t => { tone(880, t, .15, .2, 'sine'); tone(1174, t + .04, .25, .2, 'sine'); },
    slash: t => { tone(1800, t, .12, .12, 'sawtooth', 300); tone(160, t + .03, .15, .4, 'square', 60); },
    magic: t => [0, 1, 2, 3].forEach(i => tone(600 + i * 260, t + i * .05, .25, .12, 'sine', 1200 + i * 300)),
    heal: t => [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * .07, .4, .12, 'sine')),
    boom: t => { tone(120, t, .6, .7, 'sawtooth', 30); tone(70, t, .7, .6, 'square', 28); },
    hurt: t => tone(140, t, .28, .5, 'sawtooth', 60),
    win: t => [0, 2, 3, 5].forEach((n, i) => tone(SCALE[n] * 2, t + i * .13, .4, .2)),
    lose: t => [3, 2, 1, 0].forEach((n, i) => tone(SCALE[n], t + i * .2, .5, .2)),
  };
  const fx = n => { if (on('sfx') && ctx && ctx.state === 'running') FX[n](ctx.currentTime); };

  const synth = window.speechSynthesis;
  const find = () => { voice = synth.getVoices().find(v => /^ja([-_]|$)/i.test(v.lang)) || null; };
  if (synth) { find(); synth.addEventListener?.('voiceschanged', find); }
  const clips = typeof VOICE === 'undefined' ? {} : VOICE, clip = new Audio();
  const MUTE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==';
  let ready = false;
  const hasClips = Object.keys(clips).length > 0;
  const canSpeak = () => on('voice') && (hasClips || !!voice);
  // 唸出一個學習項目；兩種語音都不能用時呼叫 fail
  function say(it, fail) {
    if (!on('voice')) return;
    hush();
    const spare = () => voice ? speak(it.jp) : fail?.();
    if (!clips[it.id]) return spare();
    const f = clips[it.id], my = ++turn;
    const play = left => {
      clip.onerror = () => { clip.onerror = null; left ? setTimeout(() => my === turn && play(left - 1), 300) : spare(); };
      clip.src = blobs[f] || url(f);
      clip.play().catch(() => {}); // 檔案壞掉由 onerror 處理；被瀏覽器擋下時可以再按一次
    };
    play(1);
  }
  // 先把會用到的語音載好，點下去才能馬上出聲；越晚要求的越先載
  const blobs = {}, url = f => `voice/${f}.mp3`, tried = {};
  let turn = 0, queue = [], active = 0;
  function load(items) {
    if (!on('voice') || !/^http/.test(location.protocol)) return;
    queue = [...new Set([...items.map(x => clips[x.id]), ...queue])].filter(f => f && !blobs[f] && !(tried[f] > 2));
    while (active < 4 && queue.length) fetchOne(queue.shift());
  }
  function fetchOne(f) {
    active++; tried[f] = (tried[f] || 0) + 1;
    fetch(url(f)).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { blobs[f] ||= URL.createObjectURL(b); }).catch(() => queue.unshift(f)).finally(() => { active--; load([]); });
  }
  const hush = () => { turn++; clip.onerror = null; clip.pause(); synth?.cancel(); };
  const busy = () => !clip.paused && !clip.ended || !!synth?.speaking;
  function speak(text) {
    // 單一假名改用片假名送出，避免「は」被唸成助詞 wa
    if (/^[ぁ-ゖ]$/.test(text)) text = String.fromCharCode(text.charCodeAt(0) + 0x60);
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = 'ja-JP'; u.rate = .85;
    synth.speak(u);
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden || off ? ctx.suspend() : ctx.resume(); if (document.hidden) hush(); });
  // 播片頭時，先停掉遊戲的音樂和音效
  const mute = v => { off = v; if (ctx) v ? ctx.suspend() : ctx.resume(); };
  return { mute, start, fx, say, canSpeak, hasClips, hasVoice: () => !!voice, hush, busy, load };
})();
