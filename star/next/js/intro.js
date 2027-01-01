window.G = window.G || {};
(() => {
  const VOICE = { count: 's/count_a.mp3', come: 's/count_b.mp3', at: [0, 2.65, 5.25], len: 6.8 };
  const I = G.intro = { on: false, VOICE }, $ = i => document.getElementById(i), A = () => G.audio, ready = () => A() && A().ready, st = () => G.watch.store;
  const B0 = [9.4, 0, -39.6], DOOR = [8.47, 1.12, -39.5], CAN = [10.52, 1.08, -39.47], GATE = [0, 1.4, -8.6], MAN = [2.15, 1.9, -10.2], EYE = 80;
  const wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, V = (...a) => new THREE.Vector3(...a);
  let Q = null, lv = 'mid', snd = {}, booth, room, tm = [], X = {};
  const wait = s => new Promise(r => { const q = Q; tm.push([s, () => q === Q && Q && r()]); });
  const cap = (s, ms = 4200) => G.say(s, ms), go = (s, f) => { Q.st = s; Q.t = 0; f && f(); };

  const pic = u => new Promise((ok, no) => { const f = t => { t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; ok(t); }; if (G.introTex) return G.introTex(u).then(f, no); new THREE.TextureLoader().load(u, f, undefined, no); });
  const voice = () => { for (const k of ['count', 'come']) if (!snd[k]) fetch(VOICE[k]).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => A().decode(b)).then(b => { snd[k] = b; }).catch(() => { }); };

  async function dress(g) {
    const E = G.state.E, U = E.U; if (!Q) return; voice();
    const [b, a, l, t] = await Promise.all([G.Parts(E, 's/booth.json', ['booth']), pic('s/room_a.webp'), pic('s/room_b.webp'), pic('s/tv.webp')]); booth = b; if (!Q) return b.free();
    b.position.set(...B0); g.add(b); g.disp = [...(g.disp || []), b]; X = { g, door: b.p.door, can: b.p.can };
    G.rain(E, g, { hw: 8, n: 2600, lamps: () => Q && !Q.dusk ? 1 : 0 }); g.meshes.forEach(m => { if (m.name === 'asph') { m.material.defines.RAIN = 1; m.material.needsUpdate = true; } });
    room = makeRoom(E, a, l, t); room.o.visible = false; E.scene.add(room.o); g.disp.push({ free() { E.scene.remove(room.o); room.free(); } });
    const hz = k => { const w = k * Math.PI / 6; return [4.9 * Math.cos(w), -30 - 4.9 * Math.sin(w)]; }, [hx, hy] = hz(11); [X.horse] = G.dawn.cut(g, [{ b: [hx - 1.2, hx + 1.2, .48, 4.2, hy - 1.2, hy + 1.2], piv: [hx, 4.1, hy], ok: (m, x, y, z) => y < 2.9 && Math.hypot(x - hx, z - hy) < 1.15 }]);
    lamps(1); night(.80); X.can.material.uniforms.TI.value.set(.62, .50, .40);
  }
  function night(k) { const U = G.state.E.U, u = G.state.E.sky.material.uniforms; U.uDay.value.setRGB(k, k, k * 1.04); X.s0 = X.s0 || [u.a.value.clone(), u.b.value.clone()]; u.a.value.copy(X.s0[0]).multiplyScalar(k * .8); u.b.value.copy(X.s0[1]).multiplyScalar(k * .8); }
  function lamps(k) { const U = G.state.E.U, L = [[-3.1, 4.3, -2.5, .10], [3.1, 4.3, -13, .10], [DOOR[0], 1.95, -39.35, .30]], C = [[2.6 * k, 1.75 * k, .95 * k], [2.1 * k, 1.4 * k, .75 * k], [.62, .36, .15]]; L.forEach((p, i) => { U.uPL.value[i].set(...p); U.uPC.value[i].setRGB(...C[i]); }); booth.light({ pts: [[DOOR[0], 1.93, -39.38, .32, 1, .60, .28], [3.1, 4.3, -13, 3 * k, 1, .7, .4]], sun: [-.62, .62, .42, .05, .065, .09], amb: [.020, .025, .036], k: .78 }); }

  function makeRoom(E, a, l, t) {
    const T = THREE, U = E.U, o = new T.Group(), u = { a: { value: a }, l: { value: l }, tv: { value: t }, pw: { value: 0 }, on: { value: [0, 0, 0, 0, 0, 0] }, her: { value: 0 }, nz: { value: 0 }, uTime: U.uTime, uDim: U.uDim, uFC: U.uFC, uFD: U.uFD };
    const HEAD = 'varying vec3 d;varying vec2 v;varying float n;', LAMP = 'uniform vec3 uFC,uFD;float cone(vec3 q){float c=dot(q,uFD);return (smoothstep(.80,.93,c)*.55+smoothstep(.90,.985,c)*.75+smoothstep(.975,.999,c)*.35)*uFC.r;}';
    const mk = (g, vs, fs, x = {}) => { const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...u, ...x.u }, vertexShader: 'attribute float k;' + HEAD + vs, fragmentShader: 'precision highp float;' + HEAD + 'uniform sampler2D a,l,tv;uniform float pw,on[6],her,nz,uTime,uDim;' + LAMP + fs, ...x.m })); m.frustumCulled = false; o.add(m); return m; };
    mk(new T.SphereGeometry(6, 48, 32), 'void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `void main(){vec3 q=normalize(d);float lo=atan(q.x,-q.z)*57.29578,la=asin(clamp(q.y,-1.,1.))*57.29578;vec2 s=vec2(clamp(lo/250.+.5,.001,.999),clamp((la+70.)/120.,.001,.999));vec3 A=pow(texture2D(a,s).rgb,vec3(2.2))/3.,L=pow(texture2D(l,s).rgb,vec3(2.2))/3.;vec3 c=A*(vec3(.055,.070,.095)+cone(q)*vec3(1.35,1.30,1.2))+L*pw*KB;gl_FragColor=vec4(c*uDim,1.);}`.replace('KB', '1.15'), { m: { depthWrite: false } }).renderOrder = 0;
    const P = [], K = [], UV = [], IX = [], N = 8; J.scr.forEach(([x, z, y], q) => { const b = P.length / 3; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const s = i / N * 2 - 1, r = j / N * 2 - 1, e = 1 - .045 * r * r, f = 1 - .045 * s * s; P.push(x + s * .172 * e, z - J.eye[2] + r * .131 * f, -(y - J.eye[1]) + .016 * (1 - s * s) * (1 - r * r) + .006); UV.push((s + 1) / 2, (r + 1) / 2); K.push(q); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = b + j * (N + 1) + i; IX.push(n, n + 1, n + N + 1, n + 1, n + N + 2, n + N + 1); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(UV), 2)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(K), 1)); g.setIndex(IX);
    mk(g, 'void main(){d=position;v=uv;n=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}void main(){int i=int(n+.5);float w=i==0?on[0]:i==1?on[1]:i==2?on[2]:i==3?on[3]:i==4?on[4]:on[5];if(w<=0.)discard;float q=n+.5;float c=i==5&&her>.5?6.:floor(q);vec2 s=vec2((mod(c,4.)+clamp(v.x,.004,.996))/4.,1.-(floor(c/4.)+1.-clamp(v.y,.004,.996))/2.);vec3 o=pow(texture2D(tv,s).rgb,vec3(2.2));float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,.7)*vec3(.92,1.05,1.02);float z=h(floor(v*vec2(190.,140.))+floor(uTime*24.));float k=max(1.-w,i==5?nz:0.);o=mix(o*1.5,vec3(z*.17+.02),clamp(k,0.,1.));o*=.86+.14*sin(v.y*420.);o+=(z-.5)*.012;vec2 m=abs(v-.5)*2.;o*=smoothstep(1.,.93,m.x)*smoothstep(1.,.92,m.y);gl_FragColor=vec4(o*uDim*min(1.,w*3.),1.);}`, { m: { depthTest: false } }).renderOrder = 2;
    const lev = new T.Group(), part = (ge, col, y, z) => { ge.translate(0, y, z); const m = mk(ge, 'void main(){vec4 w=modelMatrix*vec4(position,1.);d=w.xyz-cameraPosition;v=vec2(0.);n=dot(normalize(mat3(modelMatrix)*normal),normalize(-d));gl_Position=projectionMatrix*viewMatrix*w;}', `uniform vec3 col;void main(){float f=abs(n);vec3 q=normalize(d);gl_FragColor=vec4(col*(.35+.65*f)*(vec3(.02,.025,.034)+cone(q)*.30+pw*vec3(.05,.058,.053))*uDim+pow(f,40.)*cone(q)*.03,1.);}`, { u: { col: { value: V(...col) } } }); lev.add(m); m.renderOrder = 3; return m; };
    for (const s of [-1, 1]) part(new T.BoxGeometry(.012, .17, .012), [.75, .50, .20], .085, s * .025); part(new T.CylinderGeometry(.015, .015, .10, 18).rotateX(Math.PI / 2), [.75, .06, .04], .175, 0); part(new T.BoxGeometry(.012, .014, .07), [.5, .48, .44], .165, 0);
    lev.position.set(J.sw[0], J.sw[2] - J.eye[2], -(J.sw[1] - J.eye[1])); o.add(lev); const R = { o, u, lev, k: 0, set(k) { R.k = k; lev.rotation.z = .55 + k * 2.05; }, free() { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); [a, l, t].forEach(x => x.dispose()); } }; R.set(0); return R;
  }
  const J = I.J = { eye: [0, .80, 1.42], sw: [1.488, 1.77, 1.50], scr: [] };
  for (const z of [1.396, .965]) for (const [i, x] of [-.588, -.028, .532].entries()) J.scr.push([x, z, 2.09]);
  const at = (x, y, z) => [x, z, EYE - (y - J.eye[1])];

  const PAPER = at(-.24, 1.89, .76), SW = at(1.49, 1.77, 1.52), BOX = at(-1.26, 1.19, .30), DRAW = at(1.0, 1.74, .60), SP = (p, act, say, x = {}) => ({ p, act, say, r: 2.6, ...x });
  const GOAL = { gate: ['走進大門', GATE], moon: ['看看大門右邊', MAN], dark: ['往裡面走，找到警衛室', DOOR], lamp: ['打開手電筒', null], walk: ['去警衛室', DOOR], count: ['', null], can: ['鎖住了，在附近找鑰匙', CAN, 1], open: ['用鑰匙打開警衛室', DOOR], bag: ['打開背包看看', null], paper: ['看看桌上的舊紙條', PAPER], power: ['把電源打開', SW] };
  const goal = () => Q && GOAL[Q.st] || ['', null];
  const spots = () => {
    const s = Q ? Q.st : '', L = []; if (!Q || Q.busy) return L;
    if (s === 'paper' || s === 'power') { L.push(SP(PAPER, '看舊紙條', '', { do: paper })); if (s === 'power') L.push(SP(SW, '拉下開關', '', { do: pull, wide: 1 })); L.push(SP(DRAW, '拉抽屜', '', { do: () => { ready() && (A().clank(.03), A().thud(.05)); cap('拉不開，好像卡住了。', 3600); } })); if (!G.more.mem().includes('rope')) L.push(SP(BOX, '看失物招領箱', '', { do: () => G.more.keep('rope') })); return L; } if (Q.still) return L;
    L.push(SP(MAN, Q.seen ? '看月亮先生' : '看一看', '月亮先生。他對每個人都笑。', { r: 2.9, wide: 1, ...(Q.seen ? {} : { do: () => { Q.seen = 1; if (Q.st === 'moon') { G.guide.end(); go('dark'); } } }) }));
    if (/walk|can|open/.test(s)) { L.push(SP(DOOR, s === 'open' ? '用鑰匙開門' : '開門', s === 'open' ? '' : '鎖住了。', { r: 2.1, wide: 1, do: s === 'open' ? enter : () => { ready() && (A().click(), A().thud(.05)); go('can'); } })); if (s !== 'open') L.push(SP(CAN, '看看鐵罐', '', { r: 2.1, wide: 1, do: key })); }
    return L;
  };
  const block = (x, z) => x > B0[0] - 2.0 && x < B0[0] + 2.0 && z < -39.32 && z > -42.8;

  async function run() {
    const b = $('ink'), p = b.firstElementChild; b.hidden = false; b.className = ''; G.hold(true); ready() && A().scene('park'); let f = 0; Q.each = () => { if ((f -= .0333) <= 0) { f = .62; Q.foot = !Q.foot; ready() && A().step('wet', 0, Q.foot); } };
    p.textContent = '星星樂園，關了很多年。'; p.className = 'on'; await wait(3); p.className = ''; await wait(.7); p.textContent = '今晚，是妳第一天來值夜班。'; p.className = 'on'; await wait(3); p.className = ''; await wait(.6); Q.each = null; b.className = 'out'; G.hold(false); go('gate'); G.guide.teach(0); await wait(1); b.hidden = true;
  }
  function dusk() {
    Q.dusk = 1; G.H.tween(.5, k => night(.80 - .42 * k)); ready() && (A().zap(.07, .18), A().click(), A().thud(.06)); lamps(0); go('lamp'); document.body.classList.add('lampon'); cap('燈壞了。打開手電筒吧。', 6500);
  }
  async function count() {
    const pl = G.state.pl; Q.cnt = 1; const back = Q.st; go('count'); G.slow = .5; ready() && A().bed(.10); await wait(1.5); G.guide.stop(); const s = Q.src = [pl.x + Math.sin(pl.yaw) * 3.2, 1.2, pl.z + Math.cos(pl.yaw) * 3.2]; Q.y0 = pl.yaw; Q.look = 0;
    const L = ['「九十八……」', '「九十九……」', '「一百。」'], T = VOICE.at; Q.v = ready() ? A().spot(snd.count, .52, .7) : null; if (!snd.count) soft(3);
    for (let i = 0; i < 3; i++) { ear(L[i]); await wait((T[i + 1] ?? VOICE.len) - T[i]); } ear(''); await wait(2); ear('「我要去找妳囉！」'); Q.v = ready() ? A().spot(snd.come, .54, .7) : null; if (!snd.come) soft(1); await wait(2.9); Q.wait = 1; for (let i = 0; i < 24 && !Q.look; i++) await wait(.25);
    ear(''); Q.src = null; Q.sway = 1; ready() && A().creak(.05, 330, 0, 1.4); await wait(.6); cap('剛剛……有小孩在數數？', 4600); await wait(1.8); G.slow = 1; ready() && A().bed(1); go(back === 'count' ? 'walk' : 'walk');
  }
  I.preload = () => ready() && voice();
  I.echo = async say => { I.preload(); const z = ms => new Promise(r => setTimeout(r, ms)), T = VOICE.at, L = ['「九十八……」', '「九十九……」', '「一百。」']; for (let i = 0; i < 20 && ready() && !(snd.count && snd.come); i++) await z(120); snd.count ? ready() && A().spot(snd.count, .52, .7) : soft(3); for (let i = 0; i < 3; i++) { say(L[i]); await z(((T[i + 1] ?? VOICE.len) - T[i]) * 1000); } say(''); await z(1300); say('「我要去找妳囉！」'); snd.come ? ready() && A().spot(snd.come, .54, .7) : soft(1); await z(2900); };
  const soft = n => { for (let i = 0; i < n; i++) for (const [k, f] of [392, 440, 370].entries()) ready() && A().tone({ f, d: .32, a: .05, p: .05, wet: 1.2 }, i * 1.9 + k * .34); };
  const ear = s => { const e = $('ear'); e.hidden = !s; e.lastElementChild.textContent = s; };
  function key() {
    if (Q.key) return; Q.key = 1; Q.busy = 1; ready() && A().clank(.04); const c = X.can; G.H.tween(.9, k => { c.rotation.z = Math.sin(k * Math.PI) * .5; }).then(() => { Q.busy = 0; }); cap('值班鑰匙，在這裡。', 4600); Q.bag = ['duty', 'pocket']; toast('duty', '值班鑰匙'); G.H.bagUI(1); go('open');
  }
  const toast = (i, n) => { const t = $('toast'); t.innerHTML = G.H.icon(i) + `<span>放進背包<b>${n}</b></span>`; t.classList.add('on'); clearTimeout(Q.tt); Q.tt = setTimeout(() => t.classList.remove('on'), 4000); ready() && [659, 988].forEach((f, k) => A().tone({ f, d: .8, p: .05, wet: .8 }, k * .13)); };
  async function enter() {
    G.hold(true); Q.busy = 1; ready() && (A().keys(), setTimeout(() => ready() && A().click(), 1500)); await wait(1.5); ready() && A().creak(.10, 330, 0, 1.3); G.H.tween(1.3, k => { X.door.rotation.y = 1.25 * k; }); await wait(.8); G.fadeTo = 0; await wait(.9);
    const pl = G.state.pl, E = G.state.E; Q.still = 1; Q.place = '警衛室'; document.body.classList.add('still'); Object.assign(pl, { x: 0, z: EYE, yaw: 0, pitch: -.12, vx: 0, vz: 0, bob: 0, y: 0 }); X.g.visible = false; X.g.rainG.visible = false; room.o.visible = true; Q.lights = E.U.uPC.value.map(c => c.clone()); E.U.uFogD.value = 0; ready() && (A().scene('guard'), A().bed(1), A().thud(.14)); G.watch.load().catch(() => { }); await wait(.5); G.fadeTo = 1; await wait(1.3);
    G.hold(false); Q.busy = 0; cap('口袋的夾層裡好像有東西。摸得到，拿不出來。', 6500); go('bag'); document.body.classList.add('bagon');
  }
  function bag() {
    G.hold(true); const inn = Q.still; G.panel(`<h2>背包</h2><ul class="bagl">${Q.bag.includes('duty') ? `<li>${G.H.icon('duty')}<span>值班鑰匙</span></li>` : ''}${inn ? `<li class="pk" role="button" tabindex="0">${G.H.icon('pocket')}<span>口袋夾層<small>摸摸看</small></span></li>` : ''}</ul>${Q.bag.length ? '' : '<p class="lead">現在是空的。</p>'}`, [['關上背包', () => { G.panel(0); G.hold(false); document.body.classList.remove('bagon'); if (Q && Q.st === 'bag') { go('paper'); G.say('', 1); } }]]);
    const p = document.querySelector('.pk'); if (p) p.onclick = () => { p.querySelector('small').textContent = '摸得到，拿不出來。'; p.classList.remove('sh'); void p.offsetWidth; p.classList.add('sh'); ready() && A().paper(.07); };
  }
  function paper(back) {
    G.hold(true); ready() && A().paper(.12); G.panel(G.watch.paper(back === true), [[back === true ? '翻回正面' : '翻到背面', () => { Q.turned = 1; paper(back !== true); }], ['放下', () => { G.panel(0); G.hold(false); cap('這個字跡，有點眼熟。', 4600); if (Q.st === 'paper') go('power'); }]]);
  }
  async function pull() {
    const pl = G.state.pl, E = G.state.E, q = Q; G.hold(true); Q.busy = 1; const H = G.H, V0 = $('view'); H.focus([pl.x, 1.42, pl.z], [SW[0], SW[1] - .02, SW[2]], 38); await wait(.5); document.body.classList.add('pull'); cap('按住，往下拖。', 8000); let k = 0, y = null, tick = 0; const add = d => { const o = k; k = Math.max(0, Math.min(1, k + d)); room.set(k * k * (3 - 2 * k)); ready() && A().power(k); if ((tick += Math.abs(k - o)) > .12) { tick = 0; ready() && A().tock(.05, .2, 1200); } };
    const dn = e => { y = e.clientY; }, mv = e => { if (y === null) return; const d = e.clientY - y; y = e.clientY; add(d / Math.max(120, innerHeight * .24)); }, up = () => { y = null; }; V0.addEventListener('pointerdown', dn); addEventListener('pointermove', mv); addEventListener('pointerup', up); H.holdKey = v => { v && add(.36); };
    while (k < .97 && q === Q) { if (y === null && k > 0 && k < .98) add(-.0045); await wait(.03); } V0.removeEventListener('pointerdown', dn); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); H.holdKey = null; document.body.classList.remove("pull"); if (q !== Q) return; add(1); G.say('', 1); ready() && (A().clank(.12), A().thud(.12)); await wait(.5); H.unfocus(); on();
  }
  I.kick = d => { };
  async function on() {
    const pl = G.state.pl, u = room.u, E = G.state.E; Q.st = 'tv'; const y0 = pl.yaw, p0 = pl.pitch; G.H.tween(1.8, k => { pl.yaw = y0 + (0 - y0) * k; pl.pitch = p0 + (-.13 - p0) * k; });
    ready() && A().zap(.04, .3); await G.H.tween(.25, k => { u.pw.value = .45 * k; }); await G.H.tween(.3, k => { u.pw.value = .45 * (1 - k) + .06; }); await wait(.35); ready() && A().zap(.03, .2); G.lamp(false); await G.H.tween(.5, k => { u.pw.value = .06 + .94 * k; }); await wait(.9); G.H.focus([pl.x, 1.42, pl.z], [0, 1.14, EYE - 1.3], E.cam.aspect < 1 ? 86 : 48);
    for (let i = 0; i < 6; i++) { if (i === 5) { u.her.value = 1; await wait(.5); } ready() && A().beep(660 + i * 55, 0, .10); const o = u.on.value; G.H.tween(.5, k => { o[i] = Math.max(.02, k); }); await wait(i === 5 ? .4 : .62); }
    ready() && A().bed(.12); G.H.focus([pl.x, 1.42, pl.z], [J.scr[5][0], J.scr[5][1], EYE - 1.29], 30); await wait(1.9); ready() && A().zap(.05, .25); await G.H.tween(.16, k => { u.nz.value = k; }); u.her.value = 0; await G.H.tween(.35, k => { u.nz.value = 1 - k; }); await wait(.5); cap('有人在那裡。', 2400); await wait(2.6); cap('她是誰？', 2400); await wait(2.5); G.fadeTo = 0; await wait(.8); done();
  }

  function tick(dt) {
    if (!Q) return; const E = G.state.E, pl = G.state.pl; Q.t += dt; for (let i = 0; i < tm.length; i++) if ((tm[i][0] -= dt) <= 0) { const f = tm.splice(i--, 1)[0][1]; f(); if (!Q) return; } Q.each && Q.each();
    if (Q.still) { const c = E.cam, lim = 125 * Math.PI / 180 - Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect) - .02; pl.yaw = Math.max(-lim, Math.min(lim, wrap(pl.yaw))); const v = c.fov * Math.PI / 360; pl.pitch = Math.max(-1.22 + v, Math.min(.87 - v, pl.pitch)); room.o.position.copy(c.position); return; }
    const s = Q.st; if (s === 'gate' && pl.z < -7.0) { G.guide.end(); go('moon'); } if (s === 'moon') { if (Q.t > .4 && !Q.tc) { Q.tc = 1; G.guide.teach(1); } if (Q.tc === 1 && !G.guide.coaching() && Math.hypot(pl.x - MAN[0], pl.z - MAN[2]) < 4) { Q.tc = 2; G.guide.teach(3); } if (pl.z < -14) { G.guide.end(); go('dark'); } }
    if (s === 'dark' && !Q.dusk && (pl.z < -13.2 || Q.t > 9)) dusk(); if (s === 'lamp' && E.flash.on) { document.body.classList.remove('lampon'); G.say('', 1); go('walk'); } if (s === 'lamp' && Q.t > 9) { Q.t = 0; cap('右下角的按鈕，可以打開手電筒。', 5200); }
    if ((s === 'walk' || s === 'lamp') && !Q.cnt && Math.hypot(pl.x, pl.z + 30) < 6.95 + 3.7) { document.body.classList.remove('lampon'); count(); }
    if (Q.src) { const b = wrap(Math.atan2(-(Q.src[0] - pl.x), -(Q.src[2] - pl.z)) - pl.yaw); $('ear').firstElementChild.style.transform = `rotate(${(-b * 57.3).toFixed(0)}deg)`; Q.v && Q.v.set(-Math.sin(b) * .8, Math.cos(b) < 0); if (Math.abs(b) < 1.0) Q.look = 1; }
    if (Q.sway) { Q.sway = Math.max(0, Q.sway - dt / 7); const w = Math.sin(Q.t * 2.1 + 1) * .085 * Q.sway; X.horse.rotation.set(w * .5, 0, w); }
    if (/walk|can|open/.test(s)) booth.p.can.position.y = booth.p.can.pv.y; if (s === 'can' && Q.t > 14 && !Q.tip) { Q.tip = 1; cap('窗台上，好像有個鐵罐。', 5200); } if (s === 'walk' && Q.cnt && Math.hypot(pl.x - DOOR[0], pl.z - DOOR[2]) < 1.9 && Q.t > 1 && !Q.tried) { Q.tried = 1; }
  }
  const clean = () => { const b = document.body.classList; b.remove('lampon', 'still', 'pull', 'bagon'); $('ink').hidden = true; $('ear').hidden = true; $('iskip').hidden = true; $('toast').classList.remove('on'); if (Q) { clearTimeout(Q.tt); Q.v && Q.v.stop(); } tm = []; Q = G.quest = null; I.on = false; G.slow = 1; G.fadeTo = 1; ready() && (A().power(0), A().bed(1)); if (G.state.E) { const U = G.state.E.U; U.uPC.value.forEach(c => c.setRGB(0, 0, 0)); G.state.E.fx.fade.value = 1; if (X.s0) { const u = G.state.E.sky.material.uniforms; u.a.value.copy(X.s0[0]); u.b.value.copy(X.s0[1]); U.uDay.value.setRGB(1, 1, 1); } } G.say('', 1); G.H.bagUI(); };
  function done(how) { if (!I.on) return; st().set('intro', 1); st().set('rain', null); G.H.reset(); G.hold(false); G.panel(0); clean(); $('fatal').hidden = true; G.leave(); G.watch.start(lv, null, how === 'skip' || how === 'fail' ? 0 : 'intro'); }
  I.start = async l => {
    lv = l; st().set('rain', 1); I.on = true; X = {}; tm = []; const q = Q = G.quest = { st: 'black', t: 0, bag: [], still: 0, step: 'wet', place: '星星樂園', goal, spots, tick, block, dress, openBag: bag, off: clean }; $('iskip').hidden = false;
    try { await G.play('park'); } catch (e) { console.warn('intro', e); if (q === Q) done('fail'); return; } if (q !== Q) return; if (!room || !G.state.E || !G.state.cur) return done('fail'); $('iskip').hidden = false; run();
  };
  I.bind = () => { $('iskip').onclick = () => done('skip'); }; I.bind(); I.setLv = l => { lv = l; }; I.dbg = { get Q() { return Q; }, get X() { return X; }, get room() { return room; }, done, count, enter, on, go, lamps };
})();
