window.G = window.G || {};
(() => {
  const RULES = G.rules = {
    night: 360,
    learn: 38,
    maxOpen: 4,
    ease: .15,
    peeks: 3,
    levels: {
      soft: { name: '溫和', sub: '月亮先生會換地方，但不會靠近，也不會追', wrong: 8, hint: 24, call: 6, gap: [26, 34], step: 0, face: false, per: 99, freeze: 0 },
      mid: { name: '有點可怕', sub: '月亮先生會靠近、會追、會突然出現', wrong: 6, hint: 32, call: 4, gap: [25, 33], step: 24, face: false, per: 3, freeze: 85 },
      hard: { name: '很可怕', sub: '月亮先生更快、更近，也會貼到鏡頭前', wrong: 5, hint: 45, call: 3, gap: [20, 28], step: 17, face: true, per: 2, freeze: 80 }
    },
    need: 4,
    fov: 52,
    pan: 27, tilt: 9,
    speed: 78
  };
  const CAM = { c1: ['二樓走廊', 'school', -.2], c2: ['六年零班', 'school', .3], c3: ['老街', 'street', 0], c4: ['鐘表行', 'street', -.4], c5: ['樂園大門', 'park', .1], c6: ['旋轉木馬', 'park', .4] }, KEYS = Object.keys(CAM);
  const WHAT = { fk: '那張字條，不是她寫的', chair: '椅子回到牆邊了', red: '燈管恢復白光', board: '黑板擦乾淨了', desk: '課桌推回去了', bike: '腳踏車牽回原位', cloth: '衣服又晾回來了', sign: '招牌換回來了', snow: '雪停了', clocks: '時鐘掛回去了', gone: '月亮先生回到座位上', letter: '字裝回去了', turn: '月亮先生轉回來了', wheel: '摩天輪的燈關了', back: '木馬轉回來了', dark: '木馬的燈亮了', horse: '木馬回來了', m1: '月亮先生回到大門了', m2: '月亮先生回到大門了', m3: '月亮先生回到大門了' };
  const LEFT = { fk: '地上多了一張沒有星星的字條', chair: '椅子跑到走廊中間', red: '燈管變成紅色', board: '黑板的字變了', desk: '課桌移動了', bike: '腳踏車換了位置', cloth: '晾的衣服不見了', sign: '招牌變了', snow: '下雪了', clocks: '時鐘不見了', letter: '招牌少了一個字', turn: '月亮先生轉過去了', wheel: '摩天輪的燈亮了', back: '有一匹木馬轉了方向', dark: '木馬的燈滅了', horse: '少了一匹木馬' };
  const ODD = { c1: ['chair', 'red'], c2: ['board', 'desk'], c3: ['bike', 'cloth', 'sign', 'snow'], c4: ['clocks', 'sign'], c5: ['letter', 'turn', 'wheel'], c6: ['back', 'dark', 'horse'] }, WALK = ['c1', 'c2', 'c3', 'c4', 'c6'];
  const CLUE = [
    ['c2', 'k1', '黑板旁邊的星星', '我藏好了喔。數到一百才可以來，不可以偷看，妳每次都偷看。', '她在跟人玩躲貓貓。'],
    ['c3', 'k2', '半張票根', '妳找不到吧？票根一人一半，妳那半要收好喔。', '另外半張，在她朋友那裡。'],
    ['c4', 'k3', '停在 5:17 的鐘', '天黑了。外面沒有聲音了，大家是不是都上車了？', '五點十七分，發生了什麼事？'],
    ['c1', 'k4', '走遠的濕腳印', '妳怎麼還沒來？我敲了三下，妳有聽到嗎？', '整個晚上敲門的，都是她。'],
    ['c6', 'k5', '空著的那根柱子', '是妳幫我答『有』的嗎？', '她等的人，是她最好的朋友。']
  ];
  const PAIR = { c1: 'c2', c2: 'c1', c3: 'c4', c4: 'c3', c5: 'c6', c6: 'c5' }, SIDE = { c1: 'gl', c2: 'gl', c3: 'gl', c4: 'gr', c5: 'gl', c6: 'gl' }, BLOCK = { red: 'k4', board: 'k1', clocks: 'k3', dark: 'k5', snow: 'k2' };
  const $ = id => document.getElementById(id), W = G.watch = {}; let J, img = {}, gl, P, U = {}, tex, ftex, cv, cx, cw, ch, S = null, loading, raf = 0, last = 0, ro;
  const pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const load1 = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
  W.load = on => loading = loading || (async () => {
    J = await (await fetch('cam/cams.json')).json(); let P;
    for (let t = 0; ; t++) try {
      const r = await fetch('cam/all.json'); if (r.ok === false) throw new Error('all.json'); let x;
      if (r.body && r.body.getReader) { const g = r.body.getReader(), L = []; let n = 0; for (;;) { const { done, value } = await g.read(); if (done) break; L.push(value); n += value.length; on && on(Math.min(1, n / J.size) * .85); } x = await new Blob(L).text(); } else x = await r.text();
      P = JSON.parse(x); break;
    } catch (e) { if (t > 1) throw e; }
    const u = new Uint8Array(P.n), C = 1 << 18; for (let i = 0, o = 0; i < P.d.length; i += C) { const x = atob(P.d.substr(i, C)); for (let k = 0; k < x.length; k++) u[o++] = x.charCodeAt(k); } P.d = null;
    const q = Object.keys(P.h), N = q.length; let n = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) { const k = q.shift(), [o, l] = P.h[k], b = u.subarray(o, o + l); if (W.img) img[k] = await W.img(b); else { const url = URL.createObjectURL(new Blob([b], { type: 'image/webp' })); img[k] = await load1(url); URL.revokeObjectURL(url); } on && on(.85 + .15 * ++n / N); } }));
  })().catch(e => { loading = null; throw e; });

  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 u;uniform sampler2D a,f;uniform vec2 r;uniform float t,fl,n,b,snow,rain,k,sh,wide,yaw,pit,p0,az,sp,hh,asp;
  float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
  void main(){vec2 c=u-.5;vec2 q=.5+c*(1.+.055*dot(c,c)*2.)*.985;float row=floor(q.y*240.);
  float roll=smoothstep(.0,.04,abs(fract(q.y*.7-t*.043)-.5)-.44);float jit=(h(vec2(row,floor(t*24.)))-.5);q.x+=jit*(.0011+.05*n*n)+sh*.06*step(.72,h(vec2(floor(q.y*18.),floor(t*18.))))*(h(vec2(floor(q.y*18.),3.))-.5);
  vec2 s=vec2(q.x,1.-q.y);if(wide>.5){vec3 d=vec3((q.x-.5)*2.*asp*hh,(q.y-.5)*2.*hh,-1.);float co=cos(pit),si=sin(pit);float y=d.y*co-d.z*si,z=d.y*si+d.z*co;s=vec2((yaw+atan(d.x,-z))/az*.5+.5,.5-(atan(y,length(vec2(d.x,z)))-p0)/sp*.5);}float e=(.0011+.004*n)*(wide>.5?.55:1.);vec3 o=vec3(texture2D(a,s+vec2(e,0.)).r,texture2D(a,s).g,texture2D(a,s-vec2(e,0.)).b);
  if(k>0.)o*=mix(vec3(1.),texture2D(f,s).rgb,(1.-fl)*k);
  if(snow>0.){for(int i=0;i<3;i++){float z=float(i),d=16.+z*13.;vec2 g=vec2(s.x*d*1.33+sin(t*.5+z*2.+s.y*3.)*.6,s.y*d-t*(4.2-z*.5));vec2 id=floor(g);vec2 fp=fract(g)-.5;float w=h(id+z*17.);vec2 of=(vec2(h(id+3.1),h(id+7.7))-.5)*.6;o+=snow*step(.62,w)*smoothstep(.16-.03*z,.03,length(fp-of))*vec3(.52,.58,.66)*(.9-.2*z);}}
  if(rain>0.){for(int i=0;i<2;i++){float z=float(i),d=46.+z*34.;vec2 g=vec2((s.x*2.2+s.y*.05)*d,s.y*(3.2+z*1.6)-t*(5.6-z*.9)-h(vec2(floor((s.x*2.2+s.y*.05)*d),z))*9.);vec2 id=floor(g),fp=fract(g);float w=h(id+z*31.);o+=rain*step(.66,w)*smoothstep(.12,.02,abs(fp.x-.3-.4*h(id+5.)))*smoothstep(.0,.12,fp.y)*smoothstep(.42,.18,fp.y)*vec3(.060,.068,.080)*(1.-.3*z)*(.5+2.*dot(o,vec3(.33)));}}
  float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,.80)*mix(vec3(1.),vec3(.93,1.04,.98),.8);o=pow(max(o,0.),vec3(.92))*b;
  float g=h(q*r*.5+fract(t*7.3)*91.);o+=(g-.5)*(.055+.05*(1.-l));o*=.93+.07*sin(q.y*r.y*1.5708);o*=1.+.05*roll;
  float st=h(vec2(floor(q.x*r.x*.45),floor(q.y*r.y*.45))+floor(t*30.)*1.7);o=mix(o,vec3(st*.55+.05)*(.75+.35*sin(q.y*9.+t*22.)),n);
  o*=1.-.75*pow(length(c)*1.32,3.2);vec2 m=abs(c)*2.;o*=smoothstep(1.,.985,m.x)*smoothstep(1.,.98,m.y);gl_FragColor=vec4(o,1.);}`;
  function initGL(c) { gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }) || c.getContext('experimental-webgl'); if (!gl) throw new Error('webgl'); const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }; P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); for (const k of ['a', 'f', 'r', 't', 'fl', 'n', 'b', 'snow', 'rain', 'k', 'sh', 'wide', 'yaw', 'pit', 'p0', 'az', 'sp', 'hh', 'asp']) U[k] = gl.getUniformLocation(P, k); const mk = u => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; }; tex = mk(0); ftex = mk(1); gl.uniform1i(U.a, 0); gl.uniform1i(U.f, 1); up(1, img.c1_flick); }
  const up = (u, src) => { gl.activeTexture(gl.TEXTURE0 + u); if (W.upload) W.upload(gl, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); };
  function size() { const m = $('mon'), r = m.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(clamp(r.width * d, 320, 1440)); asp = r.height > 40 ? clamp(r.width / r.height, 1, 2.9) : 4 / 3; cw = m.width = w; ch = m.height = Math.round(w / asp); lens(); }
  let shown = ''; const seq = [0, 1, 2, 3, 2, 1], seq3 = [0, 1, 2, 1];
  const put = (n, p) => { const s = cv.width / J.w; cx.drawImage(img[n], p.x * s, p.y * s, p.w * s, p.h * s); };
  function compose(force) { const c = S.cam, Q = J.c[c], n = Q.n, fr = n > 1 ? (n > 3 ? seq : seq3)[Math.floor(S.real * 1.9) % (n > 3 ? 6 : 4)] : 0, peek = S.peekT > 0, fx = S.fix && S.fix.c === c && !peek ? S.fix : null, k = S.faceT > 0 ? 'face' : S.me === c && !peek ? 'me' : c + fr + (peek ? 'peek' : all(c).map(o => o.k).join()) + (fx ? '~' + Math.floor(fx.t * 14) : ''); if (k === shown && !force) return; shown = k; if (k === 'face' || k === 'me') { up(0, face4(img[k])); return; } const L = peek ? [] : all(c), full = L.find(o => Q.p[o.k].full); cx.drawImage(img[c + '_' + (full ? full.k : 0)], 0, 0, cv.width, cv.height); if (fr && !full) put(c + '_' + Q.f[fr - 1].k, Q.f[fr - 1]); for (const o of L) if (!Q.p[o.k].full) put(c + '_' + o.k, Q.p[o.k]); if (fx) { const p = Q.p[fx.k], a = clamp(1 - (fx.t - .25) / 1.0, 0, 1) * (.72 + .28 * Math.sin(fx.t * 41)); if (a > .01) { cx.globalAlpha = a; if (p.full) cx.drawImage(img[c + '_' + fx.k], 0, 0, cv.width, cv.height); else put(c + '_' + fx.k, p); cx.globalAlpha = 1; } } up(0, cv); }
  const mk = (w, h) => W.canvas ? W.canvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), face4 = im => { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, f = mk(1024, 768), k = Math.min(1, w / h / asp), y = (shown === 'me' ? .62 : .5) * (1 - k); f.getContext('2d').drawImage(im, 0, y * h, w, h * k, 0, 0, 1024, 768); return f; };
  const RAD = Math.PI / 180, pose = c => S.pan[c] || (S.pan[c] = [0, 0, 0, 0]); let asp = 4 / 3, HH = Math.tan(RULES.fov * RAD / 2), HF = Math.atan(HH * asp) * 2 / RAD, VF = RULES.fov, PAN = RULES.pan, TILT = RULES.tilt;
  function lens() { const wide = asp > 1.45; HH = wide ? Math.min(Math.tan(24 * RAD), Math.tan(44.5 * RAD) / asp) : Math.tan(RULES.fov * RAD / 2); HF = Math.atan(HH * asp) * 2 / RAD; VF = Math.atan(HH) * 2 / RAD; PAN = clamp(J.az / RAD - HF / 2 - 1, 8, RULES.pan); TILT = wide ? clamp(J.sp / RAD - VF / 2 - 1, 6, 16) : RULES.tilt; if (S) for (const c in S.pan) { const q = S.pan[c]; for (const i of [0, 2]) q[i] = clamp(q[i], -PAN, PAN); for (const i of [1, 3]) q[i] = clamp(q[i], -TILT, TILT); } }
  const aim = (c, y, p) => { const a = pose(c); a[2] = clamp(y, -PAN, PAN); a[3] = clamp(p, -TILT, TILT); }; W.turn = (dy, dp) => { if (!S || S.over || S.pause || S.busy > 0) return; const a = pose(S.cam); aim(S.cam, a[2] + dy, a[3] + dp); };
  const toWide = (x, y) => { const cX = x - .5, cY = .5 - y, d2 = cX * cX + cY * cY, m = (1 + .11 * d2) * .985, a = pose(S.cam), p0 = J.c[S.cam].p0, pit = p0 + a[1] * RAD, X = cX * m * 2 * HH * asp, Y = cY * m * 2 * HH, co = Math.cos(pit), si = Math.sin(pit), yy = Y * co + si, z = Y * si - co; return [(a[0] * RAD + Math.atan2(X, -z)) / J.az * .5 + .5, .5 - (Math.atan2(yy, Math.hypot(X, z)) - p0) / J.sp * .5]; };
  const flat = () => S.faceT > 0 || S.me && S.me === S.cam && S.peekT <= 0;
  function dark(dt) {
    const d = S.dk; d.t += dt; exT = Math.max(exT, 9); if ((d.b = (d.b || 0) - dt) <= 0 && d.n < 2) { d.b = .5; A().bed && A().bed(0); }
    if (d.n === 0 && d.t > 3.8) { d.n = 1; pickOff(); S.busy = Math.max(S.busy, 3.3); $('dark').hidden = false; if (A().ready) { A().cam(null); A().clank(.10); A().burst({ f: 90, q: .8, a: .004, d: .5, p: .34, wet: .8 }); } }
    if (d.n === 1 && d.t > 7) { d.n = 2; $('dark').hidden = true; S.me = img.me ? S.cam : null; S.stat = .9; shown = ''; S.next = Math.max(S.next, S.t + 9); if (A().ready) { A().zap(.06, .2); A().bed(.5); } amb(); }
    if (d.n === 2 && d.t > 7.7) { d.n = 3; note(S.me ? '那是……我？' : '停電了。還好，畫面都還在。', 5200, 'cap'); } if (d.n === 3 && (!S.me || S.me !== S.cam || d.t > 26)) { if (S.me === S.cam) { S.stat = .9; S.sh = .5; } S.me = S.dk = null; shown = ''; }
    if (d.n === 3 && !S.said.dw && !d.dr && (d.w = (d.w || 0) + dt) > 4.6) { d.dr = 1; drawer(); }
  }
  const lastWait = () => S.fin === 2 && !S.said.lj && S.lv !== 'soft' && (S.said.f || {})[4] !== 0; 
  const lastDue = () => lastWait() && !S.lj && !(S.busy > 0) && !S.job && !G.fake.busy() && (S.t >= RULES.night - 1 || !S.man && !S.aim && !S.pick && !S.q.length && S.real > noteEnd && S.t >= ((S.said.f || {})[4] === undefined ? 354 : 345));
  function lastTick(dt) {
    const l = S.lj; l.t += dt; exT = Math.max(exT, 9); if ((l.b = (l.b || 0) - dt) <= 0) { l.b = .5; A().bed && A().bed(0); } const at = (n, t, f) => { if (l.n === n && l.t > t) { l.n++; f(); } }, meek = G.scare.meek();
    at(0, 0, () => { S.busy = 99; pickOff(); clearMan(); S.aim = ''; S.her = null; note('雨聲，忽然停了。', 2600, 'cap'); G.scare.load(); ui(); });
    at(1, 3.2, () => { $('dark').hidden = false; if (A().ready) { A().cam(null); A().clank(.09); A().burst({ f: 90, q: .8, a: .004, d: .5, p: .32, wet: .8 }); } });
    at(2, meek ? 4.4 : 5.6, () => { $('dark').hidden = true; S.stat = .5; shown = ''; if (meek) return lastEnd('電又來了。什麼都沒有。'); if (img.face) S.faceT = 9; A().ready && A().creak(.05, 250, 0, 1.2); });
    at(3, 6.9, () => { const q = S; S.pause = true; G.scare.jump(() => { if (S === q) { S.faceT = 0; S.stat = .9; shown = ''; } }, '「還沒天亮喔。」').then(() => { if (S !== q) return; S.pause = false; lastEnd('畫面回來了。六台都在。'); }); });
  }
  const lastEnd = t => { S.lj = null; S.said.lj = 1; S.busy = 0; S.faceT = 0; S.next = S.t + 99; A().bed && A().bed(.8); amb(); ui(); note(t, 3600, 'cap'); };
  const drawer = () => { S.said.dw = 1; S.lk = 16; G.log.slide(); note('桌子下面，有東西慢慢滑開。', 5200, 'cap'); ui(); };
  const lookUI = () => { const e = $('mlook'), dw = S && !S.tut && S.said.dw, big = dw === 1 && S.lk > 0; e.hidden = !dw || S.fin === 1 || G.fake.busy(); e.className = big ? 'big' : ''; e.querySelector('small').textContent = big ? '低頭看看' : '日誌'; };
  W.look = () => { if (!S || S.over || S.pause || S.busy > 0 || !S.said.dw || G.fake.busy()) return; S.pause = true; G.log.look(read => { if (!S) return; S.pause = false; if (read) { S.said.dw = 2; S.lk = 0; } ui(); }); };
  const seen = h => { const a = pose(S.cam), y = ((h[0] + h[2]) / 2 - .5) * 2 * J.az / RAD, e = (.5 - (h[1] + h[3]) / 2) * 2 * J.sp / RAD; return Math.abs(y - a[0]) < HF * .45 && Math.abs(e - a[1]) < VF * .44; };

  const list = c => S.odd.filter(o => o.c === c), clues = c => CLUE.map(([C, k], i) => ({ c: C, k, clue: i })).filter(o => o.c === c && S.fin !== 1 && (S.cl[o.clue] === 1 || S.stay === o.clue)), all = c => [...list(c), ...clues(c), ...(S.f && S.f.n === 4 && c === 'c1' && S.cl[3] !== 1 && S.stay !== 3 ? [{ c, k: 'k4', deco: 1 }] : []), ...(S.her && S.her.c === c ? [{ c, k: S.her.k, her: 1 }] : [])], got = () => S.cl.filter(v => v === 2).length, clock = () => { const m = clamp(S.t / RULES.night * 360, 0, 360) | 0; return [m / 60 | 0, m % 60]; }, cs = () => { const [h, m] = clock(); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }, T517 = RULES.night * 317 / 360;
  const fresh = lv => ({ lv, t: 0, real: 0, cam: 'c1', odd: [], next: RULES.learn, seen: [], wrong: 0, fixed: 0, peek: RULES.peeks, ev: 0, cl: [0, 0, 0, 0, 0], stay: -1, nx: -1, her: null, pan: {}, q: [], sw: 0, man: null, aim: '', stat: .9, sh: 0, peekT: 0, faceT: 0, busy: 0, hour: 0, save: null, fin: 0, retries: 0, over: false, said: {}, fl: 1, flT: 0, pause: false, dead: 0, call: RULES.levels[lv].call, fix: null, tut: null, know: 0, hT: 0, clT: [0, 0, 0, 0, 0], clH: [], ring: null, tip: '', warned: false, breath: 0, amb: '' });
  const snapS = () => JSON.stringify({ t: S.t, odd: [], next: S.t + 9, seen: S.seen, wrong: Math.min(S.wrong, 2), fixed: S.fixed, call: Math.max(1, S.call), peek: Math.max(1, S.peek), ev: S.ev, evn: 3, cl: S.cl, fin: 0, hour: S.hour, said: S.said });
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('xxm.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('xxm.' + k, JSON.stringify(v)); } catch { } } }; W.store = store;
  let noteT, noteEnd = 0; const note = (s, ms = 3200, bad) => { noteEnd = S ? S.real + ms / 1000 : 0; const e = $('mnote'); $('watch').classList.add('noted'); e.textContent = s; e.className = 'on' + (bad === 'cap' ? ' cap' : bad === 'star' ? ' cap st' : bad ? ' bad' : ''); clearTimeout(noteT); noteT = setTimeout(() => { e.className = ''; $('watch').classList.remove('noted'); }, ms); };
  const A = () => G.audio;

  function spawn() { const used = new Set(S.odd.map(o => o.c)); let cs2 = KEYS.filter(c => !used.has(c)); if (cs2.length > 1 && Math.random() < .85) cs2 = cs2.filter(c => c !== S.cam); if (!cs2.length) return; let pool = []; for (const c of cs2) for (const k of ODD[c]) if (!S.seen.includes(c + k) && !(BLOCK[k] && clues(c).length) && !(k === 'snow' && S.f)) pool.push([c, k]); if (!pool.length) { S.seen = []; return; } const cs3 = [...new Set(pool.map(p => p[0]))], c = pick(cs3), k = pick(pool.filter(p => p[0] === c))[1]; if (c === 'c5' && S.man) return; put1(c, k); }
  const put1 = (c, k) => { S.seen.push(c + k); S.odd.push({ c, k, t: S.t }); hidden(c); A().cue && A().cue(k, c === S.cam, pan(c)); };
  const hidden = c => { if (c === S.cam) { S.stat = Math.max(S.stat, .75); S.sh = 1; A().ready && A().zap(.10); } };
  function walk() { const free = c => c !== S.cam && !all(c).length, c = pick(WALK.filter(free)) || pick(WALK.filter(c => c !== S.cam)); S.odd = S.odd.filter(o => o.c !== c && o.c !== 'c5'); if (S.her && S.her.c === c) S.her = null; S.man = { c, n: 1, t: 0 }; S.know = 0; S.odd.push({ c, k: 'm1', man: 1, t: S.t }, { c: 'c5', k: 'gone', man: 1, soft: 1 }); hidden(c); A().ready && A().creak(.09, 300, pan('c5'), 1.3); }
  const pan = c => CAM[c][2]; function clearMan() { S.man = null; S.odd = S.odd.filter(o => !o.man); }
  function manStep() { const m = S.man; m.t = 0; if (m.n < 3) { m.n++; S.odd.find(o => o.man && !o.soft).k = 'm' + m.n; hidden(m.c); A().ready && A().wet(pan(m.c), m.n); } else caught(); }
  function caught() { pickOff(); const L0 = RULES.levels[S.lv], L = { face: L0.face && !G.scare.meek() }; S.busy = 9; if (L.face) { S.faceT = 2.6; S.stat = .85; A().ready && A().rise(2.4); } else { S.stat = 1; A().ready && A().zap(.12, 1.2); } S.endT = L.face ? 2.5 : 1; }

  const say = (at, text, ms, fn) => S.q.push([S.real + at, text, ms, fn]);
  const clueOn = i => { const [c, k] = CLUE[i], b = Object.keys(BLOCK).find(x => BLOCK[x] === k); if (S.odd.some(o => o.c === c && (o.k === b || o.man))) return false; S.cl[i] = 1; S.clT[i] = S.t; hidden(c); if (S.nx === 1 && i < 2 && c !== S.cam) { S.tip = c; S.ringT = 14; ui(); } return true; };
  const EV = [
    [45, () => { put1('c1', 'chair'); return true; }],
    [60, () => clueOn(0) && (A().ready && A().chalk(.10, pan('c2')), true)],
    [90, () => { A().ready && A().roll(); say(0, '遠遠的廣播在點名：「六年零班，一號、二號……」', 3000); say(3.2, '這個聲音，好像在哪裡聽過。', 2600); say(6, '「……小滿？」', 2200); say(9, '', 1, () => A().ready && A().knock(.1)); say(10.3, '有人敲門？', 2200); say(12.7, '外面沒有人。', 3000); return true; }],
    [120, () => clueOn(1) && (S.her = { c: 'c3', k: 's0', t: 0 }, A().ready && A().wet(pan('c3')), true)],
    [150, () => { walk(); return true; }],
    [180, () => clueOn(2) && (A().ready && A().tock(.12, pan('c4')), true)],
    [210, () => { if (S.cam === 'c3' && S.cl[1] === 1) return false; put1('c3', 'snow'); return true; }],
    [225, () => { if (S.busy > 0 || S.peekT > 0 || S.aim || S.man && S.man.n > 2) return false; S.dk = { t: 0, n: 0 }; S.dkw = 2.6; return true; }],
    [240, () => clueOn(3) && (S.her = { c: 'c1', k: 's0', t: 0, no: 1 }, A().ready && A().knock(pan('c1')), true)],
    [270, () => { if (!clueOn(4)) return false; if (S.man) { clearMan(); hidden('c5'); } walk(); return true; }]
  ];
  function story(dt) {
    const m = S.t / RULES.night * 360; while (S.ev < EV.length && S.fin === 0 && !S.f && m >= EV[S.ev][0]) { if (!EV[S.ev][1]()) break; S.ev++; shown = ''; }
    for (let i = 0; i < S.q.length; i++) if (S.real >= S.q[i][0]) { const [, t, ms, fn] = S.q.splice(i--, 1)[0]; if (t) note(t, ms, 'cap'); fn && fn(); }
    const h = S.her; if (h && S.fin !== 1) { if (h.c === S.cam && S.peekT <= 0) { h.t += dt; if (h.no && h.t > 1.6) h.k = (h.stay ? (h.t - 1.6) % 4 > 2.8 : h.t > 4.4) ? 's0' : (Math.floor((h.t - 1.6) / .42) & 1 ? 's2' : 's1'); if (h.t > 9 && !h.stay) { S.her = null; hidden(S.cam); } } }
    if (!S.said.star && S.peekT <= 0 && !(S.busy > 0)) { const o = clues(S.cam).find(o => S.cl[o.clue] === 1 && seen(J.c[S.cam].p[o.k].hit)); S.starT = o ? (S.starT || 0) + dt : 0; if (S.starT > 1.1) { S.said.star = 1; note('有人不想被擦掉。', 5200, 'cap'); } }
  }

  const mode = m => { if (!S || S.over || S.busy > 0 || S.pause || G.fake.busy()) return; if (S.pick) return pickDo(m); S.aim = S.aim === m ? '' : m; ui(); A().ready && A().beep(S.aim ? (m === 'note' ? 1046 : 880) : 600); if (S.aim && !S.tut) note(m === 'note' ? '點一下想記下來的地方' : '點一下畫面上不對勁的地方', 6000); };
  W.report = () => mode('rep'); W.note = () => mode('note');
  const pickOff = () => { if (!S || !S.pick) return; S.pick = null; $('mpick').hidden = true; if (!S.job) $('mark').hidden = true; if (S.tut) ui(); }; W.pickOff = pickOff;
  function tap(e) {
    if (!S || S.over || S.pause || S.busy > 0 || G.fake.busy()) return; const r = $('mon').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (S.aim) return check(x, y, r.width);
    if (S.tut && S.tut.n < 4) return; S.pick = { x, y, w: r.width }; const m = $('mark'); m.style.left = x * 100 + '%'; m.style.top = y * 100 + '%'; m.hidden = false; const p = $('mpick'); p.classList.toggle('up', y > .66); p.hidden = false; A().ready && A().beep(700, 0, .05); if (S.tut) ui();
  }
  const pickDo = kind => { if (!S || !S.pick) return; const p = S.pick; pickOff(); S.aim = kind; check(p.x, p.y, p.w); };
  function check(x, y, wpx = 600) {
    if (S.me === S.cam) { S.aim = ''; ui(); return note('那是妳自己。換一台看看。', 2800, 'cap'); }
    const kind = S.aim || 'rep'; S.aim = ''; S.busy = 1.3; const m = $('mark'); m.style.left = x * 100 + '%'; m.style.top = y * 100 + '%'; m.hidden = false; ui(); note(kind === 'note' ? '寫下來' : '查證中', 1300); A().ready && (kind === 'note' ? A().chalk(.05) : A().beep(740));
    const cam = S.cam, [fx, fy] = toWide(x, y), px = Math.max(.012, 24 / wpx * HF / (2 * J.az / RAD)), py = Math.max(.016, 24 / (wpx / asp) * VF / (2 * J.sp / RAD)), L = all(cam).filter(o => { const h = J.c[cam].p[o.k].hit; return fx > h[0] - px && fx < h[2] + px && fy > h[1] - py && fy < h[3] + py; }), area = o => { const h = J.c[cam].p[o.k].hit; return (h[2] - h[0]) * (h[3] - h[1]); };
    L.sort((a, b) => area(a) - area(b)); let clue = L.find(o => o.clue !== undefined && S.cl[o.clue] === 1), her = L.find(o => o.her); const odd = L.find(o => o.clue === undefined && !o.her && !o.deco); if (kind === 'rep' && odd && L.indexOf(odd) === 0) clue = her = null; S.job = { t: 1.25, kind, clue: clue || (her && S.fin !== 1 && clues(cam).find(o => S.cl[o.clue] === 1)) || null, her, hit: odd };
  }
  const fixUp = (c, k) => { S.fix = { c, k, t: 0 }; S.stat = .25; S.sh = .25; const p = J.c[c].p[k], h = p.hit, [x, y] = p.full ? [.5, .5] : RC[k] ? toView(...RC[k]) : toView((h[0] + h[2]) / 2, (h[1] + h[3]) / 2), e = $('mok'); e.style.left = clamp(x, .1, .9) * 100 + '%'; e.style.top = clamp(y, .12, .88) * 100 + '%'; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(okT); okT = setTimeout(() => e.hidden = true, 1900); A().cue && A().cue(k, true, 0); }; let okT;
  function settle(j) {
    if (S.tut) return tutSettle(j);
    $('mark').hidden = true; const h = j.hit; shown = '';
    if (S.fin === 1) { if (h && h.man && !h.soft) return (S.fixed++, S.stat = 1, S.sh = 1, found()); if (j.her) return tell(); S.stat = .3; A().ready && A().beep(330, 0, .2); note(lost517(), 5000, 'cap'); return ui(); }
    if (j.kind === 'note' && h && h.fake && !j.clue) return G.fake.took();
    if (j.kind === 'note') { if (j.clue) { const i = j.clue.clue; S.cl[i] = 2; S.stay = i; slip(i); A().ready && [1046, 1318, 1568].forEach((f, k) => A().tone({ f, d: .9, p: .055, wet: .9 }, k * .12)); S.said.star = 1; bump = i; } else { note(j.her ? '她沒有動，好像想讓妳看什麼' : '這裡沒有星星，不用記', 2600); A().ready && A().beep(420, 0, .12); } return ui(); }
    if (j.clue) { S.cl[j.clue.clue] = 3; if (S.her && S.her.c === S.cam) S.her = null; S.stat = 1; note('星星被擦掉了。她躲起來了。', 4200, 'cap'); A().ready && (A().chalk(.09), A().tone({ f: 330, f2: 247, d: 1.4, p: .06, wet: 1 }, .3)); return ui(); }
    if (j.her && !h) { note('她沒有做錯事。', 3000, 'cap'); return ui(); }
    if (h && h.soft) { note('月亮先生不在座位上。找找看他去哪一台了', 4200); return ui(); }
    if (h && S.odd.includes(h)) { S.fixed++; store.set('fix1', 1); S.stat = 1; S.sh = 1; if (h.man) clearMan(); else S.odd = S.odd.filter(o => o !== h); fixUp(S.cam, h.k); note(WHAT[h.k]); if (h.fake) G.fake.told(); A().ready && (A().zap(.10), A().beep(988, .16), A().beep(1318, .3)); }
    else { S.wrong++; S.stat = .5; const L = RULES.levels[S.lv]; note(`這裡沒有變。按錯 ${S.wrong} 次了，滿 ${L.wrong} 次要重來`, 3600, true); A().ready && A().beep(220, 0, .35); if (S.wrong >= L.wrong) return fail(`按錯 ${S.wrong} 次了。看清楚哪裡變了，再按「回報」。`, 0, 'wrong'); }
    ui();
  }
  const slip = i => { const n = got(); S.pause = true; panel(`<div class="slip"><i>${STAR}</i><p>${CLUE[i][3]}</p></div>`, [['收進線索本', () => { S.pause = false; close(); note(CLUE[i][4] + (n === 5 ? '　五張都找到了' : ''), 4600, 'cap'); }]]); };
  let bump = -1;
  const touchy = () => matchMedia('(pointer:coarse)').matches;
  const duo = (c, k) => { const o = J.c[c].p[k], h = o.hit, w = 300, hh = 400, x = clamp((h[0] + h[2]) / 2 * J.w - w / 2, 0, J.w - w), y = clamp((h[1] + h[3]) / 2 * J.h - hh / 2, 0, J.h - hh); return [0, 1].map(i => { const v = W.canvas ? W.canvas(w, hh) : Object.assign(document.createElement('canvas'), { width: w, height: hh }), g = v.getContext('2d'); g.filter = 'brightness(1.5)'; g.drawImage(img[c + '_0'], -x, -y, J.w, J.h); if (i) g.drawImage(img[c + '_' + k], o.x - x, o.y - y, o.w, o.h); return v; }); };
  const RULE = lv => { const L = RULES.levels[lv]; return `<ul class="how"><li><b class="r">回報</b><span>跟平常不一樣，直接點它，再選「回報」。</span></li><li><b class="y">${STAR}</b><span>有黃色星星，是小滿的線索，要選「記下來」。</span></li><li><b class="m"><i></i></b><span>月亮先生不在大門，就去別台找到他，回報他。</span></li></ul><p class="st">按錯 ${L.wrong} 次，或有 ${RULES.maxOpen} 個地方沒回報，就從上一個整點重來。忘記原來的樣子，可以按「對照昨天」。</p>`; };
  W.rule = RULE;
  W.paper = (back, plain) => back ? '<div class="paper back"><p>她不是壞人。</p></div>' : '<div class="paper"><p>六台都看一遍，記住原來的樣子。</p><p>不對就回報。</p><p>聽到點名，不要回答。</p><p>五點十七分，不要離開座位。</p>' + (!plain && G.log.nx() >= 0 ? `<p class="mine">${G.log.MINE[G.log.nx()]}</p>` : '') + '</div>';
  function learn() { S.tut = { n: 0, t: 0, goal: '' }; S.pause = true; ui(); panel('<h2>先練習一下</h2><p class="lead">妳是晚班警衛，要從監視器裡找出不對勁的地方。</p><p class="lead">一次學一件事，按錯也沒關係。</p>', [['開始練習', () => { close(); S.pause = false; A().wake && A().wake(); tut(1); }], ['跳過練習', () => tut(7)]]); }
  function tut(n) {
    const T = S.tut = { n, t: 0, goal: '', tip: '', next: null }; S.aim = ''; S.job = null; S.busy = 0; $('mark').hidden = true; S.odd = []; S.man = null; S.ring = null; S.peekT = 0; pickOff(); shown = ''; const pw = touchy() ? '手指按住畫面' : '滑鼠按住畫面';
    if (n === 1) { S.cam = 'c1'; T.goal = '這裡有六台監視器。按「六年零班」換一台看看。'; T.tip = 'c2'; }
    if (n === 2) T.goal = pw + '往旁邊拖，監視器會轉。';
    if (n === 3) { S.pause = true; T.goal = '哪裡不一樣？'; ui(); panel('<h2>半夜，東西會自己變</h2><div class="duo"><figure><figcaption>平常的樣子</figcaption></figure><figure class="odd"><i></i><figcaption>不對勁！</figcaption></figure></div><p class="lead">椅子跑到走廊中間了。看到這種事，就要回報。</p>', [['換我試試看', () => { close(); S.pause = false; tut(4); }]]); if (!W.canvas) duo('c1', 'chair').forEach((v, i) => document.querySelectorAll('.duo figure')[i].prepend(v)); }
    if (n === 4) { S.cam = 'c1'; const a = pose('c1'); a[0] = a[1] = a[2] = a[3] = 0; S.odd = [{ c: 'c1', k: 'chair', t: 0 }]; hidden('c1'); T.goal = '椅子又跑到中間了。直接點那張椅子。'; }
    if (n === 5) { S.cl[0] = 1; S.pan = {}; T.goal = '還有一種東西不能回報。換到「六年零班」看看。'; T.tip = 'c2'; if (S.cam === 'c2') W.go('c1'); }
    if (n === 7) { S.pause = true; ui(); panel('<h2>記住三件事就好</h2>' + RULE(S.lv), [['開始值班', () => { store.set('taught', 1); const lv = S.lv, wk = S.walked, nx = S.nx; S = fresh(lv); S.nx = nx; if (nx === 2) S.call++; S.save = snapS(); store.get('run', null) || store.set('run', { lv, s: S.save }); shown = ''; close(); amb(); ui(); wk ? begin() : opening(); }], ['再練習一次', () => { close(); S.cl = [0, 0, 0, 0, 0]; S.stay = -1; S.pause = false; tut(1); }]]); }
    amb(); ui();
  }
  const cheer = (s, n) => { const T = S.tut; T.goal = s; T.fb = 0; T.tip = ''; S.ring = null; T.next = [2.4, () => tut(n)]; A().ready && [784, 988, 1318].forEach((f, k) => A().tone({ f, d: .7, p: .05, wet: .8 }, k * .1)); ui(); };
  function tutTick(dt) {
    const T = S.tut; T.t += dt; if (T.fb > 0) T.fb -= dt; if (T.next && (T.next[0] -= dt) <= 0) { const f = T.next[1]; T.next = null; return f(); } if (T.next) return;
    const c = S.cam, set = (g, tip) => { if (T.goal !== g || T.tip !== tip) { T.goal = g; T.tip = tip || ''; ui(); } }, rep = S.aim === 'rep', nt = S.aim === 'note'; S.ring = null;
    if (T.n === 1 && c === 'c2') return cheer('對，就是這樣換台。', 2);
    if (T.n === 2 && Math.abs(pose(c)[0]) > 8) return cheer('很好！每一台都可以轉。', 3);
    if (T.n === 4) { if (c !== 'c1') set('椅子在「二樓走廊」，先換回去。', 'c1'); else if (S.pick) set('不對勁的東西，選紅色的「回報」。', 'pkr'); else { S.ring = 'chair'; set(rep ? '再點一下畫面上那張椅子。' : '椅子又跑到中間了。直接點那張椅子。'); } }
    if (T.n === 5) { if (c !== 'c2') set('還有一種東西不能回報。換到「六年零班」看看。', 'c2'); else { S.ring = 'k1'; if (S.pick) set('有星星的，選黃色的「記下來」。', 'pkn'); else set(nt ? '再點一下那顆黃色星星。' : '黃色星星是小滿留給妳的線索。點那顆星星。'); } }
  }
  function tutSettle(j) {
    $('mark').hidden = true; shown = ''; const T = S.tut, h = j.hit, rep = j.kind === 'rep', again = s => { T.say = s; T.fb = 3.4; A().ready && A().beep(420, 0, .12); ui(); };
    if (T.n === 4) { if (h && rep) { S.odd = []; fixUp('c1', 'chair'); return cheer('答對了！椅子回到牆邊了。', 5); } return again(h ? '這個要用「回報」，不是「記下來」。再試一次' : '不是這裡，再試一次。練習不扣分'); }
    if (T.n === 5) { if (j.clue && !rep) { S.cl[0] = 2; S.stay = 0; bump = 0; return cheer('記下來了！找到四條，就能找到小滿。', 7); } return again(j.clue ? '這是小滿的線索，不要回報，要按「記下來」' : '不是這裡，點那顆黃色星星'); }
    ui();
  }

  const goalText = () => { if (S.tut) return ['', S.tut.fb > 0 ? S.tut.say : S.tut.goal]; if (S.fin === 1) return finGoal(); if (S.man && S.know) return ['月亮先生不見了', '找到他，回報他']; const a = `撐到六點・線索 ${got()}/5`; if (S.t < RULES.learn) { const n = Object.keys(S.six || {}).length; return [a, n < 6 ? `先把六台都看一遍，記住樣子　${n}/6` : '記住了嗎？等一下會有東西自己變']; } if (!S.fixed && !W.old()) return ['有東西變了', '一台一台找，看到不一樣就點它']; return [a, S.cl.some(v => v === 1) && S.said.star ? '找黃色星星，按「記下來」' : '找跟平常不一樣的地方']; };
  const side = () => { const h = J.c[S.man.c].p['e' + S.man.n].hit; return (h[0] + h[2]) / 2 < .5 ? '左' : '右'; }, manIn = () => { const h = J.c[S.man.c].p['e' + S.man.n].hit, [x, y] = toView((h[0] + h[2]) / 2, (h[1] + h[3]) / 2); return x > .09 && x < .91 && y > .06 && y < .94; };
  const camN = c => `${KEYS.indexOf(c) + 1} 號「${CAM[c][0]}」`;
  const finGoal = () => !S.man ? ['', ''] : S.cam === S.man.c && (S.fk || S.near) ? manIn() ? ['看到月亮先生了', '點他，選「回報」'] : [`他就在這一台的${side()}邊`, `按${side()}邊的箭頭，或把畫面往${side() === '左' ? '右' : '左'}拖`] : S.fk ? [`小滿說：去 ${camN(S.man.c)}`, `到了那一台，往${side()}邊看`] : ['月亮先生躲在其中一台', '先找到小滿，她會告訴妳去哪裡'];
  const tell = () => { const f = !S.fk; S.fk = 1; S.said.point = 1; S.tip = S.man.c; const l = RULES.levels[S.lv].freeze; if (f && l) S.finT = Math.min(S.finT, l - 50); if (f && A().ready) A().chalk(.05); note(`他不在這裡。小滿說：去 ${camN(S.man.c)}，往${side()}邊看`, 7000, 'cap'); ui(); };
  const lost517 = () => S.cam === S.man.c ? S.fk || S.near ? `不是那裡。他在這一台的${side()}邊` : '不是那裡。這一台再轉過去看看' : S.fk ? `不是這裡。去 ${camN(S.man.c)}，往${side()}邊看` : '不是這裡。先找到小滿，她會告訴妳';
  function fin517(dt) {
    const e = $('medge'), m = S.fin === 1 && S.man; if (!m || S.pause || S.busy > 0 || S.over) { if (!e.hidden) e.hidden = true; return; } const h = S.her;
    if (h && h.c === S.cam && !S.fk && S.real > noteEnd - 3) { h.t += dt; if (h.t > 1.1 && seen(J.c[h.c].p[h.k].hit) || h.t > 4) tell(); }
    if (!S.fk && S.cam !== m.c && h && h.c !== S.cam && S.finT > (S.lv === 'hard' ? 18 : 12) && S.tip !== h.c) { S.tip = h.c; if (S.real > noteEnd) note(`小滿在 ${camN(h.c)}，去看看她`, 5200, 'cap'); ui(); }
    if (S.fk && S.cam !== m.c && S.tip !== m.c) { S.tip = m.c; ui(); }
    if (S.cam !== m.c) { S.nT = S.vT = 0; e.hidden = true; return; } if (S.tip) { S.tip = ''; ui(); } S.nT = (S.nT || 0) + dt; if (!S.near && S.nT > (S.fk ? .6 : 7)) S.near = 1;
    const v = manIn(); S.vT = v ? (S.vT || 0) + dt : 0; const g = v && S.vT > 5 ? 'e' + m.n : null; if (S.ring !== g) S.ring = g; const on = !v && S.near; if (e.hidden === !!on) e.hidden = !on; if (on) { const q = J.c[m.c].p['e' + m.n].hit, k = (q[0] + q[2] - 1) * J.az / RAD < pose(S.cam)[0] ? 'l' : 'r'; if (e.className !== k) { e.className = k; e.setAttribute('aria-label', '往' + (k === 'l' ? '左' : '右') + '邊轉'); } }
  }
  W.edge = () => { if (S && S.fin === 1) W.turn($('medge').className === 'l' ? -15 : 15, (() => { const h = J.c[S.cam].p['e' + S.man.n].hit; return clamp((.5 - (h[1] + h[3]) / 2) * 2 * J.sp / RAD - pose(S.cam)[3], -5, 5); })()); };
  W.old = () => !!store.get('fix1', 0) || !!store.get('night', null);
  function hints(dt) {
    const S6 = S.six || (S.six = {}); S6[S.cam] = 1; if (S.t < RULES.learn && !W.old() && !S.pause) { const n = KEYS.find(c => !S6[c]), t = n && S.real - (S.sixT || 0) > 2.4 ? n : ''; if (S.tip !== t && !S.ring) { S.tip = t; ui(); } if (S.sixC !== S.cam) { S.sixC = S.cam; S.sixT = S.real; } if (!n && !S.sixD) { S.sixD = 1; note('六台都看過了。等一下，會有東西自己變。', 4200, 'cap'); S.t = Math.max(S.t, RULES.learn - 8); } }
    if (S.man && !S.know) { S.manT = (S.manT || 0) + dt; if ((S.cam === 'c5' || S.cam === S.man.c) && (S.kT = (S.kT || 0) + dt) > 1.4 || S.manT > RULES.levels[S.lv].hint * .8) { S.know = 1; S.manT = S.kT = 0; ui(); } }
    if (S.ringT > 0 && (S.ringT -= dt) <= 0) { S.ring = null; S.tip = ''; ui(); }
    if (S.dk || G.fake.busy() || (S.hT -= dt) > 0 || S.fin === 1 || S.aim || S.busy > 0 || S.peekT > 0 || S.real < noteEnd) return; S.hT = 1; const H = S.fixed || W.old() ? RULES.levels[S.lv].hint : 9, hard = S.lv === 'hard'; let b = null;
    for (const o of S.odd) if (!o.soft) { const n = Math.floor((S.t - (o.t || 0)) / H); if (n > (o.h || 0) && (!b || n > b[1])) b = [o, n]; }
    CLUE.forEach(([c, k], i) => { if (S.cl[i] === 1) { const o = S.clH[i] = S.clH[i] || { c, k, clue: i }, n = Math.floor((S.t - S.clT[i]) / H); if (n > (o.h || 0) && (!b || n > b[1])) b = [o, n]; } });
    if (!b) return; const [o, n] = b, nm = '「' + CAM[o.c][0] + '」'; o.h = n; S.hT = 8;
    if ((hard || S.fixed && S.lv !== 'soft') && n < 2) return note(o.clue !== undefined ? '有一台多了一顆黃色星星' : '有一台跟剛才不一樣了，六台都看一遍', 4200, 'cap');
    if (S.cam === o.c) { if (hard && n < 3) return note('就在這一台，仔細看看', 4200, 'cap'); S.ring = o.k; S.ringT = 4.5; note(o.clue !== undefined ? '這裡有黃色星星，點它，選「記下來」' : o.man ? '他在這裡，點他，選「回報」' : '這裡是不是不一樣了？', 4500, 'cap'); }
    else { S.tip = o.c; S.ringT = 6; note(o.clue !== undefined ? nm + '有一顆黃色星星' : o.man ? '月亮先生好像在' + nm : nm + '好像有地方變了', 5200, 'cap'); }
    ui();
  }
  const toView = (tx, ty) => { const gx = J.az / (HH * asp) * 1.05, gy = J.sp / HH * 1.05; let x = .5, y = .5; for (let i = 0; i < 14; i++) { const [u, v] = toWide(x, y); x += (tx - u) * gx; y += (ty - v) * gy; } return [x, y]; };
  const RC = { k1: [.477, .401], chair: [.504, .665] };
  function ringUp() { const e = $('mring'), k = S.ring, q = k && J.c[S.cam].p[k]; if (!q || S.busy > 0 || S.me === S.cam) { e.hidden = true; return; } const h = q.hit, [x, y] = RC[k] ? toView(...RC[k]) : toView((h[0] + h[2]) / 2, (h[1] + h[3]) / 2); if (!(x > .04 && x < .96 && y > .04 && y < .96)) { e.hidden = true; return; } e.hidden = false; const d = clamp(Math.max((h[2] - h[0]) * J.az / RAD * 2 / HF * .95, (h[3] - h[1]) * J.sp / RAD * 2 / VF / asp * .95) * 100, asp > 1.45 ? 11 : 16, 56 / asp); e.style.cssText = `left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;width:${d.toFixed(0)}%`; }
  function freeze() { S.fin = 1; S.finT = 0; S.sw = 0; S.q = []; S.man = null; S.her = null; S.stay = -1; const c = pick(KEYS.filter(c => c !== S.cam)); S.man = { c, n: 1, t: 0, final: 1 }; S.odd = [{ c, k: 'e1', man: 1 }, { c: 'c5', k: 'gone', man: 1, soft: 1 }]; S.her = { c: PAIR[c], k: SIDE[c], t: 0 }; S.fk = S.near = S.nT = S.vT = 0; S.tip = ''; S.ring = null; S.stat = 1; shown = ''; A().ready && A().tone({ f: 98, d: 3.2, a: .5, p: .12, wet: 1.2 }); note('5:17，所有的鐘都停了。', 4200, 'cap'); say(4.4, '月亮先生躲在其中一台。先找到小滿，她會告訴妳去哪裡', 5200); amb(); ui(); }
  function found() { clearMan(); S.her = null; S.ring = null; S.tip = ''; $('medge').hidden = true; S.fin = 2; S.next = S.t + 14; note('鐘又開始走了。', 2600, 'cap'); A().ready && (A().zap(.10), A().beep(988, .16), A().tock(.16), A().roll()); say(3.2, '廣播又點了一次名：「……小滿？」', 2800); say(6.2, '沒有人說話。', 1900); say(8.8, '叩、叩、叩。', 3800, () => A().ready && A().knock(.1)); ui(); }

  let chT; const chalkUp = (s, ms = 4200, fake) => { const e = $('mchalk'); e.textContent = s; e.className = ''; void e.offsetWidth; e.className = fake ? 'on' : 'on st';  clearTimeout(chT); chT = setTimeout(() => e.className = '', ms); A().ready && A().chalk(.07); };
  W.call = () => {
    if (!S || S.over || S.pause || S.busy > 0 || G.fake.busy()) return; if (S.tut) { S.tut.say = '「廣播」可以問小滿哪裡怪怪的。等一下值班再用。'; S.tut.fb = 3; return; } if (S.call < 1) return note('廣播沒電了，靠自己看看'); if (S.fin === 1) return note('廣播裡只有沙沙聲', 2600);
    S.pause = true; const back = () => { S.pause = false; close(); }, ask = (q, f) => [q, () => { back(); S.call--; ui(); A().ready && (A().beep(660, 0, .25), A().beep(880, .22, .25)); note('妳對著麥克風說：' + q, 2600, 'cap'); S.q.push([S.real + 2.2, '', 1, () => { const r = f(); S.fin >= 2 ? note(r, 4600, 'star') : chalkUp(r); }]); }];
    const old = [...S.odd.filter(o => !o.soft && !o.man), ...CLUE.map(([c, k], i) => ({ c, k, clue: i, t: S.clT[i] })).filter(o => S.cl[o.clue] === 1)].sort((a, b) => (a.t || 0) - (b.t || 0))[0], v = S.fin >= 2 ? s => '「' + s + '」' : s => s;
    const L = [ask('「哪裡怪怪的？」', () => old ? v(old.c === S.cam ? '就在這裡' : CAM[old.c][0]) : v('現在沒有'))]; if (S.man) L.push(ask('「月亮先生在哪裡？」', () => S.man ? v('他在' + CAM[S.man.c][0]) : v('他回去了')));
    L.push(ask('「小滿，妳在嗎？」', () => v(S.fin >= 2 ? '在。快來找我。' : clock()[0] >= 4 ? '在。還沒被找到，我不能出來。' : clock()[0] >= 3 ? '在。這次不可以偷看喔。' : '在。妳數完了嗎？')));
    panel(`<h2>廣播</h2><p class="lead">要跟小滿說什麼？今晚還能說 ${S.call} 次。</p>`, [...L, ['先不說', back]]);
  };

  W.peek = () => { if (!S || S.over || S.pause || S.busy > 0 || S.peekT > 0 || G.fake.busy()) return; if (S.tut) { S.tut.say = '「對照昨天」會給妳看原來的樣子，一晚有三次。'; S.tut.fb = 3; return; } if (S.peek < 1) return note('對照用完了，靠記憶吧'); S.peek--; S.peekT = 3; S.stat = .8; note('這是昨天的畫面', 2800); A().ready && A().beep(520); ui(); };
  W.go = c => { if (!S || S.over || S.pause || S.busy > 0 || c === S.cam) return; pickOff(); if (S.her && S.fin !== 1 && S.her.t > 1.5 && !S.her.stay) S.her = null; S.stay = -1; S.cam = c; S.six = S.six || {}; S.six[c] = 1; { const a = pose(c); a[0] = a[2]; a[1] = a[3]; } if (S.fin === 1 && !S.fk && c !== S.man.c && c !== S.her.c && S.man.n < 3 && ++S.sw % (RULES.levels[S.lv].per + Math.min(2, S.retries)) === 0) { S.man.n++; S.odd.find(o => o.man && !o.soft).k = 'e' + S.man.n; A().ready && A().wet(pan(S.man.c), S.man.n); } S.aim = ''; S.stat = 1; S.peekT = 0; S.ring = null; if (S.tip) S.tip = ''; S.kT = 0; shown = ''; A().ready && (A().click(), A().zap(.05, .16)); amb(); ui(); };
  function amb() { const c = S.cam, h = k => S.peekT <= 0 && list(c).some(o => o.k === k), o = {}; if (S.fin === 1) { A().cam(null); A().bed && A().bed(.4); return; } if (h('red')) o.red = 1; if (h('snow')) o.snow = 1; if (h('dark')) o.dark = 1; if (h('clocks')) o.stop = 1; if (c === 'c4' && S.cl[2] === 1) o.one = 1; if (c === 'c6' && S.cl[4] === 1) o.slow = 1; A().late = Math.round(S.t / RULES.night * 4) / 4; A().cam(S.over ? null : c, o); }
  const hush = () => { A().cam(null); A().boxGain = 0; A().tick = 0; };

  function fail(why, miss, kind = 'man') { pickOff(); S.over = true; G.log.cut(kind, clock()[0]); { const e = store.get('ends', {}); e.cut = 1; store.set('ends', e); } S.retries++; S.aim = ''; ui(); hush(); const d = JSON.parse(S.save); const h = String(d.hour).padStart(2, '0'); panel(`<h2>畫面斷了</h2><p>${why}</p>${miss ? '<ul class="miss">' + miss.map(x => `<li>${x}</li>`).join('') + '</ul>' : ''}<p>沒關係，從 ${h}:00 接著看。</p>${G.log.read() ? '<p class="st">值班日誌上，多了一行字。</p>' : ''}`, [['從 ' + h + ':00 再來', () => { const k = S.retries, lv = S.lv; S = Object.assign(fresh(lv), { nx: G.log.nx() }, d, { retries: k, save: JSON.stringify(d), cl: d.cl.map(v => v), seen: d.seen.slice(), said: { ...d.said } }); if (S.said.dw && G.log.done()) S.said.dw = 2; shown = ''; close(); amb(); ui(); }], ['回到開始畫面', W.quit]]); }
  function win() { pickOff(); S.over = true; S.aim = ''; ui(); store.set('run', null); store.set('next', 1); hush(); const n = got(), best = Math.max(n, (store.get('night', {}) || {}).clues || 0); G.fake.save(S); store.set('night', { won: 1, lv: S.lv, clues: best, last: n }); A().ready && [0, 4, 7, 12].forEach((k, i) => A().tone({ f: 392 * Math.pow(2, k / 12), d: 1.6, p: .07, wet: 1 }, i * .28)); const L6 = S.said.dw, dn = () => panel(`<h2>早上六點</h2><p>雨停了，外面有鳥叫。警衛室的門打開了。</p><div class="stars">${S.cl.map(v => `<i class="${v === 2 ? 'on' : ''}">${STAR}</i>`).join('')}</div><p>${n >= RULES.need ? '妳記下了 ' + n + ' 張字條。她知道有人在找她。' : n ? '妳記下了 ' + n + ' 張字條，好像還少了什麼。' : '一整晚，好像漏看了什麼。'}</p><p class="st">找到 ${S.fixed} 個不對勁的地方，按錯 ${S.wrong} 次${S.retries ? '，重來 ' + S.retries + ' 次' : ''}。</p><p>監視器旁多了一把鑰匙，掛著牌子：「自己走進去看」。</p>`, [['拿起鑰匙，走進去', () => { W.quit(); G.dawn.start(n); }], ...(L6 ? [[L6 === 1 ? '低頭看看抽屜' : '再看一次日誌', () => G.log.look(read => { if (read && S) S.said.dw = 2; dn(); })]] : [])]); dn(); }
  const panel = (h, bs) => { const p = $('mpanel'); p.innerHTML = '<div class="sheet"><div class="pin">' + h + '</div><div class="pbtns"></div></div>'; const pn = p.firstChild.firstChild, mr = () => pn.classList.toggle('more', pn.scrollHeight - pn.clientHeight - pn.scrollTop > 8); pn.onscroll = mr; setTimeout(mr, 60); setTimeout(mr, 900); for (const [t, f] of bs) { const b = document.createElement('button'); b.className = 'wide' + (b0(bs, f) ? ' main' : ''); b.textContent = t; b.onclick = f; p.firstChild.lastChild.append(b); } p.hidden = false; }, b0 = (bs, f) => bs[0][1] === f, close = () => $('mpanel').hidden = true; G.panel = (h, bs) => { if (!h) return close(); panel(h, bs); };

  function tick(dt) {
    if (!S.pause) turnTick(dt);
    S.real += dt; S.stat *= Math.exp(-dt * (S.faceT > 0 ? .9 : 6)); if (S.fix && (S.fix.t += dt) > 1.4) { S.fix = null; shown = ''; } if (S.stat < .012) S.stat = 0; S.sh = Math.max(0, S.sh - dt * 2.2); if (S.over || S.pause) return; if (S.peekT > 0 && (S.peekT -= dt) <= 0) { S.stat = .6; } if (S.faceT > 0) S.faceT -= dt; if (S.busy > 0) S.busy -= dt;
    if (S.endT > 0) { if ((S.endT -= dt) <= 0) { S.busy = 0; S.faceT = 0; return fail('一隻白手套遮住了畫面。「妳也藏好囉。」'); } return; }
    if (S.lj) { lastTick(dt); return; }
    if (S.job && (S.job.t -= dt) <= 0) { const j = S.job; S.job = null; S.busy = 0; settle(j); if (S.over) return; }
    if (S.tut) { tutTick(dt); if (!S || !S.tut) return; flick(dt); hud(); ringUp(); return amb(); }
    const L = RULES.levels[S.lv], ez = 1 + RULES.ease * Math.min(4, S.retries); if (S.fin === 1) { S.finT += dt; if (L.freeze && S.finT > L.freeze * ez) return caughtOnce(); } else if (!(S.faceT > 0) && !(S.dk && S.dk.n < 3) && !G.fake.busy()) S.t += dt;  if (S.dk) dark(dt); else if (S.dkw > 0 && !S.said.dw && !(S.busy > 0) && (S.dkw -= dt) <= 0) drawer(); if (S.lk > 0 && (S.lk -= dt) <= 0) ui(); if (S.fin === 0 && S.t > T517 - 5) { S.hs = 1; S.bedT = 1; if ((S.hsT = (S.hsT || 0) - dt) <= 0) { S.hsT = .5; A().bed && A().bed(0); } exT = Math.max(exT, 9); }
    const [h] = clock(); if (h > S.hour && h < 6) { S.hour = h; S.save = snapS(); store.set('run', { lv: S.lv, s: S.save }); A().ready && A().beep(660, 0, .12); note(h + ' 點了。' + (h === 3 ? '已經過一半。' : ''), 2200); }
    if (S.fin === 0 && S.t >= T517) freeze(); fin517(dt); story(dt); G.fake.tick(dt); if (lastDue()) { S.lj = { t: 0, n: 0 }; return; }
    if (S.fin !== 1 && S.t >= S.next && S.t < RULES.night - 8 && !G.fake.busy()) { spawn(); S.next = S.t + ez * rnd(...L.gap) * (1 - .22 * S.t / RULES.night); }
    if (S.man && !(S.busy > 0) && !G.fake.busy()) { S.man.t += dt; const lim = S.man.final || !L.step ? 1e9 : L.step * ez; if (S.man.t > lim) manStep(); if (S.man && S.man.c === S.cam && S.man.n === 3 && (S.breath -= dt) <= 0) { S.breath = 3.4; A().ready && A().breath(pan(S.cam)); } }
    const open = S.odd.filter(o => !o.soft).length; if (open >= RULES.maxOpen - 1 && !S.warned) { S.warned = true; note(`警告：至少有 ${open} 處不對勁`, 4500, true); A().ready && A().alert(); } if (open < RULES.maxOpen - 1) S.warned = false; if (open >= RULES.maxOpen && S.fin !== 1) return fail('有 ' + open + ' 個地方不對勁，沒有及時回報。', S.odd.filter(o => !o.soft).map(o => CAM[o.c][0] + '：' + (o.man ? '月亮先生站在這裡' : LEFT[o.k])), 'open');
    if (S.t >= RULES.night && !lastWait()) return win(); flick(dt); extra(dt); hints(dt); hud(); ringUp(); if ((S.bedT = (S.bedT || 0) - dt) <= 0) { S.bedT = 4; S.dk && S.dk.n < 2 || A().bed && A().bed(.72 + .38 * S.t / RULES.night); } amb();
  }
  function turnTick(dt) { const a = pose(S.cam), v = [a[2] - a[0], a[3] - a[1]], d = Math.hypot(v[0], v[1]), m = Math.min(d, RULES.speed * dt, d * (1 - Math.exp(-dt * 11)) + .02); if (d > .01) { a[0] += v[0] / d * m; a[1] += v[1] / d * m; } A().servo && A().servo(d > .4 ? Math.min(1, m / dt / 40) : 0, a[0] / 60); const p = $('mpan'); if (p) p.style.setProperty('--x', (a[0] / PAN * 50).toFixed(1) + '%'); for (const k in held) held[k] && W.turn(...held[k].map(x => x * dt * 46)); }
  const held = {}, TURN = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, .6], ArrowDown: [0, -.6], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, .6], KeyS: [0, -.6] };
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.5 6 6.3.5-4.8 4.2 1.5 6.3L12 16.8l-5.5 3.4L8 13.9 3.2 9.7l6.3-.5z"/></svg>';
  W.book = () => { if (!S || S.over || S.busy > 0 || S.tut) return; S.pause = true; panel(`<h2>線索本</h2><ul class="book">${CLUE.map(([c, , t], i) => `<li class="${S.cl[i] === 2 ? 'on' : S.cl[i] === 3 ? 'off' : ''}">${STAR}<span>${S.cl[i] === 2 ? `<q>${CLUE[i][3]}</q>${CLUE[i][4]}` : S.cl[i] === 3 ? '被擦掉了' : '還沒找到'}</span></li>`).join('')}</ul>`, [['繼續值班', () => { S.pause = false; close(); }]]); };
  const caughtOnce = () => { S.fin = 3; caught(); };
  function flick(dt) { if (S.cam !== 'c1') return S.fl = 1; S.flT -= dt; if (S.flT <= 0) { const r = Math.random(); S.fl = r < .58 ? 1 : r < .8 ? .1 : .5; S.flT = S.fl === 1 ? .5 + Math.random() * 3.4 : .03 + Math.random() * .1; A().lampHum && A().lampHum(S.fl); } }
  let exT = 14; function extra(dt) { if (G.fake.busy()) exT = Math.max(exT, 6); if ((exT -= dt) > 0 || !A().ready) return; exT = rnd(15, 32) * (1 - .3 * S.t / RULES.night); const k = CAM[S.cam][1], r = Math.random(); if (r < .5) A().knock(rnd(-.8, .8)); else if (k === 'school') r < .8 ? A().roll() : A().windows(.09); else if (k === 'street') r < .8 ? A().cast(.06) : A().rattle(.06); else A().creak(.08, 300, rnd(-.8, .8), 1.5); }
  const sel = {}; const set = (id, k, v) => { if (sel[id + k] === v) return; sel[id + k] = v; const e = $(id); if (k === 'text') e.textContent = v; else e.setAttribute(k, v); };
  function hud() { set('mclock', 'text', S.fin === 1 ? '05:17' : cs()); const [a, b] = goalText(), std = !S.tut && /^撐到/.test(a); set('mg1', 'text', a); set('mg2', 'text', b); $('mgoal').classList.toggle('std', std); $('mgoal').classList.toggle('brief', std && S.t >= RULES.learn && S.real > 14 && (S.fixed > 1 || W.old())); }
  function ui() { if (!S) return; lookUI(); const L = RULES.levels[S.lv], i = KEYS.indexOf(S.cam) + 1; hud(); const tp = S.tut ? S.tut.tip : S.tip; for (const id of ['mrep', 'mtake', 'pkr', 'pkn']) $(id).classList.toggle('tip', tp === id); $('watch').classList.toggle('tut', !!S.tut); $('mskip').hidden = !S.tut; $('mstep').textContent = S.tut && S.tut.n ? `練習 ${[1, 2, 3, 3, 4, 4, 4][S.tut.n - 1]}／4` : ''; set('mcam', 'text', `CAM ${i}　${CAM[S.cam][0]}`); set('mwrong', 'text', S.fin === 1 ? '這一關按錯不算' : `按錯 ${S.wrong} / ${L.wrong}`); set('mpeek', 'text', `對照昨天 ${S.peek}`); set('mpeek', 'data-s', `對照\n${S.peek}`); set('mcall', 'data-s', S.fin === 1 ? '廣播\n無聲' : `廣播\n${S.call}`); set('mcall', 'text', S.fin === 1 ? '廣播沒有聲音' : `廣播，問小滿　${S.call}`); $('mrep').classList.toggle('on', S.aim === 'rep'); $('mrep').textContent = S.aim === 'rep' ? '取消' : '回報'; $('mtake').classList.toggle('on', S.aim === 'note'); $('mtake').textContent = S.aim === 'note' ? '取消' : '記下來'; $('monbox').classList.toggle('aim', S.aim === 'rep'); $('monbox').classList.toggle('take', S.aim === 'note'); set('mbook', 'class', S.cl.map((v, i) => 's' + v + (i === bump ? 'b' : '')).join(' ')); if ($('mbook').children.length) S.cl.forEach((v, i) => { $('mbook').children[i].className = v === 2 ? 'on' : v === 3 ? 'off' : ''; }); set('mbook', 'aria-label', `線索本，找到 ${got()} 條`); document.querySelectorAll('#mcams button').forEach(b => { const on = b.dataset.c === S.cam; b.classList.toggle('on', on); b.classList.toggle('tip', !on && tp === b.dataset.c); b.setAttribute('aria-pressed', on); }); }
  function draw(t) { if (!gl || gl.isContextLost()) return; compose(); gl.viewport(0, 0, cw, ch); gl.uniform2f(U.r, cw, ch); gl.uniform1f(U.t, t % 97); gl.uniform1f(U.fl, S.fl); gl.uniform1f(U.n, clamp(S.stat, 0, 1)); gl.uniform1f(U.b, 1.12 * (G.state.set.bri / 100) * (S.over ? .35 : 1)); gl.uniform1f(U.snow, S.cam === 'c3' && S.peekT <= 0 && !flat() && list('c3').some(o => o.k === 'snow') ? 1 : 0); gl.uniform1f(U.rain, (S.cam === 'c3' && !(S.peekT <= 0 && list('c3').some(o => o.k === 'snow')) || S.cam === 'c4') && !flat() ? 1 : 0); gl.uniform1f(U.k, S.cam === 'c1' && !flat() ? 1 : 0); gl.uniform1f(U.sh, S.sh); { const a = pose(S.cam), p0 = J.c[S.cam].p0; gl.uniform1f(U.wide, flat() ? 0 : 1); gl.uniform1f(U.yaw, a[0] * RAD); gl.uniform1f(U.pit, p0 + a[1] * RAD); gl.uniform1f(U.p0, p0); gl.uniform1f(U.az, J.az); gl.uniform1f(U.sp, J.sp); gl.uniform1f(U.hh, HH); gl.uniform1f(U.asp, asp); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame(ms) { if (!S) return; raf = requestAnimationFrame(frame); if (document.hidden || G.frozen) { last = 0; return; } const t = ms / 1000, dt = last ? Math.min(.1, t - last) : .016; if (last && t - last < .024) return; last = t; tick(dt); if (S && !W.nodraw) draw(t); }

  W.start = async (lv, cont, again) => {
    A().start(); A().setVol(G.state.set.vol / 100); $('title').hidden = true; $('load').hidden = false; $('load').style.opacity = 1; $('ltxt').textContent = '正在開監視器'; $('lsub').textContent = '第一次要下載畫面，大約 3 MB';
    try { await W.load(p => $('load').style.setProperty('--p', p * 100)); $('watch').hidden = false; $('watch').classList.toggle('full', !!store.get('full', 0)); $('mfull').querySelector('small').textContent = store.get('full', 0) ? '縮小' : '放大'; size(); if (!cv) { cv = W.canvas ? W.canvas(J.w, J.h) : Object.assign(document.createElement('canvas'), { width: J.w, height: J.h }); cx = cv.getContext('2d', { alpha: false }); } if (!gl) initGL($('mon')); } catch (e) { console.error(e); $('load').hidden = true; $('watch').hidden = true; $('title').hidden = false; $('tnote').textContent = '監視器畫面沒有下載完成。請檢查網路，再按一次。'; return; }
    if (!img.me) load1('s/me.webp').then(i => { img.me = i; }).catch(() => { });
    $('dark').hidden = true; $('load').hidden = true; close(); if (!cont) G.log.begin(); S = fresh(lv); S.nx = G.log.nx(); if (S.nx === 2) S.call++; S.save = snapS(); if (cont) { const d = JSON.parse(cont.s); if (d.evn !== 3) { if (d.evn !== 2 && d.ev > 6) d.ev++; d.t *= RULES.night / 300; d.next = d.t + 9; d.evn = 3; cont = { ...cont, s: JSON.stringify(d) }; }  Object.assign(S, d, { save: cont.s }); if (S.ev > EV.findIndex(e => e[0] === 225) && !S.said.dw) S.said.dw = 1; } if (!cont && again !== 1 && store.get('taught', 0) && !store.get('run', null)) store.set('run', { lv, s: S.save });  G.watching = true; shown = ''; last = 0; amb(); ui(); store.set('lv', lv); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    if (cont) return; if (again === 'intro') { S.walked = 1; store.get('taught', 0) ? begin() : tut(1); } else if (again || !store.get('taught', 0)) learn(); else opening();
  };
  const begin = () => { S.pause = false; A().wake && A().wake(); };
  function opening(back) {
    S.pause = true; if (!back && store.get('again', 0)) { store.set('again', 0); const b = $('ink'), p = b.firstElementChild, s = S; let end; b.hidden = false; b.className = ''; p.textContent = '今晚，是妳第一天來值夜班。'; p.className = ''; void p.offsetWidth; p.className = 'on'; const go = () => { if (end) return; end = 1; b.onclick = null; p.className = ''; b.className = 'out'; setTimeout(() => { b.hidden = true; }, 1600); if (S === s) opening(); }; b.onclick = go; return void setTimeout(go, 4200); }
    if (!back) A().ready && A().keys && A().keys();
    panel(W.paper(back), [['開始值班', () => { close(); begin(); }], [back ? '翻回正面' : '翻到背面', () => { A().ready && A().paper(.12); opening(!back); }]]);
  }
  W.fk = { note, hidden, ui, clearMan, walk, pickOff, noteEnd: () => noteEnd, chalk: chalkUp, chalkOff(melt) { const e = $('mchalk'); clearTimeout(chT); if (melt) { e.classList.add('melt'); chT = setTimeout(() => { e.className = ''; }, 1500); } else e.className = ''; }, come(c) { S.odd = S.odd.filter(o => o.c !== c && o.c !== 'c5' && !o.man); if (S.her && S.her.c === c) S.her = null; S.man = { c, n: 1, t: 0 }; S.know = 1; S.odd.push({ c, k: 'm1', man: 1, t: S.t }, { c: 'c5', k: 'gone', man: 1, soft: 1 }); hidden(c); A().ready && A().creak(.10, 300, pan(c), 1.3); ui(); } };
  W.setLv = l => { if (S) { S.lv = l; ui(); } };
  W.quit = () => { if (S && S.save && store.get('taught', 0) && !store.get('next', 0) && !store.get('run', null)) store.set('run', { lv: S.lv, s: S.save });  S = null; G.fake.off(); $('mchalk').className = ''; $('mlook').hidden = true; $('medge').hidden = true; $('dark').hidden = true; G.watching = false; cancelAnimationFrame(raf); close(); $('watch').hidden = true; $('mark').hidden = true; hush(); $('title').hidden = false; G.titleUI && G.titleUI(); };
  W.full = v => { $('watch').classList.toggle('full', v); $('mfull').setAttribute('aria-pressed', v); $('mfull').querySelector('small').textContent = v ? '縮小' : '放大'; store.set('full', v ? 1 : 0); pickOff(); W.size(); };
  W.pause = v => { if (!S || S.over) return; pickOff(); S.pause = v; }; W.lost = () => { gl = null; }; W.size = () => { if (S) { size(); shown = ''; } };
  W.dbg = { lens, get asp() { return asp; }, get PAN() { return PAN; }, get TILT() { return TILT; }, set asp(v) { asp = v; lens(); shown = ''; },  img, EV, T517, dark, get S() { return S; }, check, spawn, walk, get J() { return J; }, toWide, all, clues, CLUE, freeze, pose, seen, get HF() { return HF; }, story, got, draw, tick, learn, tut, duo, toView, hints, goalText, LEFT, KEYS, CAM, ODD, set(k) { Object.assign(S, k); shown = ''; } };
  W.bind = () => {
    $('mcams').innerHTML = KEYS.map((c, i) => `<button data-c="${c}"><i>${i + 1}</i>${CAM[c][0]}</button>`).join(''); $('mcams').onclick = e => { const b = e.target.closest('button'); b && W.go(b.dataset.c); }; $('mrep').onclick = W.report; $('medge').onclick = W.edge; $('mlook').onclick = W.look; $('pkr').onclick = () => pickDo('rep'); $('pkn').onclick = () => pickDo('note'); $('pkx').onclick = pickOff; $('mpeek').onclick = W.peek; $('mcall').onclick = W.call;  $('mtake').onclick = W.note; $('mbook').innerHTML = CLUE.map(() => `<i>${STAR}</i>`).join(''); $('mbook').onclick = W.book; $('mskip').onclick = () => S && S.tut && tut(7); $('mfull').onclick = () => W.full(!$('watch').classList.contains('full'));
    let dr = null; const mon = $('mon'); mon.addEventListener('pointerdown', e => { e.preventDefault(); if (dr || !S) return; dr = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, mv: false, w: mon.getBoundingClientRect().width }; try { mon.setPointerCapture(e.pointerId); } catch { } });
    mon.addEventListener('pointermove', e => { if (!dr || e.pointerId !== dr.id) return; if (!dr.mv && Math.hypot(e.clientX - dr.x, e.clientY - dr.y) > 8) { dr.mv = true; pickOff(); } if (dr.mv) { const k = HF / dr.w * 1.15; W.turn((dr.lx - e.clientX) * k, (e.clientY - dr.ly) * k); dr.lx = e.clientX; dr.ly = e.clientY; } });
    const end = ok => e => { if (!dr || e.pointerId !== dr.id) return; const d = dr; dr = null; if (ok && !d.mv) tap(e); }; mon.addEventListener('pointerup', end(true)); mon.addEventListener('pointercancel', end(false)); mon.addEventListener('lostpointercapture', e => { if (dr && e.pointerId === dr.id && dr.mv) dr = null; });
    $('mon').addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }); $('mon').addEventListener('webglcontextrestored', () => { try { initGL($('mon')); shown = ''; } catch (e) { console.error(e); } });
    addEventListener('resize', () => W.size()); addEventListener('keydown', e => { if (!S || S.over || e.repeat || e.target.tagName === 'INPUT') return; if (/^(Digit|Numpad)[1-6]$/.test(e.code)) W.go(KEYS[+e.code.slice(-1) - 1]); else if (e.code === 'KeyR' || e.code === 'Space') { if (e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.code === 'KeyR') W.report(); } else if (e.code === 'KeyC') W.peek(); else if (e.code === 'KeyB') W.call(); else if (e.code === 'KeyE') W.note(); else if (TURN[e.code]) { e.preventDefault(); held[e.code] = TURN[e.code]; } }); addEventListener('keyup', e => { delete held[e.code]; }); addEventListener('blur', () => { for (const k in held) delete held[k]; });
  };
})();
