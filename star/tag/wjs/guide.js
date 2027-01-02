window.G = window.G || {};
(() => {
  const $ = i => document.getElementById(i), C = G.guide = { n: 0 }, dots = [], touch = matchMedia('(pointer:coarse)').matches;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  let v3, coach = null;
  C.at = p => { const c = G.state.E.cam; v3 = v3 || new THREE.Vector3(); c.updateMatrixWorld(); v3.set(p[0], p[1], p[2]).applyMatrix4(c.matrixWorldInverse); const front = v3.z < -.05; v3.applyMatrix4(c.projectionMatrix); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, front }; };
  let to = null, then = null;
  C.face = (p, f) => { const pl = G.state.pl, dx = p[0] - pl.x, dz = p[2] - pl.z, h = Math.hypot(dx, dz); if (h < .05) return f && f(); to = [Math.atan2(-dx, -dz), p[1] === undefined ? 0 : cl(Math.atan2(p[1] - 1.42 - pl.y, h), -1.1, 1.1), 0]; then = f || null; };
  C.stop = () => { to = then = null; };
  C.turning = () => !!to;
  const mk = () => { const b = document.createElement('i'); b.className = 'dotm'; $('dots').append(b); return b; };
  C.list = []; const reach = s => Math.hypot(s.p[0] - G.state.pl.x, s.p[2] - G.state.pl.z);
  function dotsUp() {
    const L = C.list = []; if (!G.held() && !(coach && coach.n < 3)) for (const s of G.spotList()) { if (s.nd) continue; const d = reach(s); if (d > s.r + 2.4) continue; const q = C.at(s.p); if (!q.front || q.x < 8 || q.x > innerWidth - 8 || q.y < 40 || q.y > innerHeight - 20) continue; if (G.spotSeen(s) && d > s.r) continue; L.push({ s, x: q.x, y: q.y, d }); }
    L.sort((a, b) => a.d - b.d); L.length = Math.min(L.length, 6); while (dots.length < L.length) dots.push(mk());
    dots.forEach((e, i) => { const o = L[i];  if (!o || i > 2 || o.d > o.s.r + (coach ? 2.4 : .9)) { if (!e.hidden) e.hidden = true; return; } e.hidden = false; e.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; e.className = 'dotm' + (o.d <= o.s.r ? ' in' : '') + (G.near() === o.s || G.near() && G.near().act === o.s.act && G.near().p[0] === o.s.p[0] ? ' cur' : ''); });
  }
  C.tap = (x, y) => {
    if (G.held()) return; let b = null, bd = 64; for (const o of C.list) { const d = Math.hypot(o.x - x, o.y - y) + (o.d > o.s.r ? 14 : 0); if (d < bd) { bd = d; b = o; } }
    if (!b) { const n = G.near(); if (n) { const q = C.at(n.p); if (Math.hypot(q.x - x, q.y - y) < 90) return G.act(); } return; }
    if (b.d <= b.s.r) C.face(b.s.p, () => { if (coach) coach.did = 1; G.actOn(b.s); }); else { C.face(b.s.p); G.say('再走近一點。', 1600); }
  };
  C.way = (t, d, on, near) => {
    const w = $('way'); if (coach && coach.n < 2) on = 0; if (!on) { if (!w.hidden) w.hidden = true; return; } w.hidden = false; const W = innerWidth, H = innerHeight, q = C.at(near ? t : [t[0], t[1] > .2 ? t[1] : 1.3, t[2]]), pl = G.state.pl, a = wrap(Math.atan2(-(t[0] - pl.x), -(t[2] - pl.z)) - pl.yaw), top = coach ? Math.min(300, H * .5) : Math.max(112, H * .2), bot = H * .56;
  if (near && q.front && q.x > 30 && q.x < W - 30 && q.y > 30 && q.y < H - 30) { w.hidden = true; return; }
    let x, y, r; if (q.front && q.x > 44 && q.x < W - 44) { x = q.x; y = cl(q.y - 46, top, Math.max(top, bot)); r = 180; } else if (near && Math.abs(a) < .6) { x = W / 2; y = q.y > H / 2 ? bot : top; r = q.y > H / 2 ? 180 : 0; } else { x = a > 0 ? 50 : W - 50; y = Math.max(top, H * .40); r = a > 0 ? -90 : 90; }
    C.wx = x; C.wy = y; C.side = !(q.front && q.x > 44 && q.x < W - 44) || near; w.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; w.firstElementChild.style.transform = `rotate(${r}deg)`; const s = Math.max(1, Math.round(d)) + ' 公尺'; if ($('wd').textContent !== s) $('wd').textContent = s;
  };
  const ST = .32; let F = null, FR = null;
  const field = (k, t) => {
    const q0 = G.quest, w = [...G.places[k].walk, ...(q0 && q0.walk || [])], x0 = Math.min(...w.map(r => r[0])), x1 = Math.max(...w.map(r => r[1])), z0 = Math.min(...w.map(r => r[2])), z1 = Math.max(...w.map(r => r[3])), nx = Math.floor((x1 - x0) / ST) + 1, nz = Math.floor((z1 - z0) / ST) + 1, D = new Float32Array(nx * nz).fill(1e9), X = i => x0 + i * ST, Z = j => z0 + j * ST, fk = q0 && q0.fkey ? k + q0.fkey() : '', fr = fk && FR && FR.k === fk ? FR.a : new Int8Array(nx * nz), ok = (i, j) => { const q = j * nx + i; return (fr[q] = fr[q] || (G.free(X(i), Z(j)) ? 1 : -1)) > 0; };
    if (fk) FR = { k: fk, a: fr }; if (q0) q0.plan = 1; let s = -1, sd = 1e9; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const d = Math.hypot(X(i) - t[0], Z(j) - t[2]); if (d < sd && ok(i, j)) { sd = d; s = j * nx + i; } } if (s < 0) { if (q0) q0.plan = 0; return null; }
    let A = [s]; D[s] = 0; for (let guard = 0; A.length && guard < 4000; guard++) { const B = []; for (const q of A) { const i = q % nx, j = q / nx | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= nx || J >= nz || !ok(I, J) || a && b && (!ok(I, j) || !ok(i, J))) continue; const e = D[q] + (a && b ? 1.4142 : 1) * ST, n = J * nx + I; if (e < D[n] - .001) { D[n] = e; B.push(n); } } } A = B; }
    if (q0) q0.plan = 0; return { k, t: t.join(), D, nx, nz, x0, z0, X, Z, at: performance.now() };
  };
  const line = (x, z, X, Z) => { const d = Math.hypot(X - x, Z - z), n = Math.ceil(d / .16); for (let i = 1; i <= n; i++) if (!G.free(x + (X - x) * i / n, z + (Z - z) * i / n)) return false; return true; };
  C.path = (k, t) => {
    const pl = G.state.pl; if (G.quest && G.quest.path) { const r = G.quest.path(t); if (r) return r; if (r === null) return { p: [t[0], t[2]], d: Math.hypot(t[0] - pl.x, t[2] - pl.z), last: true }; } if (!F || F.k !== k || F.t !== t.join() || performance.now() - F.at > (G.quest && G.quest.fkey ? 30000 : 4000)) F = field(k, t) || F; if (!F || F.k !== k) return { p: [t[0], t[2]], d: Math.hypot(t[0] - pl.x, t[2] - pl.z), last: true };
    const { D, nx, nz } = F; let i = Math.round((pl.x - F.x0) / ST), j = Math.round((pl.z - F.z0) / ST), q = -1, b = 1e9; for (let a = -2; a < 3; a++) for (let c = -2; c < 3; c++) { const I = i + a, J = j + c; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const n = J * nx + I, v = D[n] + Math.hypot(F.X(I) - pl.x, F.Z(J) - pl.z) * 1.05; if (v < b && line(pl.x, pl.z, F.X(I), F.Z(J))) { b = v; q = n; } } if (q < 0) return { p: [t[0], t[2]], d: Math.hypot(t[0] - pl.x, t[2] - pl.z), last: true };
    const total = b; let far = q, cur = q, nxt = q; for (let n = 0; n < 220 && D[cur] > .01; n++) { const I = cur % nx, J = cur / nx | 0; let m = cur; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const x = I + a, y = J + c; if (x < 0 || y < 0 || x >= nx || y >= nz) continue; const e = y * nx + x; if (D[e] < D[m]) m = e; } if (m === cur) break; cur = m; if (n < 4 || n % 3 === 2 || D[cur] < .01) { if (line(pl.x, pl.z, F.X(cur % nx), F.Z(cur / nx | 0))) far = cur; else if (n > 3) { if (far === q && Math.hypot(F.X(q % nx) - pl.x, F.Z(q / nx | 0) - pl.z) < .2) far = nxt; break; } } if (!n) nxt = cur; }
    return { p: [F.X(far % nx), F.Z(far / nx | 0)], d: total + Math.hypot(t[0] - F.X(far % nx), t[2] - F.Z(far / nx | 0)) * (D[far] < .4 ? 1 : 0), last: D[far] < .4 };
  };
  const STEP = () => [
    { t: touch ? '左下角的圓圈往上推，<br>就會往前走。' : '按住 W 往前走。', hand: 'up', ok: (s, p) => Math.hypot(p.x - s.x, p.z - s.z) > 1.3 },
    { t: touch ? '右手拇指在右半邊滑，<br>頭就會轉過去。' : '點一下畫面，移動滑鼠轉頭。', hand: 'side', ok: (s, p) => (s.sum += Math.abs(wrap(p.yaw - s.y0)), s.y0 = p.yaw, s.sum) > .55 },
    { t: '黃色箭頭是要去的地方。<br>' + (touch ? '點一下它，會幫妳轉過去。' : '跟著它走就對了。'), way: 1, ok: s => touch ? s.way : s.t > 4 },
    { t: '會發亮的圓點都可以看。<br>' + (touch ? '走近以後，直接點它。' : '走近以後，按 E。'), end: 5 }
  ];
  const show = () => { const S = coach.S[coach.i], e = $('coach'), p = G.state.pl; Object.assign(coach, { n: S.n ?? coach.i, t: 0, x: p.x, z: p.z, y0: p.yaw, sum: 0, way: 0, ok: 0 }); e.hidden = false; $('ctext').innerHTML = S.t; $('cno').textContent = coach.S.length > 1 ? `${coach.i + 1}／${coach.S.length}` : ''; e.dataset.hand = S.hand || ''; document.body.dataset.coach = S.hand || (S.way ? 'way' : 'dot'); };
  C.start = () => { if (coach) C.end(); if (G.watch.store.get('walk1', 0)) return; coach = { S: STEP(), i: 0 }; show(); };
  C.teach = i => { if (G.watch.store.get('walk1', 0)) return; if (coach) C.end(); coach = { S: [{ ...STEP()[i], n: i }], i: 0, one: 1 }; show(); };
  C.end = done => { coach = null; $('coach').hidden = true; delete document.body.dataset.coach; if (done) G.watch.store.set('walk1', 1); };
  C.wayTap = () => { if (coach) coach.way = 1; };
  C.coaching = () => coach;
  C.reset = () => { C.stop(); C.end(); C.list = []; dots.forEach(e => e.hidden = true); $('way').hidden = true; };
  C.tick = dt => {
    const pl = G.state.pl; if (G.held()) to = then = null;
    if (to) { to[2] += dt; const dy = wrap(to[0] - pl.yaw), dp = to[1] - pl.pitch, k = 1 - Math.exp(-dt * 9); pl.yaw += dy * k; pl.pitch += dp * k; if (Math.hypot(dy, dp) < .06 || to[2] > 1.4) { const f = then; to = then = null; f && f(); } }
    dotsUp(); $('coach').classList.toggle('off', !!coach && G.held());
    if (coach && !G.held()) { const S = coach.S[coach.i]; coach.t += dt; if (coach.ok) { if ((coach.ok -= dt) <= 0) { if (++coach.i >= coach.S.length) C.end(!coach.one); else show(); } } else if (S.end ? coach.t > S.end || coach.did : S.ok(coach, pl)) { coach.ok = S.end ? .01 : .9; if (!S.end) { $('ctext').textContent = '對，就是這樣。'; G.audio.tone && G.audio.tone({ f: 988, d: .5, p: .05, wet: .7 }); $('coach').dataset.hand = ''; } } }
  };
  $('cskip').onclick = () => C.end(1);
})();
