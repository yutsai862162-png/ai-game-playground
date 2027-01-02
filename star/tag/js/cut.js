window.G = window.G || {};
(() => {
  const $ = i => document.getElementById(i), T = G.cutT = { load: 6000, stall: 4000, tap: 15000, fade: 500 };
  const C = G.cut = { on: false, why: '' }; const F = {};
  const v = () => $('cutv'), A = () => G.audio;
  const can = () => { try { return !!v().canPlayType('video/mp4; codecs="avc1.64001F"'); } catch { return false; } };
  const get = u => fetch(u).then(r => r.ok ? r : Promise.reject(new Error(u)));
  C.load = (n = 'moon_in') => { const q = F[n] = F[n] || {}; return q.got = q.got || (async () => {
    if (!can()) throw new Error('mp4');
    const a = get(`s/${n}.mp3`).then(r => r.arrayBuffer()).then(b => A().decode(b)).then(b => { q.snd = b; }).catch(() => { });
    q.url = URL.createObjectURL(new Blob([await (await get(`s/${n}.mp4`)).arrayBuffer()], { type: 'video/mp4' })); await Promise.race([a, new Promise(r => setTimeout(r, 1500))]);
  })().catch(e => { q.got = null; throw e; }); };
  C.play = (n = 'moon_in') => new Promise(done => {
    const q = F[n] = F[n] || {};
    const box = $('cut'), V = v(), tap = $('cuttap'), t0 = Date.now(); let off = [], src = null, over = false, last = -1, moved = t0, wait = 'load', since = t0;
    const hush = () => { if (src) { try { src(); } catch { } src = null; } };
    const end = why => {
      if (over) return; over = true; C.why = why; C.on = false; clearInterval(iv); hush(); off.forEach(f => f()); try { V.paused || V.pause(); } catch { }
      box.classList.add('out'); setTimeout(() => { if (C.on) return; box.hidden = true; box.classList.remove('out'); tap.hidden = true; if (V.getAttribute('src')) try { V.removeAttribute('src'); V.load(); } catch { } }, T.fade); done(why);
    };
    const on = (o, k, f, c) => { o.addEventListener(k, f, c); off.push(() => o.removeEventListener(k, f, c)); };
    const ask = () => { if (over || wait === 'tap') return; wait = 'tap'; since = Date.now(); tap.hidden = false; };
    const run = () => { if (over) return; wait = 'play'; moved = Date.now(); tap.hidden = true; let p; try { p = V.play(); } catch { return end('play'); } if (p && p.catch) p.catch(e => { if (over || document.hidden || e && e.name === 'AbortError') return; e && e.name === 'NotAllowedError' && !C.asked ? (C.asked = true, ask()) : end('play'); }); };
    C.pause = p => { if (over) return; if (p) { hush(); try { V.pause(); } catch { } } else { since = moved = Date.now(); if (wait === 'play') run(); } }; C.kill = () => { if (over) return; done = () => { }; end('kill'); box.hidden = true; };
    C.on = true; C.why = ''; C.asked = false; V.muted = true; V.defaultMuted = true; box.classList.remove('out'); box.hidden = false; tap.hidden = true;
    on($('cutskip'), 'click', () => end('skip')); on(tap, 'click', run);
    on(window, 'keydown', e => { if (!/^(Escape|Enter|Space|KeyE)$/.test(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) end('skip'); }, true);
    V.style.objectFit = n === 'moon_in' ? '' : 'contain';
    on(V, 'playing', () => { hush(); if (!over && q.snd) src = A().clip(q.snd, V.currentTime); }); on(V, 'pause', hush); on(V, 'waiting', hush); on(V, 'ended', () => end('end')); on(V, 'error', () => { if (q.url && V.getAttribute('src')) end('error'); });
    on(document, 'visibilitychange', () => { if (wait !== 'play' || G.frozen) return; if (document.hidden) { hush(); try { V.pause(); } catch { } } else run(); });
    const iv = setInterval(() => {
      const n = Date.now(); if (document.hidden) { moved = since = n; return; }
      if (wait === 'load') { if (n - since > T.load) end('load'); return; } if (wait === 'tap') { if (n - since > T.tap) end('tap'); return; }
      if (V.currentTime !== last) { last = V.currentTime; moved = n; } if (V.duration > 0 && V.currentTime >= V.duration - .03) return end('end'); if (n - moved > T.stall) end('stall');
    }, 200);
    C.load(n).then(() => { if (over) return; V.src = q.url; if (G.frozen) wait = 'play'; else run(); }, () => end('load'));
  });
})();
