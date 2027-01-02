window.G = window.G || {};
(() => {
  const M = G.mp = { on: false, body: new Map() }, N = () => G.net; const kit = new Map(), spare = new Map(); let par = null;
  const C = () => G.cast.list, key = c => C()[c].d ? 'd' + c : C()[c].f, who = c => { const f = key(c), D = C()[c].d; let k = kit.get(f); if (!k) { kit.set(f, k = { K: null }); k.p = (D ? G.Dummy(G.state.E, D) : C()[c].anime ? G.Anime(G.state.E, f, null, C()[c].anime) : G.Girl(G.state.E, null, f)).then(K => k.K = K).catch(e => { console.warn('cast', f, e); if (f === C()[0].f) { kit.delete(f); throw e; } return who(0).then(K => k.K = K); }); } return k.p; }, have = c => (kit.get(key(c)) || {}).K, born = c => { const b = have(c).more(); if (b.move) { b.t0 = [b.u.tMin.value, b.u.tMax.value]; b.top = b.u.lo.value.y + b.u.sz.value.y; }  C()[c].rb !== undefined && b.color(C()[c].rb); b.ch = c; b.ph = 1; return b; };
  M.fresh = async c => { await who(c); return born(c); };
  M.twin = async c => { await who(c); const b = born(c); b.light(LIT.park); b.pose(1); return b; };
  M.ch = id => 0; M.need = c => { G.state.E && who(c).catch(() => { }); };
  M.names = ['紅緞帶', '黃緞帶', '藍緞帶', '白緞帶'];
  const LIT = { park: { sun: [-.55, .50, .62, .55, .60, .80], amb: [.20, .22, .30], k: .55 }, school: { sun: [.2, 1, .3, .30, .34, .36], amb: [.22, .24, .25], k: .5 }, street: { sun: [.2, .9, .4, .5, .42, .34], amb: [.20, .19, .20], k: .5 } };
  const old = G.update; G.update = (dt, t) => { old && old(dt, t); if (M.on) tick(dt); };
  function tick(dt) {
    const pl = G.state.pl, sc = G.state.scene, n = N(); if (!sc) return; if (par !== sc) { M.body.forEach(b => b.parent && b.parent.remove(b)); par = sc; }
    if (!M.wait) n.tick({ x: pl.x, z: pl.z, yaw: pl.yaw, sp: pl.sp || 0, f: G.state.E.flash.on ? 1 : 0, a: M.mine ? M.mine() : 0 });
    for (const p of n.peers.values()) { let b = M.body.get(p.id); if (!p.q.length) continue; const c = M.ch(p.id); if (!b || b.ch !== c) { if (!have(c)) { M.need(c); if (!b) continue; } else { const o = b; b = born(c); if (o) { o.parent && o.parent.remove(o); b.ph = o.ph; } b.light(LIT[G.state.cur] || LIT.park); M.body.set(p.id, b); if (M.tag) { b.tg = M.tag(C()[c]); if (b.tg) { b.tg.position.y = b.top + .17; b.add(b.tg); } } } } if (b.parent !== sc) sc.add(b);
      const w = M.how ? M.how(p) : { show: true }, x = w.x ?? p.x, z = w.z ?? p.z, sp = w.sp ?? p.sp; b.position.set(x, w.dy || 0, z); b.s0 = b.s0 || b.scale.x; b.low = w.low; b.rotation.y = (w.yaw ?? p.yaw) + Math.PI; if (b.move) { b.scale.y = b.s0; b.move(dt, sp, !!w.low); const k = 1 - .29 * b.st.lo;  if (b.tg) b.tg.position.y = b.top * k + .17; if (b.lp) b.lp.position.y = .98 * k; } else { b.scale.y = b.s0 * (w.low ? .7 : 1); if (sp > .25) b.ph += sp * dt * 2.9; else { const r = Math.round((b.ph - 1) / 2) * 2 + 1; b.ph += (r - b.ph) * Math.min(1, dt * 8); } b.pose(b.ph); } b.visible = w.show && Math.hypot(x - pl.x, z - pl.z) > .5 && Date.now() - p.seen < 9000 && !(w.safe && Date.now() % 900 < 260);
      if (G.hunt && M.how && G.hunt.glow && !b.lp && (b.lp = G.hunt.glow(.9, [.26, .22, .14]))) { b.lp.position.set(-.16, .98, .42); b.add(b.lp); } if (b.lp) b.lp.visible = !!(p.f & 1) && w.sp === undefined; }
    for (const [i, b] of M.body) if (!n.peers.has(i)) { b.parent && b.parent.remove(b); M.body.delete(i); }
  }
  M.make = async c => { await who(c); let b = spare.get(c); if (!b) { b = born(c); b.light(LIT.park); b.pose(1); spare.set(c, b); } return b; };
  M.start = (url, code, h) => { M.on = true; code ? N().join(url, code, h) : N().open(url, h); }; M.stop = () => { M.on = false; N().leave(); M.body.forEach(b => b.parent && b.parent.remove(b)); M.body.clear(); };
})();
