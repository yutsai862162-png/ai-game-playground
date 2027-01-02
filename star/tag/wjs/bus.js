window.G = window.G || {};
(() => {
  const B = G.bus = {}, $ = i => document.getElementById(i), A = () => G.audio, rd = () => A() && A().ready, D = () => G.dawn, S = () => D().state(), H = () => G.H, P = () => G.state.pl, sleep = ms => new Promise(r => setTimeout(r, ms));
  const EZ = 80, R2 = 180 / Math.PI, w180 = a => ((a + 180) % 360 + 360) % 360 - 180, wrap = a => w180(a * R2) / R2, few = () => false , soft = () => S().lv === 'soft' || G.scare.meek();
  const K = {"wheel":[-35.2,-21],"open":[-212.0,-148.0,-50,32],"kg":0.022,"seat":[-92.048,-33.792,-67.32,-23.008,0.000244,0.450903,0.3125,0.548533],"b5":[151.91,165.55,-36.969,-4.149,0.315186,0.527652,0.084473,0.471783],"a5":[152.073,165.691,-36.793,-4.121,0.4021,0.52991,0.084473,0.469526],"b4":[-163.082,-149.563,-36.294,-4.158,0.489014,0.536682,0.083984,0.462754],"a4":[-163.082,-149.641,-36.219,-4.121,0.575439,0.53781,0.083496,0.461625],"a6":[139.199,157.431,-42,-5.861,0.661377,0.551354,0.097656,0.448081],"b6":[139.199,157.564,-42,-5.956,0.761475,0.553612,0.098145,0.445824],"a2":[-166.355,-157.02,-29.415,-3.08,0.862061,0.55474,0.067871,0.444695],"b2":[-166.355,-157.02,-29.415,-3.093,0.000244,0.000564,0.067871,0.444695],"b3":[158.727,169.32,-29.158,-3.099,0.070557,0.005079,0.077148,0.440181],"a3":[158.839,169.438,-29.022,-3.077,0.150146,0.007336,0.077148,0.437923],"a1":[163.218,171.192,-24.24,-2.364,0.229736,0.076185,0.058105,0.369074],"b1":[163.222,171.209,-24.24,-2.359,0.290283,0.076185,0.058105,0.369074],"b0":[-169.842,-161.22,-23.723,-2.555,0.35083,0.087472,0.0625,0.357788],"a0":[-169.893,-161.27,-23.665,-2.543,0.415771,0.0886,0.0625,0.356659],"mirror":[-15.925,2.197,6.346,14.663,0.480713,0.305305,0.132324,0.139955],"star":[155,172,-24,-8]} ;
  const NAMES = [['', '小滿', '?'], ['建國', '', '雅惠'], ['家豪', '', '美玲'], ['志明', '', '淑芬']], CELL = [[3, 0], [3, 2], [2, 0], [2, 2], [1, 0], [1, 2], [0, 2]];
  const STAR = '<svg class="st" viewBox="0 0 24 24"><path d="M12 3.2l2.5 6 6.3.5-4.8 4.2 1.5 6.3L12 16.8l-5.5 3.4L8 13.9 3.2 9.7l6.3-.5z"/></svg>', TICK = '<svg class="tk2" viewBox="0 0 32 26"><path d="M4 14l8 8L28 3"/></svg>';
  let X = null, Q = null, tm = [], room = null, snd = {}, T0 = null;
  const wait = s => new Promise(r => { const q = Q; tm.push([s, () => q === Q && Q && r()]); });
  const cap = (s, ms = 4200) => G.say(s, ms), go = s => { Q.st = s; Q.t = 0; };

  const FZ = -37.5, SIDE = [1.32, -19.6];
  B.dress = async (g, x, add, decal) => {
    X = null; const E = G.state.E, st = S(), q = { g, x, on: 0, un: 0, t: 0 }; if (st.bus) return; X = q; const f = few();
    const make = async () => {
      const o = await G.Parts(E, 's/bus.json', ['bus']); if (X !== q || !D().on) return o.free(); q.o = o; o.visible = false; o.light(G.LIT.street.day); o.light({ k: f ? 1.05 : 1.15 }); add({ rm: () => { g.remove(o); o.free(); if (X === q) X = null; } }); g.add(o); q.at = f ? SIDE : [0, FZ]; o.position.set(q.at[0], 0, q.at[1]);
      q.sh = G.shade(g, q.at[0], .012, q.at[1] - 3.65, 2.75, 7.7, .8); q.sh.visible = false; add({ rm: () => { g.remove(q.sh); q.sh.geometry.dispose(); q.sh.material.dispose(); } });
      if (f) { windows(q, decal, add); show(q); } else lights(q, add);
    };
    q.ready = make().catch(e => { console.warn('bus', e); q.no = 1; }); if (f) await q.ready; else textures();
  };
  const show = q => { q.on = 1; q.o.visible = q.sh.visible = true; if (q.lt) { q.lt.visible = true; const U = G.state.E.U; [-.82, .82].forEach((dx, i) => { U.uPL.value[i].set(dx, .85, FZ + 1.5, .5); U.uPC.value[i].setRGB(1.25, .98, .62); }); } };
  const lights = (q, add) => { const T = THREE, U = G.state.E.U, L = q.lt = new T.Group(), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uDim: U.uDim, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uDim,k;void main(){float r=length(u);float a=exp(-r*r*70.)*3.2+exp(-r*4.6)*.42*smoothstep(1.,.5,r);gl_FragColor=vec4(vec3(1.,.80,.50)*a*uDim*k,1.);}' }), ge = new T.PlaneGeometry(1.9, 1.9); for (const s of [-1, 1]) { const a = new T.Mesh(ge, m); a.position.set(s * .80, .87, .16); a.userData.noref = true; a.renderOrder = 6; L.add(a); } L.visible = false; q.o.add(L); q.lm = m; add({ rm: () => { ge.dispose(); m.dispose(); } }); };
  const windows = (q, decal, add) => { WIN.forEach(([s, a, b], i) => { const w = b - a - .10, h = .70, m = decal(w, h, 256, (c, W, Hh) => { const g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, 'rgba(196,160,104,.80)'); g.addColorStop(.6, 'rgba(120,96,64,.86)'); g.addColorStop(1, 'rgba(46,40,34,.92)'); c.fillStyle = g; c.beginPath(); c.roundRect ? c.roundRect(4, 4, W - 8, Hh - 8, 22) : c.rect(4, 4, W - 8, Hh - 8); c.fill(); c.clip(); { const v = c.createRadialGradient(W * .5, Hh * .3, Hh * .1, W * .5, Hh * .4, W * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,9,12,.72)'); c.fillStyle = v; c.fillRect(0, 0, W, Hh); } if (i === EMPTY) return; const k = (i * 37 % 11 - 5) / 60, cx = W * (.48 + k), cy = Hh * (.50 + (i % 3) * .035), r = Hh * .165; c.shadowColor = 'rgba(10,12,16,.9)'; c.shadowBlur = 16; c.fillStyle = 'rgba(16,17,21,.95)'; c.beginPath(); c.ellipse(cx, cy, r * .86, r * 1.06, 0, 0, 7); c.fill(); if (i % 2) { c.beginPath(); c.moveTo(cx - r * .98, cy - r * .3); c.quadraticCurveTo(cx - r * 1.15, cy + r * 1.4, cx - r * .72, cy + r * 1.75); c.lineTo(cx + r * .72, cy + r * 1.75); c.quadraticCurveTo(cx + r * 1.15, cy + r * 1.4, cx + r * .98, cy - r * .3); c.fill(); } c.beginPath(); c.moveTo(cx - r * 1.75, Hh); c.quadraticCurveTo(cx - r * 1.7, cy + r * 1.75, cx - r * .4, cy + r * 1.45); c.lineTo(cx + r * .4, cy + r * 1.45); c.quadraticCurveTo(cx + r * 1.7, cy + r * 1.75, cx + r * 1.75, Hh); c.fill(); }, .26); m.position.set(s * (HW + .013), 1.60, -(a + b) / 2); m.rotation.y = s * Math.PI / 2; q.o.add(m); add({ rm: () => m.rm() }); }); };
  const HW = 1.17, WIN = [[-1, .46, 1.58], [-1, 2.56, 3.56], [-1, 3.66, 4.66], [-1, 4.76, 5.76], [-1, 5.86, 6.86], [1, .46, 1.4], [1, 1.52, 2.46], [1, 2.56, 3.56], [1, 3.66, 4.66], [1, 4.76, 5.76], [1, 5.86, 6.86]], EMPTY = 2, DOOR = [-1.2, 1.35, FZ - 2.04];
  B.block = (x, z) => { const q = X; if (!q || !q.on) return false; if (few()) return Math.abs(x - q.at[0]) < 1.46 && z < q.at[1] + .42 && z > q.at[1] - 7.65; return z < FZ + .34 && x > -1.44 || z < FZ - 2.75; };
  B.waiting = () => !!X && !X.no && !few() && !S().bus;
  B.blocked = () => B.waiting() && X.on;
  const inView = (x, z, m) => G.scare.dbg.view(x, z, m);
  B.tick = dt => {
    const q = X, s = S(), p = P(); if (!q || q.no || few() || !s.a || !q.o || G.quest || G.held()) return; q.t += dt;
    if (q.on) { const d = Math.hypot(p.x, p.z - FZ); if (rd()) { const v = Math.max(0, 1 - d / 26); A().engine(v * v * .8); } q.lm.uniforms.k.value = 1 + .05 * Math.sin(q.t * 23) * Math.sin(q.t * 3.1); if (!q.say && inView(0, FZ, .8)) { q.say = 1; rd() && A().thud(.05); cap(s.fml2 ? '遊覽車還在那裡。' : '路中間，多了一台舊遊覽車。', 4600); q.st = q.t; } if (q.say && !q.sg && q.t - q.st > 4.8 && d < 9 && inView(0, FZ, .8)) { q.sg = 1; cap('車頭的牌子寫著「六年零班」。駕駛座沒有人。', 4600); } return; }
    const see = inView(0, FZ, 1.15) || p.z < FZ + 6; const met = s.s2 || q.x.eh && q.x.eh.seen; if (met && !see) { if ((q.un += dt) > .15) show(q); return; } q.un = 0;
    if ((s.s2 && (q.lk = (q.lk || 0) + dt) > 3.5 || p.z < -31.5) && !q.bk) { q.bk = 1; G.fadeTo = 0; setTimeout(() => { if (X !== q) return; if (p.z < -31) { p.z = -30.5; p.x = Math.max(-1.6, Math.min(1.6, p.x)); p.vx = p.vz = 0; } show(q); G.fadeTo = 1; }, 420); }
  };
  const front = () => P().z > FZ + .2;
  B.goal = () => ['路被遊覽車擋住了，走過去上車', front() ? [0, 1.5, FZ + .2] : [DOOR[0] - .5, 1.35, DOOR[2]]];
  B.spots = L => {
    const q = X, SP = (p, act, say, x = {}) => ({ p, act, say, r: 2.3, wide: 1, ...x }); if (!q || !q.on) return L;
    if (few()) { const [x, z] = q.at; L.push(SP([x - 1.2, 1.35, z - 2.04], '拉車門', '', { r: 2.6, do: shut }), SP([x - 1.2, 1.6, z - 5.0], '看車窗', '每個窗戶裡，都有一個小孩的影子。只有一格是空的。', { r: 2.2 }), SP([x - .1, 1.95, z + .1], '看車頭的牌子', '牌子上寫著「六年零班」。駕駛座沒有人。', { r: 2.4 })); return L; }
    const i = L.findIndex(o => o.go === 'park'); if (i >= 0) L.splice(i, 1); L.push(SP(front() ? [Math.max(-.9, Math.min(.9, P().x)), 1.5, FZ + .1] : [DOOR[0], DOOR[1], Math.max(DOOR[2] - .4, Math.min(DOOR[2] + 1, P().z))], '上車', '', { r: 4, any: 1, do: board })); return L;
  };

  const pic = (u, rep) => new Promise((ok, no) => { const f = t => { t.colorSpace = THREE.NoColorSpace; t.wrapS = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; ok(t); }; if (G.introTex) return G.introTex(u).then(f, no); new THREE.TextureLoader().load(u, f, undefined, no); });
  const textures = () => { if (!T0) T0 = Promise.all([['bus_a', 1], ['bus_b', 1], ['bus_k'], ['bus_o']].map(([n, r]) => pic(`s/${n}.webp`, r))).catch(e => { T0 = null; throw e; }); T0.catch(() => { }); if (rd()) for (const k of ['you', 'yw0', 'yw1', 'yw2']) if (!snd[k]) fetch(`s/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => A().decode(b)).then(b => { snd[k] = b; }).catch(() => { }); const im = $('gwin'); if (!im.getAttribute('src')) im.setAttribute('src', 's/bus_g.webp'); return T0; };

  function makeRoom(E, [a, b, k, o]) {
    const T = THREE, U = E.U, g = new T.Group(), V3 = (...v) => new T.Vector3(...v), u = { a: { value: a }, b: { value: b }, k: { value: k }, o: { value: o }, L: { value: V3(1, 1, 1) }, Y: { value: 1 }, uDim: U.uDim, uFC: U.uFC, uFD: U.uFD, uTime: U.uTime };
    const VS = 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', FS = `precision highp float;varying vec3 d;uniform sampler2D a,b,k,o;uniform vec3 L,uFC,uFD;uniform float Y,uDim,uTime,op;uniform vec4 W,A;
float cone(vec3 q){float c=dot(q,uFD);return (smoothstep(.80,.93,c)*.55+smoothstep(.90,.985,c)*.75+smoothstep(.975,.999,c)*.35)*uFC.r;}
vec3 base(vec3 q,vec2 g){vec2 s=vec2(g.x/360.+.5,clamp((g.y+65.)/115.,.001,.999));vec3 A0=pow(texture2D(a,s).rgb,vec3(2.2))/3.,B0=pow(texture2D(b,s).rgb,vec3(2.2))/3.;float w=dot(B0,L);vec3 hu=mix(vec3(1.),clamp(A0/max(dot(A0,vec3(.3,.55,.15)),.0015)*vec3(1.08,1.,.9),0.,2.4),.8);vec3 e=A0*(Y+cone(q)*2.5)*vec3(.40,.44,.50)+w*hu*vec3(.84,.60,.36)*.62;float y=dot(e,vec3(.33));return e*.86*(1.+.45*smoothstep(.08,.0,y));}
vec2 at(vec2 g){float x=mod(g.x-W.x+540.,360.)-180.;if(x<-90.)x+=360.;return vec2(x/(W.y-W.x),(g.y-W.z)/(W.w-W.z));}
void main(){vec3 q=normalize(d);vec2 g=vec2(atan(q.x,-q.z),asin(clamp(q.y,-1.,1.)))*57.29578;`;
    const mk = (ge, main, x = {}, ro = 0) => { const m = new T.Mesh(ge, new T.ShaderMaterial({ side: T.DoubleSide, transparent: ro > 1, depthTest: false, depthWrite: false, uniforms: { ...u, op: { value: 1 }, W: { value: new T.Vector4() }, A: { value: new T.Vector4(0, 0, 1, 1) }, ...x }, vertexShader: VS, fragmentShader: FS + main + '}' })); m.frustumCulled = false; m.renderOrder = ro; g.add(m); return m; };
    mk(new T.SphereGeometry(6, 48, 32), 'gl_FragColor=vec4(base(q,g)*uDim,1.);');
    const patch = ([l0, l1, b0, b1, x, y, w, h], main, ro) => { const N = 14, P = [], I = [], f = Math.PI / 180; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const l = (l0 + (l1 - l0) * i / N) * f, p = (b0 + (b1 - b0) * j / N) * f; P.push(5 * Math.sin(l) * Math.cos(p), 5 * Math.sin(p), -5 * Math.cos(l) * Math.cos(p)); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * (N + 1) + i; I.push(n, n + 1, n + N + 2, n, n + N + 2, n + N + 1); } const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); ge.setIndex(I); const m = mk(ge, main, {}, ro); m.material.uniforms.W.value.set(l0, l1, b0, b1); m.material.uniforms.A.value.set(x, y, w, h); m.visible = false; m.set = v => { m.material.uniforms.op.value = v; m.visible = v > .002; }; return m; };
    const AT = 'vec2 s=at(g);if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)discard;', R = { o: g, u, kids: [] };
    const KID = AT + 'vec4 c=texture2D(k,A.xy+s*A.zw);vec3 e=pow(c.rgb,vec3(2.2))*KGAIN;gl_FragColor=vec4(e*(Y*.42+dot(L,vec3(.06)))*uDim,c.a*op);'.replace('KGAIN', (K.kg || .1).toFixed(4));
    for (let i = 0; i < 7; i++) R.kids.push([patch(K['a' + i], KID, 10 + i), patch(K['b' + i], KID, 10 + i)]);
    R.mir = patch(K.mirror, AT + 'vec4 c=texture2D(k,A.xy+s*A.zw);gl_FragColor=vec4(pow(c.rgb,vec3(2.2))/3.*uDim*.52*(.4+.6*Y),c.a*op*smoothstep(.07,.16,s.x)*smoothstep(.93,.84,s.x)*smoothstep(.14,.27,s.y)*smoothstep(.86,.73,s.y));', 8);
    R.seat = patch(K.seat, AT + 'float m=texture2D(k,A.xy+s*A.zw).a;gl_FragColor=vec4(base(q,g)*uDim,m*op);', 9);
    R.door = patch(K.open, AT + 'vec3 e=pow(texture2D(o,s).rgb,vec3(2.2))/1.5*vec3(.46,.49,.54);vec2 f=smoothstep(vec2(0.),vec2(.10),s)*smoothstep(vec2(1.),vec2(.90),s);gl_FragColor=vec4(e*uDim,f.x*f.y*op);', 7);
    R.free = () => { g.traverse(m => { if (m.isMesh && m.material.uniforms && m.material.uniforms.W) { m.geometry.dispose(); m.material.dispose(); } }); [a, b, k, o].forEach(t => t.dispose()); T0 = null; }; return R;
  }
  const dir = (lon, lat, r = 3) => { const a = lon / R2, b = lat / R2; return [r * Math.sin(a) * Math.cos(b), 1.42 + r * Math.sin(b), EZ - r * Math.cos(a) * Math.cos(b)]; };
  const mid = p => [(p[0] + p[1]) / 2, (p[2] + p[3]) / 2];
  const hfov = () => { const c = G.state.E.cam; return Math.atan(Math.tan(c.fov / 2 / R2) * c.aspect) * R2; };
  const seen = (l0, l1, m = 0) => Math.abs(w180((l0 + l1) / 2 + P().yaw * R2)) < hfov() + (l1 - l0) / 2 + m;
  const pan = lon => Math.sin((lon + P().yaw * R2) / R2) * .85;
  const look = (lon, lat, fov = 60) => { const p = P(); H().focus([p.x, 1.42, p.z], dir(lon, lat), G.state.E.cam.aspect < 1 ? Math.min(92, fov * 1.36) : fov); p.yaw = -lon / R2; p.pitch = lat / R2 * .6; };
  const ear = (s, lon) => { const e = $('ear'); e.hidden = !s; if (s) { e.lastElementChild.textContent = s; Q.el = lon; Q.et = 2.6; } };

  const shut = async () => { const q = X; rd() && A().clank(.05); cap(`車門鎖著。小滿的字條，妳只記到 ${S().n || 0} 張，要 ${G.rules.need} 張車才會開門。`, 5200); await sleep(5300); if (X === q && D().on && !G.held()) cap('旁邊走得過去，先去樂園。', 3600); };

  const board = () => board0().catch(e => { console.warn('bus', e); if (D().on && S() && S().k === 'street') { try { leave(); } catch { G.hold(false); G.fadeTo = 1; } } });
  async function board0() {
    const q = X, s = S(), p = P(), o = q.o; G.hold(true); if (p.z > FZ + .2) { H().focus([-2.35, 1.5, FZ + .9], [-1.2, 1.4, DOOR[2]], 62); await sleep(900); if (X !== q || !D().on) return; } H().focus([-2.42, 1.55, DOOR[2] + .35], [-1.1, 1.35, DOOR[2]], 62); rd() && (A().burst({ f: 2600, q: .7, a: .02, d: .7, p: .10, wet: .3 }), A().creak(.07, 300, 0, .9)); await sleep(500); await H().tween(1.1, k => { o.p.dr0.rotation.y = -1.25 * k; o.p.dr1.rotation.y = 1.25 * k; }); if (X !== q || !D().on) return; await sleep(500); G.fadeTo = 0;
    let T = null; try { T = await Promise.race([textures(), new Promise((_, n) => setTimeout(() => n(new Error('慢')), 15000))]); } catch (e) { console.warn('bus', e); } await sleep(700); if (X !== q || !D().on) return; if (!T || !K.a0) return void leave(1);
    const E = G.state.E; Q = G.quest = { st: 'in', t: 0, bag: [], still: 1, step: 'tile', place: '遊覽車', goal, spots, tick, off: clean, n: 0, k: 0, un: 0, done: {} }; tm = []; room = makeRoom(E, T); Q.fog = E.U.uFogD.value; Q.lights = E.U.uPC.value.map(c => c.clone()); E.U.uPC.value.forEach(c => c.setRGB(0, 0, 0)); E.U.uFogD.value = 0; q.g.visible = false; if (q.g.rainG) q.g.rainG.visible = false; E.scene.add(room.o); document.body.classList.add('still'); H().reset(); G.hold(true); Object.assign(p, { x: 0, z: EZ, yaw: .32, pitch: -.12, vx: 0, vz: 0, bob: 0, y: 0 }); if (E.flash.on) G.lamp(false);
    if (rd()) { A().scene(null); A().engine(.55); A().thud(.16); A().burst({ f: 2400, q: .7, a: .02, d: .5, p: .08, wet: .3 }); } moonIn(); mini(); H().bagUI(); await wait(.5); G.fadeTo = 1; await wait(1.1); G.hold(false); cap('前門，自己關上了。', 3600); go('list'); await wait(3.8); if (Q.st === 'list') cap('方向盤上，夾著一張紙。', 4200);
  }
  const moonIn = async () => { const q = Q; try { const m = X.x.fm || await G.Moon(G.state.E); if (q !== Q) return; if (!X.x.fm) q.own = m; q.m = m; m.visible = false; m.base.visible = false; m.position.set(-.66, MY - 1.42, -.40); m.rotation.set(0, Math.PI, 0); m.head.rotation.set(0, 0, 0); m.scale.setScalar(1); room.o.add(m); m.traverse(k => { if (k.isMesh) k.renderOrder = 1; }); m.light({ pts: [[-.2, 1.9, EZ + .6, .34, 1, .74, .44], [-1.3, 1.5, EZ - 1.2, .30, .55, .66, .85], [.3, 1.1, EZ - .1, .02, .8, .8, 1], [0, -50, 0, 0, 0, 0, 0]], sun: [0, .3, -1, .05, .06, .08], amb: [.026, .027, .034], k: .55 }); } catch (e) { console.warn(e); } }, MY = -.50;

  const cell = (r, c, big) => { const n = NAMES[r][c], i = CELL.findIndex(e => e[0] === r && e[1] === c), me = n === '小滿', on = Q && (me ? Q.own8 : i >= 0 && Q.done[i]); return n ? `<li class="${me ? 'me' : ''}${on ? ' on' : ''}" data-i="${i}">${big ? n === '?' ? '<b class="bl" aria-label="看不清楚"></b>' : `<b>${n}</b>` : me ? STAR : ''}${on ? TICK : ''}</li>` : '<li class="no"></li>'; };
  const sheet = big => `<div class="bl0${big ? ' big' : ''}"><h4>${big ? '六年零班　座位表' : ''}<small>車頭</small></h4><ul>${NAMES.map((r, i) => r.map((_, c) => cell(i, c, big)).join('')).join('')}</ul></div>`;
  const mini = () => { const e = $('blist'); e.hidden = !Q || !Q.got; if (!e.hidden) e.innerHTML = sheet(0); };
  const list = () => {
    G.hold(true); rd() && A().paper(.12); const first = !Q.got; G.panel(sheet(1) + `<p class="lead">${first ? '八個位子，八個名字。有一個被水暈開，看不清楚。' : Q.st === 'pick' ? '名單上有八個勾。' : '坐好的人，後面會有勾。'}</p>`, [['放下', async () => { G.panel(0); G.hold(false); if (!first) return; Q.got = 1; mini(); go('tell'); rd() && A().roll(); await wait(.7); cap('林老師：「開車以前，先數人頭。」', 5200); await wait(2.4); go('count'); help(); }]]); document.querySelector('#mpanel .sheet').classList.add('bs');
  };

  const KA = i => K['a' + i], KM = i => mid(KA(i));
  const sit = i => { room.kids[i][0].set(1); Q.n = i + 1; Q.un = 0; const l = KM(i)[0]; if (rd()) { A().creak(.17, 420, pan(l), .55); A().thud(.05, pan(l)); } ear('「嘰。」', l); };
  const whisper = i => { const l = KM(i)[0], b = snd['yw' + i % 3]; if (!rd()) return; if (b) { const v = A().spot(b, .55, .35); v && v.set(pan(l) * .8, false); } else A().burst({ f: 1500, q: .8, a: .05, d: .3, p: .08, wet: .4, pan: pan(l) }); };
  const count = i => { if (Q.done[i]) return; Q.done[i] = 1; Q.k++; whisper(i); ear('', 0); cap('「有。」', 1900); setTimeout(() => rd() && Q && A().chalk(.022), 420); mini(); Q.hp && Q.hp.ease(); if (Q.k === 1) setTimeout(() => Q && Q.k === 1 && cap('名單上，多了一個勾。', 3000), 2000); if (Q.k === 7) seven(); };
  function counting(dt) {
    if (Q.n < 7) { const p = KA(Q.n); if (seen(p[0], p[1], 2)) Q.un = 0; else Q.un += dt; const d = Q.n - Q.k; if (Q.un > (Q.n ? d ? 2.2 : 1.0 : 1.4) && d < (Q.n >= 4 ? 2 : 1)) sit(Q.n); }
    if (Q.k >= 4 && !G.scare.meek() && !Q.mir && !seen(K.mirror[0], K.mirror[1], 1)) { Q.mir = 1; room.mir.set(1); }
    if (Q.mir === 1 && Q.st === 'count' && Math.abs(w180(mid(K.mirror)[0] + P().yaw * R2)) < Math.min(34, hfov() * .8) && (Q.ml = (Q.ml || 0) + dt) > .5) { Q.mir = 2; cap('後照鏡裡，有一張圓圓的臉。', 4200); if (rd()) { A().tone({ f: 92, f2: 61, d: 2.2, a: .05, p: .16, wet: .8 }); A().creak(.04, 250, -.1, 1); } }
    if (Q.n && !Q.k && !Q.s1 && seen(KA(0)[0], KA(0)[1], -8)) { Q.s1 = 1; cap('多坐了一個小孩。臉朝著窗外。', 4200); }
  }
  const help = () => { Q.hp && Q.hp.off(); Q.hp = G.more.helper(() => cap('他們只在妳沒看的時候坐下來。', 6000), () => cap('先看前面，聽到「嘰」一聲，再回頭點他。', 7000), async () => { const q = Q; while (Q === q && Q.st === 'count' && Q.k < 7) { if (Q.n <= Q.k) sit(Q.n); await wait(.5); if (todo() >= 0) count(todo()); await wait(.7); } }); };

  async function seven() {
    Q.hp && Q.hp.off(); go('seven'); await wait(2.4); cap('七個都坐好了。只有小滿的位子是空的。', 5000); if (!seen(...K.star.slice(0, 2), -6)) { G.hold(true); look(...mid(K.star), 56); await wait(3.4); H().unfocus(); G.hold(false); } else await wait(3.6);
    rd() && A().roll(); await wait(.5); cap('林老師：「小滿？」', 3200); await wait(1.4); rd() && A().engine(.12, 1.2); await wait(2.4);
    if (rd()) snd.you ? A().spot(snd.you, .62, .4) : A().tone({ f: 330, f2: 300, d: .5, a: .04, p: .09, wet: .7 }); cap('「有。」', 2600); await wait(3); cap('我沒有說話。', 2600); await wait(3); cap('可是，那是我的聲音。', 3600); rd() && A().engine(.55, 1.5); await wait(2.2); Q.own8 = 1; mini(); $('blist').classList.add('hot'); rd() && A().chalk(.05); await wait(1.6); cap('小滿的名字後面，自己多了一個勾。', 4600); await wait(3.2); $('blist').classList.remove('hot'); go('pick'); pick();
  }

  const pickHelp = () => { Q.hp && Q.hp.off(); Q.hp = G.more.helper(() => cap('數數看，車上到底有幾個人？', 6000), () => cap('名單上八個勾，車上只有七個人。小滿還沒上車。', 7000), () => { G.panel(0); G.hold(false); erased(); }); };
  function pick() {
    if (!Q || Q.st !== 'pick') return; if (!Q.ph) { Q.ph = 1; pickHelp(); } G.hold(true); rd() && A().paper(.08); G.panel(sheet(1) + '<p class="lead">名單上有八個勾。</p>', [['開車', () => { G.panel(0); drive(); }], ['擦掉這個勾', rub], ['先回頭看看車上', () => { G.panel(0); G.hold(false); cap('看完了，再點左下角的名單。', 5200); }]]); const s = document.querySelector('#mpanel .sheet'); s.classList.add('bs', 'pk2'); s.querySelector('.me').classList.add('hot'); s.querySelector('.wide.main').classList.remove('main');
  }
  async function drive() {
    const u = room.u, m = Q.m, jump = !soft() && !Q.jd; Q.busy = 1; G.hold(true); Q.st = 'drive'; look(180, -8, 70); rd() && A().engine(1, .8); await wait(1.0); const L = u.L.value;
    for (const k of ['z', 'y', 'x']) { rd() && (A().click(), A().clank(.05), A().burst({ f: 120, q: 1, a: .004, d: .3, p: .18, wet: .8 })); await H().tween(.5, v => { L[k] = 1 - v; u.Y.value -= 0; }); if (k === 'y') look(DRV[0], DRV[1], 60); await wait(.45); } await H().tween(.8, v => { u.Y.value = 1 - .45 * v; });
    if (!soft() && m) { const a = -.55; m.visible = true; m.head.rotation.y = 0; room.seat.set(1); rd() && A().engine(.1, .6); await wait(1.5); for (const y of [-.45, -.95, -1.45, -1.98]) { const y0 = m.head.rotation.y; await H().tween(.16, v => { m.head.rotation.y = y0 + (y - y0) * v; }, v => v); if (rd()) { A().tock(.15, a, 760); A().creak(.04, 300, a, .3); } await wait(.42); } cap('「都到齊囉。」', 2600); await wait(1.7); if (jump) { Q.jd = 1; await G.scare.jump(() => { hide(); }, '「都到齊囉。」'); } else { G.fadeTo = 0; await wait(.8); hide(); G.fadeTo = 1; } } else { cap('燈一盞一盞，都熄了。', 3200); await wait(2.6); hide(); }
    function hide() { if (!Q) return; if (m) { m.visible = false; m.head.rotation.y = 0; } room.seat.set(0); L.set(1, 1, 1); u.Y.value = 1; rd() && A().engine(.55, 1); }
    if (!Q) return; H().unfocus(); Q.busy = 0; Q.st = 'pick'; cap('燈又亮了。', 2200); await wait(1.6); if (Q.st === 'pick') { pick(); const l = document.querySelector('#mpanel .lead'); if (l) l.textContent = '名單上有八個勾。車上，真的有八個人嗎？'; }
  }
  function rub() {
    G.panel('<div class="rubx"><b>小滿</b>' + TICK + '</div><p class="lead">用手指，在勾上面來回擦。</p>', [['先不要擦', pick]]); document.querySelector('#mpanel .sheet').classList.add('bs'); const e = document.querySelector('.rubx'), t = e.querySelector('svg'); let k = 0, x = null, y = 0, tk = 0; const add = d => { if (k >= 1) return; k = Math.min(1, k + d); t.style.opacity = 1 - k * .94; t.style.filter = `blur(${(k * 2.6).toFixed(1)}px)`; if ((tk += d) > .09) { tk = 0; rd() && A().burst({ f: 2100, q: .8, a: .02, d: .13, p: .07, wet: .1 }); } if (k >= 1) { t.style.opacity = 0; setTimeout(() => { if (Q && Q.st === 'pick') { G.panel(0); erased(); } }, 650); } };
    e.onpointerdown = v => { v.preventDefault(); x = v.clientX; y = v.clientY; try { e.setPointerCapture(v.pointerId); } catch { } add(.03); }; e.onpointermove = v => { if (x === null) return; const d = Math.hypot(v.clientX - x, v.clientY - y); x = v.clientX; y = v.clientY; add(Math.min(.09, d / 900)); }; e.onpointerup = e.onpointercancel = () => { x = null; }; Q.rub = add;
  }
  async function erased() {
    if (!Q || Q.st === 'turn') return; Q.hp && Q.hp.off(); Q.st = 'turn'; Q.own8 = 0; mini(); G.hold(true); look(...mid(K.star), 66); rd() && A().engine(.12, .6); await wait(1.5);
    if (rd()) for (let i = 0; i < 7; i++) setTimeout(() => rd() && A().creak(.055, 300 + i * 30, pan(KM(i)[0]), .4), i * 28); await H().tween(.34, v => room.kids.forEach(([a, b]) => { b.set(Math.min(1, v * 2)); a.set(Math.min(1, 2 - v * 2)); })); if (rd()) A().tone({ f: 98, f2: 73, d: 2.4, a: .03, p: .13, wet: .9 }); await wait(1.3); cap('七個影子，一起看著小滿的空位。', 4600); await wait(4.2);
    const [a, b] = room.kids[6]; rd() && A().creak(.05, 340, .2, .5); await H().tween(.5, v => { a.set(Math.min(1, v * 2)); b.set(Math.min(1, 2 - v * 2)); }); rd() && A().engine(.5, 2); H().unfocus(); G.hold(false); cap('小滿隔壁的那個，又轉回去看窗外。', 5000); go('glass');
  }

  async function glass() {
    const e = $('gview'), c = $('gfog'), x = c.getContext('2d'), p = e.querySelector('p'), b = e.querySelector('button'), q = Q; G.hold(true); G.fadeTo = 0; await wait(.6); e.hidden = false; void e.offsetWidth; e.classList.add('on'); Q.busy = 1; const W = c.width = Math.round(innerWidth * .75), Hh = c.height = Math.round(innerHeight * .75); b.hidden = true; p.textContent = '按住玻璃，哈一口氣。'; p.className = 'on'; let id = null, px = 0, py = 0, k = 0, done = 0, br = null; G.fadeTo = 1;
    const paint = r => { const f = done ? 1 : k; x.clearRect(0, 0, W, Hh); if (f <= 0) return; const cx = px * .75, cy = py * .75, R = Math.min(W * .62, Hh * 1.15) * (.25 + .75 * f); const gr = x.createRadialGradient(cx, cy, R * .12, cx, cy, R); gr.addColorStop(0, `rgba(196,205,210,${.86 * f})`); gr.addColorStop(.62, `rgba(186,196,203,${.62 * f})`); gr.addColorStop(1, 'rgba(180,190,198,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh); if (!done || !r) return; const s = '小滿還沒上車', fs = Math.min(W * .118, Hh * .26); x.globalCompositeOperation = 'destination-out'; x.font = `${fs}px siu,"LXGW WenKai TC",serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = fs * .035; x.lineJoin = 'round'; for (let i = 0; i < s.length; i++) { const a = Math.max(0, Math.min(1, r - i)); if (!a) continue; const X0 = W / 2 + (i - 2.5) * fs * 1.12, Y0 = Hh * .46 + Math.sin(i * 2.1) * fs * .07; x.save(); x.beginPath(); x.rect(X0 - fs * .6, Y0 - fs * .7, fs * 1.2 * a, fs * 1.4); x.clip(); x.fillStyle = x.strokeStyle = 'rgba(0,0,0,.93)'; x.fillText(s[i], X0, Y0); x.strokeText(s[i], X0, Y0); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(14,19,27,.62)'; x.fillText(s[i], X0, Y0); x.globalCompositeOperation = 'destination-out'; x.restore(); if (a >= 1 && i % 2) { x.fillStyle = 'rgba(0,0,0,.5)'; const L = Math.min(1, (r - i - 1) * .35) * Hh * .2; L > 0 && x.fillRect(X0 + fs * .18, Y0 + fs * .42, fs * .022, L); } } x.globalCompositeOperation = 'source-over'; };
    const breath = () => { if (rd()) { A().burst({ f: 620, q: .6, a: .45, d: 1.3, p: .11, wet: .1 }); A().burst({ f: 1700, q: .5, a: .4, d: 1.1, p: .035, wet: .1 }); } };
    const dn = v => { if (done || id !== null) return; id = v.pointerId ?? 1; px = v.clientX ?? innerWidth / 2; py = v.clientY ?? innerHeight / 2; px = Math.max(innerWidth * .3, Math.min(innerWidth * .7, px)); py = Math.max(innerHeight * .34, Math.min(innerHeight * .6, py)); breath(); p.className = ''; }, up = () => { id = null; };
    e.onpointerdown = dn; e.onpointerup = e.onpointercancel = up; const key = v => { if (v.code === 'KeyE' || v.code === 'Space') v.type === 'keydown' ? !v.repeat && dn({}) : up(); }; addEventListener('keydown', key); addEventListener('keyup', key); Q.gl = { dn, up };
    let t = 0; await new Promise(r => { const un = H().loop(dt => { if (q !== Q) { un(); return; } t += dt; if (id !== null) k = Math.min(1, k + dt / 1.5); else k = Math.max(0, k - dt * .10); if (t > 14 && id === null) { t = 0; p.textContent = '手指按住不要放，玻璃就會起霧。'; p.className = 'on'; } if (k >= 1) { un(); r(); return; } paint(); }); }); done = 1; removeEventListener('keydown', key); removeEventListener('keyup', key);
    if (rd()) for (let i = 0; i < 6; i++) setTimeout(() => rd() && Q && A().burst({ f: 2600 + i * 60, q: 7, a: .06, d: .32, p: .05, wet: .3 }), 500 + i * 520); await H().tween(3.6, v => paint(v * 7), v => v); paint(9); await wait(.8); p.textContent = '以前，有人用手指寫過這幾個字。'; p.className = 'on'; await wait(1.2); b.hidden = false; b.onclick = async () => { b.onclick = null; b.hidden = true;
      G.fadeTo = 0; e.classList.remove('on'); rd() && A().engine(0, .5); room.u.L.value.set(0, 0, 0); room.u.Y.value = 1.15; room.kids.forEach(v => v.forEach(m => m.set(0))); room.mir.set(0); room.door.set(0); await wait(.7); e.hidden = true; $('blist').hidden = true; P().yaw = 1.2; P().pitch = -.05; G.fadeTo = 1; Q.busy = 0; go('off'); await wait(1); cap('引擎停了。', 2600); await wait(2.2); rd() && (A().creak(.13, 260, pan(180), 1.6), A().burst({ f: 2400, q: .7, a: .02, d: .6, p: .08, wet: .3, pan: pan(180) })); await H().tween(1.3, v => room.door.set(v)); rd() && A().thud(.10, pan(180)); H().unfocus(); G.hold(false); go('exit'); cap('後門開了。車上，一個人也沒有。', 5200); };
  }
  B.write = () => 0;

  async function out() { G.hold(true); look(180, -9, 44); rd() && [0, 420, 840].forEach(t => setTimeout(() => rd() && A().step('tile', 0, t === 420), t)); await wait(1.5); G.fadeTo = 0; await wait(.9); leave(); }
  async function leave() { const s = S(); s.bus = 1; D().save(); clean(1); G.fadeTo = 0; const f = G.state.E.fx.fade; await G.play('park'); f.value = 0; G.fadeTo = 1; }

  const DRV = [-60, -3], at = (p, r = 3) => dir(...mid(p), r);
  const todo = () => { for (let i = 0; i < Q.n; i++) if (!Q.done[i]) return i; return -1; }; const goal = () => { const s = Q.st, c = Q.n > Q.k ? at(KA(todo())) : null; return s === 'list' ? ['看看方向盤上夾著什麼', dir(...K.wheel)] : s === 'count' ? [Q.n || Q.k ? '回頭數人頭，每個都點一下' : '數一數，車上有幾個人', c || dir(0, -5)] : s === 'pick' ? ['名單上的勾，要怎麼辦', null] : s === 'glass' ? ['看看她在看什麼', at(KA(6))] : s === 'exit' ? ['從後門下車', dir(180, -12)] : ['', null]; };
  const spots = () => {
    const L = [], s = Q && Q.st, SP = (p, act, f, x = {}) => L.push({ p, act, say: '', r: 6, wide: 1, do: f, ...x }); if (!Q || Q.busy) return L;
    if (s === 'list') SP(dir(...K.wheel), '看座位表', list); if (s === 'count') for (let i = 0; i < Q.n; i++) if (!Q.done[i]) SP(at(KA(i)), '點名', () => count(i)); if (s === 'pick') SP(at(K.star), '看小滿的位子', () => cap('椅背上有一顆黃色星星。位子是空的。', 4200)); if (s === 'glass') SP(at(KA(6)), '靠過去看窗戶', glass); if (s === 'exit') SP(dir(180, -12), '下車', out); return L;
  };

  function tick(dt) {
    if (!Q) return; const E = G.state.E, p = P(), c = E.cam; Q.t += dt; for (let i = 0; i < tm.length; i++) if ((tm[i][0] -= dt) <= 0) { const f = tm.splice(i--, 1)[0][1]; f(); if (!Q) return; }
    room.o.position.copy(c.position); const v = c.fov * Math.PI / 360; p.pitch = Math.max(-1.13 + v, Math.min(.87 - v, p.pitch)); if (Q.st === 'count' && !G.held()) counting(dt);
    if (Q.et > 0) { const b = w180(Q.el + p.yaw * R2); $('ear').firstElementChild.style.transform = `rotate(${b.toFixed(0)}deg)`; Q.et -= dt; if (Q.et <= 0 || Math.abs(b) < 30 && Q.et < 1.9) { Q.et = 0; $('ear').hidden = true; } }
    if ((Q.cr = (Q.cr ?? 9) - dt) < 0) { Q.cr = 9 + Math.random() * 9; rd() && Q.st !== 'off' && A().creak(.03, 260 + Math.random() * 120, Math.random() - .5, .8); }
  }
  function clean(stay) {
    document.body.classList.remove('still'); $('ear').hidden = true; $('blist').hidden = true; $('gview').hidden = true; $('gview').className = ''; Q && Q.hp && Q.hp.off(); tm = []; const E = G.state.E, q = Q; Q = G.quest = null; if (rd()) A().engine(0, .4); if (E && q) { E.U.uPC.value.forEach(c => c.setRGB(0, 0, 0)); E.U.uFogD.value = q.fog; } if (room) { if (q && q.m) { q.m.visible = false; room.o.remove(q.m); q.own ? q.own.free() : X && X.g.add(q.m); } E.scene.remove(room.o); room.free(); room = null; } if (X && X.g && !stay) X.g.visible = true; G.say('', 1); H().bagUI(); if (!stay) G.fadeTo = 1;
  }
  B.bind = () => { $('blist').onclick = () => { if (!Q || G.held() || Q.busy) return; Q.st === 'pick' ? pick() : Q.got && list(); }; }; B.bind();
  B.dbg = { get Q() { return Q; }, get X() { return X; }, get room() { return room; }, K, board, sit, count, seven, pick, drive, rub, erased, glass, out, show, go, look, seen, dir };
})();
