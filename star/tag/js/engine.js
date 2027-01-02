window.G = window.G || {};
G.initEngine = function (canvas, opts) {
  const T = THREE, E = {};
  const renderer = E.renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', ...(opts.gl ? { context: opts.gl } : {}) });
  renderer.autoClear = false; renderer.info.autoReset = false;
  renderer.toneMapping = T.AgXToneMapping; renderer.toneMappingExposure = 3.0;
  const half = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  const HT = half ? T.HalfFloatType : T.UnsignedByteType;
  const cam = E.cam = new T.PerspectiveCamera(70, 1, .05, 220); cam.rotation.order = 'YXZ';
  const U = E.U = {
    uTime: { value: 0 }, uRain: { value: 0 }, uFlick: { value: 1 }, uDim: { value: 1 }, uDay: { value: new T.Color(1, 1, 1) }, uAmb: { value: new T.Color(0, 0, 0) }, uFogC: { value: new T.Color(.012, .017, .026) }, uFogD: { value: .012 },
    uBox: { value: new T.Vector4(0, 0, 0, 0) }, uHole: { value: 0 }, uBoxK: { value: 1 }, uFP: { value: new T.Vector3() }, uFD: { value: new T.Vector3(0, 0, -1) }, uFC: { value: new T.Color(0, 0, 0) }, uSM: { value: null }, uSV: { value: new T.Matrix4() }, uSOn: { value: 0 },
    uRef: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uClip: { value: -1e3 }, uPL: { value: [0, 1, 2].map(() => new T.Vector4(0, -99, 0, 1)) }, uPC: { value: [0, 1, 2].map(() => new T.Color(0, 0, 0)) }
  };
  const VS = `
attribute vec2 uv2; attribute vec4 lit; varying vec3 vP,vN;
#ifdef VC
attribute vec3 vcol; varying vec3 vCol; uniform float uTime;
#endif
#ifdef CLOTH
attribute vec4 aK; attribute vec3 aT,aD;
float wd(float z){ return .3+.7*smoothstep(.15,.95,.5+.5*sin(uTime*.37+z*.06)*sin(uTime*.23+1.+z*.03)+.12*sin(uTime*.9+z*.1)); }
vec3 cl(vec3 p,float v,vec3 n0){ float w=wd(p.z),ph=aK.y; float a=aK.z*(w*w*.62+w*.20*sin(uTime*1.9+ph)+.05*sin(uTime*3.1+ph*1.7)); a*=.75+.35*min(v,1.);
  float u=dot(p,aT),k=max(aK.w,0.); float q=sin(u*5.3+v*3.1-uTime*4.2+ph)*.6+sin(u*9.1-v*4.+uTime*5.7+ph*2.)*.25; float st=aK.z>0.&&k>0.?(sin(u*19.+ph*3.+v*1.6)*.6+sin(u*31.-v*2.3+ph)*.4)*.026*(.25+min(v,.9)):0.; return p+n0*(sin(a)*v+q*k*.075*(.35+w)+st)+vec3(0.,(1.-cos(a))*v,0.); }
#endif
 varying vec2 vU; centroid varying vec2 vL; centroid varying vec4 vLit;
void main(){
#ifdef USE_INSTANCING
 vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); w.x+=sin(uTime*1.3+w.x*.7+w.z*.5)*.03*position.y; w.z+=cos(uTime*1.1+w.x*.5)*.02*position.y; vCol=vcol;
#else
 vec4 w=modelMatrix*vec4(position,1.);
#endif
#ifdef CLOTH
 vCol=vcol; vec3 n0=cross(aT,aD),p0=cl(position,aK.x,n0); w=vec4(p0,1.);
#endif
 vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); 
#ifdef CLOTH
 if(aK.w>=0.){ float e=.03,h=aK.z>0.?e:0.; vN=normalize(cross(cl(position+aT*e,aK.x,n0)-p0,cl(position+aD*e,aK.x+h,n0)-p0)); }
#endif
 vU=uv; vL=uv2; vLit=lit; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const FS = `
precision highp float;
varying vec3 vP,vN; varying vec2 vU; centroid varying vec2 vL; centroid varying vec4 vLit;
#ifdef VC
varying vec3 vCol;
#endif
uniform vec4 uBox; uniform float uBoxK; uniform sampler2D map,nmap,lmA,lmB,uSM,uRef; uniform vec2 uSize,uRes; uniform vec3 uCol,uEmi,uDay,uAmb,uFogC,uFP,uFD,uFC; uniform float uHole,uTime,uRain,uFlick,uDim,uFogD,uSOn,uClip,uMet,uBump,uLast,uLB; uniform mat4 uSV; uniform vec4 uPL[3]; uniform vec3 uPC[3];
vec4 bic(sampler2D s,vec2 uv){ vec2 p=uv*2048.-.5,f=fract(p),i=p-f; vec2 f2=f*f,f3=f2*f; vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.; vec2 g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/2048.,h1=(i+1.5+w3/g1)/2048.; return g0.y*(g0.x*texture2D(s,h0)+g1.x*texture2D(s,vec2(h1.x,h0.y)))+g1.y*(g0.x*texture2D(s,vec2(h0.x,h1.y))+g1.x*texture2D(s,h1)); }
vec3 dec(vec3 e){ vec3 x=min(e*e,vec3(.985)); return x/(1.-x); }
float shadow(vec3 p,float nl){ if(uSOn<.5) return 1.; vec4 s=uSV*vec4(p,1.); vec3 q=s.xyz/s.w*.5+.5; if(q.z>1.||q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 1.; float b=.0006+.0012*(1.-nl),r=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) r+=step(q.z-b,texture2D(uSM,q.xy+vec2(float(i),float(j))/768.).r); return r/9.; }
void main(){
  if(vP.y<uClip) discard;
#ifdef HOLE
  if(uHole>.5){ float a=vP.x*.96593-(vP.z+30.)*.25882,b=vP.x*.25882+(vP.z+30.)*.96593; if(abs(a)<.31&&vP.y>.46&&vP.y<1.99&&b>1.&&b<1.6) discard; }
#endif
  vec3 V=cameraPosition-vP; float dist=max(length(V),.001); V/=dist; vec3 N=vN/max(length(vN),1e-4); if(!gl_FrontFacing) N=-N;
#ifdef EMIT
  vec3 col=uEmi*EMIT;
#else
  vec2 uv=vU/uSize; vec4 tx=vec4(uCol,1.); vec3 nr=vec3(.5,.5,.8);
#ifdef TEX
  tx=texture2D(map,uv); nr=texture2D(nmap,uv).xyz;
#ifdef MIXT
  { vec2 u2=mat2(.86,.5,-.5,.86)*vU*.83/uSize+vec2(.37,.61); vec2 g=vU*.42,i=floor(g),f=fract(g); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(12.98,78.23)),dot(i+vec2(1.,0.),vec2(12.98,78.23)),dot(i+vec2(0.,1.),vec2(12.98,78.23)),dot(i+1.,vec2(12.98,78.23))))*43758.5); float k=smoothstep(.38,.62,mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)); tx=mix(tx,texture2D(map,u2),k); nr=mix(nr,texture2D(nmap,u2).xyz,k); }
#endif
#endif
#ifdef ALPHA
  if(tx.a<ALPHA) discard;
#endif
  vec3 alb=tx.rgb;
#ifdef VC
  alb=vCol;
#ifdef CLOTH
  { vec2 g=vU*3.1,i=floor(g),f=fract(g); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(12.98,78.23)),dot(i+vec2(1.,0.),vec2(12.98,78.23)),dot(i+vec2(0.,1.),vec2(12.98,78.23)),dot(i+1.,vec2(12.98,78.23))))*4375.8); alb*=.66+.42*mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
#endif
#endif
  vec2 nt=(nr.xy*2.-1.)*uBump; float rough=nr.z;
#ifdef TEX
  vec3 dp1=dFdx(vP),dp2=dFdy(vP); vec2 du1=dFdx(uv),du2=dFdy(uv); vec3 p2=cross(dp2,N),p1=cross(N,dp1); vec3 Tn=p2*du1.x+p1*du2.x, Bn=p2*du1.y+p1*du2.y; float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12)); vec3 Np=normalize(N+(Tn*nt.x+Bn*nt.y)*im);
#else
  vec3 Np=N;
#endif
#ifdef PUD
  { // 積水：集中在欄杆邊和漏水的地方，邊緣有一圈潮濕
    vec2 g=vP.xz*1.15; vec2 g2=vP.xz*vec2(3.1,2.3); 
#define VN(q) mix(mix(HH(floor(q)),HH(floor(q)+vec2(1.,0.)),SM(fract(q)).x),mix(HH(floor(q)+vec2(0.,1.)),HH(floor(q)+1.),SM(fract(q)).x),SM(fract(q)).y)
#define HH(q) fract(sin(dot(q,vec2(12.98,78.23)))*4375.8)
#define SM(f) ((f)*(f)*(3.-2.*(f)))
    float n=VN(g)*.62+VN(g2)*.28+VN(g2*2.7)*.10; float e=vP.x>-.1?smoothstep(1.35,2.45,vP.x)*.24-smoothstep(1.5,.7,vP.x)*.10:-.16; float d=length((vP.xz-vec2(2.05,-8.4))*vec2(1.,.55)); e+=.30*smoothstep(1.5,.2,d); d=length((vP.xz-vec2(1.9,-26.2))*vec2(1.,.5)); e+=.24*smoothstep(1.4,.2,d);
    float w=smoothstep(.655,.685,n+e),damp=smoothstep(.50,.67,n+e); alb*=mix(1.,.62,damp); alb*=mix(1.,.55,w); rough=mix(mix(rough,rough*.72,damp),.03,w); nt*=1.-.92*w; Np=normalize(mix(Np,N,w*.94)); }
#endif
#ifdef RAIN
  if(uRain>.5){ // 雨點打在積水上的漣漪；乾一點的地方只是發亮
    float wet=smoothstep(.45,.10,rough),dk=1.-smoothstep(9.,17.,dist); vec2 rp=vec2(0.); if(dk*wet>.01) for(int k=0;k<2;k++){ float sc=k==0?3.1:4.7; vec2 g=vP.xz*sc+float(k)*7.3,c=floor(g),f=fract(g)-.5; vec2 h=fract(sin(vec2(dot(c,vec2(12.98,78.23)),dot(c,vec2(39.35,11.14))))*43758.5); float t=fract(uTime*(1.05+.5*h.x)+h.y),n=floor(uTime*(1.05+.5*h.x)+h.y); vec2 o=(fract(sin(vec2(n*17.1+h.x*9.,n*9.7+h.y*7.))*4375.5)-.5)*.42,d=f-o; float r=length(d),w=(r-t*.52)*30.; rp+=d/max(r,.01)*sin(w)*exp(-w*w*.09)*(1.-t)*smoothstep(.5,.36,max(abs(f.x),abs(f.y))); }
    nt+=rp*wet*dk*.55; Np=normalize(N+vec3(rp.x,0.,rp.y)*wet*dk*.42+(Np-N)); alb*=.86; rough=mix(rough,rough*.80,step(.1,rough)); }
#endif
#ifdef LM
  vec3 L=dec(bic(lmA,vL).rgb)*uDay; 
#ifdef LMB
  L+=dec(bic(lmB,vL).rrr)*vec3(.72,1.,.86)*uFlick;
#endif
#else
  vec3 L=dec(vLit.rgb)*uDay+dec(vLit.aaa)*vec3(.72,1.,.86)*uFlick;
#endif
if(vP.x>uBox.x&&vP.x<uBox.y&&vP.z>uBox.z&&vP.z<uBox.w) L*=uBoxK;
L+=uAmb*(.75+.35*N.y);
#ifdef CLOTH
  { float m=dot(N,vec3(-.54,.64,.54)); L*=.50+(m>0.?.95*m:-.45*m); }
#endif
  L*=clamp(1.+nt.x*.55+nt.y*.75,.45,1.7)*uDim; vec3 col=alb*L; float gl=clamp(1.-rough,0.,1.); gl*=gl;
  { vec3 ax=dFdx(Np),ay=dFdy(Np); gl*=1./(1.+6.*(dot(ax,ax)+dot(ay,ay))); }
  // 手電筒
  vec3 F=uFP-vP; float fd=max(length(F),.01); F/=fd; float ca=dot(-F,uFD); float cone=smoothstep(.80,.93,ca)*.55+smoothstep(.90,.985,ca)*.75+smoothstep(.975,.999,ca)*.35; float nl=max(dot(Np,F),0.);
  if(cone>0.&&uFC.r>0.){ float sh=shadow(vP,nl); vec3 Hf=F+V; Hf/=max(length(Hf),1e-3); float sp=min(pow(clamp(dot(Np,Hf),.0001,1.),mix(8.,120.,gl))*mix(.05,1.4,gl),.8); col+=uFC*cone*sh*(alb*nl+sp*mix(vec3(.05),alb,uMet))/(1.+.12*fd+.055*fd*fd)*mix(.5,1.,smoothstep(.8,5.,fd)); }
  for(int i=0;i<3;i++){ vec3 D=uPL[i].xyz-vP; float d2=dot(D,D); float n2=max(dot(Np,D)*inversesqrt(max(d2,1e-4)),0.); col+=alb*uPC[i]*n2/(1.+d2*uPL[i].w); }
#ifdef FLOOR
  float fr=.03+.97*pow(clamp(1.-dot(V,normalize(mix(N,Np,.5))),.0001,1.),5.); vec2 sc=gl_FragCoord.xy/uRes+nt*.02; sc.x=1.-sc.x; float bl=rough*rough*.02; vec3 rf=vec3(0.); 
  rf+=texture2D(uRef,sc).rgb*.34+(texture2D(uRef,sc+vec2(bl,bl*2.)).rgb+texture2D(uRef,sc+vec2(-bl,bl*3.)).rgb+texture2D(uRef,sc+vec2(bl,-bl*2.)).rgb+texture2D(uRef,sc+vec2(-bl,-bl*3.)).rgb)*.165;
  rf/=1.+2.4*max(rf.r,max(rf.g,rf.b)); col+=rf*fr*mix(1.1,.10,smoothstep(.05,.62,rough))*1.15;
#else
  float fr2=pow(clamp(1.-dot(V,Np),.0001,1.),4.); col+=L*fr2*gl*.35;
#endif
#endif
#ifdef GLASS
  float g=pow(clamp(1.-abs(dot(V,N)),.0001,1.),3.); gl_FragColor=vec4(uFogC*2.5*g+col*.25,.12+.55*g); return;
#endif
  float fg=1.-exp(-pow(dist*uFogD,1.35)); col=mix(col,uFogC*uDim,fg);
#ifdef EMIT
  col/=max(1.,max(col.r,max(col.g,col.b))/12.);
#else
  col/=max(1.,max(col.r,max(col.g,col.b))/2.5);
#endif
  if(!(col.r>=0.&&col.g>=0.&&col.b>=0.)) col=uFogC*uDim; gl_FragColor=vec4(col,1.);
}`;
  const loader = new T.TextureLoader();
  // 載入的時候分段做，每一段讓出來一下，畫面和按鈕才不會卡住
  let at0 = 0; const air = () => { const n = performance.now(); if (n - at0 < 10) return; return new Promise(r => setTimeout(() => { at0 = performance.now(); r(); })); };
  E.openPack = async function (url, on) {
    const r = await fetch(url); if (r.ok === false) throw new Error(url + ' ' + r.status); let t;
    if (r.body && r.body.getReader) { const rd = r.body.getReader(), L = []; let n = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; L.push(value); n += value.length; on && on(n); } t = await new Blob(L).text(); } else t = await r.text();
    const J = JSON.parse(t); t = null; const B = new Uint8Array(J.n), s = J.d, C = 1 << 18; for (let i = 0, o = 0; i < s.length; i += C) { await air(); const x = atob(s.substr(i, C)); for (let k = 0; k < x.length; k++) B[o++] = x.charCodeAt(k); }
    const H = J.h, u8 = f => B.subarray(H[f][0], H[f][0] + H[f][1]); return { has: f => f in H, u8, json: f => JSON.parse(new TextDecoder().decode(u8(f))), buf: f => u8(f).slice().buffer };
  };
  E.unfz = async (u8, F) => {
    const s = new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), O = new ArrayBuffer(F.n); let p = 0;
    for (const [off, n, b, st, m, ref] of F.p) {
      const r = n / st, I = b === 1 ? Uint8Array : b === 2 ? Uint16Array : Uint32Array, V = new (m === 3 ? Float32Array : I)(O, off, n), R = m === 4 ? new I(O, ref, n) : null;
      for (let c = 0; c < st; c++, p += r * b) { await air(); for (let i = 0, a = 0, k = c; i < r; i++, k += st) {
        let x = s[p + i]; if (b > 1) x |= s[p + r + i] << 8; if (b > 2) x |= s[p + 2 * r + i] << 16 | s[p + 3 * r + i] << 24;
        if (m === 0) V[k] = x; else if (m === 2) { V[k] = a - x; if (!x) a++; } else { a = a + ((x >>> 1) ^ -(x & 1)) | 0; V[k] = m === 3 ? a / 2048 : m === 4 ? a + R[k] : a; }
      } }
    }
    return O;
  };
  const mkURL = u => G.mkURL ? G.mkURL(u) : URL.createObjectURL(new Blob([u], { type: 'image/webp' }));
  const tex = E.tex = (pk, f, srgb, mirror) => new Promise((ok, no) => { const url = mkURL(pk.u8(f)); const go = (url, fb) => loader.load(url, t => { if (typeof url === 'string') URL.revokeObjectURL(url);
    t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = mirror ? T.MirroredRepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = opts.low ? 8 : 16; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.flipY = !!mirror; ok(t); }, undefined, e => { if (!fb) return no(e); const u = pk.u8(f); let b = ''; for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); go('data:image/webp;base64,' + btoa(b), false); }); go(url, typeof url === 'string'); });
  const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
  E.mat = (def, u, extra) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, defines: def, uniforms: { ...U, map: { value: null }, nmap: { value: null }, lmA: { value: null }, lmB: { value: null }, uSize: { value: new T.Vector2(1, 1) }, uCol: { value: new T.Color(.5, .5, .5) }, uEmi: { value: new T.Color(0, 0, 0) }, uMet: { value: 0 }, uBump: { value: 1 }, ...u }, side: T.DoubleSide, ...extra });
  E.loadScene = async function (url, cfg = {}, on) {
    const pk = await E.openPack(url, on), J = pk.json('scene.json'), M = {}, B = await E.unfz(pk.u8('scene.fz'), J.fz);
    const A = { pos: Uint16Array, nor: Int8Array, uv: Float32Array, uv2: Uint16Array, lit: Uint8Array, idx: Uint32Array }, at = {};
    for (const k in A) at[k] = new A[k](B, J.parts[k][0], J.parts[k][1]);
    const lm = []; for (let p = 0; p < J.pages; p++) lm.push(Promise.all([tex(pk, `lm${p}a.webp`), J.flicker ? tex(pk, `lm${p}b.webp`) : null]));
    const names = [...new Set(J.groups.map(g => g.m))]; for (const n of names) if (J.mats[n] && J.mats[n].size) M[n] = pk.has(n + '_c.webp') ? Promise.all([tex(pk, `${n}_c.webp`, true, true), tex(pk, `${n}_n.webp`, false, true)]) : cfg.share && cfg.share(n);
    const LM = await Promise.all(lm), MT = {}; for (const n in M) MT[n] = await M[n];
    const g0 = new T.BufferGeometry(); const ib = new T.BufferAttribute(at.idx, 1);
    const att = { position: new T.BufferAttribute(at.pos, 4, true), normal: new T.BufferAttribute(at.nor, 4, true), uv: new T.BufferAttribute(at.uv, 2), uv2: new T.BufferAttribute(at.uv2, 2, true), lit: new T.BufferAttribute(at.lit, 4, true) };
    const grp = new T.Group(); const s = J.hi.map((h, i) => h - J.lo[i]); grp.meshes = [];
    const box = new T.Box3(), v = new T.Vector3();
    const SC = {}, sh = [];
    for (const g of J.groups) {
      await air(); const m = J.mats[g.m], def = {}, u = { uCol: { value: new T.Color(...(m.avg || [.5, .5, .5])) }, uMet: { value: m.metal || 0 } }; let ex = {};
      if (m.emit) { def.EMIT = cfg.flick && cfg.flick.includes(g.m) ? 'uFlick' : '1.'; u.uEmi = { value: new T.Color(...m.emit) }; }
      else { if (MT[g.m]) { def.TEX = 1; u.map = { value: MT[g.m][0] }; u.nmap = { value: MT[g.m][1] }; u.uSize = { value: new T.Vector2(m.size[0], m.size[1]) }; } if (cfg.mix === g.m) def.MIXT = 1; if (m.alpha) def.ALPHA = '.35'; if (g.m === 'glass') { def.GLASS = 1; delete def.ALPHA; ex = { transparent: true, depthWrite: false }; }
        if (g.p >= 0) { def.LM = 1; u.lmA = { value: LM[g.p][0] }; if (J.flicker) { def.LMB = 1; u.lmB = { value: LM[g.p][1] }; } } if (cfg.floor && cfg.floor.includes(g.m) && g.p >= 0) { def.FLOOR = 1; if (cfg.pud) def.PUD = 1; if (cfg.rain && g.m === 'road') def.RAIN = 1; } }
      const mt = E.mat(def, u, ex), cells = {}; const ix = at.idx, ps = at.pos, CZ = g.n > 12000 ? (cfg.cell || 12) : g.n > 2400 ? 36 : 400;
      for (let i = g.s; i < g.s + g.n; i += 3) { const a = ix[i] * 4; const x = J.lo[0] + ps[a] / 65535 * s[0], z = J.lo[2] + ps[a + 2] / 65535 * s[2]; const k = Math.floor(x / CZ) + '_' + Math.floor(z / CZ); (cells[k] = cells[k] || []).push(ix[i], ix[i + 1], ix[i + 2]); if (!m.emit && g.m !== 'glass' && !(cfg.nosh && cfg.nosh.includes(g.m))) { const q = Math.floor(x / 9) + '_' + Math.floor(z / 9); (SC[q] = SC[q] || []).push(ix[i], ix[i + 1], ix[i + 2]); } }
      for (const k in cells) {
        await air(); const ge = new T.BufferGeometry(); for (const a in att) ge.setAttribute(a, att[a]); ge.setIndex(new T.BufferAttribute(new Uint32Array(cells[k]), 1)); box.makeEmpty();
        for (const q of cells[k]) box.expandByPoint(v.set(ps[q * 4] / 65535, ps[q * 4 + 1] / 65535, ps[q * 4 + 2] / 65535)); ge.boundingBox = box.clone(); ge.boundingSphere = box.getBoundingSphere(new T.Sphere());
        const me = new T.Mesh(ge, mt); me.position.set(...J.lo); me.scale.set(...s); me.name = g.m; me.userData.floor = !!def.FLOOR; me.userData.tiny = g.n < 900 || (cfg.nosh && cfg.nosh.includes(g.m)); me.userData.r = g.r; me.userData.solid = !m.emit && g.m !== 'glass'; if (g.m === 'glass') me.renderOrder = 5; grp.add(me); grp.meshes.push(me);
      }
    }
    for (const k in SC) { await air(); const ge = new T.BufferGeometry(); ge.setAttribute('position', att.position); ge.setIndex(new T.BufferAttribute(new Uint32Array(SC[k]), 1)); box.makeEmpty(); for (const q of SC[k]) box.expandByPoint(v.set(at.pos[q * 4] / 65535, at.pos[q * 4 + 1] / 65535, at.pos[q * 4 + 2] / 65535)); ge.boundingBox = box.clone(); ge.boundingSphere = box.getBoundingSphere(new T.Sphere()); const me = new T.Mesh(ge, depthMat); me.position.set(...J.lo); me.scale.set(...s); sh.push(me); }
    grp.shadow = new T.Group(); sh.forEach(m => grp.shadow.add(m));
    grp.J = J; if (pk.has('grass.json')) G.grass(E, grp, pk.json('grass.json')); if (cfg.wind && G.wind) G.wind(E, grp, at, J); if (cfg.rain && G.rain) G.rain(E, grp); return grp;
  };
  const VS2 = VS.replace('vN=normalize(mat3(modelMatrix)*normal);', '\n#ifdef BAKED\n vN=normalize(normal);\n#else\n vN=normalize(mat3(modelMatrix)*normal);\n#endif\n');
  const mk = E.mat; E.mat = (d, u, x) => { const m = mk(d, u, x); m.vertexShader = VS2; return m; };
  const _ls = E.loadScene; E.loadScene = async (...a) => { const g = await _ls(...a); g.meshes.forEach(m => { m.material.defines.BAKED = 1; }); return g; };
  E.sky = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...U, a: { value: new T.Color(.012, .020, .046) }, b: { value: new T.Color(.036, .048, .070) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `precision highp float; varying vec3 d;uniform vec3 a,b;uniform float uDim,uTime; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 q=normalize(d);float t=clamp(q.y*1.6,0.,1.);vec3 c=mix(b,a,sqrt(t)); vec2 u=q.xz/(q.y+.25)*2.; float k=n(u*1.3+uTime*.01)*.55+n(u*3.1-uTime*.012)*.3+n(u*7.)*.15; c*=.75+.75*smoothstep(.35,.8,k)*(1.-t*.4); vec2 sp=q.xz/(q.y+.3)*70.,g=floor(sp),fp=fract(sp)-.5-(vec2(h(g+1.),h(g+2.))-.5)*.6; float s=step(.9972,h(g))*smoothstep(.55,.3,k)*smoothstep(.15,.4,q.y)*exp(-dot(fp,fp)*160.); c+=s*.10*(.4+h(g+3.)); c=mix(c,b*vec3(.16,.17,.17),smoothstep(.012,-.02,q.y)); gl_FragColor=vec4(c*uDim,1.);}` })); E.sky.frustumCulled = false; E.sky.renderOrder = -1;
  const scene = E.scene = new T.Scene(); scene.add(E.sky); scene.matrixWorldAutoUpdate = true;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
  const pass = (fs, u) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;varying vec2 u;' + fs });
  const down = pass('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float W=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 m=min(texture2D(t,u+o).rgb,vec3(12.));float w=th>0.?1./(1.+max(m.r,max(m.g,m.b))):1.;c+=m*w;W+=w;}c/=W;float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th*.6,th*1.6,l):1.;gl_FragColor=vec4(c,1.);}', { t: { value: null }, px: { value: new T.Vector2() }, th: { value: 0 } });
  const up = pass('uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=2.*(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb);c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}', { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }); up.blending = T.AdditiveBlending; up.transparent = true;
  const fin = pass(`uniform sampler2D t,b;uniform float uTime,fade,wob,red,asp,grain,spd;uniform vec2 px;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=u;q+=wob*.012*vec2(sin(u.y*22.+uTime*5.),cos(u.x*19.+uTime*4.));vec2 d=q-.5;float r=length(d*vec2(min(asp,1.)*1.1,min(1./asp,1.)*1.1));vec3 c;float ca=.0012+wob*.006;c.r=texture2D(t,q+d*ca*r*3.).r;c.g=texture2D(t,q).g;c.b=texture2D(t,q-d*ca*r*3.).b;if(spd>.01){vec2 e=q-.5;float m=smoothstep(.16,.62,length(e))*spd;c=(c+texture2D(t,q-e*.05*m).rgb+texture2D(t,q-e*.10*m).rgb+texture2D(t,q-e*.15*m).rgb)*.25;}c+=texture2D(b,q).rgb*.16;c*=1.-smoothstep(.32,1.05,r)*.62;c*=fade;
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
c=gl_FragColor.rgb;c=mix(c,c*vec3(1.25,.55,.5),red);if(spd>.01){vec2 e=(u-.5)*vec2(asp,1.);float a=atan(e.y,e.x)*26.,n=h(vec2(floor(a),floor(uTime*16.)));float w=1.-abs(fract(a)-.5)*2.,l=smoothstep(.42+.25*n,.95,length(e));c=mix(c,vec3(.80,.90,1.),step(.62,n)*w*w*l*spd*.34);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
c=gl_FragColor.rgb;c=clamp((c-.03)/.94,0.,1.);c=mix(c,c*c*(3.-2.*c),.42);c+=(h(u*vec2(913.,717.)+fract(uTime)*7.)-.5)*grain*(1.-.5*c.g);gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, uTime: U.uTime, fade: { value: 1 }, wob: { value: 0 }, red: { value: 0 }, spd: { value: 0 }, asp: { value: 1 }, grain: { value: .045 }, px: { value: new T.Vector2() } }); fin.toneMapped = true;
  E.fx = fin.uniforms;
  const rt = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HT, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
  let main, refl, chain = [], SM = null, W = 0, H = 0, q = { bloom: 4, refl: .5, shadow: true, msaa: 4 };
  E.setSize = function (w, h, dpr, quality) {
    Object.assign(q, quality || {}); renderer.setPixelRatio(1); W = Math.round(w * dpr); H = Math.round(h * dpr); renderer.setSize(W, H, false); canvas.style && (canvas.style.width = w + 'px', canvas.style.height = h + 'px');
    [main, refl, ...chain].forEach(r => r && r.dispose()); main = rt(W, H, { depthBuffer: true, samples: q.msaa }); refl = rt(W * q.refl, H * q.refl, { depthBuffer: true }); chain = []; for (let i = 1; i <= q.bloom; i++) chain.push(rt(W / 2 ** i, H / 2 ** i));
    cam.aspect = w / h; const hf = w > h ? 66 : 78; cam.fov = E.hf = hf; cam.updateProjectionMatrix(); U.uRes.value.set(W, H); fin.uniforms.asp.value = w / h;
    if (q.shadow && !SM) { SM = new T.WebGLRenderTarget(768, 768, { depthTexture: new T.DepthTexture(768, 768, T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter }); U.uSM.value = SM.depthTexture; } U.uSOn.value = q.shadow ? 1 : 0; E.size = [W, H];
  };
  const fcam = new T.PerspectiveCamera(74, 1, .25, 32), mcam = new T.PerspectiveCamera(), dark = new T.Texture(); const plane = new T.Plane(), V3 = () => new T.Vector3(), tmp = V3(), clipV = new T.Vector4();
  E.flash = { on: false, pow: 1, k: 0 };
  const blit = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(qs, qc); };
  Object.defineProperty(E, 'refl', { get: () => q.refl }); E.floorY = 0; const shS = new T.Scene();
  E.render = function (time) {
    renderer.info.reset(); U.uTime.value = time; cam.updateMatrixWorld(); const d = tmp.set(0, 0, -1).applyQuaternion(cam.quaternion);
    const f = E.flash; f.k += ((f.on ? 1 : 0) - f.k) * .3; if (f.k < .01) f.k = 0; U.uFC.value.setRGB(1.25, 1.10, .88).multiplyScalar(f.k * f.pow); U.uFP.value.set(.16, -.20, -.02).applyQuaternion(cam.quaternion).add(cam.position); if (!f.dir) f.dir = d.clone(); f.dir.lerp(d, .28).normalize(); U.uFD.value.copy(f.dir);
        if (q.shadow && f.k > 0) { fcam.position.copy(U.uFP.value); fcam.up.set(0, 1, 0); fcam.lookAt(tmp.copy(fcam.position).add(f.dir)); fcam.updateMatrixWorld(); U.uSV.value.multiplyMatrices(fcam.projectionMatrix, fcam.matrixWorldInverse); renderer.setRenderTarget(SM); renderer.clear(); shS.children.length = 0; scene.children.forEach(o => { if (o.shadow) { shS.children.push(o.shadow); o.shadow.parent = shS; } }); (E.casters || []).forEach(o => { shS.children.push(o); }); renderer.render(shS, fcam); }
    const fl = []; scene.traverse(o => { if (o.isMesh && o.visible && (o.userData.floor || o.userData.noref || o.userData.tiny)) fl.push(o); });
    if (q.refl && fl.length && !E.noref) {
      const y = E.floorY; mcam.projectionMatrix.copy(cam.projectionMatrix); const e = cam.matrixWorld; const R = new T.Matrix4().makeScale(1, -1, 1); R.elements[13] = 2 * y; mcam.matrixAutoUpdate = false; mcam.matrixWorldAutoUpdate = false; mcam.matrixWorld.multiplyMatrices(R, e); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert();
      const FX = new T.Matrix4().makeScale(-1, 1, 1); mcam.projectionMatrix.premultiply(FX); mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert(); fl.forEach(o => o.visible = false); U.uClip.value = y + .004; renderer.setRenderTarget(refl); renderer.setClearColor(0, 1); renderer.clear(); mcam.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); renderer.render(scene, mcam); U.uClip.value = -1e3; fl.forEach(o => o.visible = true); U.uRef.value = refl.texture;
    }
    renderer.setRenderTarget(main); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, cam); if (E.over) { renderer.clearDepth(); renderer.render(E.over.s, E.over.c); }
    let src = main; chain.forEach((c, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(.5 / src.width, .5 / src.height); down.uniforms.th.value = i ? 0 : .28; blit(down, c); src = c; });
    for (let i = chain.length - 1; i > 0; i--) { up.uniforms.t.value = chain[i].texture; up.uniforms.px.value.set(1 / chain[i].width, 1 / chain[i].height); up.uniforms.k.value = .9; blit(up, chain[i - 1]); }
    fin.uniforms.t.value = main.texture; fin.uniforms.b.value = chain[0].texture; blit(fin, null);
  };
  return E;
};
G.grass = function (E, grp, D) {
  const T = THREE, col = { gr: [.060, .075, .028], dry: [.17, .125, .060] }, m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  const mat = E.mat({ VC: 1 }, {});
  for (const k in D.inst) { const M = D.mesh[k], n = M.p.length / 3, g0 = { p: new Float32Array(M.p), n: new Float32Array(n * 3), c: new Float32Array(n * 3), l: new Uint8Array(n * 4) };
    for (let i = 0; i < n; i++) { g0.n[i * 3 + 1] = 1; const c = col[M.m[M.c[i]]] || col.gr, h = Math.min(1, M.p[i * 3 + 1] / .35); for (let j = 0; j < 3; j++) g0.c[i * 3 + j] = c[j] * (.35 + .9 * h); g0.l.set([...(D.lit || [128, 138, 158]), 0], i * 4); }
    const cells = {}; for (const a of D.inst[k]) { const c = Math.floor(a[0] / 14) + '_' + Math.floor(a[2] / 14); (cells[c] = cells[c] || []).push(a); }
    for (const c in cells) { const A = cells[c], g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(g0.p, 3)); g.setAttribute('normal', new T.BufferAttribute(g0.n, 3)); g.setAttribute('vcol', new T.BufferAttribute(g0.c, 3)); g.setAttribute('lit', new T.BufferAttribute(g0.l, 4, true)); g.setIndex(M.i); const I = new T.InstancedMesh(g, mat, A.length); A.forEach((a, i) => { e.set(0, a[3], 0); q.setFromEuler(e); m4.compose(new T.Vector3(a[0], a[1], a[2]), q, new T.Vector3(a[4], a[5], a[4])); I.setMatrixAt(i, m4); }); I.computeBoundingSphere(); I.userData.nosh = true; I.userData.noref = true; grp.add(I); } }
};
