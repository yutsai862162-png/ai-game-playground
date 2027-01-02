// 測試版：在正式版的程式前面先放一個假的房間，全部都在自己的手機裡，不連線，也不會碰到正式版的紀錄
(() => {
  const T = window.TRY = window.TRY || {}, st = window.setTimeout.bind(window), si = window.setInterval.bind(window); T.st = st; T.si = si; window.STAR_ROOM = 'local://try/'; window.STAR_ONLY = 1;
  const S = window.Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem, P = 'try.'; S.getItem = function (k) { return g.call(this, P + k); }; S.setItem = function (k, v) { return s.call(this, P + k, v); }; S.removeItem = function (k) { return r.call(this, P + k); };
  try { for (const k of ['warp', 'walk1', 'taught', 'intro']) localStorage.setItem('xxm.' + k, '1'); } catch { }
  const L = T.relay = { base: Date.now() - 240000, log: [], ws: null, filter: null, seed: () => [] };
  const text = o => { const w = L.ws; w && w.onmessage && w.onmessage({ data: JSON.stringify(o) }); }, put = b => { const w = L.ws; if (w && w.readyState === 1 && w.onmessage) w.onmessage({ data: b }); };
  L.now = () => Date.now() - L.base;
  L.event = (id, k, a = 0, b = 0, c = 0, d = 0, back = 0) => { if (L.filter && L.filter(id, k, a) === false) return; const t = L.now() - back, o = new Uint8Array(12); o.set([id, k, a, b, c, d >> 8 & 255, d & 255, t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255, 255]); if (k === 1) L.log = []; L.log.push([...o.subarray(0, 11)]); st(() => put(o.buffer), 6); };
  L.pos = (id, b) => { const v = new DataView(new ArrayBuffer(11)), T2 = Math.PI * 2; v.setUint8(0, id); v.setInt16(1, Math.round(b.x * 100)); v.setInt16(3, Math.round(b.z * 100)); v.setUint8(5, Math.round(((b.yaw % T2 + T2) % T2) / T2 * 255)); v.setUint8(6, Math.min(255, Math.round((b.sp || 0) * 40))); v.setUint8(7, b.f | 0); v.setUint8(8, b.a | 0); v.setUint16(9, Date.now() & 65535); put(v.buffer); };
  class Local { constructor(u) { this.readyState = 0; this.bufferedAmount = 0; L.ws = this; st(() => { if (L.ws !== this || this.readyState) return; this.readyState = 1; if (/code=new/.test(u)) { L.base = Date.now() - 240000; L.log = L.seed(); } text({ t: 'in', code: '000000', id: 0, tok: 'x', who: [0, 1, 2, 3], base: L.base, now: Date.now(), log: L.log }); }, 15); }
    send(m) { if (typeof m === 'string') return st(() => L.ws === this && this.onmessage && this.onmessage({ data: 'o' }), 5); if (m.byteLength === 6) { const u = new Uint8Array(m); L.event(0, u[0], u[1], u[2], u[3], u[4] << 8 | u[5]); } }
    close() { this.readyState = 3; if (L.ws === this) L.ws = null; } }
  const Real = window.WebSocket; window.WebSocket = function (u, p) { return /^local:/.test(u) ? new Local(u) : new Real(u, p); };
  si(() => { const w = L.ws; if (w && w.readyState === 1 && w.onmessage) w.onmessage({ data: 'o' }); }, 2000);
})();
