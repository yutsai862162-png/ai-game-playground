window.G = window.G || {};
(() => {
  const R = G.tag = { COUNT: 20e3, PLAY: 300e3, SAFE: 6e3, SOLO: 9e3, LIVES: 3, K: { start: 1, note: 2, catch: 3, free: 4, hide: 5, out: 6, exit: 7, look: 8, over: 9, bye: 200 } }, K = R.K;
  R.NOTES = [[-17.5, -12], [-15.8, -19.5], [-12.6, -25.4], [-12, -39.4], [-7.6, -38.5], [-8.6, -53.5], [1.5, -43.5], [3.6, -54.5], [11.4, -43.2], [18.6, -47.5], [13.2, -30.5], [18.5, -27], [15.2, -18], [8.6, -25.8], [-6.2, -19.8], [5.6, -11.2], [-8.2, -31.5], [19, -11.5]];
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  R.pick = (seed, n) => { const f = rng(seed * 7919 + 17), L = R.NOTES.map((_, i) => i), o = []; while (o.length < n && L.length) { const i = L.splice(Math.floor(f() * L.length), 1)[0]; if (o.every(j => Math.hypot(R.NOTES[i][0] - R.NOTES[j][0], R.NOTES[i][1] - R.NOTES[j][1]) > 6) || L.length < 2) o.push(i); } return o; };
  R.fresh = () => ({ ph: 'room', round: 0, last: -1 });
  const kids = s => s.kids.filter(i => !s.gone[i]), free = s => kids(s).filter(i => !s.got[i] && !s.exit[i]);
  const end = (s, win, t) => { s.ph = 'end'; s.win = win; s.te = t; }; R.free = free; R.kidsLeft = kids;
  const check = (s, t) => { if (s.ph !== 'play') return; if (!kids(s).length) return end(s, 'none', t); const f = free(s), out = kids(s).some(i => s.exit[i]); if (f.length) return; if (out) return end(s, 'kids', t); if (s.solo && kids(s).every(i => s.n[i] < R.LIVES)) return; end(s, 'moon', t); };
  R.time = (s, t) => { if (s.ph !== 'play') return s; if (s.solo) for (const i of kids(s)) if (s.got[i] && s.n[i] < R.LIVES && t >= s.got[i] + R.SOLO) { s.got[i] = 0; s.safe[i] = t + R.SAFE; } if (t >= s.t0 + R.COUNT + R.PLAY) end(s, kids(s).some(i => s.exit[i]) ? 'kids' : 'moon', s.t0 + R.COUNT + R.PLAY); return s; };
  R.on = (s, e) => {
    R.time(s, e.t); const i = e.id, kid = s.kids && s.kids.includes(i) && !s.gone[i];
    if (e.k === K.start) { if (s.ph === 'play') return s; const L = [0, 1, 2, 3].filter(q => e.b >> q & 1); if (L.length < 2 || !L.includes(e.a) || !L.includes(i)) return s; const k = L.filter(q => q !== e.a); return Object.assign(s, { ph: 'play', round: e.t || 1, t0: e.t, moon: e.a, last: e.a, kids: k, solo: k.length === 1, notes: R.pick(e.d, k.length * 2 + 1), has: {}, got: {}, n: { 0: 0, 1: 0, 2: 0, 3: 0 }, safe: {}, hid: {}, exit: {}, gone: {}, look: null, win: '' }); }
    if (e.k === K.bye) { if (s.ph === 'play') { s.gone[i] = 1; delete s.hid[i]; if (i === s.moon) end(s, 'none', e.t); else check(s, e.t); } return s; }
    if (s.ph !== 'play') return s; const on = e.t >= s.t0 + R.COUNT, act = kid && !s.got[i] && !s.exit[i];
    if (e.k === K.note) { if (act && s.hid[i] === undefined && s.notes.includes(e.a) && s.has[e.a] === undefined) s.has[e.a] = i; }
    else if (e.k === K.catch || e.k === K.look) { if (i !== s.moon || !on) return s; if (e.k === K.look) s.look = { a: e.a, t: e.t, hit: -1 }; for (const v of free(s)) { const hit = e.k === K.look ? s.hid[v] === e.a : v === e.a && s.hid[v] === undefined; if (!hit || e.t < (s.safe[v] || 0)) continue; s.got[v] = e.t; s.n[v]++; delete s.hid[v]; if (e.k === K.look) s.look.hit = v; } check(s, e.t); }
    else if (e.k === K.free) { if (act && s.got[e.a] && e.a !== i && !s.gone[e.a]) { s.got[e.a] = 0; s.safe[e.a] = e.t + R.SAFE; } }
    else if (e.k === K.hide) { if (act && !Object.entries(s.hid).some(([q, p]) => +q !== i && p === e.a)) s.hid[i] = e.a; }
    else if (e.k === K.out) delete s.hid[i];
    else if (e.k === K.exit) { if (act && R.all(s)) { s.exit[i] = e.t; check(s, e.t); } }
    return s;
  };
  R.all = s => s.notes.every(n => s.has[n] !== undefined); R.count = s => s.notes.filter(n => s.has[n] !== undefined).length;
})();
