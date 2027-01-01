window.G = window.G || {};
(() => {
  const M = G.mp = { on: false, body: new Map() }, N = () => G.net; let K = null, load = null, par = null, lit = null;
  M.names = ['紅緞帶', '黃緞帶', '藍緞帶', '白緞帶'];
  const LIT = { park: { sun: [-.55, .50, .62, .55, .60, .80], amb: [.20, .22, .30], k: .55 }, school: { sun: [.2, 1, .3, .30, .34, .36], amb: [.22, .24, .25], k: .5 }, street: { sun: [.2, .9, .4, .5, .42, .34], amb: [.20, .19, .20], k: .5 } };
  const who = async () => { if (K) return K; load = load || G.Girl(G.state.E); K = await load; return K; };
  const old = G.update; G.update = (dt, t) => { old && old(dt, t); if (M.on) tick(dt); };
  function tick(dt) {
    const pl = G.state.pl, sc = G.state.scene, n = N(); if (!sc) return; if (!K) { who(); return; } if (par !== sc) { M.body.forEach(b => b.parent && b.parent.remove(b)); par = sc; }
    if (!M.wait) n.tick({ x: pl.x, z: pl.z, yaw: pl.yaw, sp: pl.sp || 0, f: G.state.E.flash.on ? 1 : 0, a: 0 });
    for (const p of n.peers.values()) { let b = M.body.get(p.id); if (!p.q.length) continue; if (!b) { b = K.more(); b.color(p.id); b.ph = 1; b.light(LIT[G.state.cur] || LIT.park); M.body.set(p.id, b); } if (b.parent !== sc) sc.add(b);
      const w = M.how ? M.how(p) : { show: true }, x = w.x ?? p.x, z = w.z ?? p.z, sp = w.sp ?? p.sp; b.position.set(x, w.dy || 0, z); b.scale.y = w.low ? .7 : 1; b.rotation.y = (w.yaw ?? p.yaw) + Math.PI; if (sp > .25) b.ph += sp * dt * 2.9; else { const r = Math.round((b.ph - 1) / 2) * 2 + 1; b.ph += (r - b.ph) * Math.min(1, dt * 8); } b.pose(b.ph); b.visible = w.show && Math.hypot(x - pl.x, z - pl.z) > .5 && Date.now() - p.seen < 9000 && !(w.safe && Date.now() % 900 < 260);
      if (G.hunt && M.how && G.hunt.glow && !b.lp && (b.lp = G.hunt.glow(.9, [.26, .22, .14]))) { b.lp.position.set(-.16, .98, .42); b.add(b.lp); } if (b.lp) b.lp.visible = !!(p.f & 1) && w.sp === undefined; }
    for (const [i, b] of M.body) if (!n.peers.has(i)) { b.parent && b.parent.remove(b); M.body.delete(i); }
  }
  M.make = async i => { await who(); const b = K.more(); b.color(i); b.light(LIT.park); b.ph = 1; b.pose(1); return b; };
  M.start = (url, code, h) => { M.on = true; G.state.E && who(); code ? N().join(url, code, h) : N().open(url, h); }; M.stop = () => { M.on = false; N().leave(); M.body.forEach(b => b.parent && b.parent.remove(b)); M.body.clear(); };
})();
