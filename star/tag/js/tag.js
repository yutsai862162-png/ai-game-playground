window.G = window.G || {};
(() => {
  const R = G.tag = { COUNT: 20e3, PLAY: 300e3, SAFE: 6e3, SOLO: 9e3, LIVES: 3, CARD: 9e3, CALM: 3500, P: { COUNT: 12e3, PLAY: 140e3 }, W: { PLAY: 90e3, AUTO: 6500, MIN: 1700, RED: 3800, MINR: 1500, LATE: 2500 }, K: { start: 1, note: 2, catch: 3, free: 4, hide: 5, out: 6, exit: 7, look: 8, over: 9, clone: 10, turn: 11, back: 12, touch: 13, bye: 200 } }, K = R.K;
  R.NOTES = [[-17.5, -12], [-15.8, -19.5], [-12.6, -25.4], [-12, -39.4], [-7.6, -38.5], [-8.6, -53.5], [1.5, -43.5], [3.6, -54.5], [11.4, -43.2], [18.6, -47.5], [13.2, -30.5], [18.5, -27], [15.2, -18], [8.6, -25.8], [-6.2, -19.8], [5.6, -11.2], [-8.2, -31.5], [19, -11.5]];
  R.LOOP = [[0, -12.5], [-4.5, -15], [-6.25, -18.5], [-8, -23.5], [-12.5, -27], [-9, -36.5], [0, -41], [9, -36.5], [9.25, -29.75], [10.75, -27], [12.75, -24.5], [14, -19.5], [13, -19], [9.5, -18.25], [6.25, -18.5], [4.5, -15.5]];
  const LEN = R.LOOP.map((p, i) => { const q = R.LOOP[(i + 1) % R.LOOP.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), SUM = LEN.reduce((a, b) => a + b);
  R.cloneAt = (off, ms) => { let d = (off * SUM + ms / 1000 * 1.9) % SUM, i = 0; while (d > LEN[i]) d -= LEN[i++]; const a = R.LOOP[i], b = R.LOOP[(i + 1) % R.LOOP.length], k = d / LEN[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))]; };
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  R.pick = (seed, n) => { const f = rng(seed * 7919 + 17), L = R.NOTES.map((_, i) => i), o = []; while (o.length < n && L.length) { const i = L.splice(Math.floor(f() * L.length), 1)[0]; if (o.every(j => Math.hypot(R.NOTES[i][0] - R.NOTES[j][0], R.NOTES[i][1] - R.NOTES[j][1]) > 6) || L.length < 2) o.push(i); } return o; };
  R.fresh = () => ({ ph: 'room', round: 0, last: -1, tm: 0 });
  const kids = s => s.kids.filter(i => !s.gone[i]), free = s => kids(s).filter(i => !s.got[i] && !s.exit[i]); R.free = free; R.kidsLeft = kids;
  const add = (s, i, n) => { if (s.pts) s.pts[i] = (s.pts[i] || 0) + n; };
  R.events = (seed, game, n, base, len) => { const f = rng(seed * 31 + 5), L = game === 'hunt' ? ['dark', 'two', 'swap'] : n > 1 ? ['swap', 'dark'] : ['dark'], o = [], at = game === 'hunt' ? [.16, .5] : [.17, .46]; L.sort(() => 0); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } at.forEach((a, i) => { const k = L[i]; if (!k) return; const t = Math.round(base + len * (a + f() * .10)); o.push({ k, t, e: t + { dark: 12e3, two: 25e3, swap: R.CALM }[k], off: f(), turn: 1 + Math.floor(f() * 2) }); }); return o; };
  const begin = (s, t, game, moon, L, seed) => { const k = L.filter(q => q !== moon), pa = !!s.party, hunt = game === 'hunt', cnt = hunt ? pa ? R.P.COUNT : R.COUNT : 3000, len = hunt ? pa ? R.P.PLAY : R.PLAY : R.W.PLAY;
    Object.assign(s, { ph: 'play', game, round: t || 1, t0: t, cnt, len, moon, last: moon, kids: k, solo: k.length === 1, notes: hunt ? R.pick(seed, pa ? k.length + 2 : k.length * 2 + 1) : [], has: {}, got: {}, n: { 0: 0, 1: 0, 2: 0, 3: 0 }, safe: {}, hid: {}, exit: {}, look: null, win: '', evs: R.events(seed, game, k.length, t + cnt, len), st: { f: 0, t: t + cnt }, done: [], backs: {}, pts: {} }); if (!pa) s.gone = {}; };
  const end = (s, win, t) => { s.win = win; s.te = t; if (!s.party) { s.ph = 'end'; return; } const p = s.party, left = p.L.filter(i => !s.gone[i]);
    if (s.game === 'hunt') { if (win === 'moon' && kids(s).length && kids(s).every(i => s.got[i])) add(s, s.moon, 3); } else if (win !== 'none') for (const i of kids(s)) if (!s.done.includes(i)) add(s, s.moon, 2);
    for (const i of p.L) p.sum[i] += s.pts[i] || 0; p.res = { game: s.game, win, moon: s.moon, pts: { ...s.pts } }; p.r++; s.tc = t;
    if (left.length < 2 || p.r >= p.n) { s.ph = 'end'; const m = Math.max(...left.map(i => p.sum[i])), lo = Math.min(...left.map(i => p.sum[i])); p.champ = left.filter(i => p.sum[i] === m); p.low = left.filter(i => p.sum[i] === lo).pop(); p.over = 1; s.last = -1; s.next = p.low; } else { s.ph = 'card'; plan(s); } };
  const plan = s => { const p = s.party, n = p.L.length; let m = p.L[(p.o + p.r) % n]; for (let i = 0; i < n && s.gone[m]; i++) m = p.L[(p.L.indexOf(m) + 1) % n]; p.moon = m; p.game = p.games[p.r]; };
  const check = (s, t) => { if (s.ph !== 'play') return; if (!kids(s).length) return end(s, 'none', t); if (s.game === 'statue') { if (kids(s).every(i => s.done.includes(i))) end(s, 'kids', t); return; } const f = free(s), out = kids(s).some(i => s.exit[i]); if (f.length) return; if (out) return end(s, 'kids', t); if (s.solo && kids(s).every(i => s.n[i] < R.LIVES)) return; end(s, 'moon', t); };
  const next = s => { if (s.ph === 'card') return [s.tc + R.CARD, () => begin(s, s.tc + R.CARD, s.party.game, s.party.moon, s.party.L.filter(i => !s.gone[i]), s.party.seed + s.party.r * 101)]; if (s.ph !== 'play') return null; const L = [[s.t0 + s.cnt + s.len, () => end(s, s.game === 'hunt' ? kids(s).some(i => s.exit[i]) ? 'kids' : 'moon' : s.done.length ? 'kids' : 'moon', s.t0 + s.cnt + s.len)]];
    if (s.solo && s.game === 'hunt') for (const i of kids(s)) if (s.got[i] && s.n[i] < R.LIVES) { const t = s.got[i] + R.SOLO; L.push([t, () => { s.got[i] = 0; s.safe[i] = t + R.SAFE; }]); }
    if (s.game === 'statue') { const t = s.st.t + (s.st.f ? R.W.RED : R.W.AUTO); L.push([t, () => { s.st = { f: s.st.f ? 0 : 1, t }; }]); } return L.reduce((a, b) => b[0] < a[0] ? b : a); };
  R.time = (s, t) => { for (let i = 0; i < 400; i++) { const n = next(s); if (!n || n[0] > t) break; n[1](); } s.tm = Math.max(s.tm || 0, t); return s; };
  const calm = (s, t) => s.evs.some(e => e.k === 'swap' && t >= e.t - 200 && t < e.e); R.now = (s, t) => s.ph === 'play' ? s.evs.find(e => t >= e.t && t < e.e) : null;
  R.on = (s, e) => {
    if (e.k !== K.start || s.ph !== 'room') R.time(s, e.t); s.tm = Math.max(s.tm || 0, e.t); const i = e.id, kid = s.kids && s.kids.includes(i) && !s.gone[i];
    if (e.k === K.start) { if (s.ph === 'play' || s.ph === 'card') return s; const L = [0, 1, 2, 3].filter(q => e.b >> q & 1); if (L.length < 2 || !L.includes(e.a) || !L.includes(i)) return s; s.gone = {}; s.party = null; if (!e.c) { begin(s, e.t, 'hunt', e.a, L, e.d); return s; }
      const n = L.length === 3 ? 6 : 4, f = rng(e.d * 13 + 3), g = []; for (let j = 0; j < n; j += 2) g.push(...(f() < .5 ? ['hunt', 'statue'] : ['statue', 'hunt'])); if (L.length === 2) [g[2], g[3]] = [g[1], g[0]]; if (L.length === 4) g.splice(0, 4, ...(f() < .5 ? ['statue', 'hunt', 'statue', 'hunt'] : ['hunt', 'statue', 'hunt', 'statue'])); if (L.length === 3) g.splice(0, 6, 'statue', 'hunt', 'statue', 'hunt', 'statue', 'hunt');
      s.party = { L, o: L.indexOf(e.a), n, r: 0, seed: e.d, games: g, sum: Object.fromEntries(L.map(q => [q, 0])), res: null }; s.ph = 'card'; s.tc = e.t; s.round = 0; plan(s); return s; }
    if (e.k === K.bye) { if (s.ph === 'play' || s.ph === 'card') { s.gone[i] = 1; if (s.hid) delete s.hid[i]; if (s.ph === 'card') { if (s.party.L.filter(q => !s.gone[q]).length < 2) { s.party.r = s.party.n; s.party.champ = s.party.L.filter(q => !s.gone[q]); s.party.over = 1; s.ph = 'end'; s.te = e.t; s.win = 'none'; } else plan(s); } else if (i === s.moon) end(s, 'none', e.t); else check(s, e.t); } return s; }
    if (s.ph !== 'play') return s; const on = e.t >= s.t0 + s.cnt;
    if (s.game === 'statue') {
      if (!on) return s; const W = R.W;
      if (e.k === K.turn && i === s.moon) { if (e.a === 2) { if (!s.st.f) s.fake = e.t; } else if (e.a === 1 ? !s.st.f && e.t >= s.st.t + W.MIN : s.st.f && e.t >= s.st.t + W.MINR) s.st = { f: e.a, t: e.t }; }
      else if (e.k === K.back && kid && !s.done.includes(i)) { if (s.st.f || e.t < s.st.t + W.LATE) { s.backs[i] = (s.backs[i] || 0) + 1; if (Object.values(s.backs).reduce((a, b) => a + b) <= 5) add(s, s.moon, 1); } }
      else if (e.k === K.touch && kid && !s.done.includes(i)) { s.done.push(i); add(s, i, 6 - s.done.length); check(s, e.t); } return s; }
    const act = kid && !s.got[i] && !s.exit[i], got = v => { s.got[v] = e.t; s.n[v]++; delete s.hid[v]; add(s, s.moon, 2); };
    if (e.k === K.note) { if (act && s.hid[i] === undefined && s.notes.includes(e.a) && s.has[e.a] === undefined) { s.has[e.a] = i; add(s, i, 1); } }
    else if (e.k === K.catch || e.k === K.look) { if (i !== s.moon || !on) return s; if (e.k === K.look) s.look = { a: e.a, t: e.t, hit: -1 }; else if (calm(s, e.t)) return s; for (const v of free(s)) { const hit = e.k === K.look ? s.hid[v] === e.a : v === e.a && s.hid[v] === undefined; if (!hit || e.t < (s.safe[v] || 0)) continue; got(v); if (e.k === K.look) s.look.hit = v; } check(s, e.t); }
    else if (e.k === K.clone) { if (act && on && s.hid[i] === undefined && e.t >= (s.safe[i] || 0) && s.evs.some(v => v.k === 'two' && e.t > v.t + 2000 && e.t < v.e + 1500)) { got(i); check(s, e.t); } }
    else if (e.k === K.free) { if (act && s.got[e.a] && e.a !== i && !s.gone[e.a]) { s.got[e.a] = 0; s.safe[e.a] = e.t + R.SAFE; add(s, i, 1); } }
    else if (e.k === K.hide) { if (act && !Object.entries(s.hid).some(([q, p]) => +q !== i && p === e.a)) s.hid[i] = e.a; }
    else if (e.k === K.out) delete s.hid[i];
    else if (e.k === K.exit) { if (act && R.all(s)) { s.exit[i] = e.t; add(s, i, 3); check(s, e.t); } }
    return s;
  };
  R.replay = L => { const s = R.fresh(); for (const e of L) R.on(s, e); return s; };
  R.all = s => s.notes.every(n => s.has[n] !== undefined); R.count = s => s.notes.filter(n => s.has[n] !== undefined).length;
})();
