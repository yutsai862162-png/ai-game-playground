// 轉送站：房間號碼進房，最多 4 人。只轉送位置和動作，不收名字、不收文字、不存檔、不留紀錄；每個人看不到別人的網路位址
import { DurableObject } from 'cloudflare:workers';
const MAX = 4, KEEP = 30e3, rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const OK = o => !o || /^https:\/\/yutsai862162-png\.github\.io$/.test(o) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(o);
export default {
  async fetch(q, env) {
    const u = new URL(q.url); if (q.headers.get('Upgrade') !== 'websocket') return new Response('star room'); if (!OK(q.headers.get('Origin'))) return new Response('', { status: 403 });
    let code = u.searchParams.get('code'); if (code === 'new') { for (let i = 0; i < 5; i++) { code = String(100000 + rnd(900000)); const r = await env.ROOM.getByName(code).fetch(new Request(`https://r/?code=${code}&make=1`, q)); if (r.status !== 409) return r; } return new Response('', { status: 503 }); }
    if (!/^\d{6}$/.test(code || '')) return new Response('', { status: 400 }); return env.ROOM.getByName(code).fetch(new Request(`https://r/?code=${code}&tok=${encodeURIComponent(u.searchParams.get('tok') || '')}`, q));
  }
};
// 睡著也不會忘：誰在哪個位子記在連線自己身上
export class Room extends DurableObject {
  rate = new Map();
  constructor(c, e) { super(c, e); c.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'o')); }
  info(w) { return w.deserializeAttachment(); }
  live() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && this.info(w)); }
  js(w, o) { try { w.send(JSON.stringify(o)); } catch { } }
  tell(id, o) { for (const w of this.live()) if (this.info(w).id !== id) this.js(w, o); }
  async seats() { const s = await this.ctx.storage.get('s'); return s || null; }
  async fetch(q) {
    const u = new URL(q.url), code = u.searchParams.get('code'), tok = u.searchParams.get('tok'); let s = await this.seats(); const now = Date.now(); if (s) for (let i = 0; i < MAX; i++) if (s[i] && s[i].gone && now - s[i].gone > KEEP) s[i] = null; if (s && s.every(x => !x)) s = null;
    if (u.searchParams.get('make')) { if (s) return new Response('', { status: 409 }); s = Array(MAX).fill(null); }
    const [a, b] = Object.values(new WebSocketPair()); const no = why => { b.accept(); b.send(JSON.stringify({ t: 'no', why })); b.close(1000, why); return new Response(null, { status: 101, webSocket: a }); };
    if (!s) return no('none'); let id = tok ? s.findIndex(x => x && x.tok === tok) : -1; if (id < 0) { id = s.findIndex(x => !x); if (id < 0) return no('full'); s[id] = { tok: crypto.randomUUID() }; }
    for (const w of this.live()) if (this.info(w).id === id) { w.serializeAttachment(null); w.close(1000, 'again'); } delete s[id].gone; await this.ctx.storage.put('s', s); await this.ctx.storage.deleteAlarm();
    this.ctx.acceptWebSocket(b); b.serializeAttachment({ id }); this.js(b, { t: 'in', code, id, tok: s[id].tok, who: s.map((x, i) => x ? i : -1).filter(i => i >= 0) }); this.tell(id, { t: 'join', id }); return new Response(null, { status: 101, webSocket: a });
  }
  webSocketMessage(w, m) {
    const me = this.info(w); if (!me || typeof m === 'string' || m.byteLength !== 10) return; const r = this.rate.get(w) || { t: 0, n: 0 }, now = Date.now(); if (now - r.t > 1000) { r.t = now; r.n = 0; } this.rate.set(w, r); if (++r.n > 30) return;
    const o = new Uint8Array(11); o[0] = me.id; o.set(new Uint8Array(m), 1); for (const x of this.live()) if (x !== w) try { x.send(o); } catch { }
  }
  async webSocketClose(w) { try { w.close(1000); } catch { } const me = this.info(w); this.rate.delete(w); if (!me) return; const s = await this.seats(); if (!s || !s[me.id]) return; s[me.id].gone = Date.now(); await this.ctx.storage.put('s', s); this.tell(me.id, { t: 'gap', id: me.id }); await this.ctx.storage.setAlarm(Date.now() + KEEP + 500); }
  webSocketError(w) { return this.webSocketClose(w); }
  async alarm() { const s = await this.seats(); if (!s) return; let left = 0, wait = 0; for (let i = 0; i < MAX; i++) if (s[i]) { if (s[i].gone && Date.now() - s[i].gone >= KEEP) { s[i] = null; this.tell(i, { t: 'bye', id: i }); } else { left++; if (s[i].gone) wait = 1; } } if (!left) return this.ctx.storage.deleteAll(); await this.ctx.storage.put('s', s); if (wait) await this.ctx.storage.setAlarm(Date.now() + KEEP); }
}
