window.G = window.G || {};
(() => {
  const PLAN = { 1: [165, 270], 2: [200, 304], 3: [255, 306], 4: [340, 357] };
  const F = G.fake = { PLAN }, $ = i => document.getElementById(i), A = () => G.audio, rd = () => A() && A().ready, W = () => G.watch, K = () => W().fk, S = () => W().dbg.S, wait = ms => new Promise(r => setTimeout(r, ms));
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.5 6 6.3.5-4.8 4.2 1.5 6.3L12 16.8l-5.5 3.4L8 13.9 3.2 9.7l6.3-.5z"/></svg>';
  const soft = s => s.lv === 'soft', meek = () => G.scare.meek(), img = {};
  F.load = () => { for (const k of ['fwin', 'ftel']) if (!img[k]) { img[k] = 1; const e = $(k); if (e && !e.getAttribute('src')) e.setAttribute('src', 's/' + k + '.webp'); } };

  F.ask = L => { const e = $('mask'); e.innerHTML = ''; for (const [t, f] of L) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { const s = S(); if (!s || s.pause || s.busy > 0) return; rd() && A().click(); f(); }; e.append(b); } e.hidden = false; };
  const off = F.off = () => { $('mask').hidden = true; $('ftel').hidden = true; $('ftel').classList.remove('ring'); };
  let st; F.star = (t = '妳看得出來。') => { const e = $('mstar'); e.classList.toggle('w', !!G.watching && !$('watch').classList.contains('full')); e.innerHTML = STAR + `<span>${t}</span>`; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(st); st = setTimeout(() => { e.classList.remove('on'); setTimeout(() => { e.hidden = true; }, 700); }, 4200); rd() && [1046, 1318, 1568].forEach((f, k) => A().tone({ f, d: 1.2, p: .05, wet: .9 }, k * .13)); };
  const dim = async f => { const d = $('dark'); d.hidden = false; rd() && A().burst({ f: 90, q: .8, a: .02, d: .5, p: .16, wet: .6 }); await wait(900); d.hidden = true; f(); };

  const min = s => s.t / G.rules.night * 360, rec = s => s.said.f || (s.said.f = {});
  const calm = s => !s.tut && !s.over && !(s.busy > 0) && !s.aim && !s.pick && !s.job && !s.dk && !(s.peekT > 0) && !(s.faceT > 0) && !s.q.length && !(s.dkw > 0) && s.real > K().noteEnd();
  const begin = (s, n, hold, seq) => { s.f = { n, hold, t: 0, seq }; K().pickOff(); s.fT = s.t; };
  const end = (s, ok) => { const f = s.f; if (f) rec(s)[f.n] = ok && !f.miss ? 1 : 0; s.f = null; s.fT = s.t; off(); if (s.tip === 'c1') s.tip = ''; K().ui(); };
  const right = (s, t) => { end(s, 1); F.star(); s.call++; K().ui(); K().note(t || '廣播多一次。', 4200, 'cap'); };
  const at = (s, t, fn) => s.f.seq.push([s.f.t + t, fn]);
  F.tick = dt => {
    const s = S(); if (!s || s.tut) return; if (s.f) { const f = s.f; f.t += dt; for (let i = 0; i < f.seq.length; i++) if (f.t >= f.seq[i][0]) { const [, fn] = f.seq.splice(i--, 1)[0]; fn(); if (s.f !== f) return; } f.each && f.each(dt); return; }
    const m = min(s), d = rec(s), gap = s.t - (s.fT ?? -99) > 11; if (!calm(s) || !gap) return;  const near = n => G.watch.dbg.CLUE.some(([c], i) => s.cl[i] === 1 && (c === s.cam || n === 3 && c === 'c3' || s.t - (s.clT[i] || 0) < (n === 3 ? 26 : 16)));
    if (s.fin === 0 && s.t < W().dbg.T517 - 14) { for (const n of [1, 2, 3]) { if (d[n] !== undefined || n === 3 && soft(s)) continue; const [a, b] = PLAN[n]; if (m < a || m >= b) continue; if (near(n) || n === 3 && (s.man || s.cam === 'c3' || s.odd.some(o => o.c === 'c3'))) return; F.load(); return void [0, radio, door, slip][n](s); } }
    if (s.fin === 2 && !soft(s) && d[4] === undefined && m >= PLAN[4][0]) { if (s.man && m < 348) return; if (s.man) { K().clearMan(); K().hidden('c5'); } F.load(); phone(s); }
  };
  F.busy = () => { const s = S(); return !!(s && s.f && s.f.hold); };

  function radio(s) {
    begin(s, 1, 1, []); if (rd()) for (let i = 0; i < 6; i++) A().burst({ f: 1900 - i * 120, q: .5, a: .1, d: .5, p: .05, wet: .05 }, i * .34); K().note('廣播自己響了。', 2400, 'cap');
    const T = '不用找了，我回家了。', go = again => { K().chalk(T, 1e8, 1); rd() && A().burst({ f: 520, q: 1, a: .3, d: 1.2, p: .05, wet: .5 }); at(s, again ? .6 : 2.2, () => { F.ask([['那就好', () => wrong()], ['妳不是小滿', () => { K().chalkOff(1); right(s); }]]); K().note(G.log.nx() === 0 && !again ? '「沒有星星的，不要相信。」' : '她的字旁邊，好像少了什麼。', 1e8, 'cap'); }); };
    const wrong = () => { $('mask').hidden = true; K().note('', 1); if (soft(s)) { K().chalkOff(1); end(s, 0); return K().note('她的字旁邊，沒有星星。', 4600, 'cap'); } s.f.miss = 1; if (meek()) return void dim(() => { if (S() === s && s.f) go(1); }); K().chalkOff(1); const c = s.cam === 'c5' ? 'c6' : s.cam; end(s, 0); K().come(c); K().note(c === s.cam ? '月亮先生走到這一台了！快回報他' : '月亮先生不見了！快找到他', 4600, true); };
    at(s, 1.5, () => go());
  }
  const rap = (n, pan = .1, v = 1) => { if (rd()) for (let i = 0; i < n; i++) setTimeout(() => rd() && A().rap(v, pan), i * 430); };
  F.rap = rap;
  function door(s) {
    begin(s, 2, 1, []); const kn = () => { rap(2); K().note('叩、叩。', 3000, 'cap'); }; let k = 0; kn(); s.f.each = dt => { if ((k += dt) > 7.5 && !$('mask').hidden) { k = 0; kn(); } };
    const go = () => F.ask([['去開門', wrong], ['不要開', () => right(s, '外面沒有聲音了。廣播多一次。')]]);
    const wrong = async () => { $('mask').hidden = true; if (soft(s)) { rd() && A().creak(.08, 320, .1, 1.4); end(s, 0); return K().note('門外沒有人。剛才，只敲了兩下。', 4600, 'cap'); } s.f.miss = 1; if (meek()) return void dim(() => { if (S() === s && s.f) { kn(); k = 0; go(); } });
      const v = $('fview'), p = v.lastElementChild, ok = () => S() === s; s.pause = true; K().note('', 1); v.className = ''; p.textContent = '門外沒有人。'; v.hidden = false; rd() && (A().creak(.12, 320, .1, 1.7), A().bed(.1)); await wait(2500); if (!ok()) return void (v.hidden = true); p.textContent = ''; await wait(900); v.className = 'on'; if (rd()) { A().tone({ f: 70, f2: 42, d: 1.7, a: .02, p: .30, wet: .5 }); A().burst({ f: 240, q: .8, a: .01, d: .4, p: .20, wet: .7 }); } await wait(2600); v.className = 'on out'; await wait(600); v.hidden = true; v.className = ''; if (!ok()) return; rd() && A().bed(.8); s.pause = false; s.call = Math.max(0, s.call - 1); end(s, 0); K().note('廣播少了一次。', 3600, true); };
    at(s, 1.6, go);
  }
  function slip(s) { begin(s, 3, 0, []); s.odd.push({ c: 'c3', k: 'fk', t: s.t, fake: 1 }); K().hidden('c3'); rd() && A().flap(.07, 0); s.f.each = () => { if (min(s) > 311 || s.fin) { s.odd = s.odd.filter(o => !o.fake); rec(s)[3] = 2; s.f = null; K().hidden('c3'); } }; }
  F.told = () => { const s = S(); s.f && right(s, '那張字條，不是她寫的。廣播多一次。'); };
  F.took = async () => {
    const s = S(); s.pause = true; G.panel('<div class="slip fk"><p>我在樂園大門，快來。</p></div>', [['收進線索本', async () => { const e = document.querySelector('#mpanel .slip'); document.querySelector('#mpanel .pbtns').innerHTML = ''; e.classList.add('melt'); if (rd()) for (let i = 0; i < 7; i++) A().drip(.05, .6); await wait(2300); if (S() !== s) return; G.panel(0); s.pause = false; if (s.f) s.f.miss = 1; if (meek()) return K().note('字自己糊掉了。它的旁邊，沒有星星。', 4600, 'cap'); s.odd = s.odd.filter(o => !o.fake); end(s, 0); K().walk(); K().note('字自己糊掉了。月亮先生從大門走出來了！', 4800, true); K().ui(); }]]); rd() && A().paper(.10);
  };
  const ring = () => { if (rd()) for (let i = 0; i < 22; i++) for (const f of [1318, 1568, 2637]) A().tone({ f: f * (i & 1 ? 1.012 : 1), d: .11, a: .001, p: .030, wet: .5, pan: -.3 }, i * .047); };
  function phone(s) {
    begin(s, 4, 1, []); let k = 9, on = 0; s.her = { c: 'c1', k: 's0', t: 0, no: 1, stay: 1 }; K().hidden('c1'); const t = $('ftel');
    const back = () => { on = 0; k = 9; s.pause = false; t.hidden = false; K().note('桌上的電話響了。', 1e8, 'cap'); F.ask([['接電話', pick]]); };
    const hiss = () => { if (rd()) { A().burst({ f: 1900, q: .5, a: .1, d: .7, p: .03, wet: .05 }); Math.random() < .5 && A().burst({ f: 3100, q: 6, d: .02, p: .05, wet: .05 }, Math.random() * .5); } };
    s.f.each = dt => { k += dt; if (!on) { t.classList.toggle('ring', k % 3 < 1.1); if (k > 3) { k = 0; ring(); } } else { if (k > .5) { k = 0; hiss(); } s.f.on += dt; if (s.f.on > 8 && s.cam !== 'c1' && s.tip !== 'c1') { s.tip = 'c1'; K().ui(); } } };
    const pick = () => { on = 1; k = 0; s.f.on = 0; t.classList.remove('ring'); $('mask').hidden = true; rd() && A().click(); K().note('「天亮了，妳回家吧。不用進來找我。」', 1e8, 'cap'); at(s, 2.4, () => F.ask([['好，我回家', wrong], ['妳不是小滿', () => { rd() && (A().click(), A().thud(.05)); right(s, '電話裡沒有聲音了。廣播多一次。'); if (s.her) { s.her.stay = 0; s.her.t = Math.max(s.her.t, 6); } }]])); };
    const wrong = () => { $('mask').hidden = true; s.f.miss = 1; if (meek()) return void dim(() => { if (S() === s && s.f) back(); }); s.pause = true; K().note('', 1); t.hidden = true; G.scare.jump(() => { if (S() === s && s.f) back(); }); };
    back();
  }
  F.save = s => { const v = Object.values(rec(s)).filter(x => x !== 2); W().store.set('fake', { ok: v.filter(x => x).length, bad: v.filter(x => !x).length }); };

  const D = () => G.dawn, X = () => D().dbg.X, BO = [-9.2, -14.5, 62 * Math.PI / 180], wv = (u, v) => [BO[0] + u * Math.cos(BO[2]) + v * Math.sin(BO[2]), BO[1] - u * Math.sin(BO[2]) + v * Math.cos(BO[2])], STALL = wv(0, 1.0);
  F.two = () => { const S = D().state(); return !!S && S.end !== 'few' && S.lv !== 'soft' && S.f5 === undefined; };
  F.spot = () => ({ p: [STALL[0], 1.2, STALL[1]], act: '去攤位看看', say: '', r: 3.2, wide: 1, do: stall });
  F.goal = lane => { const x = X(); return (x.f5t || 0) > 60 ? ['她的暗號，是敲三下', lane] : ['兩邊都有人敲門，她在哪一邊？', null]; };
  F.knock = (dt, pan) => { const x = X(); x.f5t = (x.f5t || 0) + dt; x.f5n = (x.f5n ?? 1.5) - dt; if (x.f5n > 0) return 0; x.f5n = 5; x.f5s = !x.f5s; if (x.f5s) { rap(4, pan(...STALL), .8); G.say('左邊的攤位：叩、叩、叩、叩。', 3200); return 0; } G.say('木馬的小門：叩、叩、叩。', 3200); return 1; };
  F.pass = () => { if (!F.two()) return; D().state().f5 = 1; D().save(); F.star(); };
  async function stall() {
    const x = X(), S = D().state(), p = G.state.pl, w = x.W, H = G.H; G.hold(true); S.f5 = 0; D().save(); const e = wv(.15, 2.75), t = wv(0, .7); const ok = () => D().on && x === X();
    if (meek()) { G.fadeTo = 0; await wait(900); } else {
      H.focus([e[0], 1.44, e[1]], [t[0], 1.20, t[1]], 46); G.say('攤位後面，什麼都沒有。', 2600); await wait(2700); if (!ok()) return; let T0 = 0; const un = H.loop(dt => { if (!ok()) return un(); T0 += dt; w && w.tick(dt, T0); }); x.f5u = un; rd() && A().bed(.15); H.tween(1.1, k => ok() && D().dbg.gloom(k * .92)); await wait(900); if (!ok()) return; w && w.rise && w.rise(t2 => wv(t2, .62)); if (rd()) { A().creak(.07, 520, 0, 1.2); A().tone({ f: 74, f2: 52, d: 2.2, a: .3, p: .20, wet: .6 }); } await wait(2900); if (!ok()) return; w && w.look && w.look(); rd() && (A().tock(.14, 0, 760), A().burst({ f: 220, q: .8, a: .006, d: .3, p: .22, wet: .6 })); await wait(1700); if (!ok()) return; G.fadeTo = 0; await wait(800); }
    if (!ok()) return; x.f5u && x.f5u(); w && w.rest && w.rest(); D().dbg.gloom(0); H.unfocus(); H.F.k = .003; const [a, b] = D().lane(7.6), [c, d] = D().lane(1.4); Object.assign(p, { x: a, z: b, vx: 0, vz: 0, pitch: 0, yaw: Math.atan2(-(c - a), -(d - b)) }); rd() && A().bed(1); G.fadeTo = 1; await wait(500); G.hold(false); G.say('她的暗號，是敲三下。', 4600);
  }
  F.dbg = { radio, door, slip, phone, stall, wv, STALL };
})();
