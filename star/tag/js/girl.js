window.G = window.G || {};
G.bowGeo = function (T, flat) {
  const P = [], I = [], W = .021, strip = (L, w = W) => { const n = P.length / 3, m = L.length; L.forEach(([x, y, z, s = 1, tx = 0, tz = 1], i) => { const k = w * s / 2; P.push(x - tx * k, y, z - tz * k, x + tx * k, y, z + tz * k); if (i < m - 1) { const a = n + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); };
  const N = 18;
  if (flat) {
    for (const s of [1, -1]) { const L = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = (1 - Math.cos(a)) / 2; L.push([s * r * .068, .004 + .017 * Math.max(0, Math.sin(a)) + .001, s * r * .012, .55 + r * .75]); } strip(L); }
    for (const [s, l, b] of [[1, .15, .05], [-1, .12, .075]]) { const L = []; for (let i = 0; i <= N; i++) { const t = i / N; L.push([s * (t * l * .62 + .012 * Math.sin(t * 6)), .003 + .004 * Math.abs(Math.sin(t * 5 + s)), t * b + .03 * t * t + .01 * Math.sin(t * 5), .6 + t * .5, .45 * -s, .89]); } strip(L); }
  } else {
    for (const s of [1, -1]) { const L = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = (1 - Math.cos(a)) / 2; L.push([s * r * .062, .024 * Math.sin(a) + r * .008, .004, .6 + r * .7]); } strip(L); }
    for (const [s, l] of [[1, .15], [-1, .135]]) { const L = []; for (let i = 0; i <= N; i++) { const t = i / N; L.push([s * (.006 + t * .026) + .004 * Math.sin(t * 6), -t * l, .006 + .006 * Math.sin(t * 5 + s), .6 + t * .55, .93, .36 * s]); } strip(L); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); const k = new T.SphereGeometry(.0105, 10, 8); k.scale(1, .9, .9); k.translate(0, flat ? .011 : 0, .006);
  const a = k.attributes.position.array, o = P.length / 3, q = [...k.index.array].map(v => v + o); g.setAttribute('position', new T.BufferAttribute(new Float32Array([...P, ...a]), 3)); g.setIndex([...I, ...q]); g.computeVertexNormals(); return g;
};
G.bowOnHead = function (T, b) {
  const n = new T.Vector3(-.80, .48, .34).normalize(), z = new T.Vector3(-.62, 0, .78), y = new T.Vector3(.10, 1, .02).normalize(), x = new T.Vector3().crossVectors(y, z).normalize(); z.crossVectors(x, y); b.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); b.position.set(0, .49, 0).addScaledVector(n, .56); b.scale.setScalar(3.4); return b;
};
G.Girl = async function (E, on, file) {
  const T = THREE, U = E.U, pk = await E.openPack(file || 's/girl.json', on), J = pk.json('meta.json');
  const [B, TX, ST] = await Promise.all([E.unfz(pk.u8('bin'), J.fz), E.tex(pk, 'girl.webp', false, true), E.tex(pk, 'strand.webp', false, true)]);
  const arr = (k, C) => new C(B, J[k][0], J[k][1]), V = (...a) => new T.Vector3(...a);
  const HEAD = 'attribute vec4 nA,pB,nB;uniform vec3 lo,sz;uniform float f;varying vec3 P,N;varying vec2 tu;', BODY = 'vec3 q=mix(position,pB.xyz,f)*sz+lo;vec4 w=modelMatrix*vec4(q,1.);P=w.xyz;N=mat3(modelMatrix)*mix(nA.xyz,nB.xyz,f);tu=uv;gl_Position=projectionMatrix*viewMatrix*w;';
  const VS = HEAD + 'attribute vec4 kd;varying vec4 c;void main(){c=kd;' + BODY + '}', VH = HEAD + 'attribute vec4 tg,hc;varying vec3 T,C;void main(){C=hc.rgb*.25;T=mat3(modelMatrix)*tg.xyz;' + BODY + '}';
  const LIGHTS = 'for(int i=0;i<6;i++){vec3 l,e;if(i<4){l=LP[i<4?i:3].xyz-P;float d=dot(l,l);l/=sqrt(d);e=LC[i<4?i:3]*LP[i<4?i:3].w/(d+.05);}else if(i==4){l=SD;e=SC;}else{l=uFP-P;float d=length(l);l/=d;float a=dot(-l,uFD);e=uFC*.6*(smoothstep(.80,.93,a)*.55+smoothstep(.90,.985,a)*.75)/(1.+.12*d+.055*d*d);}';
  const FU = 'precision highp float;varying vec3 P,N;varying vec2 tu;uniform sampler2D TX,ST;uniform vec4 LP[4];uniform vec3 LC[4],SD,SC,AM,uFogC,uFP,uFD,uFC;uniform vec3 RC;uniform float uFogD,K,uDim,uClip,RB;uniform vec3 RIM;', END = 'o+=RIM*pow(1.-max(dot(n,v),0.),2.6);o*=K*uDim;float fg=1.-exp(-pow(length(P-cameraPosition)*uFogD,1.35));o=mix(o,uFogC*uDim,clamp(fg,0.,1.));';
  const FS = FU + `varying vec4 c;void main(){if(P.y<uClip||(RB<.5&&c.z>.5))discard;float kd=floor(c.x*4.+.02),ro=clamp((c.x*4.-kd)/.96,.05,1.);vec3 al=pow(texture2D(TX,tu).rgb,vec3(2.2))*c.y,n=normalize(N),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;if(c.z>.5&&RC.r>0.)al=RC*max(dot(al,vec3(.5,.3,.2)),.05)*1.5;bool sk=kd>.5;vec3 wr=sk?vec3(.20,.115,.08):vec3(.06);float pw=2./(ro*ro*ro*ro+.002);vec3 o=al*AM*(1.15+.55*n.y)*1.5708;
${LIGHTS}float nl=dot(n,l);vec3 df=clamp((nl+wr)/(1.+wr),0.,1.);vec3 h=normalize(l+v);float s=pow(max(dot(n,h),0.),pw)*(pw+2.)/8.*(.035+.965*pow(1.-max(dot(h,v),0.),5.))*max(nl,0.);o+=e*(al*df+vec3(min(s*(sk?.45:1.),sk?.035:.12)));}
${END}gl_FragColor=vec4(o,1.);}`;
  const FH = FU + `varying vec3 T,C;void main(){if(P.y<uClip)discard;vec4 s=texture2D(ST,tu);if(s.a<.03)discard;vec3 al=C*s.r*.38,n=normalize(N),v=normalize(cameraPosition-P),g=normalize(T);if(dot(n,v)<0.)n=-n;vec3 o=al*AM*1.885;
${LIGHTS}float w=clamp((dot(n,l)+.35)/1.35,0.,1.);vec3 h=normalize(l+v);float t=dot(g,h),k=pow(max(1.-t*t,0.),.5);o+=e*w*(al+vec3(.007*pow(k,70.)*(.2+s.r*1.4)+.0009*pow(k,14.)));}
${END}gl_FragColor=vec4(o,s.a);}`;
  const att = {}, RCV = [[1.25, .10, .12], [1.15, .80, .12], [.16, .42, 1.25], [1.1, 1.1, 1.05], [.18, .95, .30], [1.25, .42, .62]];
  const make = k => {
    const D = J[k], keep = att[k] = att[k] || {}, one = (n, f) => keep[n] = keep[n] || f(), g = new T.BufferGeometry(), h = new T.BufferGeometry(), F = []; for (let i = 0; i < D.n; i++) F.push([[g, 'p', 'n'], [h, 'hp', 'hn']].map(([q, a, b]) => [q, one(a + i, () => new T.BufferAttribute(arr(`${k}.${a}${i}`, Uint16Array), 4, true)), one(b + i, () => new T.BufferAttribute(arr(`${k}.${b}${i}`, Int8Array), 4, true))]));
    const at = (q, n, a, C, s) => q.setAttribute(n, one(a, () => new T.BufferAttribute(arr(`${k}.${a}`, C), s, true))); at(g, 'uv', 'uv', Uint16Array, 2); at(g, 'kd', 'k', Uint8Array, 4); g.setIndex(one('i', () => new T.BufferAttribute(arr(k + '.i', Uint32Array), 1))); at(h, 'uv', 'huv', Uint16Array, 2); at(h, 'tg', 'ht', Int8Array, 4); at(h, 'hc', 'hc', Uint8Array, 4); h.setIndex(one('hi', () => new T.BufferAttribute(arr(k + '.hi', Uint32Array), 1)));
    const u = { TX: { value: TX }, ST: { value: ST }, RB: { value: 1 }, RC: { value: V(0, 0, 0) }, f: { value: 0 }, lo: { value: V(...D.lo) }, sz: { value: V(...D.hi.map((h, i) => h - D.lo[i])) }, LP: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -50, 0, 0)) }, LC: { value: [0, 1, 2, 3].map(() => V()) }, SD: { value: V(0, 1, 0) }, SC: { value: V() }, AM: { value: V(.3, .3, .3) }, K: { value: 1 }, RIM: { value: V() } };
    for (const q of ['uFogC', 'uFogD', 'uDim', 'uClip', 'uFP', 'uFD', 'uFC']) u[q] = U[q];
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: VS, fragmentShader: FS, uniforms: u })), hm = new T.Mesh(h, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: VH, fragmentShader: FH, uniforms: u })), o = new T.Group(); m.frustumCulled = hm.frustumCulled = false; m.renderOrder = 3; hm.renderOrder = 5; o.add(m, hm); o.u = u; let ia = -1;
    o.pose = t => { const x = ((t % D.n) + D.n) % D.n, a = Math.floor(x), b = (a + 1) % D.n; if (a !== ia) { ia = a; for (const j of [0, 1]) { const [q, p, n] = F[a][j], [, p2, n2] = F[b][j]; q.setAttribute('position', p); q.setAttribute('nA', n); q.setAttribute('pB', p2); q.setAttribute('nB', n2); } } u.f.value = x - a; };
    if (k === 'walk') { const s = new T.Mesh(new T.CircleGeometry(.36, 24), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(0.,0.,0.,.55*(1.-smoothstep(.1,1.,length(u))));}' })); s.rotation.x = -Math.PI / 2; s.position.y = .012; s.renderOrder = 2; s.userData.noref = true; o.add(s); }
    o.light = L => { L.pts && L.pts.forEach((p, i) => { u.LP.value[i].set(p[0], p[1], p[2], p[3]); u.LC.value[i].set(p[4], p[5], p[6]); }); if (L.sun) { u.SD.value.set(...L.sun.slice(0, 3)).normalize(); u.SC.value.set(...L.sun.slice(3)); } if (L.amb) u.AM.value.set(...L.amb); if (L.k) u.K.value = L.k; };
    o.color = i => { u.RC.value.set(...RCV[i % 6]); };
    o.ribbon = v => { u.RB.value = v ? 1 : 0; };
    o.free = () => { g.dispose(); h.dispose(); m.material.dispose(); hm.material.dispose(); TX.dispose(); ST.dispose(); }; o.top = D.hi[1]; o.pose(0); return o;
  };
  return { seat: make('seat'), walk: make('walk'), more: () => make('walk'), sit: () => make('seat') };
};
