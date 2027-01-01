window.G = window.G || {};
(() => {
  const M = G.more = {}, $ = i => document.getElementById(i), A = () => G.audio, rd = () => A() && A().ready, D = () => G.dawn, H = () => G.H, S = () => D().state(), wait = ms => new Promise(r => setTimeout(r, ms)), store = () => G.watch.store;
  const chime = L => rd() && L.forEach((f, k) => A().tone({ f, d: 1.0, p: .05, wet: .9 }, k * .14));
  let X = null, own = []; const ok = q => D().on && X === q;
  const img = u => G.watch.img ? G.watch.img(u) : new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(new Error(u)); i.src = u; });
  const helper = (hint, more, solve) => { let t = 0, n = 0, on = 0; const e = $('hlp'); e.hidden = true; e.textContent = G.HELP[0]; e.onclick = () => { n++; if (n === 1) hint(); else if (n === 2) more(); else { e.hidden = true; return solve(); } e.textContent = G.HELP[n]; }; const un = H().loop(dt => { if (document.hidden || on) return; t += dt; if (t > 60) { on = 1; e.hidden = false; } }); return { add: d => { t += d; }, ease() { if (!on) t = Math.min(t, 15); }, off() { un(); e.hidden = true; } }; }; M.helper = helper;

  const MEM = {
    rope: ['跳繩', 17, '失物招領。很多年了，沒有人來拿。'], draw: ['蠟筆畫', 18, '兩個人一起畫的，獎狀只有一張，一人保管一個禮拜。'], book: ['小滿的聯絡簿', 19, '明天要帶：水壺、雨衣、最好的朋友。'],
    bowl: ['一碗冰，兩支湯匙', 20, '一碗冰，兩支湯匙。'], tall: ['兩條身高線', 21, '一高一矮，只差一根手指。'], candy: ['糖果紙摺的星星', 22, '剛好兩顆。']
  }, IDS = Object.keys(MEM), WHERE = { rope: '警衛室', draw: '學校', book: '學校', bowl: '老街', tall: '老街', candy: '星星樂園' };
  const mem = M.mem = () => store().get('mem', []) || []; M.MEM = MEM;
  let tt; M.keep = id => { const L = [...new Set([...mem(), id])]; store().set('mem', L); $('toast').innerHTML = `<i class="ico" style="--i:${MEM[id][1]}"></i><span>回憶 ${L.length}／6<b>${MEM[id][0]}</b></span>`; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 4600); chime([523, 784, 1046]); G.say(MEM[id][2], 5600); if (L.length === 6) setTimeout(() => G.say('六樣都找到了。', 3200), 5800); };
  const memSpot = (L, id, p, act, x = {}) => { if (!mem().includes(id)) L.push({ p, act, say: '', r: 2.1, wide: 1, ...x, do: () => { const m = X && X.mm2 && X.mm2[id]; if (m && id !== 'tall' && id !== 'draw') m.visible = false; if (rd()) id === 'bowl' ? A().clank(.04) : A().paper(.09); M.keep(id); } }); };
  M.bagHTML = () => { const L = mem(); return L.length || (store().get('ends', {}) || {}).all ? `<h3>回憶 ${L.length}／6</h3><ul class="bagl mem">${IDS.map(i => L.includes(i) ? `<li><i class="ico" style="--i:${MEM[i][1]}"></i><span>${MEM[i][0]}<small>${MEM[i][2]}</small></span></li>` : `<li class="no"><i class="ico off" style="--i:${MEM[i][1]}"></i><span>還沒找到<small>在${WHERE[i]}</small></span></li>`).join('')}</ul>` : ''; };

  const CB = [-6.32, 0, -35.765], SD = [5.283, .14, -10], DZ = [-4.53, -30.73], ANS = [0, 1, 2], RACK = [1.985, .800, -2.95];
  M.dress = async (k, g, x, tools) => {
    X = x; own = []; const T = THREE, E = G.state.E, s = S(), { decal, chalk, star } = tools; if (k === 'street' && !s.cb) s.cb = 1;
    try {
      const t = x.ty = await G.Parts(E, 's/toys.json', ['toys']); if (X !== x) return t.free(); g.add(t); for (const q in t.p) t.p[q].visible = false; const L = G.LIT[k].day; t.light(L); x.mm2 = {}; own.push(t);
      const put = (id, p, r = [0, 0, 0]) => { const m = t.p[id].clone(); m.position.set(...p); m.rotation.set(...r); m.visible = true; g.add(m); own.push({ free: () => g.remove(m) }); return m; }, keep = (id, p, r) => { const m = x.mm2[id] = put(id, p, r); m.visible = !mem().includes(id) || id === 'draw'; return m; };
      if (k === 'school') {
        const c = x.cab = await G.Parts(E, 's/cab.json', ['cab']); if (X !== x) return c.free(); g.add(c); own.push(c); c.light(L); c.position.set(...CB); c.p.sfr.visible = c.p.sdoor.visible = false; own.push(G.shade(g, CB[0], .012, CB[2] + .05, 1.2, .62, .55)); x.wh = [-.28, 0, .28].map((dx, i) => { const w = t.p.wh.clone(); w.visible = true; w.position.set(dx + .48, .545 - .068, -.018); c.p.cdoor.add(w); return w; }); x.ci = s.cb ? [...ANS] : [3, 0, 1]; x.wh.forEach((w, i) => { w.rotation.z = x.ci[i] * Math.PI / 2; }); c.p.cdoor.rotation.y = s.cb ? -1.75 : 0;
        x.bn = put('bean', [CB[0], .418 + .036, CB[2] + .02], [0, .5, 0]); x.bn.visible = !s.cb;
        const im = await img('s/sym.webp'), d = decal(.46, .135, 448, (c2, w, h) => { const n = h * .82; ANS.forEach((a, i) => c2.drawImage(im, a * 160, 160, 160, 160, w * (.02 + i * .355), h * .09, n, n)); c2.strokeStyle = 'rgba(30,24,22,.85)'; c2.lineWidth = 6; c2.lineCap = 'round'; for (const q of [.302, .657]) { const y = h * .52, a = w * q, b = a + w * .055; c2.beginPath(); c2.moveTo(a, y); c2.lineTo(b, y - 2); c2.moveTo(b - 10, y - 12); c2.lineTo(b, y - 2); c2.lineTo(b - 11, y + 9); c2.stroke(); } }, .5); d.position.set(DZ[0] + .118, .7175, DZ[1] - .28); d.rotation.set(-Math.PI / 2, 0, Math.PI / 2); g.add(d); own.push({ free: () => { g.remove(d); d.rm(); } }); x.dd = d;
        keep('draw', [-1.75, 1.42, -35.93]); keep('book', [-6.05, .718, -34.2], [0, 1.25, 0]);
      }
      if (k === 'street') {
        const c = x.cab = await G.Parts(E, 's/cab.json', ['cab']); if (X !== x) return c.free(); g.add(c); own.push(c); c.light(L); c.position.set(...SD); c.rotation.y = -Math.PI / 2; c.p.cb.visible = c.p.cdoor.visible = false; c.p.sdoor.rotation.y = s.pg ? -.42 : 0; x.pog = put('pog', [SD[0] - .34, SD[1] + .003, SD[2] + .50], [0, 1.4, 0]); x.pog.visible = false;
        x.top = put('top', RACK, [.25, .4, 1.32]); x.top.visible = !s.tp && !s.a;
        put('stool', [4.45, .14, -1.75], [0, .4, 0]); own.push(G.shade(g, 4.45, .146, -1.75, .5, .5, .5)); keep('bowl', [4.45, .582, -1.75], [0, .7, 0]);
        const m = decal(.30, .20, 256, (c2, w, h) => { for (const [y, c3, r] of [[.30, '#f0d678', 1], [.62, '#ece6d2', 0]]) { c2.strokeStyle = c3; c2.lineCap = 'round'; for (let q = 0; q < 3; q++) { c2.lineWidth = 7 - q * 1.5; c2.globalAlpha = .75 - q * .15; c2.beginPath(); c2.moveTo(w * .10, h * y + q * 2); c2.bezierCurveTo(w * .3, h * (y - .02), w * .6, h * (y + .02), w * (r ? .82 : .74), h * y - q); c2.stroke(); } } c2.globalAlpha = 1; star(c2, w * .91, h * .28, h * .10); }, .5); m.position.set(2.694, 1.30, -11.72); m.rotation.y = -Math.PI / 2; g.add(m); own.push({ free: () => { g.remove(m); m.rm(); } }); x.mm2.tall = m;
        const b = decal(.17, .062, 512, (c2, w, h) => { c2.fillStyle = '#1f5272'; c2.fillRect(0, 0, w, h); c2.strokeStyle = '#d8cfae'; c2.lineWidth = 5; c2.strokeRect(4, 4, w - 8, h - 8); c2.fillStyle = 'rgba(8,6,5,.95)'; const r = h * .33; c2.fillRect(w * .17 - r * .85, h * .5 - r * .85, r * 1.7, r * 1.7); c2.beginPath(); c2.arc(w * .5, h * .5, r, 0, 7); c2.fill(); c2.beginPath(); c2.moveTo(w * .83 - r, h * .17); c2.lineTo(w * .83 + r, h * .17); c2.lineTo(w * .83, h * .85); c2.fill(); }, .5), lid = g.shop.tin.p.lid; lid.geometry.computeBoundingBox(); const top = lid.material.uniforms.lo.value.y + lid.material.uniforms.sz.value.y, cz = lid.material.uniforms.lo.value.z + lid.material.uniforms.sz.value.z / 2, cx = lid.material.uniforms.lo.value.x + lid.material.uniforms.sz.value.x / 2; b.position.set(cx, top + .0015, cz - .012); b.rotation.x = -Math.PI / 2; lid.add(b); own.push({ free: () => { lid.remove(b); b.rm(); } });
      }
      if (k === 'park') keep('candy', [-11.88, 1.178, -44.40], [0, .5, 0]).scale.setScalar(1.7);
    } catch (e) { console.warn('more', e); x.nomore = 1; if (k === 'school') s.cb = 1; if (k === 'street') s.pg = s.tp = 1; D().save(); }
  };
  M.block = (k, x, z) => !!X && !X.nomore && (k === 'school' ? Math.abs(x - CB[0]) < .74 && z < -35.34 : k === 'street' ? Math.hypot(x - 4.45, z + 1.75) < .42 || x < -7.02 && Math.abs(z + 3.3) < .46 : false);
  M.free = () => { own.forEach(o => { o.parent && o.parent.remove(o); o.free ? o.free() : (o.geometry && o.geometry.dispose(), o.material && o.material.dispose()); }); own = []; X = null; };
  M.bag = (k, s) => (k === 'street' && !s.cb && (s.cb = 1), [...(s.cb && !s.a ? ['bean'] : []), ...(s.pg && !s.a ? ['pog'] : []), ...(s.tp && !s.a ? ['top'] : [])]);
  const left = M.left = s => [['pog', s.pg], ['top', s.tp]].filter(v => !v[1]).map(v => v[0]);

  M.spots = (k, L) => {
    const s = S(); if (!X) return L; const P = (p, act, say, x = {}) => ({ p, act, say, r: 2.3, ...x });
    if (k === 'school') {
      if (s.b) { const i = L.findIndex(o => o.act === '看課桌'); if (i >= 0) L[i] = P([DZ[0], .72, DZ[1] - .15], '看桌上的鉛筆畫', '', { r: 1.5, wide: 1, do: M.doodle }); }
      if (!X.nomore) L.push(P([CB[0], .55, CB[2] + .2], s.cb ? '看小木櫃 ' : s.b ? '轉小木櫃的圖案' : '看小木櫃', s.cb ? '櫃子裡面空了。' : s.b ? '' : '不知道要轉成什麼圖案。' + ((s.sk || 0) < 2 ? '先照黑板上的圖，找到那張桌子。' : '先用鑰匙，打開小滿的課桌。'), { r: 2, wide: 1, ...(s.b && !s.cb ? { do: M.combo } : {}) }));
      if (X.mm2) { memSpot(L, 'draw', [-1.75, 1.42, -35.9], '看牆上的畫', { r: 2.3 }); memSpot(L, 'book', [-6.05, .72, -34.2], '看聯絡簿', { r: 1.9 }); }
    }
    if (k === 'street' && X.mm2) {
      if (!s.a && !X.nomore) { if (!s.pg) L.push(P([SD[0] - .1, 1.35, SD[2]], '敲木門', '', { r: 2.2, wide: 1, do: M.shopDoor })); if (!s.tp) L.push(P([RACK[0], .85, RACK[2]], '拿陀螺', '', { r: 1.9, wide: 1, do: async () => { X.top.visible = false; s.tp = 1; rd() && A().thud(.04); H().got('top'); G.say('一顆木頭陀螺，還是紅綠兩條線。', 4200); } })); }
      memSpot(L, 'bowl', [4.45, .62, -1.75], '看冰果室的碗'); memSpot(L, 'tall', [2.62, 1.3, -11.72], '看柱子上的線');
    }
    if (k === 'park' && X.mm2 && !X.ch && s.step < 3) memSpot(L, 'candy', [-11.88, 1.2, -44.40], '看咖啡杯裡的星星', { r: 3.2 });
    return L;
  };
  M.goal = k => {
    const s = S(); if (!X || X.nomore) return null; if (k === 'school' && s.b && !s.cb) return s.cv && !s.dd ? ['小滿隔壁的桌上，有鉛筆畫', [DZ[0] + .5, .72, DZ[1] - .15], 1] : ['教室後面，有一個小木櫃', [-5.6, .6, -35.1], 1];
    if (k === 'street' && !s.a && (s.q || 0) === 2) { if (!s.sb) return null; const L = left(s); return L[0] === 'pog' ? ['寶物盒還少圓的那一樣', [SD[0] - .9, 1.3, SD[2]], 1] : L[0] === 'top' ? ['寶物盒還少尖的那一樣', [RACK[0] - .5, .9, RACK[2]], 1] : ['三樣找齊了，放進寶物盒', [-7.2, 1, -3.3]]; } return null;
  };
  M.need = (k, L) => { const s = S(); if (!X || X.nomore) return L; if (k === 'school' && !s.cb) L.push(['bean', '在六年零班']); if (k === 'street' && !s.a) { if (!s.pg) L.unshift(['pog', '在老街']); if (!s.tp) L.unshift(['top', '在老街']); } return L; };

  M.doodle = async () => { const q = X; G.hold(true); H().focus([DZ[0] + .62, 1.42, DZ[1] - .24], [DZ[0] + .09, .70, DZ[1] - .26], G.state.E.cam.aspect < 1 ? 56 : 40); await H().talk([S().cb ? '鉛筆畫的：木馬、星星、月亮。' : '名字被磨掉的那張桌子，用鉛筆畫著：木馬、星星、月亮。'], '記住了'); if (!ok(q)) return; S().dd = 1; D().save(); H().unfocus(); G.hold(false); };
  M.combo = async () => {
    const q = X, s = S(), box = $('combo'), B = [...box.querySelectorAll('[data-i]')]; G.hold(true); H().focus([CB[0], .86, CB[2] + 1.02], [CB[0], .52, CB[2] + .16], G.state.E.cam.aspect < 1 ? 76 : 48); await wait(500); if (!ok(q)) return; let busy = 0; const tip = t => { $('cbt').textContent = t; }; tip(s.dd ? '點圖案來轉，轉成跟桌上畫的一樣。' : '點圖案來轉。該轉成什麼，小滿隔壁的桌上有畫。'); s.cv = 1; D().save(); box.classList.toggle('new', !q.tn); box.hidden = false; document.body.classList.add('combo'); const V = $('view');
    const show = () => B.forEach((b, i) => { b.firstElementChild.style.setProperty('--i', q.ci[i]); b.setAttribute('aria-label', `第 ${i + 1} 個：` + ['木馬', '星星', '月亮', '蝴蝶結'][q.ci[i]]); }); show();
    const turn = i => { if (busy) return; q.tn = 1; box.classList.remove('new'); q.ci[i] = (q.ci[i] + 1) % 4; const w = q.wh[i], a = w.rotation.z, b = Math.round(a / (Math.PI / 2)) * Math.PI / 2 + Math.PI / 2; H().tween(.26, k => { w.rotation.z = a + (b - a) * k; }); rd() && (A().tock(.12, (i - 1) * .3, 620), A().click()); show(); hp.ease(); if (ANS.every((v, k) => q.ci[k] === v)) win(); };
    const tap = e => { const v = new THREE.Vector3(); let bi = -1, bd = 90; q.wh.forEach((w, i) => { w.getWorldPosition(v); v.y += .068; v.project(G.state.E.cam); const d = Math.hypot((v.x * .5 + .5) * innerWidth - e.clientX, (.5 - v.y * .5) * innerHeight - e.clientY); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) turn(bi); }; V.addEventListener('pointerdown', tap); B.forEach((b, i) => { b.onclick = () => turn(i); });
    const close = () => { hp.off(); box.hidden = true; document.body.classList.remove('combo'); V.removeEventListener('pointerdown', tap); };
    const hp = helper(() => tip('小滿隔壁的桌子上，好像有塗鴉。'), () => tip('塗鴉畫的是：木馬、星星、月亮。'), () => { q.ci = [...ANS]; q.wh.forEach((w, i) => H().tween(.5, k => { w.rotation.z += (ANS[i] * Math.PI / 2 - w.rotation.z) * k; })); show(); win(); }); M.hp = hp;
    $('cbk').onclick = () => { close(); H().unfocus(); G.hold(false); };
    async function win() { if (busy) return; busy = 1; hp.off(); await wait(480); if (!ok(q)) return close(); close(); q.wh.forEach((w, i) => { w.rotation.z = ANS[i] * Math.PI / 2; }); rd() && (A().click(), A().clank(.06)); chime([659, 988]); await wait(350); rd() && A().creak(.10, 340, 0, 1.3); H().focus([CB[0] + .12, .92, CB[2] + 1.0], [CB[0], .50, CB[2]], 44); await H().tween(1.5, k => { q.cab.p.cdoor.rotation.y = -1.75 * k; }); if (!ok(q)) return; await H().talk(['裡面有一個沙包，縫線有兩種顏色。', '一人縫一半，縫得歪歪的。'], '放進背包'); if (!ok(q)) return; q.bn.visible = false; s.cb = 1; H().got('bean'); D().save(); H().unfocus(); G.hold(false); }
  };

  M.shopDoor = async () => {
    const q = X, s = S(), d = q.cab.p.sdoor, b = $('act'); G.hold(true); H().focus([SD[0] - 1.55, 1.52, SD[2] + .10], [SD[0], 1.18, SD[2]], 54); G.say(s.kf > 1 ? '紙條上寫的暗號，是敲幾下？' : '門板上有一顆黃色星星。', 4600); let n = 0, t = 0, go; const all = new Promise(r => { go = r; }), un = H().loop(dt => { t += dt; if (n && t > 1.5) go(1); if (!n && t > 25) go(0); });
    b.hidden = false; b.classList.add('on'); b.textContent = '敲門'; H().next = () => { if (n > 7) return; n++; t = 0; rd() && A().rap(1, 0); d.rotation.y = -.012; setTimeout(() => { d.rotation.y = 0; }, 80); G.say('叩、'.repeat(n).slice(0, -1) + '。', 2400); }; const hit = await all; un(); H().next = null; b.hidden = true; b.classList.remove('on'); if (!ok(q)) return;
    if (!hit || n !== 3) { if (hit) { s.kf = (s.kf || 0) + 1; D().save(); G.say(s.kf > 1 ? '裡面沒有聲音。紙條上寫的暗號，是敲幾下？' : '裡面沒有聲音。', 4600); await wait(1100); } H().unfocus(); G.hold(false); return; }
    G.say('', 1); await wait(1300); if (!ok(q)) return; rd() && A().knock(0); G.say('叩、叩、叩。', 2600); await wait(2300); if (!ok(q)) return; q.pog.visible = true; rd() && A().creak(.11, 260, 0, 1.8); await H().tween(1.9, k => { d.rotation.y = -.42 * k; }); H().focus([SD[0] - 1.15, 1.12, SD[2] + .62], [SD[0] - .22, .34, SD[2] + .36], G.state.E.cam.aspect < 1 ? 58 : 44); await H().talk(['門開了一條縫。裡面沒有人。', '地上放著一張尪仔標。'], '撿起來'); if (!ok(q)) return; q.pog.visible = false; s.pg = 1; H().got('pog'); D().save(); G.say('她記得要回我三下。', 4600); await wait(1500); H().unfocus(); G.hold(false);
  };

  M.tin = async () => {
    const q = X, s = S(); if (!q || q.nomore) return true; const L = left(s); G.hold(true); H().focus([-6.72, 1.62, -3.3], [-7.42, 1.02, -3.3], 40); await wait(600); if (!ok(q)) return false;
    if (L.length) { s.sb = 1; D().save(); await H().talk(['寶物盒鎖著。蓋子上有三個凹槽：方的、圓的、尖的。', L.length > 1 ? '沙包剛好是方的。還少圓的和尖的。' : L[0] === 'pog' ? '還少圓的那一樣。' : '還少尖的那一樣。'], '去找找看'); if (!ok(q)) return false; H().unfocus(); G.hold(false); return false; }
    await G.puz.slots(); if (!ok(q)) return false; H().use('bean', 'pog', 'top'); return true;
  };

  M.OFF = 2.35;
  M.turn = async () => {
    const q = X; if (!q || !q.sp || S().end === 'few') return; const lane = D().dbg.lane, [ex, ez] = lane(9.3, -.1), [tx, tz] = lane(3), g = q.sp, R0 = -Math.PI / 6, wrap = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI, V = $('view'), note = $('tnp'); H().focus([ex, 1.85, ez], [tx, 1.8, tz], G.state.E.cam.aspect < 1 ? 74 : 52); await wait(700); if (!ok(q)) return; let id = null, px = 0, v = 0, tk = 0, done = 0, go, moved = 0; const all = new Promise(r => { go = r; });
    note.hidden = false; document.body.classList.add('turn'); G.say('照紙條，把那兩匹木馬轉到正前方。用手指左右拖。', 7000);
    note.onclick = () => { rd() && A().paper(.08); note.classList.toggle('big'); };
    const dn = e => { if (id !== null) return; id = e.pointerId; px = e.clientX; v = 0; note.classList.remove('big'); }, mv = e => { if (e.pointerId !== id) return; const d = (e.clientX - px) / Math.min(innerWidth, 700) * 2.1; px = e.clientX; g.rotation.y += d; v = Math.max(-2.4, Math.min(2.4, v * .6 + d * 24)); moved += Math.abs(d); tk += Math.abs(d); if (tk > .26) { tk = 0; rd() && (A().tock(.06, 0, 420), Math.random() < .4 && A().creak(.03, 240, 0, .4)); } if (moved > .5) hp.ease(); }, up = e => { if (e.pointerId === id) id = null; };
    V.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); const key = e => { const k = e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : 0; if (k) { g.rotation.y += k * .06; tk += .06; } }; addEventListener('keydown', key);
    const near = () => Math.abs(wrap(g.rotation.y - R0)), hp = helper(() => G.say('找畫星星的那一匹，把它轉到左邊。', 6000), () => G.say(wrap(R0 - g.rotation.y) > 0 ? '再往右邊拖。' : '再往左邊拖。', 6000), () => fin()); M.hp = hp;
    const un = H().loop(dt => { if (done) return; if (id === null) { g.rotation.y += v * dt; v *= Math.exp(-dt * 2.6); if (Math.abs(v) < .25 && near() < .13 && moved > .2) fin(); } else { v *= Math.exp(-dt * 10); if (near() < .06 && Math.abs(v) < .5) fin(); } });
    async function fin() { if (done) return; done = 1; hp.off(); const a = g.rotation.y, d = wrap(R0 - a), n = Math.max(.5, Math.abs(d) * .7); await H().tween(n, k => { g.rotation.y = a + d * k; }); g.rotation.y = R0; rd() && (A().clank(.10), A().thud(.08)); chime([659, 784, 988]); go(); } M.fin = fin;
    await all; un(); V.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', key); note.hidden = true; note.classList.remove('big'); document.body.classList.remove('turn'); if (!ok(q)) return; G.say('左邊星星，右邊蝴蝶結。跟紙條上一樣。', 4200); await wait(2400);
  };

  M.ready = () => mem().length >= 6 && !!(store().get('ends', {}) || {}).all;
  const c = (d, s = '#ece8da', w = 3) => `<path d="${d}" stroke="${s}" stroke-width="${w}"/>`, Y = '#f2c53a', RR = '#d9675c', BB = '#8fb4e0';
  const girl = (x, y, k, long, bow) => `<g transform="translate(${x} ${y}) scale(${k} 1)">${c('M-17-60C-17-84 17-84 17-60C17-42-17-42-17-60')}${long ? c('M-17-62C-24-40-22-24-20-10M17-62C24-40 22-24 20-10M-12-70C-4-62 6-62 14-68') : c('M-18-58C-22-50-20-44-16-42M18-58C22-50 20-44 16-42M-14-68C-4-60 8-62 15-66')}${bow ? c('M12-80L26-90L24-74ZM12-80L2-92L0-76Z', RR) : ''}${c('M-6-58L-5-55M6-58L7-55M-6-50C-2-46 4-46 7-50')}${c('M-12-40L-22 0L22 0L12-40')}</g>`;
  const PIC = [
    `${c('M20 40H300V110H20Z')}${c('M40 62H140M40 80H110', '#b9b6aa', 2)}${girl(118, 178, 1, 1, 1)}${girl(202, 178, -1, 0, 0)}${c('M60 178H160V190H60ZM160 178H262V190H160ZM72 190V222M150 190V222M172 190V222M250 190V222')}${c('M132 176L146 168L160 176M166 174L176 168', Y)}`,
    `${c('M250 34C228 38 224 66 246 74C232 60 236 42 250 34', Y)}${c('M60 90L160 44L260 90ZM60 90V100H260V90M160 100V204M92 100V204M228 100V204M52 204H268V214H52Z')}${c('M78 150C84 138 104 138 112 142L120 130L128 138L120 144C120 154 116 158 112 160L116 178M84 158L78 178M208 150C214 138 234 138 242 142L250 130L258 138L250 144C250 154 246 158 242 160L246 178M214 158L208 178')}${c('M98 136L101 129L104 136L111 136L106 140L108 147L101 143L95 147L97 140L92 136Z', Y, 2)}${c('M226 134L216 126V142ZM226 134L236 126V142Z', RR, 2)}${c('M24 60l3 6M40 30l3 6M286 100l3 6M280 24l3 6', '#b9b6aa', 2)}`,
    `${c('M10 150C50 138 84 134 116 138C132 140 140 148 140 158C140 170 128 176 112 174L60 178C40 180 24 186 10 190')}${c('M310 150C270 138 236 134 204 138C188 140 180 148 180 158C180 170 192 176 208 174L260 178C280 180 296 186 310 190')}${c('M134 146C146 128 164 126 172 138C178 148 172 160 162 158M186 146C174 128 156 128 150 140C146 150 152 162 162 158', Y, 4)}${c('M152 92L160 70L168 92L190 92L172 106L179 127L160 114L141 127L148 106L130 92Z', Y)}${c('M40 210C120 200 200 220 284 208', '#b9b6aa', 2)}`
  ];
  const EVE = [[0, '小滿：「明天玩躲貓貓，我要躲在妳找不到的地方。」'], [0, '「哪有可能，我每次都找得到。」'], [1, '小滿：「那天黑了還沒找到呢？」'], [1, '「那我就一直找。」'], [2, '小滿：「打勾勾。」'], [2, '「打勾勾。」']];
  M.eve = () => { let i = -1; const show = () => { if (++i >= EVE.length) { G.panel(0); return; } const [p, t] = EVE[i], fresh = !i || EVE[i - 1][0] !== p; if (fresh) { G.panel(`<div class="eve"><svg viewBox="0 0 320 232">${PIC[p]}</svg><p class="big" id="evt"></p></div>`, [[i ? '繼續' : '繼續', show]]); document.querySelector('#mpanel .sheet').classList.add('ev'); document.querySelectorAll('.eve path').forEach((e, k) => { let n = 900; try { n = Math.ceil(e.getTotalLength()) + 2; } catch { } e.style.strokeDasharray = n; e.style.strokeDashoffset = n; e.style.animation = `evd 1.5s ${(k * .16).toFixed(2)}s ease-in-out forwards`; }); if (rd()) for (let k = 0; k < 4; k++) setTimeout(() => A().ready && A().chalk(.05), 200 + k * 520); } $('evt').textContent = t; document.querySelector('#mpanel .wide').textContent = i === EVE.length - 1 ? '明天見' : '繼續'; }; A().start(); show(); };
})();
