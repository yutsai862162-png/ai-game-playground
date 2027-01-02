window.G = window.G || {};
(() => {
  const N = G.net = { id: -1, code: '', peers: new Map(), up: false }, HZ = 10; let ws, url, tok, on = {}, stop = true, tries = 0, last = 0, tm, hb = 0;
  const now = () => Date.now(), pack = s => { const b = new DataView(new ArrayBuffer(10)); b.setInt16(0, Math.round(s.x * 100)); b.setInt16(2, Math.round(s.z * 100)); b.setUint8(4, Math.round(((s.yaw % 6.283185 + 6.283185) % 6.283185) / 6.283185 * 255)); b.setUint8(5, Math.min(255, Math.round(s.sp * 40))); b.setUint8(6, s.f | 0); b.setUint8(7, s.a | 0); b.setUint16(8, now() & 65535); return b.buffer; };
  const peer = id => { let p = N.peers.get(id); if (!p) N.peers.set(id, p = { id, q: [], gap: false, x: 0, z: 0, yaw: 0, sp: 0, f: 0, seen: 0, off: null }); return p; };
  const text = j => {
    if (j.t === 'in') { N.id = j.id; N.code = j.code; tok = j.tok; N.up = true; tries = 0; N.base = j.base; N.off = j.now - now(); on.log && on.log((j.log || []).map(ev)); for (const i of j.who) if (i !== j.id) peer(i); on.in && on.in(j); }
    else if (j.t === 'no') { stop = true; on.no && on.no(j.why); } else if (j.t === 'join') { peer(j.id).gap = false; on.join && on.join(j.id); } else if (j.t === 'gap') peer(j.id).gap = true; else if (j.t === 'bye') { N.peers.delete(j.id); on.bye && on.bye(j.id); }
  };
  const ev = a => ({ id: a[0], k: a[1], a: a[2], b: a[3], c: a[4], d: a[5] << 8 | a[6], t: (a[7] * 16777216) + (a[8] << 16 | a[9] << 8 | a[10]) });
  N.now = () => now() + N.off - N.base; N.say = (k, a = 0, b = 0, c = 0, d = 0) => { if (N.up) ws.send(new Uint8Array([k, a, b, c, d >> 8, d & 255]).buffer); };
  const got = b => { if (b.byteLength === 12) { const e = ev(new Uint8Array(b)); N.off += Math.max(0, e.t - N.now()) ; on.ev && on.ev(e); return; } seen(b); };
  const seen = b => { const v = new DataView(b), p = peer(v.getUint8(0)), t = now(), w = v.getUint16(9); p.T = p.w === undefined || t - p.seen > 20000 ? w : p.T + ((w - p.w + 65536 + 32768) % 65536 - 32768); p.w = w;
    const o = t - p.T; p.off = p.off === null || t - p.seen > 20000 ? o : o < p.off ? o : p.off + (o - p.off) * .01; p.jit = Math.max((p.jit || 0) * .985, o - p.off); const s = { t: p.T + p.off, x: v.getInt16(1) / 100, z: v.getInt16(3) / 100, yaw: v.getUint8(5) / 255 * 6.283185, sp: v.getUint8(6) / 40, f: v.getUint8(7), a: v.getUint8(8) };
    const e = p.q[p.q.length - 1]; if (e && s.t <= e.t) s.t = e.t + 1; p.q.push(s); if (p.q.length > 30) p.q.shift(); p.seen = t; p.gap = false; };
  const dial = h => { ws = new WebSocket(url + '?code=' + h.code + (h.tok ? '&tok=' + encodeURIComponent(h.tok) : '')); ws.binaryType = 'arraybuffer'; const w = ws; hb = now(); w.onmessage = e => { hb = now(); if (e.data === 'o') return; typeof e.data === 'string' ? text(JSON.parse(e.data)) : got(e.data); }; w.onerror = () => { }; w.onclose = () => { if (w === ws) lost(); }; };
  const lost = () => { const o = ws; ws = null; N.up = false; if (o) { o.onclose = null; try { o.close(); } catch { } } if (stop) return; on.lost && on.lost(); clearTimeout(tm); if (tries++ < 12) tm = setTimeout(() => dial({ code: N.code || 'new', tok }), Math.min(3000, 300 * tries)); else on.dead && on.dead(); };
  const beat = () => { if (stop || !ws) return; if (ws.readyState === 1) ws.send('p'); if (now() - hb > 8000) lost(); }; setInterval(beat, 3000); addEventListener('online', () => { if (!stop && ws) lost(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && !stop && ws && now() - hb > 4000) lost(); });
  N.open = (u, h = {}) => { url = u; on = h; stop = false; tries = 0; dial({ code: 'new' }); }; N.join = (u, code, h = {}) => { url = u; on = h; stop = false; tries = 0; N.code = code; dial({ code }); };
  N.leave = () => { stop = true; clearTimeout(tm); if (ws) { const o = ws; ws = null; o.onclose = null; try { o.close(4000); } catch { } } N.peers.clear(); N.up = false; N.id = -1; }; N.cut = () => lost();
  N.tick = me => { const t = now(); if (N.up && t - last >= 1000 / HZ - 4) { last = t; if (ws.bufferedAmount < 200) ws.send(pack(me)); }
    const el = Math.min(.2, (t - (N.lt || t)) / 1000); N.lt = t;
    for (const p of N.peers.values()) { const q = p.q; if (!q.length) continue; const want = Math.max(130, Math.min(500, 115 + (p.jit || 0) * 1.1)); p.d = p.d === undefined ? want : p.d + (want - p.d) * Math.min(1, el * (want > p.d ? 4 : .5)); const at = t - p.d; while (q.length > 2 && q[1].t <= at) q.shift(); const a = q[0], b = q[1]; let x = a.x, z = a.z, y = a.yaw, sp = a.sp, fl = a.f, ac = a.a;
      if (b) { const k = Math.max(0, Math.min(1, (at - a.t) / (b.t - a.t))), d = ((b.yaw - a.yaw + 9.42478) % 6.283185) - 3.141593; x += (b.x - a.x) * k; z += (b.z - a.z) * k; y += d * k; sp += (b.sp - a.sp) * k; fl = b.f; ac = b.a; if (at > b.t) {  const u = Math.min(.25, (at - b.t) / 1000), g = (b.t - a.t) / 1000; if (g > .02 && at < b.t + 600) { x += (b.x - a.x) / g * u; z += (b.z - a.z) / g * u; } else sp = 0; } }
      if (p.jump) {  const J = p.jump; if (t > J.e || Math.hypot(x - J.x, z - J.z) < .5) { p.jump = null; p.has = 0; } else { p.x = x = J.x; p.z = z = J.z; } }  const dx = x - p.x, dz = z - p.z, h = Math.hypot(dx, dz), m = 5.2 * el; if (!p.has || h > 5) { p.x = x; p.z = z; p.has = 1; } else { const k = h > m ? m / h : 1; p.x += dx * k; p.z += dz * k; } p.yaw = y; p.sp = sp; p.f = fl; p.a = ac; }
  };
})();
