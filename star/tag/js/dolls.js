window.G = window.G || {};
(() => {
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = k => k * k * (3 - 2 * k), turn = (a, b, k) => { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * k; };
  const H0 = .36, ROW = .285, C = [-3.0, -22.4], CAR = [0, -30], RW = 1.5;
  const A = () => G.audio, ready = () => A() && A().ready;
  const rnd = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(77);

  const model = async (E, N) => {
    const T = THREE, U = E.U, J = await (await fetch('s/doll.json')).json(), M = J.m, s = atob(J.d), B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i);
    const TX = await E.tex({ u8: () => B.slice(M.tex[0], M.tex[0] + M.tex[1]) }, 'doll.webp', false, false), V = (...a) => new T.Vector3(...a);
    const VS = `attribute vec4 aT;uniform vec3 lo,sz;varying vec3 P,N;varying vec2 tu;varying vec4 c;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position*sz+lo,1.);P=w.xyz;N=mat3(instanceMatrix)*normal;tu=uv;c=aT;gl_Position=projectionMatrix*viewMatrix*w;}`;
    const FS = `precision highp float;varying vec3 P,N;varying vec2 tu;varying vec4 c;uniform sampler2D TX;uniform vec3 SD,SC,AM,uFogC,uFP,uFD,uFC;uniform float uFogD,K,uDim,uClip;
void main(){if(P.y<uClip)discard;vec3 al=pow(texture2D(TX,tu).rgb,vec3(2.2))*c.rgb,n=normalize(N),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;
 float l0=dot(al,vec3(.3,.6,.1)),hx=dFdx(l0),hy=dFdy(l0);vec3 px=dFdx(P),py=dFdy(P),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);n=normalize(abs(dt)*n-.004*sign(dt)*(hx*r1+hy*r2));
 float ao=c.a*mix(.55,1.,smoothstep(-.6,.5,n.y));vec3 o=al*AM*(1.15+.55*n.y)*1.5708*ao;
 for(int i=0;i<2;i++){vec3 l,e;if(i==0){l=SD;e=SC*ao;}else{l=uFP-P;float d=length(l);l/=d;float a=dot(-l,uFD);e=uFC*(smoothstep(.80,.93,a)*.55+smoothstep(.90,.985,a)*.75)/(1.+.12*d+.055*d*d);}
 float nl=dot(n,l);vec3 h=normalize(l+v);o+=e*al*clamp((nl+.12)/1.12,0.,1.)+e*min(pow(max(dot(n,h),0.),12.)*.03*max(nl,0.),.02);}
 float rim=pow(1.-max(dot(n,v),0.),3.);o+=al*AM*rim*.6;
 o*=K*uDim;float fg=1.-exp(-pow(length(P-cameraPosition)*uFogD,1.35));o=mix(o,uFogC*uDim,clamp(fg,0.,1.));gl_FragColor=vec4(o,1.);}`;
    const u = { TX: { value: TX }, SD: { value: V(0, 1, 0) }, SC: { value: V() }, AM: { value: V(.03, .03, .04) }, K: { value: 1 } }; for (const q of ['uFogC', 'uFogD', 'uDim', 'uClip', 'uFP', 'uFD', 'uFC']) u[q] = U[q];
    const tint = new Float32Array(N * 4), at = new T.InstancedBufferAttribute(tint, 4), all = [], buf = B.buffer; at.setUsage(T.DynamicDrawUsage);
    const part = k => { const D = M[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Uint16Array(buf, ...D.p), 4, true)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, ...D.n), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(buf, ...D.uv), 2, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf, ...D.i), 1)); g.setAttribute('aT', at); const m = new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: VS, fragmentShader: FS, uniforms: { ...u, lo: { value: V(...D.lo) }, sz: { value: V(...D.hi.map((h, i) => h - D.lo[i])) } } }), N); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.userData.nosh = true; all.push(m); return m; };
    const sh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uDim: U.uDim }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float a=smoothstep(1.,.1,length(u));gl_FragColor=vec4(0.,0.,0.,a*.55);}' }), N); sh.instanceMatrix.setUsage(T.DynamicDrawUsage); sh.frustumCulled = false; all.push(sh);
    const o = new T.Group(); o.body = part('body'); o.head = part('head'); o.sh = sh; o.body.userData.noref = sh.userData.noref = true; o.add(sh, o.body, o.head); o.neck = M.neck; o.tint = at;
    o.light = L => { u.SD.value.set(...L.sun.slice(0, 3)).normalize(); u.SC.value.set(...L.sun.slice(3)); u.AM.value.set(...L.amb); u.K.value = L.k; };
    o.free = () => { all.forEach(m => { m.geometry.dispose(); m.material.dispose(); m.dispose && m.dispose(); }); TX.dispose(); }; return o;
  };

  G.dollModel = model;
  const BO = [[-9.2, -14.5, 62], [9.2, -14.5, -62], [-11, -21.5, 75], [11, -21.5, -75]], CNT = 1.055;
  const wv = (b, u, v) => { const a = b[2] * Math.PI / 180; return [b[0] + u * Math.cos(a) + v * Math.sin(a), b[1] - u * Math.sin(a) + v * Math.cos(a)]; };
  const homes = () => { const L = [];
    for (const [bi, us] of [[0, [-1.15, .05, 1.2]], [1, [-1.2, -.05, 1.15]], [2, [-1.2, 0, 1.2]], [3, [-1.35, 1.25]]]) for (const u0 of us) { const w = bi === 3 ? 6 : 5; for (let r = 0; r < w; r++) for (let i = 0; i < w - r; i++) { const [x, z] = wv(BO[bi], u0 + (i - (w - r - 1) / 2) * .205, .98 + (rnd() - .5) * .03); L.push({ b: bi, x, z, y: CNT + r * ROW * .97, yaw: BO[bi][2] * Math.PI / 180 + (rnd() - .5) * .5, r }); } }
    return L; };
  const OUT = Math.atan2(C[0] - CAR[0], C[1] - CAR[1]);
  const slots = () => { const L = [], half = 126 * Math.PI / 180, n = 28; for (let r = 0; r < 6; r++) for (let i = 0; i < n - (r & 1); i++) { const a = OUT - half + (i + .5 + (r & 1) * .5) / n * half * 2, R = RW + (rnd() - .5) * .05 - r * .012; L.push({ x: C[0] + Math.sin(a) * R, z: C[1] + Math.cos(a) * R, y: r * ROW, a, r }); } return L; };

  G.Dolls = async (E, g, X, opt = {}) => {
    const T = THREE, HM = homes(), SL = slots(), N = Math.min(HM.length, SL.length, opt.n || 999), m = await model(E, N), D = { m, N, st: 'home', lit: 0, t: 0, seen: 0, done: 0 };
    g.add(m); const L = []; SL.sort((a, b) => a.r - b.r || rnd() - .5); SL.length = N;
    HM.length = Math.max(N, HM.length); const hs = HM.slice().sort((a, b) => b.r - a.r || rnd() - .5).slice(0, N), free = new Set(HM); hs.forEach(h => free.delete(h));
    const byRow = [...Array(6)].map((_, r) => SL.filter(s => s.r === r)); let k = 0;
    for (const row of byRow) for (const s of row) { const h = hs[k++]; if (!h) break; const sc = .96 + rnd() * .12, w = rnd(); L.push({ h, s, sc, x: h.x, y: h.y, z: h.z, yaw: h.yaw, tz: (rnd() - .5) * .10, tx: 0, hy: 0, hx: 0, ph: rnd() * 9, st: 0, w: 0, heat: 0, d0: s.r * .34 + rnd() * .55, v: 2.6 + rnd() * 1.4, c: [.86 + w * .2, .86 + w * .17, .84 + w * .12], ao: 1, seed: rnd() }); }
    const NN = L.length; for (const q of L) q.h.y = q.y; D.N = NN; m.body.count = m.head.count = m.sh.count = NN;
    const view = (x, y, z, cam, pad = 0) => { const p = G.state.pl, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || .01, f = (dx * -Math.sin(p.yaw) + dz * -Math.cos(p.yaw)) / d, h = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + .10 + pad; return Math.acos(cl(f, -1, 1)) < h + .35 / d; };
    const rustle = (p, x, z, n = 1) => { if (!ready()) return; const q = G.state.pl, pan = Math.sin(Math.atan2(-(x - q.x), -(z - q.z)) - q.yaw) * -.8, k = p / (1 + Math.hypot(x - q.x, z - q.z) * .12); for (let i = 0; i < n; i++) A().burst({ f: 1500 + Math.random() * 2600, q: 1.1, a: .004, d: .03 + Math.random() * .05, p: k, wet: .35, pan }, Math.random() * .16); };
    const path = (q, P) => { q.P = [[q.x, q.y, q.z, 0], ...P]; q.i = 0; q.u = 0; };
    const goWall = q => { const a = q.s.a, ox = C[0] + Math.sin(a) * (RW + .26), oz = C[1] + Math.cos(a) * (RW + .26), b = BO[q.h.b], [gx, gz] = wv(b, (rnd() - .5) * 3, 2.1 + rnd() * .4), P = [[gx, 0, gz, .35]];
      const mx = (gx + ox) / 2, mz = (gz + oz) / 2; let vx = mx - CAR[0], vz = mz - CAR[1], d = Math.hypot(vx, vz); if (d < 9.6) P.push([CAR[0] + vx / d * 9.6, 0, CAR[1] + vz / d * 9.6, 0]); const side = Math.abs(turn(0, Math.atan2(gx - C[0], gz - C[1]) - a, 1)); if (side > 1.6) { const c = turn(a, Math.atan2(gx - C[0], gz - C[1]), .5); P.push([C[0] + Math.sin(c) * 2.3, 0, C[1] + Math.cos(c) * 2.3, 0]); }
      P.push([ox, 0, oz, 0]); if (q.s.r) P.push([ox, q.s.y, oz, 0]); P.push([q.s.x, q.s.y, q.s.z, .06]); path(q, P); };
    const seats = []; for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 7.32 + (i % 3) * .27, x = CAR[0] + Math.sin(a) * r, z = CAR[1] + Math.cos(a) * r; if (Math.hypot(x - C[0], z - C[1]) > 1.25 && Math.abs(x + .2) > 1.0 && Math.abs(x * .966 - (z - CAR[1]) * .259) > 1.1) seats.push([x, z]); }
    const flee = (q, dl = 0) => { if (q.st === 3 || q.st === 4) return; q.st = 3; q.wait = dl; q.w = 0; const a = q.s.a + (rnd() - .5) * .9, R = RW + .75 + rnd() * 1.1, lx = C[0] + Math.sin(a) * R, lz = C[1] + Math.cos(a) * R; let bi = 0, bd = 1e9; seats.forEach((s, i) => { if (s.used) return; const d = Math.hypot(s[0] - lx, s[1] - lz) + rnd() * 5; if (d < bd) { bd = d; bi = i; } }); const s = seats[bi]; s.used = 1; const P = [[lx, 0, lz, .12 + q.y * .25]]; let c0 = Math.atan2(lx - CAR[0], lz - CAR[1]), c1 = Math.atan2(s[0] - CAR[0], s[1] - CAR[1]), dc = turn(0, c1 - c0, 1), n = Math.max(1, Math.ceil(Math.abs(dc) / .35)); const r0 = Math.max(8.5, Math.hypot(lx - CAR[0], lz - CAR[1])); for (let i = 1; i <= n; i++) { const c = c0 + dc * i / n, r = i === n ? 8.3 : r0 + (9.2 - r0) * Math.sin(i / n * Math.PI); P.push([CAR[0] + Math.sin(c) * r, 0, CAR[1] + Math.cos(c) * r, 0]); } P.push([s[0], 0, s[1], 0]); path(q, P); q.v = 2.2 + rnd() * 1.6; };
    D.start = () => { if (D.st !== 'home') return; D.st = 'go'; D.t = 0; D.grace = 0; L.forEach(q => { q.st = 1; q.wait = q.d0 + Math.hypot(q.h.x - C[0], q.h.z - C[1]) * .01; goWall(q); }); if (ready()) A().creak(.05, 520, 0, .8); };
    D.skip = () => { L.forEach(q => { q.st = 2; q.x = q.s.x; q.y = q.s.y; q.z = q.s.z; }); D.st = 'wall'; };
    D.scatter = (sl = 1) => { L.forEach(q => q.st !== 3 && q.st !== 4 && flee(q, rnd() * .9 * sl)); };
    D.block = (x, z) => { if (D.st !== 'go' && D.st !== 'wall' && D.st !== 'fall') return false; for (const q of L) if (q.st === 2 && q.s.r < 2 && (q.x - x) ** 2 + (q.z - z) ** 2 < .105) return true; return false; };
    let up = null; D.rise = pos => { const R = L.slice().sort((a, b) => a.seed - b.seed).slice(0, 15); up = { t: 0, R, look: 0 }; R.forEach((q, i) => { q.st0 = q.st; q.b0 = [q.x, q.y, q.z, q.yaw]; const [x, z] = pos((i - 7) * .21); q.st = 6; q.x = x; q.z = z; q.yaw = BO[0][2] * Math.PI / 180; q.hx = .5; q.hy = 0; q.y = CNT - .5; q.dl = Math.abs(i - 7) * .13; }); }; D.look = () => { if (up) up.look = 1; }; D.rest = () => { if (up) { up.R.forEach(q => { q.st = q.st0; [q.x, q.y, q.z, q.yaw] = q.b0; }); up = null; } };
    D.L = L; D.C = C; Object.defineProperty(D, 'shut', { get: () => D.st === 'go' && D.t > 1 || D.st === 'wall' || D.st === 'fall' });

    const M4 = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), Eu = new T.Euler(0, 0, 0, 'YXZ'), V1 = new T.Vector3(), V2 = new T.Vector3(), S1 = new T.Vector3();
    D.tick = (dt, t) => {
      const p = G.state.pl, cam = E.cam, F = E.flash; D.t += dt; if (up) up.t += dt; let still = 1, wall = 0, moved = 0, sx = 0, sz = 0, vis = 0; const dC = Math.hypot(p.x - C[0], p.z - C[1]);
      const seeC = view(C[0], .8, C[1], cam) && dC < 30; if (D.st === 'go') { D.grace = seeC ? D.grace + dt : 0; }
      const rush = D.st === 'go' && dC < 4.2 && D.t > .6;
      for (let i = 0; i < NN; i++) {
        const q = L[i]; let hop = 0, wob = 0, lookY = null, mv = 0;
        if (q.st === 1 || q.st === 3) {
          const see = q.st === 1 && !opt.show && !rush && view(q.x, q.y, q.z, cam) && Math.hypot(q.x - p.x, q.z - p.z) < 26; if (see) vis++;
          if (!(see && (q.fz = (q.fz || 0) + dt) > .42)) { if (!see) q.fz = 0; still = 0;
            if (q.wait > 0) q.wait -= dt * (see ? .4 : 1); else { mv = 1; const a = q.P[q.i], b = q.P[q.i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.max(.05, Math.hypot(dx, dy, dz)), fast = q.st === 1 ? (see ? 1 : 1.9) : 1, drop = b[3] > .1; q.u += dt * q.v * fast * (drop ? .8 : dy > .2 ? .75 : 1) / len; const k = Math.min(1, q.u); q.x = a[0] + dx * k; q.z = a[2] + dz * k; q.y = a[1] + (drop && dy < 0 ? dy * k * k : dy * k) + 4 * b[3] * k * (1 - k); if (Math.hypot(dx, dz) > .1) q.yaw = turn(q.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 12)); q.ph += dt * q.v * 5.5; if (!drop) { hop = Math.abs(Math.sin(q.ph)) * .035; wob = Math.sin(q.ph) * .20; } else q.tx = Math.sin(k * Math.PI) * (q.st === 3 ? 1.1 : .35) * (q.seed > .5 ? 1 : -1);
              const ax = q.x - p.x, az = q.z - p.z, ad = Math.hypot(ax, az); if (ad < .55 && q.y < 1.5) { q.x = p.x + ax / (ad || 1) * .55; q.z = p.z + az / (ad || 1) * .55; }
              if (q.u >= 1) { q.i++; q.u = 0; if (drop) { rustle(.05, q.x, q.z); q.tx = 0; } if (q.i >= q.P.length - 1) { q.st = q.st === 1 ? 2 : 4; q.tx = 0; q.bounce = 1; if (q.st === 2) rustle(.02, q.x, q.z); } } sx += q.x; sz += q.z; moved++; } }
        }
        if (q.st === 2) { wall++; q.yaw = turn(q.yaw, q.s.a, 1 - Math.exp(-dt * 9)); q.x += (q.s.x - q.x) * .2; q.z += (q.s.z - q.z) * .2; q.y += (q.s.y - q.y) * .3; if (!view(q.x, q.y, q.z, cam) || D.st === 'go') lookY = [p.x, 1.4, p.z];
          if (D.st !== 'go' && F.on && D.seen && D.t0 > .9) { V1.set(q.x, q.y + .2, q.z).sub(cam.position); const d = V1.length(); V1.divideScalar(d); const c = V1.dot(V2.set(0, 0, -1).applyQuaternion(cam.quaternion)); if (c > (d < 2.6 ? .78 : .955) && d < 8) q.heat += dt * (2.0 + (c > .985 ? 1.6 : 0)) * (d < 5 ? 1 : .6); else q.heat = Math.max(0, q.heat - dt * .5); } else q.heat = Math.max(0, q.heat - dt * .5);
          if (q.heat > .02) { const a = Math.min(1, q.heat * 2); wob += Math.sin(t * 47 + q.ph) * .07 * a; q.hx += (.75 * a - q.hx) * .2; lookY = null; } if (q.heat > .62 + q.seed * .55) { flee(q, 0); rustle(.05, q.x, q.z); if (D.st === 'wall') D.st = 'fall'; } }
        if (q.st === 4) { q.yaw = turn(q.yaw, Math.atan2(CAR[0] - q.x, CAR[1] - q.z), 1 - Math.exp(-dt * 6)); hop = X.lit && !D.calm ? Math.abs(Math.sin(t * 5 + q.ph)) * .03 : 0; q.hx *= .95; const ad = Math.hypot(q.x - p.x, q.z - p.z); if (ad < .5) { q.x += (q.x - p.x) / ad * dt * 1.5; q.z += (q.z - p.z) / ad * dt * 1.5; } }
        if (q.st === 6 && up) { q.y = CNT - .5 + .52 * ss(cl((up.t - q.dl) / 1.5)); if (up.look) { const c = E.cam.position; q.hy = cl(turn(0, Math.atan2(c.x - q.x, c.z - q.z) - q.yaw, 1), -1.25, 1.25); q.hx = .22; } else { q.hx = .85; q.hy = 0; } }
        if (q.st === 0 && !view(q.x, q.y, q.z, cam)) lookY = [p.x, 1.4, p.z];
        if (lookY) { const a = Math.atan2(lookY[0] - q.x, lookY[2] - q.z), d = Math.hypot(lookY[0] - q.x, lookY[2] - q.z); q.hy = cl(turn(0, a - q.yaw, 1), -1.25, 1.25); q.hx = cl(-Math.atan2(lookY[1] - q.y - .28, d), -.5, .35); } else if (q.st === 3 || q.st === 4) q.hy *= .9;
        q.w += (wob - q.w) * .5;
        Eu.set(q.tx, q.yaw, q.tz + q.w); Q.setFromEuler(Eu); S1.setScalar(q.sc); V1.set(q.x, q.y + hop, q.z); M4.compose(V1, Q, S1); m.body.setMatrixAt(i, M4); V2.set(0, m.neck * q.sc, 0).applyQuaternion(Q).add(V1); Eu.set(q.hx, q.hy, -q.w * .5 + q.tz); Q2.setFromEuler(Eu); Q.multiply(Q2); M4.compose(V2, Q, S1); m.head.setMatrixAt(i, M4);
        const onG = q.y < .6 && q.st !== 0 && (q.st !== 2 || q.s.r === 0), k = onG ? 1 - q.y : 0; V1.set(q.x, .018, q.z); Q.identity(); S1.set(.36 * k + 1e-4, 1, .36 * k + 1e-4); if (q.st === 2) S1.multiplyScalar(1.7); M4.compose(V1, Q, S1); m.sh.setMatrixAt(i, M4);
        const ao = q.st === 2 ? .62 + .38 * q.s.r / 5 : q.st === 0 ? .80 : 1; q.ao += (ao - q.ao) * .1; m.tint.array.set([...q.c, q.ao], i * 4);
      }
      m.body.instanceMatrix.needsUpdate = m.head.instanceMatrix.needsUpdate = m.sh.instanceMatrix.needsUpdate = m.tint.needsUpdate = true;
      D.wall = wall; if (moved && Math.random() < dt * (moved > 20 ? 16 : 6)) rustle(.035, sx / moved, sz / moved, 2);
      if (D.st === 'go') { if (wall >= NN) { D.st = 'wall'; D.t = 0; } }
      if (D.st === 'wall' || D.st === 'fall') {
        for (const q of L) if (q.st === 2 && q.s.r) { let n = 0; for (const o of L) if (o.st === 2 && o.s.r === q.s.r - 1 && Math.abs(o.s.a - q.s.a) < .13) n++; if (!n || n === 1 && q.seed < dt * 2) flee(q, rnd() * .10); }
        if (seeC && dC < 14 && !D.seen) { D.seen = 1; D.t0 = 0; opt.onSee && opt.onSee(); } if (D.seen) { D.t0 += dt * (F.on ? .7 : 1); if (D.t0 > 9 && !D.hint) { D.hint = 1; opt.onHint && opt.onHint(); } if (D.t0 > 40) { D.t0 = -1e9; D.scatter(1.5); D.st = 'fall'; opt.onTired && opt.onTired(); } }
        if (D.st === 'fall' && wall && wall < NN * .55) D.scatter(1); if (!wall) { D.st = 'done'; D.done = 1; opt.onDone && opt.onDone(); }
      }
      D.gl = (D.gl || 0) + (((D.st === 'go' && D.t > .5) || D.st === 'wall' || D.st === 'fall' && wall > NN * .3 ? 1 : 0) - (D.gl || 0)) * (1 - Math.exp(-dt * 1.4));
    };
    D.free = () => { g.remove(m); m.free(); }; D.tick(0, 0); return D;
  };
})();
