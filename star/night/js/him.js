window.G = window.G || {};
G.Him = async function (E) {
  const T = THREE, U = E.U, pk = await E.openPack('s/moon.json'), M = pk.json('meta.json'), V = (...a) => new T.Vector3(...a);
  const [B, TX] = await Promise.all([E.unfz(pk.u8('bin'), M.fz), E.tex(pk, 'moon.webp', false, true)]);
  const VS = `uniform vec3 lo,sz;uniform float armD,armF,armL,tall,hd;varying vec3 P,N,Q;varying vec2 tu;
void main(){vec3 q=position*sz+lo,n=normal;
#ifdef BODY
 float s=sign(q.x);vec3 S=vec3(s*.205,1.40,-.01),r=q-S;float w=smoothstep(.0,.12,abs(q.x)-.185+max(0.,q.y-1.28)*.35-max(0.,1.26-q.y)*.27)*max(step(.34,abs(q.x))*step(.5,q.y),smoothstep(.70,.80,q.y));
 float ad=armD*w,af=armF*w;r.y-=max(0.,-r.y)*armL*w*.0;float L=length(r);r*=1.+armL*w*smoothstep(.05,.5,L);
 float c=cos(s*-ad),k=sin(s*-ad);r.xy=vec2(c*r.x-k*r.y,k*r.x+c*r.y);n.xy=vec2(c*n.x-k*n.y,k*n.x+c*n.y);
 c=cos(af);k=sin(af);r.yz=vec2(c*r.y+k*r.z,-k*r.y+c*r.z);n.yz=vec2(c*n.y+k*n.z,-k*n.y+c*n.z);
 q=mix(q,S+r,step(.001,w));q.y*=tall;
#endif
 Q=q;vec4 w4=modelMatrix*vec4(q,1.);P=w4.xyz;N=mat3(modelMatrix)*n;tu=uv;gl_Position=projectionMatrix*viewMatrix*w4;}`;
  const FS = `precision highp float;varying vec3 P,N,Q;varying vec2 tu;uniform sampler2D TX;uniform vec4 LP[4];uniform vec3 LC[4],SD,SC,AM,uFogC,uFP,uFD,uFC,eye,ew;uniform float uFogD,K,uDim,uClip,open,mouth,fcK,uTime;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}
void main(){if(P.y<uClip)discard;vec3 al=pow(texture2D(TX,tu).rgb,vec3(2.2)),n=normalize(N),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;float sp=1.;vec3 add=vec3(0.);
 float l0=dot(al,vec3(.3,.6,.1)),hx=dFdx(l0),hy=dFdy(l0);vec3 px=dFdx(P),py=dFdy(P),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);{float bs=.012*smoothstep(.35,1.8,length(cameraPosition-P))+.0007;vec3 g=sign(dt)*(hx*r1+hy*r2)*bs/max(abs(dt),1e-9);g*=min(1.,.55/max(length(g),1e-4));n=normalize(n-g);}
#ifdef HEAD
 // 髒、發黃、中間一條縫裂開
 float gr=fb(Q.xy*9.+Q.z*5.);al=mix(al,vec3(dot(al,vec3(.35,.5,.15)))*vec3(1.,.93,.80),.72);al*=.30+.62*smoothstep(.25,.75,gr);al*=1.-.75*smoothstep(.45,.75,fb(Q.xy*vec2(26.,5.)+9.))*smoothstep(.42,.05,Q.y);
 if(Q.z>0.){
  vec2 f=Q.xy;
  // 原本畫的笑眼用布的顏色蓋掉
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 c=vec2(s*.128,.352),d=f-c;float e=fb(f*38.+float(i)*5.)-.5;float a=atan(d.y,d.x);
   float cov=smoothstep(1.35,1.,length(d/vec2(.098,.074)));al=mix(al,vec3(.30,.26,.19)*(.35+.75*gr),cov*open);
   float R=length((d+vec2(0.,.010*step(0.,d.y)))/vec2(.058,.046))+e*.42+.05*sin(a*7.+float(i)*2.);float hole=smoothstep(1.06,.97,R)*step(.01,open);
   al*=mix(1.,smoothstep(.85,1.75,R),.85*open);
   // 線頭：往外的裂縫
   if(hole>0.){ // 洞裡面：從視線方向找到後面的眼球
    vec3 ro=Q,ce=vec3(s*.128,.350,.232);vec3 rd=normalize(ew);// 頭的座標裡，視線往裡面的方向
    rd=normalize(Q-eye);float R0=.043;vec3 oc=ro-ce;float b=dot(oc,rd),cc=dot(oc,oc)-R0*R0,D=b*b-cc;vec3 ic=vec3(.0006);float shd=smoothstep(1.,.35,R);
    if(D>0.){vec3 h=ro+rd*(-b-sqrt(D)),en=(h-ce)/R0;vec3 look=normalize(eye-ce);float g=dot(en,look),ir=smoothstep(.735,.775,g),pu=smoothstep(.915,.930,g);float ve=fb(en.xy*22.+en.z*9.);
     vec3 w=vec3(.34,.30,.235)*(.55+.5*ve);w=mix(w,vec3(.40,.24,.17),.35*smoothstep(.55,.72,ve)*smoothstep(.9,.4,g));vec3 iris=vec3(.042,.031,.020)*(.6+.8*ns(vec2(atan(en.y,en.x)*14.,3.)));w=mix(w,iris,ir);w*=mix(1.,.45,smoothstep(.70,.75,g)*(1.-ir));w=mix(w,vec3(.002),pu);
     float br=max(0.,dot(en,normalize(vec3(0.,-.15,1.))))*smoothstep(.95,.1,en.y);ic=w*(.12+.80*br)*mix(.05,.80,shd)*mix(1.,.05,smoothstep(1.3,3.2,length(cameraPosition-P)));add+=vec3(.55)*pow(max(dot(reflect(rd,en),normalize(look+vec3(.25,.35,0.))),0.),260.)*uFC.r*.35;}
    al=mix(al,ic,hole);sp*=1.-hole;n=mix(n,normalize(cameraPosition-P),hole);}
  }
  // 嘴：笑開一條縫，裡面是黑的
  {float a=f.x/.150;vec2 c=vec2(0.,.365);float arc=.205+.012*a*a;float yy=.262-.108*sqrt(max(0.,1.-min(a*a,1.)));yy=mix(yy,.158+.092*a*a,.65);float w=(.007+.052*mouth)*sqrt(max(0.,1.-a*a*.96))*step(abs(a),1.02);float e=(fb(f*44.)-.5)*.016;float d=abs(f.y-yy+.010*mouth)-w+e;
   float paint=smoothstep(.062,.03,abs(f.y-yy))*step(abs(a),1.25)*open;al=mix(al,vec3(.22,.185,.135)*(.35+.75*gr),paint*.9);
   float hole=smoothstep(.003,-.003,d)*open;al*=mix(1.,smoothstep(-.004,.030,d),.8*open);
   if(hole>0.){float up=(yy+w-.010*mouth-f.y)/(2.*w+.001);float tx=f.x*62.,tw=abs(fract(tx)-.5),id=floor(tx);float len=.36+.10*h1(vec2(id,2.));float t=smoothstep(.47,.40,tw)*smoothstep(len,len-.10,up);float t2=smoothstep(.47,.40,abs(fract(tx+.5)-.5))*smoothstep(1.-len*.8,1.-len*.8+.1,up);
    vec3 tc=vec3(.36,.30,.19)*(.5+.5*h1(vec2(id,5.)))*(1.-.5*tw);vec3 ic=mix(vec3(.003),tc,max(t,t2*.8)*smoothstep(0.,.35,mouth));al=mix(al,ic,hole);sp*=1.-hole;}
  }
  // 額頭到下巴的縫
  float cr=smoothstep(.0055,.0015,abs(f.x+(fb(vec2(f.y*30.,1.))-.5)*.016));al*=1.-.8*cr*open*step(.20,f.y);
 }
#else
 {float g=dot(al,vec3(.35,.5,.15));al=mix(al,vec3(g),.45);al=al/(1.+2.2*g);}al*=.50+.6*fb(Q.xy*6.+Q.z*4.);if(Q.y<1.5&&abs(Q.x)>.3)al*=.62;
#endif
 vec3 o=al*AM*(1.15+.55*n.y)*1.5708;
 for(int i=0;i<6;i++){vec3 l,e;if(i<4){l=LP[i<4?i:3].xyz-P;float d=dot(l,l);l/=sqrt(d);e=LC[i<4?i:3]*LP[i<4?i:3].w/(d+.05);}else if(i==4){l=SD;e=SC;}else{l=uFP-P;float d=length(l);l/=d;float a=dot(-l,uFD);e=uFC*fcK*(smoothstep(.80,.93,a)*.55+smoothstep(.90,.985,a)*.75)/(1.+.12*d+.055*d*d);}
 float nl=dot(n,l);vec3 df=vec3(clamp((nl+.06)/1.06,0.,1.));vec3 h=normalize(l+v);o+=e*(al*df+vec3(min(pow(max(dot(n,h),0.),14.)*.035*max(nl,0.),.03))*step(.03,l0)*sp);}
 o=(o+add)*K*uDim;float fg=1.-exp(-pow(length(P-cameraPosition)*uFogD,1.35));o=mix(o,uFogC*uDim,clamp(fg,0.,1.));gl_FragColor=vec4(o,1.);}`;
  const u = { TX: { value: TX }, LP: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -50, 0, 0)) }, LC: { value: [0, 1, 2, 3].map(() => V()) }, SD: { value: V(0, 1, 0) }, SC: { value: V() }, AM: { value: V(.01, .011, .014) }, K: { value: 1 }, eye: { value: V(0, 0, 3) }, ew: { value: V(0, 0, -1) }, open: { value: 1 }, mouth: { value: 0 }, fcK: { value: .8 }, armD: { value: .55 }, armF: { value: 0 }, armL: { value: .28 }, tall: { value: 1.24 }, hd: { value: 0 } }; for (const q of ['uFogC', 'uFogD', 'uDim', 'uClip', 'uFP', 'uFD', 'uFC', 'uTime']) u[q] = U[q];
  const o = new T.Group(), all = [], part = (k, def) => { const g = new T.BufferGeometry(), at = (n, a, C, s) => g.setAttribute(n, new T.BufferAttribute(new C(B, M[k + a][0], M[k + a][1]), s, true)); at('position', '.p', Uint16Array, 4); at('normal', '.n', Int8Array, 4); at('uv', '.uv', Uint16Array, 2); g.setIndex(new T.BufferAttribute(new Uint16Array(B, M[k + '.i'][0], M[k + '.i'][1]), 1)); const D = M[k], m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, defines: { [def]: 1 }, vertexShader: VS, fragmentShader: FS, uniforms: { ...u, lo: { value: V(...D.lo) }, sz: { value: V(...D.hi.map((h, i) => h - D.lo[i])) } } })); m.frustumCulled = false; all.push(m); return m; };
  const body = part('body', 'BODY'), head = o.head = new T.Group(), hm = part('head', 'HEAD'); head.add(hm); o.add(body, head); o.body = body; o.u = u;
  o.setTall = t => { u.tall.value = t; head.position.set(M.neck[0], M.neck[1] * t, M.neck[2]); }; o.setTall(1.24);
  const inv = new T.Matrix4(); hm.onBeforeRender = (r, s, cam) => { inv.copy(hm.matrixWorld).invert(); u.eye.value.setFromMatrixPosition(E.cam.matrixWorld).applyMatrix4(inv); };
  o.light = L => { if (L.sun) { u.SD.value.set(...L.sun.slice(0, 3)).normalize(); u.SC.value.set(...L.sun.slice(3)); } if (L.amb) u.AM.value.set(...L.amb); if (L.k) u.K.value = L.k; };
  o.twin = () => { const u2 = { ...u }; for (const k of ['LP', 'LC']) u2[k] = { value: u[k].value.map(v => v.clone()) }; for (const k of ['SD', 'SC', 'AM', 'eye']) u2[k] = { value: u[k].value.clone() }; for (const k of ['mouth', 'armD', 'armF', 'fcK', 'K']) u2[k] = { value: u[k].value }; u2.LP.value.forEach(v => v.set(0, -50, 0, 0)); const g = new T.Group(), hd = g.head = new T.Group(), own = []; const cp = m => { const q = new T.Mesh(m.geometry, new T.ShaderMaterial({ side: T.DoubleSide, defines: m.material.defines, vertexShader: VS, fragmentShader: FS, uniforms: { ...m.material.uniforms, ...u2 } })); for (const k of ['lo', 'sz']) q.material.uniforms[k] = m.material.uniforms[k]; q.frustumCulled = false; own.push(q); return q; }; const b = cp(body), hh = cp(hm), iv = new T.Matrix4(); hd.position.copy(head.position); hd.add(hh); g.add(b, hd); g.u = u2; hh.onBeforeRender = () => { iv.copy(hh.matrixWorld).invert(); u2.eye.value.setFromMatrixPosition(E.cam.matrixWorld).applyMatrix4(iv); }; g.light = L => { if (L.sun) { u2.SD.value.set(...L.sun.slice(0, 3)).normalize(); u2.SC.value.set(...L.sun.slice(3)); } if (L.amb) u2.AM.value.set(...L.amb); if (L.k) u2.K.value = L.k; }; g.free = () => own.forEach(m => m.material.dispose()); g.visible = false; return g; };
  o.free = () => { all.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); TX.dispose(); }; return o;
};
