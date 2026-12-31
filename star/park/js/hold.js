window.G = window.G || {};
(() => {
  const w = globalThis, st = w.setTimeout.bind(w), ct = w.clearTimeout.bind(w), si = w.setInterval.bind(w), T = new Map(), now = () => performance.now(); let n = 0;
  G.frozen = false; G.rawTimeout = st;
  class Id { constructor() { this.n = ++n; } }
  const arm = (id, o) => { o.at = now(); o.h = st(() => { T.delete(id); o.f(...o.a); }, o.ms); };
  w.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function' || G.frozen) return st(f, ms, ...a); const id = new Id(), o = { f, a, ms: +ms || 0 }; T.set(id, o); arm(id, o); return id; };
  w.clearTimeout = id => { const o = T.get(id); if (o) { T.delete(id); ct(o.h); } else if (!(id instanceof Id)) ct(id); };
  w.setInterval = (f, ms, ...a) => si(() => { if (!G.frozen) f(...a); }, ms);
  G.freeze = (v, drop) => {
    if (v && !G.frozen) { G.frozen = true; for (const o of T.values()) { ct(o.h); o.ms = Math.max(0, o.ms - (now() - o.at)); } }
    else if (!v) { const was = G.frozen; G.frozen = false; if (drop) { for (const o of T.values()) ct(o.h); T.clear(); } else if (was) for (const [id, o] of [...T]) arm(id, o); }
  };
  w.addEventListener && w.addEventListener('keydown', e => { if (G.frozen && !/^(Escape|KeyP)$/.test(e.code)) e.stopImmediatePropagation(); }, true);
})();
