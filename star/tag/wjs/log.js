window.G = window.G || {};
(() => {
  const FIX = [
    ['第一天。', '今晚是我第一天來值夜班。', '監視器有六台。'],
    ['第一天。', '今晚是我第一天來值夜班。', '走廊有一個女生，背對著我。'],
    ['第一天。', '字條我只記下三張，', '天一亮她就不見了。'],
    ['第一天。', '旁邊沒有星星的，不是她。'],
    ['第一天。', '聽到點名，我回答了。', '下次不可以回答。'],
    ['第一天。', '我好像忘了一件很重要的事。']
  ], TONIGHT = ['第一天。', '今晚是我第一天來值夜班。'], MINE = ['沒有星星的，不要相信。', '字條要找滿四張。', '她不是壞人。'];
  const WHY = { man: ['月亮先生走到鏡頭前面。'], wrong: ['我一直按錯，畫面都斷了。'], open: ['好多地方都不對勁，', '我來不及。'] }, HOUR = ['十二', '一', '兩', '三', '四', '五'];
  const MAX = 10;
  const L = G.log = { MINE }, $ = i => document.getElementById(i), A = () => G.audio, ready = () => A() && A().ready, st = () => G.watch.store, q = s => document.querySelector('#mpanel ' + s), wait = ms => new Promise(r => setTimeout(r, ms));
  const get = () => { const d = st().get('log', null) || {}; return { p: Array.isArray(d.p) ? d.p : [], t: d.t === undefined ? null : d.t, nx: d.nx ?? -1 }; }, put = d => st().set('log', d);
  const add = (d, l) => { d.p.push(l); if (d.p.length > MAX) d.p.splice(0, d.p.length - MAX); };
  L.nx = () => get().nx; L.done = () => { const t = get().t; return !!t && t.ln != null; }; L.read = () => !!st().get('logr', 0);
  L.begin = () => { const d = get(), t = d.t; if (t && (t.x.length || t.ln != null)) { add(d, ['第一天。', ...t.x, ...(t.ln != null ? [MINE[t.ln]] : [])]); if (t.ln != null) d.nx = t.ln; } d.t = { x: [] }; put(d); };
  L.cut = (why, h) => { const d = get(); d.t = d.t || { x: [] }; d.t.x = [HOUR[h] + '點多，' + (WHY[why] || WHY.man)[0], ...(WHY[why] || WHY.man).slice(1), '後來的事，我不記得了。']; put(d); };
  const tonight = d => [...TONIGHT, ...(d.t ? d.t.x : []), ...(d.t && d.t.ln != null ? [MINE[d.t.ln]] : [])];

  L.slide = () => { if (!ready()) return; for (let i = 0; i < 9; i++) A().burst({ f: 260 + Math.random() * 160 + i * 14, q: 1.6, a: .05, d: .13 + Math.random() * .06, p: .17 + .05 * Math.sin(i), wet: .35, pan: .35 }, i * .13); A().creak(.05, 250, .35, 1.1); A().burst({ f: 190, q: 1.3, a: .003, d: .16, p: .34, wet: .5, pan: .35 }, 1.25); };
  const flipS = () => { if (!ready()) return; A().burst({ f: 1500, f2: 3400, q: .7, a: .05, d: .20, p: .12, wet: .2 }); A().burst({ f: 700, q: .9, a: .01, d: .10, p: .09, wet: .2 }, .24); }, pen = () => { if (!ready()) return; for (let i = 0; i < 2 + Math.random() * 2; i++) A().burst({ f: 2300 + Math.random() * 2100, q: 1.5, a: .012, d: .045 + Math.random() * .05, p: .034, wet: .08 }, i * .055); };

  let sd = 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const line = (s, m, hide) => '<p>' + [...s].map(c => { const r = (rnd() - .5) * (2 + 9 * m), y = (rnd() - .5) * .12 * m, k = 1 + (rnd() - .5) * .16 * m; return `<i${hide ? ' class="h"' : ''} style="transform:translateY(${y.toFixed(3)}em) rotate(${r.toFixed(1)}deg) scale(${k.toFixed(2)})">${c}</i>`; }).join('') + '</p>';
  const page = (o, n) => { sd = 77 + n * 131; return `<div class="lgt${o.wet ? ' wet' : ''}">${o.l.map((s, i) => line(s, o.m, o.hide != null && i >= o.hide)).join('')}</div>${o.tk ? '<div class="tk lgk"><i>入園</i><i>兩人</i></div>' : ''}`; };
  const pagesOf = (d, last) => { const P = FIX.map((l, i) => ({ l, m: .12 + i * .13 })); d.p.forEach(l => P.push({ l, m: .85 })); if (last) P.push(last); return P; };
  const write = async (el, ok) => { for (const c of el.querySelectorAll('i.h')) { if (!ok()) return; c.classList.remove('h'); c.classList.add('w'); pen(); await wait(115 + Math.random() * 60); } };
  const show = (P, at, o = {}) => {
    G.panel('<div class="lgb"><div class="lgp"></div></div>', [['', () => { }]]); q('.sheet').classList.add('lg'); const box = q('.lgp'), bt = q('.pbtns'); let i = at, x0 = null, lock = 0, idle = 0; const me = box, on = () => document.contains ? document.contains(me) : true;
    const ui = (cap, L) => { idle = L.length; bt.innerHTML = `<p class="lgc" role="status">${cap || ''}</p>`; let row = null; for (const [t, f, c] of L) { const b = document.createElement('button'); b.className = 'wide ' + (c || ''); b.textContent = t; b.onclick = f; if (/half/.test(c)) { if (!row) { row = document.createElement('div'); row.className = 'lgr'; bt.append(row); } row.append(b); } else bt.append(b); } };
    const nav = () => { const L = [['上一頁', () => flip(-1), 'half' + (i ? '' : ' dim')], ['下一頁', () => flip(1), 'half main' + (i < P.length - 1 ? '' : ' dim')]]; if (o.jump && i < P.length - 2) L.push(['翻到最後', () => flip(P.length - 1 - i), '']); if (o.close) L.push([o.close[0], () => { G.panel(0); o.close[1](); }, i === P.length - 1 ? 'main' : '']); return L; };
    const draw = () => { box.innerHTML = page(P[i], i); };
    const enter = () => { if (P[i].on) P[i].on({ ui, nav, box, on, write: () => write(box, on) }); else ui(P[i].cap, nav()); };
    const flip = d => { if (lock || i + d < 0 || i + d >= P.length) return; lock = 1; const old = box.cloneNode(true), up = d > 0; flipS(); i += d; if (up) { draw(); old.className = 'lgp fl lgn'; box.after(old); } else { const nw = document.createElement('div'); nw.className = 'lgp fl lgv'; nw.innerHTML = page(P[i], i); box.after(nw); setTimeout(() => { draw(); nw.remove(); }, 400); } if (up) setTimeout(() => old.remove(), 400); setTimeout(() => { lock = 0; }, 410); enter(); };
    const pt = q('.lgb'); pt.onpointerdown = e => { x0 = [e.clientX, e.pointerId]; }; pt.onpointerup = e => { if (!x0 || x0[1] !== e.pointerId) return; const d = e.clientX - x0[0]; x0 = null; if (o.still || !idle) return; if (Math.abs(d) > 28) return flip(d < 0 ? 1 : -1); const r = box.getBoundingClientRect(); if (Math.abs(d) < 9) flip(e.clientX > r.left + r.width * .5 ? 1 : -1); }; pt.onpointercancel = () => { x0 = null; };
    draw(); enter(); return { flip, ui, box, on, get i() { return i; } };
  };

  L.look = back => {
    const d = get(), done = d.t && d.t.ln != null; ready() && A().paper(.05);
    if (L.read() && done) return L.open(back);
    G.panel('<div class="lgd"><img src="s/drawer.webp" alt="拉開的抽屜，裡面有一本值班日誌和一枝鋼筆"></div>', [['翻開日誌', () => L.open(back)], ['先不看', () => { G.panel(0); back(0); }]]); q('.sheet').classList.add('dw'); };
  L.open = back => {
    const d = get(); d.t = d.t || { x: [] }; const had = L.read(), done = d.t.ln != null, last = { l: tonight(d), m: .85, wet: 1 };
    last.on = done ? c => c.ui('', c.nav()) : async c => {
      const B = c.nav().filter(b => b[0] === '上一頁' || b[0] === '放回抽屜'); c.ui('墨水還沒乾。', B); await wait(1500); if (!c.on() || c.box.querySelector('.h')) return; if (!/墨水還沒乾/.test(q('.lgc').textContent)) return;
      c.ui('旁邊有一枝筆。寫一句給自己。', [...MINE.map((s, i) => [s, async () => { const n = get(); n.t = n.t || { x: [] }; n.t.ln = i; put(n); st().set('logr', 1); const el = c.box.querySelector('.lgt'); el.insertAdjacentHTML('beforeend', line(s, .85, 1)); c.ui('', []); await wait(500); await c.write(); last.l = tonight(n); last.on = z => z.ui('', z.nav()); if (!c.on()) return; await wait(900); if (!c.on()) return; c.ui('這些……都是我寫的？', []); ready() && A().tone({ f: 82, d: 3.4, a: .9, p: .09, wet: 1 }); await wait(2900); if (!c.on()) return; c.ui('我來過這裡。很多次。', c.nav()); }, 'pk3']), ['先放回去', () => { G.panel(0); back(1); }, 'sm']]);
    };
    const P = pagesOf(d, last); show(P, had ? P.length - 1 : 0, { jump: had, close: ['放回抽屜', () => back(1)] }); flipS();
  };

  L.few = n => new Promise(ok => { const d = get(), t = d.t; let l; if (t === 0 && d.p.length) l = d.p[d.p.length - 1]; else { const o = t || { x: [] }; l = ['第一天。', ...o.x, n ? `今晚記下 ${n} 張字條。` : '今晚一張字條也沒有。', '她還在等。', ...(o.ln != null ? [MINE[o.ln]] : [])]; if (o.ln != null) d.nx = o.ln; d.t = 0; add(d, l); put(d); }
    const v = show([{ l: [...TONIGHT], m: .85 }, { l, m: .85, wet: 1, hide: 1, on: async c => { c.ui('', []); await wait(700); await c.write(); await wait(700); c.on() && c.ui('', [['繼續', ok, 'main']]); } }], 0, { still: 1 }); v.ui('值班日誌，自己翻到新的一頁。', []); setTimeout(() => v.on() && v.flip(1), 2200); });
  L.second = () => new Promise(ok => { const d = get(); d.t = 0; d.nx = -1; put(d); const v = show([{ l: [...TONIGHT], m: .85 }, { ...END, hide: 0, on: async c => { c.ui('', []); await wait(800); await c.write(); await wait(1300); c.on() && c.ui('', [['繼續', ok, 'main']]); } }], 0, { still: 1 }); v.ui('', []); setTimeout(() => v.on() && v.flip(1), 1900); });
  const END = { l: ['第二天。'], m: .1, wet: 1, tk: 1 };
  L.home = () => { A().start(); A().setVol(G.state.set.vol / 100); const P = pagesOf(get(), END); show(P, 0, { jump: 1, close: ['闔上日誌', () => { }] }); flipS(); };
  L.dbg = { get, put, FIX, tonight, pagesOf };
})();
