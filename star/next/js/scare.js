window.G = window.G || {};
(() => {
  const Z = G.scare = {}, $ = id => document.getElementById(id), A = () => G.audio, rd = () => A() && A().ready, D = () => G.dawn, st = () => D().state(), X = () => D().dbg.X, H = () => G.H, P = () => G.state.pl, wait = ms => new Promise(r => setTimeout(r, ms)), T2 = Math.PI * 2, wrap = a => ((a + Math.PI) % T2 + T2) % T2 - Math.PI;
  const store = () => G.watch.store;
  Z.meek = () => !!store().get('meek', 0);
  Z.ui = () => document.querySelectorAll('.meek').forEach(b => { const v = Z.meek(); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); b.querySelector('b').textContent = v ? '膽小模式：開' : '膽小模式：關'; });
  Z.bind = f => { document.querySelectorAll('.meek').forEach(b => { b.onclick = () => { store().set('meek', Z.meek() ? 0 : 1); Z.ui(); f && f(); }; }); Z.ui(); };
  const off = () => { const S = st(); return Z.meek() || !S || S.lv === 'soft'; }, few = () => st().end === 'few';

  let art = 0; Z.load = () => { if (art) return; art = 1; for (const [c, u] of [['f', 'scare'], ['gl', 'glove'], ['gr', 'glove']]) { const e = document.querySelector('#scare .' + c); if (e && !e.getAttribute('src')) e.setAttribute('src', 's/' + u + '.webp'); } };
  const boom = () => { if (!rd()) return; const a = A(); a.tone({ f: 74, f2: 38, d: 1.5, a: .012, p: .34, wet: .5 }); a.tone({ f: 111, f2: 52, d: .8, a: .01, p: .17, wet: .6 }); a.burst({ f: 210, q: .7, a: .008, d: .42, p: .28, wet: .7 }); a.creak(.08, 240, 0, 1.3); };
  Z.jump = async (mid, line = '「妳也藏好囉。」') => { const e = $('scare'); Z.load(); Z.busy = 1; Z.jumps = (Z.jumps || 0) + 1; e.lastElementChild.textContent = line; e.className = ''; e.hidden = false; void e.offsetWidth; e.className = 'on'; boom(); await wait(1250); e.classList.add('shut'); await wait(500); mid && await mid(); await wait(1900); e.classList.add('out'); await wait(700); e.hidden = true; Z.busy = 0; };

  const view = (x, z, m = 1) => { const p = P(), c = G.state.E.cam, dx = x - p.x, dz = z - p.z, f = -dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw), s = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw); return f > 0 && Math.abs(s) < f * Math.tan(c.fov * Math.PI / 360) * c.aspect * m + .5; };
  const pan = (x, z) => { const p = P(); return Math.sin(Math.atan2(-(x - p.x), -(z - p.z)) - p.yaw) * -.85; };
  const tick = (x, z, k = 1) => { if (!rd()) return; const p = P(), d = Math.hypot(x - p.x, z - p.z), v = Math.max(.12, 1 - d / 20) * k, q = pan(x, z); A().tock(.15 * v, q, 760); A().burst({ f: 260, q: 1.1, a: .004, d: .11, p: .20 * v, wet: .5, pan: q }, .13); A().creak(.028 * v, 300, q, .3); };
  const face = (m, x, z, hx, hz) => { m.rotation.y = Math.atan2(x - m.position.x, z - m.position.z); m.head.rotation.y = hx === undefined ? 0 : Math.max(-2.5, Math.min(2.5, wrap(Math.atan2(hx - m.position.x, hz - m.position.z) - m.rotation.y))); };
  const free = (x, z) => { const q = X(); q.mfree = 1; const v = G.free(x, z); q.mfree = 0; return v; };
  const loose = m => { if (m.base.parent === m) { X().g.attach(m.base); } X().moved = 1; };

  Z.stalk = dt => {
    const S = st(), x = X(), m = x.g.moon0, h = H(); if (Z.busy || off() || S.step !== 2 || x.lit || !S.got.length || !h.left().length || !x.moved || x.mm || (S.sj || 0) >= 3) return; Z.load();
    const p = P(), q = x.sk = x.sk || { cd: 5, s: 0, near: 0, mv: 0 }, mx = m.position.x, mz = m.position.z, d = Math.hypot(mx - p.x, mz - p.z), hard = S.lv === 'hard'; if (q.cd > 0) return void (q.cd -= dt);
    if (d > 6.5 && G.free(p.x, p.z)) q.safe = [p.x, p.z];
    if (view(mx, mz)) { q.near = 0; q.sn = (q.sn || 0) + dt; if (q.mv >= 3 && q.sn > .25) { q.mv = 0; if (rd() && d < 9) A().creak(.05, 280, pan(mx, mz), .6); if (!S.sk1) { S.sk1 = 1; D().save(); G.say('他剛剛不在那裡。', 2600); setTimeout(() => st() === S && !Z.busy && G.say('看著他，他就不會動。', 4600), 2700); } } return; }
    q.sn = 0; if (d < 2.3) { q.near += dt; if ((q.s -= dt) <= 0) { q.s = .42; tick(mx, mz, 1.15); } if (q.near > (hard ? 1.3 : 2.1)) return void grab(); return; }
    q.near = 0; if ((q.s -= dt) > 0) return; q.s = hard ? .62 : .78; const step = hard ? .44 : .40, a = Math.atan2(p.x - mx, p.z - mz);
    for (const o of [0, .5, -.5, 1.05, -1.05, 1.6, -1.6]) { const nx = mx + Math.sin(a + o) * step, nz = mz + Math.cos(a + o) * step; if (!free(nx, nz) || view(nx, nz, 1.12) || Math.hypot(nx - p.x, nz - p.z) < 1.7) continue; loose(m); m.position.set(nx, .02, nz); const t = h.PT[h.left()[0]].p; face(m, p.x, p.z, t[0], t[2]); q.mv++; tick(nx, nz); if (d < 8 && !S.sk0) { S.sk0 = 1; D().save(); G.say('背後有發條的聲音。', 3400); } break; }
  };
  async function grab() {
    const S = st(), x = X(), m = x.g.moon0, q = x.sk, p = P(); G.hold(true); S.sj = (S.sj || 0) + 1; D().save(); await Z.jump(() => { const at = H().moonAt(S.got.length); m.head.rotation.y = 0; m.position.set(at[0], .02, at[1]); const t = H().PT[H().left()[0]].p; face(m, t[0], t[2]); let s = q.safe || [.3, -8]; if (Math.hypot(s[0] - at[0], s[1] - at[1]) < 3) s = [.3, -8]; p.x = s[0]; p.z = s[1]; p.vx = p.vz = 0; p.pitch = 0; p.yaw = Math.atan2(-(t[0] - p.x), -(t[2] - p.z)); q.cd = 30; q.near = q.mv = 0; });
    if (!D().on || x !== X()) return; G.hold(false); G.say(S.sj === 1 ? '他只是想把妳也藏好。' : '看著他，他就不會動。', 4600);
  }

  function school(dt) {
    const S = st(), x = X(), p = P(); if (S.s1 || S.b || S.sk || S.lv === undefined && 0) return; const q = x.eh; if (!q) { if (p.x > -.4 && p.z < -13 && p.z > -23 && Math.cos(p.yaw) > .6) x.eh = { t: 0, s: .2, n: 0, yaw: p.yaw }; return; }
    q.t += dt; const back = Math.abs(wrap(p.yaw - q.yaw)) > 1.9; if (back || q.t > 7.5) { S.s1 = 1; D().save(); G.say(back ? '什麼都沒有。' : '聲音停了。', 3600); return; }
    if ((q.s -= dt) <= 0 && q.n < 11) { q.s = .58; q.n++; const k = .35 + q.n * .075; if (rd()) { A().tock(.13 * k, (q.n & 1 ? .2 : -.2), 760); A().burst({ f: 320, q: 1.2, a: .003, d: .09, p: .20 * k, wet: .9, pan: q.n & 1 ? .12 : -.12 }, .16); } if (q.n === 3) G.say('背後有腳步聲。', 3000); }
  }
  Z.street = async () => { const g = X().g, x = X(); if (x.fm || x.fml) return; x.fml = 1; try { const m = await G.Moon(G.state.E); if (x !== X() || !D().on) return m.free(); m.visible = false; m.base.visible = false; m.light({ sun: [-.35, .62, .62, .62, .66, .78], amb: [.17, .18, .205], k: .42 }); g.add(m); x.fm = m; const f = x.free; x.free = () => { g.remove(m); m.free(); f && f(); }; } catch (e) { console.warn(e); } };
  function street(dt) {
    const S = st(), x = X(), p = P(); if (S.s2 || !S.a) return; if (!x.fm) return void Z.street(); const m = x.fm, q = x.eh;
    if (!q) { if (p.z < -17 && p.z > -38 && Math.cos(p.yaw) > .5) { x.eh = { t: 0, s: .2, n: 0 }; let z = p.z + 15; for (let i = 0; i < 6 && !G.free(0, z); i++) z += .7; m.position.set(0, .02, z); m.rotation.y = Math.PI; m.visible = true; } return; }
    q.t += dt; const mz = m.position.z, d = Math.hypot(p.x, p.z - mz), see = view(0, mz, .92); if (!q.seen) { if ((q.s -= dt) <= 0 && q.n < 9) { q.s = .62; q.n++; tick(0, mz, 1.7); if (q.n === 2) G.say('又是發條的聲音。', 2800); } if (see) { q.look = (q.look || 0) + dt; if (q.look > .45) { q.seen = 1; G.say('他站在街口，沒有動。', 4200); if (rd()) A().creak(.05, 260, 0, 1.2); } } else q.look = 0; if (q.t > 24) gone(); return; }
    if (d < 7.5 && !q.blink) { q.blink = 1; G.fadeTo = 0; setTimeout(() => { if (x !== X()) return; gone(); G.fadeTo = 1; G.say('眨個眼，他就不見了。', 3600); }, 420); } else if (!view(0, mz, 1.3)) { if ((q.un = (q.un || 0) + dt) > .5) gone(); }
    function gone() { m.visible = false; S.s2 = 1; D().save(); }
  }

  const SQ = (f, r) => [-9.2 + .79 * f - .61 * r, -14.5 + .61 * f + .79 * r];
  const HIDE = [
    { n: '躲到桌子後面', p: [...SQ(1.4, 0).slice(0, 1), .9, SQ(1.4, 0)[1]], r: 2.1, v: [SQ(.6, -.2)[0], 1.13, SQ(.6, -.2)[1]], t: [SQ(4, .3)[0], 1.12, SQ(4, .3)[1]], at: SQ(3.5, .5), w: [SQ(-.9, -.1), 1.28], out: [-3.6, -9.6], glow: SQ(2.2, 0) },
    { n: '躲進咖啡杯', p: [-12.05, .9, -44.8], r: 3.5, v: [-11.75, 1.24, -44.45], t: [-9.3, 1.2, -41.9], at: [-9.3, -41.9], out: [-6.6, -39.4], glow: [-10.6, -43.2] },
    { n: '躲到控制箱後面', p: [-3.0, .9, -22.4], r: 2.0, v: [-3.5, 1.0, -23.2], t: [-2.2, 1.2, -19], at: [-2.3, -19.9], out: [-.6, -14.6], glow: [-3.0, -21.6] }];
  Z.HIDE = HIDE;
  const chasing = () => X().ch && X().ch.st;
  Z.spots = () => X().ch ? (chasing() === 'run' ? HIDE.map((h, i) => ({ p: h.p, act: h.n, say: '', r: h.r, wide: 1, do: () => hide(i) })) : []) : null;
  Z.goal = () => { if (!X().ch) return null; const p = P(), h = HIDE.reduce((a, b) => Math.hypot(a.p[0] - p.x, a.p[2] - p.z) < Math.hypot(b.p[0] - p.x, b.p[2] - p.z) ? a : b); return ['快躲起來！找發亮的地方', h.p]; };
  const U = () => G.state.E.U, glow = on => { U().uPL.value.forEach((v, i) => { const g = HIDE[i].glow; on ? v.set(g[0], 1.5, g[1], .55) : v.set(0, -99, 0, 1); }); U().uPC.value.forEach(c => on ? c.setRGB(1.5, 1.0, .42) : c.setRGB(0, 0, 0)); };
  const alive = (x, S) => D().on && x === X() && st() === S;
  const lightsOut = async (x, n, k) => { const L = [...x.bb].sort((a, b) => (a[0].uuid < b[0].uuid ? -1 : 1)); for (let i = 1; i <= n; i++) { const c = Math.round(L.length * (1 - i / n * k)); L.forEach(([o, m], j) => { o.material = j < c ? x.bm : m; }); D().dbg.gloom(i / n * k * 1.16); D().dbg.dim(1 - i / n * k); if (rd()) { A().clank(.045 * (1 + i * .12)); A().burst({ f: 120, q: 1, a: .004, d: .3, p: .22, wet: .8 }); } await wait(430); } };
  const lightsOn = async x => { if (few()) { x.bb.forEach(([o, m]) => { o.material = m; }); D().dbg.dim(0); } else { x.wake(); x.fallen.visible = false; } let k = 1; await H().tween(1.4, q => { D().dbg.gloom((1 - q) * 1.16); }); rd() && A().bed(1); };
  const back = x => { x.home(); x.moved = 0; H().unfocus(); G.hold(false); };
  Z.chase = async () => {
    const S = st(), x = X(); if (S.ch) return; Z.load(); G.hold(true); G.H.moonStop && G.H.moonStop(); const m = x.g.moon0; loose(m); m.head.rotation.set(0, 0, 0); if (off()) { await far(x, S, m); S.ch = 1; D().save(); few() && alive(x, S) && back(x); return; }
    let n = 0; const lamp0 = G.state.E.flash.on; for (;;) { const r = await once(x, S, m, n); if (!alive(x, S)) return; if (r !== 'hit' || ++n >= 3 || Z.meek()) break; }
    x.ch = null; glow(0); S.ch = 1; D().save(); G.hold(true); if (G.state.E.flash.on !== lamp0) G.lamp(lamp0); m.position.set(1.6, .02, -17.6); face(m, 0, -24); H().focus([.6, 1.9, -15.5], [0, 1.9, -29], 58); await lightsOn(x); if (!alive(x, S)) return; G.say(few() ? '天又亮起來了。燈沒有再亮。' : '燈又亮了。', 2600); await wait(1500); few() && alive(x, S) && back(x);
  };
  async function far(x, S, m) { m.position.set(.3, .02, -6.4); face(m, 0, -20); await lightsOut(x, 3, .8); if (!alive(x, S)) return; H().focus([.1, 1.55, -17.5], [.3, 1.2, -6.4], 40); G.say(few() ? '燈滅了。' : '燈暗了一下。', 2400); await wait(2600); if (!alive(x, S)) return; G.say('月亮先生站在很遠的地方，沒有動。', 3400); await wait(3000); if (!alive(x, S)) return; await lightsOn(x); }
  async function once(x, S, m, n) {
    G.hold(true); const p = P(); m.position.set(.3, .02, -6.2); m.head.rotation.set(0, 0, 0); face(m, 0, -20); H().focus([.8, 1.8, -15.2], [0, 2.1, -29], 60); await wait(n ? 300 : 700); if (!alive(x, S)) return; G.say('', 1); await lightsOut(x, n ? 3 : 6, 1); if (!alive(x, S)) return; few() && !n && G.say('燈滅了。', 1800);
    rd() && A().bed(0); await wait(n ? 900 : 1900); if (!alive(x, S)) return; H().focus([.1, 1.5, -15.8], [.3, 1.25, -6.2], 38); await wait(1100); if (!alive(x, S)) return;
    m.head.rotation.x = .45; await wait(300); for (const a of [.3, .15, 0]) { m.head.rotation.x = a; tick(.3, -6.2, 2.2); await wait(280); } m.head.rotation.z = -.16; tick(.3, -6.2, 2.4); await wait(500); if (!alive(x, S)) return; G.say('「換妳躲了。」', 3000); await wait(1900); if (!alive(x, S)) return;
    glow(1); p.x = -1.9; p.z = -20.7; p.vx = p.vz = 0; p.pitch = -.05; p.yaw = Math.atan2(-(HIDE[0].p[0] - p.x), -(HIDE[0].p[2] - p.z)); if (!G.free(p.x, p.z)) { p.x = -.4; p.z = -20.4; } H().unfocus(); x.ch = { st: 'run', t: 0, s: .5, n, path: null }; G.hold(false); if (!G.state.E.flash.on) G.lamp(true); G.goalNow && G.goalNow();
    return new Promise(ok => { const c = x.ch; c.done = r => { c.done = () => { }; un(); ok(r); }; const un = H().loop(dt => { if (!alive(x, S)) { un(); return ok(); } if (!$('menu').hidden || Z.busy) return; if (Z.meek() && c.st === 'run') { G.say('他停下來了。', 3000); return c.done('ok'); } run(dt, x, S, m, c); }); });
  }
  function run(dt, x, S, m, c) {
    const p = P(); c.t += dt; if (c.st !== 'run') return; if (c.t > 26 && !c.tip) { c.tip = 1; G.say('走到發亮的地方，按「躲」。', 4200); }
    if (c.mv) { c.mv.k = Math.min(1, c.mv.k + dt / .17); const e = c.mv; m.position.set(e.a + (e.x - e.a) * e.k, .02, e.b + (e.z - e.b) * e.k); m.rotation.z = Math.sin(e.k * Math.PI) * .045 * e.sd; if (e.k >= 1) c.mv = null; }
    const mx = m.position.x, mz = m.position.z, d = Math.hypot(mx - p.x, mz - p.z); if (d < 1.25) { c.st = 'hit'; return void hit(x, S, m, c); }
    if ((c.s -= dt) > 0) return; const slow = 1 + c.n * .28; c.s = (S.lv === 'hard' ? .31 : .37) * slow; const step = .43; const w = c.side || 1;
    const a = Math.atan2(p.x - mx, p.z - mz); for (const o of [0, .5 * w, 1.05 * w, 1.6 * w, -.5 * w, -1.05 * w, 2.2 * w, -1.6 * w]) { const nx = mx + Math.sin(a + o) * step, nz = mz + Math.cos(a + o) * step; if (!free(nx, nz)) continue; if (o) c.side = Math.sign(o); c.sd = -(c.sd || 1); c.mv = { a: mx, b: mz, x: nx, z: nz, k: 0, sd: c.sd }; m.rotation.y = Math.atan2(p.x - nx, p.z - nz); m.head.rotation.y = 0; m.head.rotation.z = -.16 * c.sd; break; } tick(mx, mz, 1.5);
  }
  async function hit(x, S, m, c) { G.hold(true); await Z.jump(() => { m.rotation.z = m.head.rotation.z = 0; m.position.set(.3, .02, -6.2); glow(0); }); if (!alive(x, S)) return; c.done('hit'); }
  async function hide(i) {
    const S = st(), x = X(), c = x.ch, h = HIDE[i], m = x.g.moon0; if (!c || c.st !== 'run') return; c.st = 'hid'; c.mv = null; G.hold(true); m.rotation.z = m.head.rotation.z = 0; if (G.state.E.flash.on) G.lamp(false); glow(0); U().uPL.value[0].set(h.at[0] + .6, 2.6, h.at[1] + .4, .5); U().uPC.value[0].setRGB(.34, .40, .52); rd() && A().burst({ f: 300, q: .8, a: .05, d: .5, p: .12, wet: .3 }); H().focus(h.v, h.t, 58); G.say('不要出聲。', 2600);
    const ux = h.at[0] - h.v[0], uz = h.at[1] - h.v[2], ul = Math.hypot(ux, uz), dx = h.out[0] - h.at[0], dz = h.out[1] - h.at[1], dl = Math.hypot(dx, dz), go = (k, f) => { m.position.set(h.at[0] + dx * k, .02, h.at[1] + dz * k); m.rotation.y = Math.atan2(f * dx, f * dz); };
    m.visible = false; await wait(1100); if (!alive(x, S)) return; m.visible = true; const N = Math.max(5, Math.round(dl / .55)); for (let j = N; j >= 0; j--) { const k0 = j / N; await H().tween(.16, k => { go(k0 + (1 - k) / N * (j < N ? 1 : 0), -1); m.rotation.z = Math.sin(k * Math.PI) * .04 * (j & 1 ? 1 : -1); }, k => k); m.rotation.z = 0; near(1.5); await wait(300); if (!alive(x, S)) return; }
    m.rotation.y = Math.atan2(-ux, -uz) + .5; await wait(700); for (const a of [-.35, -.8, -.8, -.2, .35, .35, 0, -.5]) { if (Math.abs(m.head.rotation.y - a) > .01) { m.head.rotation.y = a; near(1.2); } await wait(430); if (!alive(x, S)) return; } m.head.rotation.z = .2; near(1.4); await wait(1500); if (!alive(x, S)) return; m.head.rotation.set(0, 0, 0);
    for (let j = 0; j <= N; j++) { const k0 = j / N; await H().tween(.16, k => go(Math.min(1.4, k0 + k / N), 1), k => k); near(1.4 * (1 - j / N * .7)); await wait(260); if (!alive(x, S)) return; } m.visible = false; for (let j = 0; j < 3; j++) { near(.4 - j * .12); await wait(420); } G.say('走遠了。', 2400); await wait(1500); if (!alive(x, S)) return;
    const e = $('chalk2'); e.hidden = false; void e.offsetWidth; e.classList.add('on'); rd() && A().chalk(.06); await wait(3600); e.classList.remove('on'); await wait(500); e.hidden = true; m.visible = true; if (!alive(x, S)) return; c.done('ok');
    function near(v) { if (!rd()) return; const q = m.position, r = Math.max(.2, 1 - Math.hypot(q.x - h.v[0], q.z - h.v[2]) / 9), s = Math.max(-.7, Math.min(.7, (Math.atan2(q.x - h.v[0], q.z - h.v[2]) - Math.atan2(ux, uz)) * -1)); A().tock(.13 * v * r, s, 760); A().burst({ f: 250, q: 1.1, a: .004, d: .11, p: .20 * v * r, wet: .5, pan: s }, .12); }
  }

  const calmer = () => Z.meek() || st().lv === 'soft', AT = { school: [-9, -14, -19, -24], street: [] };
  const shade = k => {
    const S = st(), x = X(), E = G.state.E, U = E.U, L = D().look(S.k), sk = E.sky.material.uniforms, f = (a, b) => a.map((v, i) => v * (1 + (b[i] - 1) * k)); x.sh = k; U.uDay.value.setRGB(...f(L.day, [.15, .19, .29])); U.uAmb.value.setRGB(...f(L.amb, [.40, .48, .62])); U.uFogC.value.setRGB(...f(L.fog.slice(0, 3), [.10, .14, .22])); U.uFogD.value = L.fog[3] * (1 + k * .5); sk.a.value.setRGB(...f(L.sky[0], [.14, .18, .26])); sk.b.value.setRGB(...f(L.sky[1], [.12, .17, .26]));
    const q = G.LIT[S.k].day, l = { ...q, sun: q.sun && [...q.sun.slice(0, 3), ...q.sun.slice(3).map(v => v * (1 - .84 * k))], amb: q.amb && q.amb.map(v => v * (1 - .6 * k)), pts: q.pts && q.pts.map(p => [...p.slice(0, 4), ...p.slice(4).map(v => v * (1 - .8 * k))]) }; x.g.children.forEach(o => { if (typeof o.light === 'function' && o !== x.tm && o !== x.fm) o.light(l); });
  };
  function dusk(dt) {
    const S = st(), x = X(), p = P(), c = calmer(), n = 4; if (x.sn === undefined) { x.sn = S.k === 'school' ? S.sk || S.b ? n : 0 : S.a ? n : [0, 1, 3][S.q || 0]; if (x.sn) { shade(x.sn / n * (c ? .4 : S.k === 'school' ? .86 : 1)); lampOn(); } x.sd2 = 0; return; }
    const to = S.k === 'school' ? AT.school.filter(z => p.z < z).length : S.a ? n : [0, 1, 3][S.q || 0]; if (x.sn >= to || (x.sd2 -= dt) > 0) return; x.sd2 = .55; x.sn++; shade(x.sn / n * (c ? .4 : S.k === 'school' ? .86 : 1)); if (rd()) { A().clank(.05 + x.sn * .012); A().burst({ f: 120, q: 1, a: .004, d: .3, p: .20, wet: .8 }); }
    if (x.sn === 1) G.say(S.k === 'school' ? '走廊的燈，滅了一盞。' : '天色，又暗下來了。', 3200); if (x.sn === 3) lampOn(); if (x.sn === n && rd()) A().bed && A().bed(.45);
  }
  const lampOn = () => { if (!calmer() && !G.state.E.flash.on) G.lamp(true); };
  function echo(dt) {
    const S = st(), x = X(), p = P(); if ((x.sh || 0) < .5 || (x.ec || 0) >= 6) return; if ((p.sp || 0) > .6) { x.wk = (x.wk || 0) + dt; x.sp0 = 0; return; } if (x.wk > 1.5 && (p.sp || 0) < .2 && !(x.ecd > 0)) { x.ec = (x.ec || 0) + 1; x.ecd = 7; const k = S.k === 'school' ? 'tile' : 'wet'; [330, 700].forEach((t, i) => setTimeout(() => { if (x !== X() || !rd()) return; A().step(k, i ? 0 : 1, i); A().tock(.05, 0, 760); }, t)); if (x.ec === 1) setTimeout(() => x === X() && !G.held() && G.say('妳停下來了。腳步聲沒有。', 3400), 900); } x.wk = 0; if (x.ecd > 0) x.ecd -= dt;
  }
  function tail(dt) {
    const S = st(), x = X(), p = P(), hard = S.lv === 'hard'; if ((x.sh || 0) < .7 || S.k === 'street' && (x.fm && x.fm.visible || G.bus.blocked() || G.quest)) { if (x.tl && x.tm && x.tm.visible && S.k === 'street') hide0(x); return; }
    const C = x.cr = x.cr || []; const l = C[C.length - 1]; if (!l || Math.hypot(l[0] - p.x, l[1] - p.z) > .5) { C.push([p.x, p.z]); if (C.length > 60) { C.shift(); if (x.tl) x.tl.i--; } }
    if (!x.tm) { if (!x.tml) { x.tml = 1; G.Moon(G.state.E).then(m => { if (x !== X() || !D().on) return m.free(); m.visible = false; m.base.visible = false; m.light({ sun: [-.35, .62, .62, .16, .19, .26], amb: [.055, .062, .080], k: .5 }); x.g.add(m); x.tm = m; const f = x.free; x.free = () => { x.g.remove(m); m.free(); f && f(); }; }).catch(e => console.warn(e)); } return; }
    const m = x.tm, q = x.tl = x.tl || { cd: 5, n: 0, i: -1, s: 0, v: 0 }; if (q.g) return; if (q.i < 0) { if (m.visible) hide0(x); if (q.n >= (hard ? 6 : 4) || (q.cd -= dt) > 0) return; for (let i = C.length - 1; i >= 0; i--) { const d = Math.hypot(C[i][0] - p.x, C[i][1] - p.z); if (d < 6.2) continue; if (d > 12 || view(C[i][0], C[i][1], 1.2)) return; q.i = i; q.v = 0; q.s = .3; m.position.set(C[i][0], .02, C[i][1]); face(m, p.x, p.z); m.visible = true; tick(C[i][0], C[i][1], 1); return; } return; }
    const mx = m.position.x, mz = m.position.z, d = Math.hypot(mx - p.x, mz - p.z), see = view(mx, mz, .95);
    if (see && clear(mx, mz)) { q.v += dt; if (q.v > .3 && !q.sd) { q.sd = 1; if (!S.tl1) { S.tl1 = 1; D().save(); G.say('他跟在妳後面。', 3000); } if (rd()) { A().creak(.06, 260, pan(mx, mz), 1); A().tone({ f: 92, f2: 61, d: 1.8, a: .04, p: .13, wet: .8 }); } } if (q.v > (hard ? 1.7 : 1.3) || d < 2.1) gone(); return; }
    if (see) return; if (d > 15) return void hide0(x); q.s -= dt; if (q.s > 0) return; q.s = hard ? .62 : .82; if (d < (hard ? 2.5 : 3.8) || q.i >= C.length - 1) return; const [nx, nz] = C[q.i + 1]; if (view(nx, nz, 1.1)) return; q.i++; m.position.set(nx, .02, nz); face(m, p.x, p.z); tick(nx, nz, 1.2);
    function gone() { q.g = 1; if (rd()) { A().clank(.07); A().zap(.04, .15); } G.fadeTo = 0; setTimeout(() => { if (x !== X()) return; hide0(x); if (!G.quest) G.fadeTo = 1; }, 300); }
  }
  const hide0 = x => { const q = x.tl; if (x.tm) x.tm.visible = false; if (!q) return; q.i = -1; q.g = 0; q.n++; q.sd = 0; q.cd = st().lv === 'hard' ? 11 : 17; };
  const clear = (x, z) => { const p = P(), n = Math.ceil(Math.hypot(x - p.x, z - p.z) / .3); let b = 0; for (let i = 1; i < n; i++) if (!free(p.x + (x - p.x) * i / n, p.z + (z - p.z) * i / n)) b++; return b < 3; };
  function lids(dt) {
    const S = st(), x = X(), p = P(); if (S.ld || !S.cb || calmer() || p.z > -29) return; x.lt = (x.lt || 0) + dt; if (x.lt < 1.1) return; S.ld = 1; D().save(); G.hold(true); G.fadeTo = 0; rd() && A().bed && A().bed(0);
    (async () => { await wait(420); await H().allOpen(); if (x !== X()) return; rd() && (A().burst({ f: 180, q: .7, a: .003, d: .35, p: .34, wet: .7 }), A().burst({ f: 900, q: .8, a: .002, d: .10, p: .18, wet: .5 }), A().clank(.10)); await wait(700); if (x !== X()) return; p.yaw = Math.atan2(-(-3.6 - p.x), -(-31.5 - p.z)); p.pitch = -.16; G.fadeTo = 1; await wait(500); G.say('桌蓋，全部打開了。', 3600); await wait(900); if (x === X()) G.hold(false); })();
  }

  const more = dt => { dusk(dt); if (G.held() || calmer()) return; echo(dt); tail(dt); if (st().k === 'school') lids(dt); };
  Z.tick = dt => { const S = st(); if (!S || !D().on || Z.busy) return; if (S.k === 'school') { school(dt); more(dt); } else if (S.k === 'street') { street(dt); more(dt); } else if (S.k === 'park') Z.stalk(dt); };
  Z.dbg = { shade, tail, hide0, view, grab, hide, once, run, glow, lightsOut, lightsOn, HIDE, free };
})();
