window.G = window.G || {};
(() => {
  const Z = G.puz = {}, $ = i => document.getElementById(i), A = () => G.audio, ready = () => A() && A().ready, q = s => document.querySelector('#mpanel ' + s);
  let cur = null; G.HELP = ['給我提示', '再給一點提示', '幫我完成'];
  const start = o => { stop(); cur = { t: 0, n: 0, at: performance.now(), ...o }; cur.iv = setInterval(() => { const n = performance.now(), d = Math.min(.6, (n - cur.at) / 1000); cur.at = n; if (!document.hidden) add(d); }, 250); };
  const stop = () => { if (cur) { clearInterval(cur.iv); cur = null; } };
  const add = d => { const c = cur; if (!c) return; c.t += d; if (c.b || c.t < 60) return; const s = q('.pbtns'), b = c.b = document.createElement('button'); b.className = 'wide phelp'; b.textContent = G.HELP[0]; b.onclick = () => { if (cur !== c) return; c.n++; if (c.n === 1) { const e = q('.ptip'); if (e) { e.textContent = typeof c.hint === 'function' ? c.hint() : c.hint; e.classList.add('on'); } } else if (c.n === 2) c.glow && c.glow(); else return c.solve(); b.textContent = G.HELP[c.n]; }; s && s.append(b); };
  const nudge = () => { if (cur && !cur.b) cur.t = Math.min(cur.t, 15); };
  const open = (cls, h, bs) => { G.panel(h, bs || [['', () => { }]]); if (!bs) q('.wide').remove(); q('.sheet').classList.add('pz', cls); };
  Z.stop = stop; Z.dbg = { add, T: e => { const p = Z.P && Z.P.find(p => p.el === e); return p && [p.tx, p.ty]; }, get cur() { return cur; } };

  const NAMES = ['志明', '淑芬', '家豪', '美玲', '小滿', '建國', '雅惠', '文雄'];
  const TK = i => `<svg viewBox="0 0 24 24"><path d="M4 ${12 + (i * 7) % 3}l6 7L20 ${3 + (i * 5) % 4}"/></svg>`;
  Z.book = () => new Promise(ok => {
    open('rb', `<div class="roll"><h4>六年零班<small>遠足點名</small></h4><ul>${NAMES.map((n, i) => `<li><button data-i="${i}"><small>${i + 1}</small><b>${n}</b>${TK(i)}${i === 4 ? '<em>聲音不太像？</em>' : ''}</button></li>`).join('')}</ul></div><p class="ptip" role="status">八個勾裡，有一個跟別人不一樣。</p>`);
    const tip = (s, hot) => { const e = q('.ptip'); e.textContent = s; e.classList.toggle('on', !!hot); }, done = () => { stop(); const b = q('[data-i="4"]'); b.classList.remove('hot'); b.classList.add('ok'); ready() && [659, 988].forEach((f, k) => A().tone({ f, d: .8, p: .05, wet: .8 }, k * .13)); const h = q('.phelp'); h && h.remove(); tip('那天點名，有人幫小滿答了『有』。', 1); const n = document.createElement('button'); n.className = 'wide main'; n.textContent = '闔上點名簿'; n.onclick = () => { ready() && A().paper(.12); G.panel(0); ok(); }; q('.pbtns').append(n); q('ul').onclick = null; };
    q('ul').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i === '4') return done(); ready() && A().paper(.05); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); tip('這個勾跟旁邊的一樣。再找找看。'); };
    ready() && A().paper(.12); start({ hint: '有一個勾旁邊，多了一行鉛筆字。', glow: () => q('[data-i="4"]').classList.add('hot'), solve: done });
  });

  Z.tick = () => new Promise(ok => {
    open('rb', `<div class="roll"><h4>六年零班<small>遠足點名</small></h4><ul>${NAMES.map((n, i) => `<li><button data-i="${i}"${i === 4 ? ' class="pen"' : ''}><small>${i + 1}</small><b>${n}</b>${i === 4 ? '<i class="rub"></i><svg class="own" fill="none"></svg>' : TK(i)}</button></li>`).join('')}</ul></div><p class="ptip" role="status">拿起紅筆，親手幫小滿打一個勾。</p>`);
    const b = q('.pen'), v = b.querySelector('.own'); let g = null, over = 0; const done = own => { if (over) return; over = 1; stop(); off(); b.classList.remove('hot'); if (!own) { b.querySelector('.rub').remove(); v.remove(); b.insertAdjacentHTML('beforeend', TK(4)); b.lastChild.classList.add('auto'); } b.classList.remove('pen'); ready() && (A().chalk(.03), [659, 988].forEach((f, k) => A().tone({ f, d: 1.1, p: .05, wet: .9 }, .35 + k * .15))); const h = q('.phelp'); h && h.remove(); const e = q('.ptip'); e.textContent = '這次，是她自己答的。'; e.classList.add('on'); const n = document.createElement('button'); n.className = 'wide main'; n.textContent = '繼續'; n.onclick = ok; q('.pbtns').append(n); };
    const at = e => { const r = b.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, dn = e => { if (g || over) return; e.preventDefault(); const p = at(e); g = { id: e.pointerId, L: [p], n: 0, p: document.createElementNS('http://www.w3.org/2000/svg', 'path') }; v.append(g.p); }, mv = e => { if (!g || e.pointerId !== g.id) return; const p = at(e), o = g.L[g.L.length - 1], d = Math.hypot(p[0] - o[0], p[1] - o[1]); if (d < 2) return; g.n += d; g.L.push(p); g.p.setAttribute('d', 'M' + g.L.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L')); if (g.L.length % 5 === 0) ready() && A().burst({ f: 3000, q: 2, a: .004, d: .05, p: .02, wet: .1 }); }, up = e => { if (!g || e.pointerId !== g.id) return; const s = g; g = null; if (e.type !== 'pointerup') return s.p.remove(); if (s.n < 9) return done(0); if (s.n < 26) return s.p.remove(); done(1); }, off = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    b.onpointerdown = dn; b.onclick = e => { if (e.detail === 0) done(0); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); q('ul').onclick = e => { const o = e.target.closest('button'); if (o && o !== b && !over) { ready() && A().paper(.05); o.classList.remove('no'); void o.offsetWidth; o.classList.add('no'); } };
    ready() && A().paper(.12); start({ hint: '第五個名字後面，還是空的。', glow: () => b.classList.add('hot'), solve: () => done(0) });
  });

  const drag = (box, P, tol, on) => {
    let g = null, top = 10; const put = p => { p.el.style.left = p.x + 'px'; p.el.style.top = p.y + 'px'; }; P.forEach(put);
    const snap = p => { p.ok = 1; p.x = p.tx; p.y = p.ty; p.el.classList.add('ok'); p.el.classList.remove('hot', 'up'); p.el.style.zIndex = 1; put(p); ready() && A().paper(.08); on(p); };
    for (const p of P) p.el.onpointerdown = e => { if (p.ok || g) return; e.preventDefault(); g = { p, id: e.pointerId, x: e.clientX - p.x, y: e.clientY - p.y }; p.el.style.zIndex = ++top; p.el.classList.add('up'); ready() && A().paper(.03); };
    const mv = e => { if (!g || e.pointerId !== g.id) return; const p = g.p, W = box.clientWidth || box.W, H = box.clientHeight || box.H; p.x = Math.max(-p.w * .35, Math.min(W - p.w * .65, e.clientX - g.x)); p.y = Math.max(-p.h * .35, Math.min(H - p.h * .65, e.clientY - g.y)); put(p); }, up = e => { if (!g || e.pointerId !== g.id) return; const p = g.p; g = null; p.el.classList.remove('up'); if (e.type === 'pointerup' && Math.hypot(p.x - p.tx, p.y - p.ty) < tol) snap(p); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return { put, snap, off() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); } };
  };

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const torn = (a, b, n, k) => { const L = []; for (let i = 0; i <= n; i++) { const t = i / n, e = i && i < n ? (rnd() - .5) * k : 0; L.push([a[0] + (b[0] - a[0]) * t + e * (a[0] === b[0] ? 1 : .15), a[1] + (b[1] - a[1]) * t + e * (a[1] === b[1] ? 1.33 : .2)]); } return L; };
  const cut = (() => {
    const y1 = .46, y2 = .735, a = .53, b = .36, c = .70, h1 = torn([0, y1], [a, y1], 7, .035), h2 = torn([a, y1], [1, y1], 7, .035), m1 = torn([0, y2], [b, y2], 5, .03), m2 = torn([b, y2], [a, y2], 3, .02), m3 = torn([a, y2], [c, y2], 3, .02), m4 = torn([c, y2], [1, y2], 5, .03), v1 = torn([a, y1], [a, y2], 4, .03), v2 = torn([b, y2], [b, 1], 4, .03), v3 = torn([c, y2], [c, 1], 4, .03), R = L => L.slice().reverse();
    return [[[0, 0], [1, 0], ...R([...h1, ...h2])], [...h1, ...v1, ...R([...m1, ...m2])], [...h2, ...R([...m3, ...m4]), ...R(v1)], [...m1, ...v2, [0, 1]], [...m2, ...m3, ...v3, ...R(v2)], [...m4, [1, 1], ...R(v3)]].map(p => { const x = p.map(v => v[0]), y = p.map(v => v[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), yb = Math.max(...y); return { x0, y0, w: x1 - x0, h: yb - y0, clip: 'polygon(' + p.map(v => `${((v[0] - x0) / (x1 - x0) * 100).toFixed(1)}% ${((v[1] - y0) / (yb - y0) * 100).toFixed(1)}%`).join() + ')' }; });
  })();
  const pic = (c, w, h) => `background:url(s/note.webp) ${(-c.x0 * w).toFixed(1)}px ${(-c.y0 * h).toFixed(1)}px/${w.toFixed(1)}px ${h.toFixed(1)}px;clip-path:${c.clip};-webkit-clip-path:${c.clip}`;
  Z.noteHTML = few => `<div class="note${few ? ' few' : ''}">${cut.map((c, i) => few && !i ? '' : `<i style="left:${c.x0 * 100}%;top:${c.y0 * 100}%;width:${c.w * 100}%;height:${c.h * 100}%"><b style="background:url(s/note.webp) ${c.w < 1 ? c.x0 / (1 - c.w) * 100 : 0}% ${c.h < 1 ? c.y0 / (1 - c.h) * 100 : 0}%/${100 / c.w}% ${100 / c.h}%;clip-path:${c.clip};-webkit-clip-path:${c.clip}"></b></i>`).join('')}</div><p class="nk">${few ? '少了一片。' : ''}鉛筆是小滿的字，藍筆是她朋友的字。</p>`;
  Z.note = few => new Promise(ok => {
    open('nt', `<div class="pbox"><div class="pframe">${few ? '' : '<svg viewBox="0 0 1200 414" preserveAspectRatio="none"><image href="s/note.webp" width="1200" height="900"/></svg>'}</div></div><p class="ptip" role="status">撕碎的紙條。把紙片拖回框裡。</p>`);
    const box = q('.pbox'), fr = q('.pframe'), ids = [0, 1, 2, 3, 4, 5].filter(i => !few || i), P = ids.map(i => { const e = document.createElement('i'); e.className = 'pc'; e.innerHTML = '<b></b>'; box.append(e); return { i, el: e }; }); let D, left = P.length;
    const SP = [[.0, .10, 0], [.02, .66, 1], [.55, .02, 1], [.66, .60, 1], [.30, .34, 1], [.04, .0, 1]];
    const lay = () => {
      const W = innerWidth, H = innerHeight, l = W > H, fw = l ? Math.min((W - 70) / 1.98, (H - 92) / .75, 560) : Math.min(W - 48, 470, (H - 150) / (.75 + .70)), fh = fw * .75, gx = l ? fw * 1.03 : 0, gy = l ? 0 : fh + 12, tw = fw * (l ? .95 : 1), th = l ? fh : fw * .70; box.style.width = (l ? gx + tw : fw) + 'px'; box.style.height = (l ? fh : gy + th) + 'px'; box.W = l ? gx + tw : fw; box.H = l ? fh : gy + th; fr.style.width = fw + 'px'; fr.style.height = fh + 'px';
      for (const p of P) { const c = cut[p.i], s = SP[p.i]; p.w = c.w * fw; p.h = c.h * fh; p.tx = c.x0 * fw; p.ty = c.y0 * fh; p.x = p.ok ? p.tx : gx + Math.min(s[0] * tw, tw - p.w); p.y = p.ok ? p.ty : gy + Math.min(s[1] * th, th - p.h); p.el.style.width = p.w + 'px'; p.el.style.height = p.h + 'px'; p.el.firstChild.style.cssText = pic(c, fw, fh); D && D.put(p); }
      return fw * .13;
    };
    const tol = lay(); Z.P = P; let hot = 0; const tip = (s, on) => { const e = q('.ptip'); e.textContent = s; e.classList.toggle('on', !!on); }, glow = () => { hot = 1; P.forEach(p => p.el.classList.remove('hot')); const p = P.find(p => !p.ok); p && p.el.classList.add('hot'); };
    const put = () => { left--; nudge(); if (left > 0) { hot && glow(); return; } stop(); D.off(); removeEventListener('resize', lay); ready() && [523, 659, 784].forEach((f, k) => A().tone({ f, d: 1.1, p: .05, wet: .9 }, k * .15)); setTimeout(() => { G.panel(Z.noteHTML(few), [['收進背包', () => { ready() && A().paper(.10); G.panel(0); ok(); }]]); q('.sheet').classList.add('pz', 'nt'); }, 700); };
    D = drag(box, P, tol, put); addEventListener('resize', lay); ready() && A().paper(.14);
    start({ hint: '先放有直邊的那幾片。', glow, solve: async () => { stop(); const h = q('.phelp'); h && h.remove(); for (const p of P) if (!p.ok) { p.el.classList.add('fly'); D.snap(p); await new Promise(r => setTimeout(r, 260)); } } });
  });

  Z.slots = () => new Promise(ok => {
    open('sl', '<div class="pbox sbox"><div class="slid"><b></b><b></b><b></b></div></div><p class="ptip on" role="status">把三樣玩具，放進形狀一樣的凹槽。</p>'); const box = q('.pbox'), lid = q('.slid'), B = [...document.querySelectorAll('#mpanel .slid b')], P = [2, 0, 1].map(i => { const e = document.createElement('i'); e.className = 'pc toy'; e.style.setProperty('--i', i); box.append(e); return { i, el: e }; }); let D, left = 3;
    const lay = () => { const W = innerWidth, Hh = innerHeight, l = W > Hh, s = l ? Math.min((W - 90) / 6.6, (Hh - 80) / 2.05, 130) : Math.min((W - 60) / 3.5, (Hh - 190) / 3.4, 130), lw = s * 3.5, lh = s * 1.4, bw = l ? s * 5.9 : lw, bh = l ? s * 2.05 : lh + s * 1.35; box.style.width = (box.W = bw) + 'px'; box.style.height = (box.H = bh) + 'px'; const ly = l ? (bh - lh) / 2 : 0; lid.style.cssText = `left:0;top:${ly}px;width:${lw}px;height:${lh}px;--s:${s}px`;
      P.forEach((p, k) => { p.w = p.h = s; p.tx = s * (.15 + p.i * 1.1); p.ty = ly + s * .2; const f = l ? [[lw + s * .15, 0], [lw + s * 1.3, s * .35], [lw + s * .2, s * 1.05]][k] : [s * (.05 + k * 1.2), lh + s * .3]; p.x = p.ok ? p.tx : f[0]; p.y = p.ok ? p.ty : f[1]; p.el.style.width = p.el.style.height = s + 'px'; D && D.put(p); }); B.forEach((b, i) => { b.style.cssText = `left:${s * (.15 + i * 1.1)}px;top:${s * .2}px;width:${s}px;height:${s}px;--i:${i}`; }); return s * .42; };
    const tol = lay(); Z.P = P; D = drag(box, P, tol, () => { ready() && A().clank(.07); nudge(); if (--left) return; stop(); D.off(); removeEventListener('resize', lay); const h = q('.phelp'); h && h.remove(); ready() && [523, 659, 784].forEach((f, k) => A().tone({ f, d: 1.1, p: .05, wet: .9 }, k * .15)); setTimeout(() => { ready() && A().click(); G.panel(0); ok(); }, 900); }); addEventListener('resize', lay);
    start({ hint: '看凹槽的形狀：方的、圓的、尖的。', glow: () => { const p = P.find(p => !p.ok); p && p.el.classList.add('hot'); }, solve: async () => { stop(); for (const p of P) if (!p.ok) { p.el.classList.add('fly'); D.snap(p); await new Promise(r => setTimeout(r, 260)); } } });
  });

  const half = (t, r, back) => `<b class="hf${r ? ' r' : ''}${back ? ' bk' : ''}">${t}</b>`;
  Z.half = (t, r, back) => `<div class="tk1">${half(t, r, back)}</div>`;
  Z.join = () => new Promise(ok => {
    open('jt', '<div class="pbox tj"></div><p class="ptip on" role="status">把兩半票根拖到一起。</p>'); const box = q('.pbox'), W = Math.min(innerWidth - 48, 380), h = W * .30, w = W * .46, H = Math.max(h * 1.15, Math.min(innerHeight - 170, W * .86)); box.style.width = W + 'px'; box.style.height = H + 'px'; box.W = W; box.H = H;
    const P = [0, 1].map(i => { const e = document.createElement('i'); e.className = 'pc tkp'; e.innerHTML = half(i ? '兩人' : '入園', i); e.style.width = w + 'px'; e.style.height = h + 'px'; box.append(e); return { el: e, w, h, x: i ? W - w : 0, y: i ? H - h : 0 }; });
    let D; const near = p => { const o = P[1 - P.indexOf(p)], dx = w * .955 * (P.indexOf(p) ? 1 : -1); p.tx = o.x + dx; p.ty = o.y; }, done = () => { stop(); D.off(); ready() && [523, 659, 784].forEach((f, k) => A().tone({ f, d: 1.1, p: .05, wet: .9 }, k * .15)); setTimeout(() => face(0), 500); };
    const face = b => { ready() && A().paper(.12); G.panel(`<div class="tk${b ? ' back' : ''}"><i>${b ? '出園' : '入園'}</i><i>兩人</i></div><p class="lead">${b ? '背面寫著：出園兩人。兩個人，才能一起出去。' : '兩半拼成一張。正面寫著：入園兩人。'}</p>`, b ? [['拿給小滿看', () => { G.panel(0); ok(); }]] : [['翻到背面', () => face(1)]]); };
    D = drag(box, P, w * .34, () => { P.forEach(p => { p.ok = 1; p.el.classList.add('ok'); }); done(); }); const f = () => P.forEach(near); f(); addEventListener('pointermove', f); const off = D.off; D.off = () => { off(); removeEventListener('pointermove', f); };
    start({ hint: '兩半的齒邊，剛好合得起來。', glow: () => P[1].el.classList.add('hot'), solve: () => { near(P[1]); P[1].el.classList.add('fly'); D.snap(P[1]); } });
  });
})();
