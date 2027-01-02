window.G = window.G || {};
G.bowOnMoon = function (T, b, M) {
  const V = (...a) => new T.Vector3(...a), n = V(.66, .62, .43).normalize(), z = V(.50, .10, .86), y = V(-.16, 1, .04).normalize(), x = V().crossVectors(y, z).normalize(); z.crossVectors(x, y); b.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  b.position.set(M.cen[0] - M.neck[0] + n.x * M.r[0] * 1.0, M.cen[1] - M.neck[1] + n.y * M.r[1] * 1.0, M.cen[2] - M.neck[2] + n.z * M.r[2] * 1.0).addScaledVector(n, .010); b.scale.setScalar(1.12); return b;
};
G.Moon = async function (E) {
  const T = THREE, U = E.U, pk = await E.openPack('s/moon.json'), M = pk.json('meta.json');
  const [B, TX, TB, TS] = await Promise.all([E.unfz(pk.u8('bin'), M.fz), ...['moon', 'bow', 'base'].map(k => E.tex(pk, k + '.webp', false, true))]), V = (...a) => new T.Vector3(...a);
  const VS = 'uniform vec3 lo,sz;varying vec3 P,N;varying vec2 tu;void main(){vec4 w=modelMatrix*vec4(position*sz+lo,1.);P=w.xyz;N=mat3(modelMatrix)*normal;tu=uv;gl_Position=projectionMatrix*viewMatrix*w;}';
  const FS = `precision highp float;varying vec3 P,N;varying vec2 tu;uniform sampler2D TX;uniform vec4 LP[4];uniform vec3 LC[4],SD,SC,AM,uFogC,uFP,uFD,uFC;uniform float uFogD,K,uDim,uClip;
void main(){if(P.y<uClip)discard;vec3 al=pow(texture2D(TX,tu).rgb,vec3(2.2)),n=normalize(N),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;
 float l0=dot(al,vec3(.3,.6,.1)),hx=dFdx(l0),hy=dFdy(l0);vec3 px=dFdx(P),py=dFdy(P),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);n=normalize(abs(dt)*n-.010*sign(dt)*(hx*r1+hy*r2));
 vec3 o=al*AM*(1.15+.55*n.y)*1.5708;
 for(int i=0;i<6;i++){vec3 l,e;if(i<4){l=LP[i<4?i:3].xyz-P;float d=dot(l,l);l/=sqrt(d);e=LC[i<4?i:3]*LP[i<4?i:3].w/(d+.05);}else if(i==4){l=SD;e=SC;}else{l=uFP-P;float d=length(l);l/=d;float a=dot(-l,uFD);e=uFC*(smoothstep(.80,.93,a)*.55+smoothstep(.90,.985,a)*.75)/(1.+.12*d+.055*d*d);}
 float nl=dot(n,l);vec3 df=vec3(clamp((nl+.06)/1.06,0.,1.));vec3 h=normalize(l+v);o+=e*(al*df+vec3(min(pow(max(dot(n,h),0.),14.)*.035*max(nl,0.),.03)));}
 o*=K*uDim;float fg=1.-exp(-pow(length(P-cameraPosition)*uFogD,1.35));o=mix(o,uFogC*uDim,clamp(fg,0.,1.));gl_FragColor=vec4(o,1.);}`;
  const u = { TX: { value: TX }, LP: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -50, 0, 0)) }, LC: { value: [0, 1, 2, 3].map(() => V()) }, SD: { value: V(0, 1, 0) }, SC: { value: V() }, AM: { value: V(.03, .03, .04) }, K: { value: 1 } }; for (const q of ['uFogC', 'uFogD', 'uDim', 'uClip', 'uFP', 'uFD', 'uFC']) u[q] = U[q];
  const o = new T.Group(), all = [], part = (k, t = TX) => { const g = new T.BufferGeometry(), at = (n, a, C, s) => g.setAttribute(n, new T.BufferAttribute(new C(B, M[k + a][0], M[k + a][1]), s, true)); at('position', '.p', Uint16Array, 4); at('normal', '.n', Int8Array, 4); at('uv', '.uv', Uint16Array, 2); g.setIndex(new T.BufferAttribute(new Uint16Array(B, M[k + '.i'][0], M[k + '.i'][1]), 1)); const D = M[k], m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: VS, fragmentShader: FS, uniforms: { ...u, TX: { value: t }, lo: { value: V(...D.lo) }, sz: { value: V(...D.hi.map((h, i) => h - D.lo[i])) } } })); m.frustumCulled = false; m.userData.nosh = true; all.push(m); return m; };
  const body = part('body'), head = o.head = new T.Group(); head.position.set(...M.neck); head.piv = M.neck; head.add(part('head')); o.bow = G.bowOnMoon(T, part('bow', TB), M); head.add(o.bow); o.base = part('base', TS); o.base.position.y = -.365; o.add(body, head, o.base); o.M = M;
  o.light = L => { L.pts && L.pts.forEach((p, i) => { u.LP.value[i].set(p[0], p[1], p[2], p[3]); u.LC.value[i].set(p[4], p[5], p[6]); }); if (L.sun) { u.SD.value.set(...L.sun.slice(0, 3)).normalize(); u.SC.value.set(...L.sun.slice(3)); } if (L.amb) u.AM.value.set(...L.amb); if (L.k) u.K.value = L.k; };
  o.free = () => { all.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); [TX, TB, TS].forEach(t => t.dispose()); }; return o;
};
