window.G = window.G || {};
(() => {
  const H = G.H = { anim: new Set() }, $ = id => document.getElementById(id), A = () => G.audio, D = () => G.dawn, st = () => G.dawn.state(), ready = () => A() && A().ready;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  H.tween = (sec, f, ease = k => k * k * (3 - 2 * k)) => new Promise(ok => { let t = 0; const a = dt => { t += dt; const k = Math.min(1, t / sec); f(ease(k)); if (k >= 1) { H.anim.delete(a); ok(); } }; H.anim.add(a); });
  H.loop = f => { H.anim.add(f); return () => H.anim.delete(f); };
  const F = { k: 0, on: 0, p: [0, 0, 0], t: [0, 0, 0], fov: 50, base: 0 };
  H.focus = (p, t, fov = 50) => { if (F.k < .01) { F.p = p; F.t = t; } else { F.p0 = F.pc; F.t0 = F.tc; F.mv = 0; F.p = p; F.t = t; } F.fov = fov; F.on = 1; }; H.unfocus = () => { F.on = 0; }; H.F = F;
  H.cam = (dt, cam) => {
    for (const f of [...H.anim]) f(dt); F.k += ((F.on ? 1 : 0) - F.k) * (1 - Math.exp(-dt * 5)); if (F.k < .004 && !F.on) { if (F.k) { F.k = 0; F.p0 = null; if (F.base) { cam.fov = F.base; cam.updateProjectionMatrix(); F.base = 0; } } return; } if (!F.base) F.base = cam.fov;
    const T = THREE; F.o = F.o || new T.PerspectiveCamera(); if (F.p0) { F.mv = Math.min(1, F.mv + dt * 1.1); const m = F.mv * F.mv * (3 - 2 * F.mv); F.pc = F.p.map((v, i) => F.p0[i] + (v - F.p0[i]) * m); F.tc = F.t.map((v, i) => F.t0[i] + (v - F.t0[i]) * m); if (F.mv >= 1) F.p0 = null; } else { F.pc = F.p; F.tc = F.t; }
    F.o.position.set(...F.pc); F.o.lookAt(...F.tc); const k = F.k * F.k * (3 - 2 * F.k); cam.position.lerp(F.o.position, k); cam.quaternion.slerp(F.o.quaternion, k); const f = F.base + (F.fov * (cam.aspect < 1 ? 1.12 : 1) - F.base) * k; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); }
  };
  H.reset = () => { H.anim.clear(); document.body.classList.remove('held'); F.on = 0; F.k = 0; F.p0 = null; F.base = 0; H.next = null; $('dialbox').hidden = true; document.body.classList.remove('dial'); $('act').classList.remove('on'); $('say').classList.remove('talk'); H.drag = null; };
  H.talk = (L, end = '繼續') => new Promise(ok => { G.hold(true); let i = -1; const b = $('act'), go = () => { if (++i >= L.length) { H.next = null; b.hidden = true; b.classList.remove('on'); $('say').classList.remove('talk'); G.say('', 1); ok(); return; } const [s, fn] = [].concat(L[i]); G.say(s, 1e7); $('say').classList.add('talk'); fn && fn(); b.hidden = false; b.classList.add('on'); b.textContent = i === L.length - 1 ? end : '繼續'; }; H.next = go; go(); });

  const IT = { key: ['抽屜的鑰匙', 0, '老學校'], note: ['拼好的紙條', 10, '老學校'], half1: ['小滿的半張票根', 2, '老街'], card: ['小卡片', 14, '老街'], bowh: ['半條暗紅緞帶', 15, '星星樂園'], ticket: ['雙人票', 3, '星星樂園'], gear: ['齒輪', 5, '星星樂園'], bulb: ['燈泡', 6, '星星樂園'], crank: ['搖把', 7, '星星樂園'], duty: ['值班鑰匙', 8, '警衛室'], pocket: ['口袋夾層', 9, ''], bean: ['沙包', 11, '老學校'], pog: ['尪仔標', 12, '老街'], top: ['陀螺', 13, '老街'] };
  H.has = id => !!(st() && (st().bag || []).includes(id));
  H.icon = (id, off) => `<i class="ico${off ? ' off' : ''}" style="--i:${IT[id][1]}"></i>`;
  let tt; H.got = id => { const S = st(); S.bag = [...new Set([...(S.bag || []), id])]; D().save(); $('toast').innerHTML = H.icon(id) + `<span>放進背包<b>${IT[id][0]}</b></span>`; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 4200); ready() && [659, 988].forEach((f, k) => A().tone({ f, d: .8, p: .05, wet: .8 }, k * .13)); H.bagUI(1); };
  H.use = (...ids) => { const S = st(); S.bag = (S.bag || []).filter(x => !ids.includes(x)); S.used = [...new Set([...(S.used || []), ...ids])]; D().save(); H.bagUI(); };
  H.bagUI = pop => { const b = $('bag'), S = G.quest || D().on && st(); b.hidden = !S || G.quest && !S.bag.length; if (b.hidden) return; $('bagn').textContent = (S.bag || []).length || ''; if (pop) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } };
  const VIEW = { note: () => G.puz.noteHTML(st().end === 'few'), half1: () => G.puz.half('入園', 0) + '<p class="lead">只有一半，齒邊的另外一半不見了。</p>', card: () => CARD, bowh: () => '<p class="lead">緞帶只有一半，剪口很整齊。</p>', ticket: () => '<div class="tk"><i>入園</i><i>兩人</i></div>', bean: () => '<p class="lead">縫線有兩種顏色。一人縫一半，縫得歪歪的。</p>', pog: () => '<p class="lead">圓圓的尪仔標，中間畫著笑臉。</p>', top: () => '<p class="lead">木頭陀螺，尖尖的那頭朝下。</p>' }, CARD = H.CARD = '<div class="card1"><p>票根一人一半，<br>緞帶一人一半。</p><p>誰弄丟，誰是小狗。</p></div>';
  const look = i => { ready() && A().paper(.10); G.panel(`<h2>${IT[i][0]}</h2>${VIEW[i]()}`, [['放回背包', () => { G.hold(false); H.openBag(); }]]); };
  const pocket = li => { const s = li.querySelector('small'); li.classList.remove('sh'); void li.offsetWidth; li.classList.add('sh'); ready() && A().paper(.07); if (D().torn) return D().torn(); s.textContent = '摸得到，拿不出來。'; };
  H.openBag = () => { if (G.quest) { if (!H.holdKey && !G.quest.busy && !G.held()) G.quest.openBag(); return; } const S = st(); if (!S || H.next || H.drag) return; const have = S.bag || [], need = D().need ? D().need() : []; G.hold(true); G.panel(`<h2>背包</h2>${have.length ? '<ul class="bagl">' + have.map(i => `<li${VIEW[i] ? ` class="v" role="button" tabindex="0" data-v="${i}"` : i === 'pocket' ? ` class="pk${D().torn ? ' hot' : ''}" role="button" tabindex="0"` : ''}>${H.icon(i)}<span>${IT[i][0]}${VIEW[i] ? '<small>打開看</small>' : i === 'pocket' ? `<small>${D().torn ? '好像鬆開了，摸摸看' : '摸摸看'}</small>` : ''}</span></li>`).join('') + '</ul>' : '<p class="lead">現在是空的。</p>'}${need.length ? '<h3>還缺</h3><ul class="bagl">' + need.map(([i, w]) => `<li class="no">${H.icon(i, 1)}<span>${IT[i][0]}<small>${w}</small></span></li>`).join('') + '</ul>' : ''}${G.more.bagHTML()}`, [['關上背包', () => { G.panel(0); G.hold(false); }]]); document.querySelectorAll('#mpanel .v').forEach(e => { e.onclick = () => look(e.dataset.v); }); const pk = document.querySelector('#mpanel .pk'); if (pk) pk.onclick = () => pocket(pk); };

  const hands = (c, m) => { c.hh.rotation.z = -m / 720 * Math.PI * 2; c.mm.rotation.z = -m / 60 * Math.PI * 2; }; H.hands = hands;
  H.dial = (c, ans, hints, eye, at) => new Promise(ok => {
    const S = st(); let m = S.clk || 0, bad = 0, rep = 0, un; G.hold(true); H.focus(eye, at, 44); $('dialbox').hidden = false; document.body.classList.add('dial'); G.say('把大鐘撥到對的時間', 5000); const txt = () => { const h = Math.floor(m / 60) % 12 || 12; $('dt').textContent = `${h} 點 ${String(Math.floor(m) % 60).padStart(2, '0')} 分`; hands(c, m); }, add = n => { const o = Math.floor(m); m = ((m + n) % 720 + 720) % 720; if (Math.floor(m) !== o && ready()) A().tock(Math.abs(n) > 5 ? .14 : .07); txt(); };
    const stop = () => { clearInterval(rep); rep = 0; }, close = v => { stop(); S.clk = Math.floor(m); D().save(); $('dialbox').hidden = true; document.body.classList.remove('dial'); H.drag = null; un && un(); if (!v) { H.unfocus(); G.hold(false); } ok(v); };
    $('dialbox').querySelectorAll('[data-m]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); stop(); const n = +b.dataset.m; m = Math.round(m); add(n); let w = 0; rep = setInterval(() => { if (++w > 4) add(n * (Math.abs(n) === 1 && w > 26 ? 2 : 1)); }, Math.abs(n) > 5 ? 180 : 75); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => { if (e.detail === 0) add(+b.dataset.m); }; });
    $('dback').onclick = () => close(false);
    $('dok').onclick = () => { m = Math.round(m); if (Math.abs(m - ans) <= 1) { m = ans; txt(); return close(true); } G.say(hints[Math.min(hints.length - 1, bad++)], 6500); ready() && A().thud(.10); };
    let pa = null; const ang = e => { const v = new THREE.Vector3(); c.mm.getWorldPosition(v); v.project(G.state.E.cam); return Math.atan2(e.clientX - (v.x * .5 + .5) * innerWidth, -(e.clientY - (.5 - v.y * .5) * innerHeight)); }, dn = e => { pa = ang(e); }, mv = e => { if (pa === null) return; const a = ang(e); let d = a - pa; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; pa = a; add(d / (2 * Math.PI) * 60); }, up = () => { if (pa !== null) { pa = null; m = Math.round(m); txt(); } }, V = $('view');
    V.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); un = () => { V.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; H.drag = 1; txt();
  });

  const PH = { eye: [4.42, 1.52, 1.12], at: [3.36, 1.12, .95] }, CK = { eye: [-4.22, 1.61, -4.2], at: [-5.2, 1.53, -4.2] };
  const line = on => { if (!ready()) return; H.hiss && (clearInterval(H.hiss), H.hiss = 0); if (on) { const f = () => ready() && (A().burst({ f: 1900, q: .5, a: .1, d: .7, p: .035, wet: .05 }), Math.random() < .5 && A().burst({ f: 3100, q: 6, d: .02, p: .06, wet: .05 }, Math.random() * .5)); f(); H.hiss = setInterval(f, 480); } };
  const ring = () => { for (let i = 0; i < 22; i++) for (const f of [1318, 1568, 2637]) A().tone({ f: f * (i & 1 ? 1.012 : 1), d: .11, a: .001, p: .032, wet: .5, pan: G.ringPan || 0 }, i * .047); };
  H.street = (g, X) => {
    const S = st(), o = g.phone, W = g.shop; X.W = W; S.q = S.q || (S.a ? 2 : 0); hands(W.out, S.q >= 2 ? 317 : S.clk || 0); hands(W.inn, 317); W.door.rotation.y = S.q >= 2 ? .35 : -1.15; W.tin.p.lid.rotation.x = S.a || S.boxed ? -1.25 : 0; W.stub.visible = !!S.boxed && !S.a && S.end !== 'few';
    let t = -2.2; X.un = H.loop(dt => { o.pose(); if (S.q === 0 && !o.busy) { t += dt; o.shake = t > 0 && t < 1.05 ? t : 0; if (t > 2.9) t = 0; const pl = G.state.pl, d = Math.hypot(pl.x - 3.4, pl.z - .95); if (t >= 0 && t - dt < 0 || t < dt) { G.ringPan = Math.max(-.8, Math.min(.8, Math.sin(Math.atan2(-(3.4 - pl.x), -(.95 - pl.z)) - pl.yaw) * -.8)); d < 60 && ready() && ring(); } } else if (!o.busy) o.shake = 0; if (S.q >= 2) W.out.pend.rotation.z = Math.sin(performance.now() / 1000 * 3.4) * .10; });
  };
  H.call = async () => {
    const S = st(), g = G.state.scene, o = g.phone, first = S.q === 0; o.busy = 1; o.shake = 0; G.hold(true); H.focus(PH.eye, PH.at, 42); ready() && A().click(); await H.tween(.7, k => { o.reach = k; }); line(1);
    await H.talk(S.end === 'few' ? ['「……喂？」', '沙沙的聲音很大，聽不清楚是誰。', '「……寶物盒……在鐘表行……」', '「……大鐘……撥到……遊覽車開走的時間……」', '「……店裡那座鐘……知道……」'] : ['「喂？聽得到嗎？」', '「我跟我最好的朋友有一個寶物盒，放在鐘表行裡。」', '「把門口的大鐘，撥到遊覽車開走的那個時間，門就會開。」', '「不知道是幾點的話，看看店裡那座鐘。它停在那裡很久了。」'], '掛上電話');
    line(0); ready() && [0, .55, 1.1].forEach(t => A().tone({ f: 425, d: .32, a: .01, p: .045, wet: .1 }, t)); await H.tween(.6, k => { o.reach = 1 - k; }); ready() && A().click(); if (first) S.q = 1; D().save(); o.busy = 0; H.unfocus(); G.hold(false);
  };
  H.setClock = async () => {
    const S = st(), W = G.state.scene.shop; const v = await H.dial(W.out, 317, ['門沒有動。看看店裡那座鐘停在幾點。', '門還是沒動。短針剛過 5，長針在 3 和 4 中間。', '是五點十七分。短針在 5，長針在 17 分。'], CK.eye, CK.at); if (!v) return;
    S.q = 2; D().save(); ready() && [0, .9, 1.8].forEach(t => { A().tone({ f: 392, d: 1.6, a: .003, p: .10, wet: .9 }, t); A().tone({ f: 1046, d: .7, a: .002, p: .03, wet: .9 }, t); }); await wait(1500); if (!D().on) return; H.focus([-3.5, 1.6, -3.1], [-5.6, 1.25, -3.2], 56); await wait(900); ready() && (A().keys && A().click(), A().creak(.13, 320, 0, 1.6)); await H.tween(2.2, k => { W.door.rotation.y = -1.15 + 1.5 * k; }); G.say('門開了。', 3200); await wait(700); H.unfocus(); G.hold(false);
  };
  H.tin = async () => {
    if (!(await G.more.tin())) return;
    const S = st(), W = G.state.scene.shop; G.hold(true); H.focus([-6.62, 1.52, -3.3], [-7.42, 1.02, -3.3], 46); await wait(500); ready() && A().clank(.05); S.boxed = 1; W.stub.visible = S.end !== 'few'; await H.tween(1.0, k => { W.tin.p.lid.rotation.x = -1.25 * k; }); if (S.end === 'few') { G.say('盒子是空的。底下有一點黃色的粉筆灰。', 4600); S.a = 1; } else { G.say('半張票根，上面印著「入園」。旁邊有一張小卡片。', 4600); await wait(2200); W.stub.visible = false; S.a = 1; S.bag = [...new Set([...S.bag, 'card'])]; H.got('half1'); await new Promise(ok => { ready() && A().paper(.12); G.panel(CARD, [['收進背包', () => { G.panel(0); ok(); }]]); }); } D().save(); await wait(1200); H.unfocus(); G.hold(false);
  };

  H.press = (label, sec, f) => new Promise(ok => { let k = 0, dn = 0; const b = $('act'), on = e => { e && e.preventDefault && e.preventDefault(); dn = 1; }, off = () => { dn = 0; }, tap = () => { k = Math.min(1, k + .07); }; b.hidden = false; b.classList.add('on'); b.innerHTML = `<i class="fill"></i><span>${label}</span>`; b.addEventListener('pointerdown', on); addEventListener('pointerup', off); addEventListener('pointercancel', off); H.next = tap; H.holdKey = v => { dn = v; }; const un = H.loop(dt => { k = Math.max(0, Math.min(1, k + (dn ? dt / sec : -dt * .10))); b.style.setProperty('--f', k * 100 + '%'); f(k, dn, dt); if (k >= 1) { un(); H.next = null; H.holdKey = null; b.removeEventListener('pointerdown', on); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); b.hidden = true; b.classList.remove('on'); b.textContent = ''; ok(); } }); });

  const DX = c => -6.15 + c * 1.62, DZ = r => -(29.55 + r * 1.18), KD = [2, 3], MD = [1, 1], GOT = { '0,0': 'eraser', '3,1': 'marble', '1,4': 'marble', '0,3': 'eraser' };
  H.desks = () => { const L = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 5; r++) L.push([c, r, DX(c), DZ(r)]); return L; };
  const lid = (c, r, side) => { const g = G.state.scene, X = D().dbg.X, id = c + ',' + r + ',' + side; X.lids = X.lids || {}; if (X.lids[id]) return X.lids[id]; const x = DX(c), z = DZ(r), a = side > 0 ? [z + .004, z + .56] : [z - .56, z - .004]; const [o] = D().cut(g, [{ b: [x - .215, x + .215, .684, .716, ...a], m: ['desk'], piv: [x - .195, .69, z], sh: 0 }]); return X.lids[id] = o; };
  H.allOpen = async () => { const X = D().dbg.X, L = []; for (const [c, r] of H.desks()) { if (X !== D().dbg.X) return; const a = Object.keys(X.lids || {}).find(k => k.startsWith(c + ',' + r + ',')); L.push(a ? X.lids[a] : lid(c, r, 1)); await new Promise(r => requestAnimationFrame(r)); } L.forEach((o, i) => { o.rotation.z = 1.55 + (i * 37 % 11) / 40; }); };
  const lift = (o, to, sec = .8) => { const a = o.rotation.z; return H.tween(sec, k => { o.rotation.z = a + (to - a) * k; }); };
  H.school = (g, X) => {
    const S = st(); S.sk = S.b ? 3 : S.sk || 0; S.look = S.look || []; X.board(S.sk ? 1 : 0); X.un = H.loop(() => { const pl = G.state.pl; if (!S.sk && !X.wr && pl.x < -1.0 && pl.z < -27.4 && !G.held()) { X.wr = 1; H.write(); } });
  };
  H.write = async () => { const S = st(), X = D().dbg.X; G.hold(true); H.focus([-4.72, 1.3, -30.1], [-4.72, 1.26, -27.1], 52); await wait(900); if (!D().on) return; let t = 0; await H.tween(4.6, k => { X.board(k); if ((t -= .034) <= 0 && ready()) { t = .55; A().chalk(.045); } }, k => k); S.sk = 1; D().save(); G.say('黑板自己畫了一張圖。', 4200); await wait(1500); H.unfocus(); G.hold(false); };
  H.readBoard = async () => { G.hold(true); H.focus([-4.72, 1.3, -30.1], [-4.72, 1.26, -27.1], 52); await H.talk(['上面是黑板。從前面數過來第四排，畫著星星。'], '記住了'); H.unfocus(); G.hold(false); };
  const seat = (x, z) => { const pl = G.state.pl; return pl.z > z ? 1 : -1; };
  H.openDesk = async (c, r) => {
    const S = st(), X = D().dbg.X, x = DX(c), z = DZ(r), s = c === MD[0] && r === MD[1] ? 1 : seat(x, z), it = G.state.scene.items; G.hold(true); H.focus([x + .62, 1.32, z + s * .29], [x + .02, .60, z + s * .28], 52); const L = lid(c, r, s), id = c + ',' + r; await wait(420); ready() && A().creak(.05, 520, 0, .5); const key = c === KD[0] && r === KD[1], what = key ? (S.sk < 2 ? 'key' : 0) : GOT[id]; let m = 0;
    if (what && it) { X.inn = X.inn || {}; m = X.inn[id] = X.inn[id] || (() => { const q = it.p[what].clone(); q.visible = true; q.position.set(x + .02, what === 'key' ? .578 : .574, z + s * .27); if (what === 'key') q.rotation.set(-Math.PI / 2, 0, .7); G.state.scene.add(q); return q; })(); }
    await lift(L, 1.75); if (key && S.sk < 2) { G.say('找到了，一把小鑰匙。牌子上寫著「六年零班」。', 5000); await wait(1500); m && (m.visible = false); S.sk = 2; H.got('key'); D().save(); await wait(900); } else { S.look.includes(id) || S.look.push(id); G.say(what === 'marble' ? '三顆彈珠。不是這張。' : what === 'eraser' ? '一塊用到剩一半的橡皮擦。不是這張。' : ['裡面是空的。', '只有灰塵。', '空空的，不是這張。'][(c + r) % 3], 2800); await wait(1300); ready() && A().thud(.05); lift(L, 0, .5); }
    H.unfocus(); G.hold(false);
  };
  H.unlock = async () => {
    const S = st(), x = DX(MD[0]), z = DZ(MD[1]), few = S.end === 'few', X = D().dbg.X; G.hold(true); H.focus([x + .62, 1.32, z + .28], [x + .02, .62, z + .27], 50); await wait(700); ready() && (A().click(), A().tone({ f: 2100, d: .08, p: .04 }, .16)); H.use('key'); await wait(500); const L = lid(MD[0], MD[1], 1); X.names && X.names.forEach(n => L.attach(n)); X.slip.visible = true; ready() && A().creak(.06, 460, 0, .7); await lift(L, 1.75, 1.1);
    G.say('裡面是一堆撕碎的紙。', 5000); await wait(1900); if (!D().on) return; await G.puz.note(few); if (!D().on) return; X.slip.visible = false; S.b = 1; S.sk = 3; H.got('note'); D().save(); await H.talk(['昨天晚上那三下……是她在說，「我在這裡」。'], '知道了'); H.unfocus(); G.hold(false);
  };

  const PT = { bulb: { p: [10.02, 1.115, -21.2], r: [Math.PI / 2, 0, .8], act: '拿燈泡', say: '一顆還會亮的燈泡。' }, gear: { p: [-10.9, .275, -43.22], r: [Math.PI / 2, 0, .3], act: '撿起齒輪', say: '一個小齒輪，油油的。' }, crank: { p: [-14.45, .03, -28.7], r: [0, .6, 0], act: '撿起搖把', say: '一支鐵搖把。' } }, KP = Object.keys(PT), CT = [-3.0, -22.4], CR = -.376;
  H.CT = CT; H.left = () => KP.filter(k => !(st().got || []).includes(k));
  const world = (x, y, z) => { const c = Math.cos(CR), s = Math.sin(CR); return [CT[0] + x * c + z * s, y, CT[1] - x * s + z * c]; };
  H.park = (g, X) => {
    const S = st(), it = g.items, B = g.box; X.pt = {}; S.got = S.got || []; S.ins = S.ins || []; X.set = {}; B.p.lever.rotation.x = 0;
    for (const k of KP) { const m = it.p[k].clone(), q = PT[k]; m.visible = S.end !== 'few' && !S.got.includes(k); m.position.set(...q.p); m.rotation.set(...q.r); g.add(m); X.pt[k] = m; const s = it.p[k].clone(); s.visible = S.ins.includes(k); s.position.set(...(k === 'gear' ? [-.085, 1.02, .150] : k === 'bulb' ? [.095, 1.012, .135] : [-.085, .83, .150])); s.rotation.set(k === 'gear' ? Math.PI / 2 : 0, 0, 0); if (k === 'crank') s.rotation.set(-Math.PI / 2, 0, 0), s.rotation.order = 'ZXY'; B.add(s); X.set[k] = s; }
    X.home = () => { const m = g.moon0; m.position.set(2.15, .365, -10.2); m.rotation.set(0, -.2094, 0); m.visible = true; m.head.rotation.set(0, 0, 0); if (m.base.parent !== m) m.add(m.base); m.base.position.set(0, -.365, 0); m.base.rotation.set(0, 0, 0); }; X.home();
  };
  H.moonAt = n => [[2.15, -10.2], [1.6, -17.6], [-5.2, -20.4], [-.2, -20.3]][n]; H.moonStop = () => { const X = D().dbg.X; X.mm && X.mm(); X.mm = 0; };
  H.moonTo = () => {
    const S = st(), X = D().dbg.X, g = G.state.scene, m = g.moon0; if (S.lv === 'soft') return; const n = S.got.length, at = H.moonAt(n), nx = H.left()[0], t = nx ? PT[nx].p : [...CT.slice(0, 1), 1, CT[1]];
    X.mm && X.mm(); const pl = G.state.pl, hid = (x, z) => { const dx = x - pl.x, dz = z - pl.z, d = Math.hypot(dx, dz) || 1; return (dx * -Math.sin(pl.yaw) + dz * -Math.cos(pl.yaw)) / d < .25; };
    X.mm = H.loop(() => { if (!hid(m.position.x, m.position.z) || !hid(at[0], at[1]) || Math.hypot(at[0] - pl.x, at[1] - pl.z) < 2.2) return; X.mm(); X.mm = 0; if (m.base.parent === m) g.attach(m.base); m.position.set(at[0], .02, at[1]); m.head.rotation.y = 0; m.rotation.y = Math.atan2(t[0] - at[0], t[2] - at[1]); X.moved = 1; ready() && A().creak(.05, 300, Math.sin(Math.atan2(at[0] - pl.x, -(at[1] - pl.z)) + pl.yaw) * .7, 1.2); });
  };
  H.pick = async k => { const S = st(), X = D().dbg.X, q = PT[k]; X.pt[k].visible = false; S.got.push(k); ready() && A().clank(.05); H.got(k); G.say(q.say + (H.left().length ? '' : ' 三樣都找到了。'), 4200); H.moonTo(); };
  H.fit = async () => {
    const S = st(), X = D().dbg.X, B = G.state.scene.box; G.hold(true); H.focus(world(.05, 1.06, 1.18), world(0, .81, 0), 46); await wait(700);
    for (const k of KP) if (S.got.includes(k) && !S.ins.includes(k)) { const m = X.set[k], to = m.position.clone(); m.visible = true; await H.tween(.6, a => { m.position.set(to.x, to.y + (1 - a) * .05, to.z + (1 - a) * .30); }); ready() && A().clank(.07); S.ins.push(k); H.use(k); await wait(250); } D().save();
    if (S.ins.length < 3) { G.say('還少' + H.left().map(k => ({ gear: '齒輪', bulb: '燈泡', crank: '搖把' })[k]).join('和') + '。', 3600); await wait(900); H.unfocus(); G.hold(false); return; } return H.wind();
  };
  H.wind = async () => {
    const S = st(), X = D().dbg.X, B = G.state.scene.box; G.hold(true); H.focus(world(.05, 1.06, 1.18), world(0, .81, 0), 46); G.say('按住，轉動搖把。', 6000); let a = 0, tk = 0; const u = X.set.bulb.material.uniforms; if (!X.own) { X.own = X.set.bulb.material = X.set.bulb.material.clone(); for (const n in u) if (n !== 'TI') X.own.uniforms[n] = u[n]; }
    await H.press('按住轉動', 3.4, (k, dn, dt) => { const v = (dn ? 7 : 2.4) * (dn || k > .02 ? 1 : 0); a += v * dt; X.set.crank.rotation.z = -a; X.set.gear.rotation.y = a; X.own.uniforms.TI.value.setRGB ? 0 : X.own.uniforms.TI.value.set(1 + k * 5, 1 + k * 3.6, 1 + k * 1.6); if (dn && (tk -= dt) <= 0) { tk = .16; ready() && A().tock(.07, 0, 900 + k * 900); } if (dn && ready() && Math.random() < dt * 5 * k) A().box(.03, 0, 2 - k); });
    ready() && (A().clank(.12), A().motor && A().motor(.10)); await H.tween(.5, k => { B.p.lever.rotation.x = 1.1 * k; }); G.say('', 1); H.focus([1.8, 1.9, -14.4], [0, 1.9, -29], 60); X.wake(); await X.spin(); G.say('木馬停下來了。上面沒有人。', 4200); await wait(2600); if (!D().on || X !== D().dbg.X) return; await G.more.turn(); if (!D().on || X !== D().dbg.X) return; await G.scare.chase(); if (!D().on || X !== D().dbg.X) return; G.hold(true); await X.appear(); H.unfocus(); G.hold(false);
  };
  H.boxSay = () => { const n = H.left(), S = st(); return S.ins.length || S.got.length ? '控制箱還少' + n.map(k => ({ gear: '齒輪', bulb: '燈泡', crank: '搖把' })[k]).join('、') + '。' : '控制箱空空的，少了齒輪、燈泡和搖把。沒有它們，木馬不會動。'; };
  H.PT = PT;
})();
