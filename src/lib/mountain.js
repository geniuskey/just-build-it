// 등산 지도: 겹겹의 능선 + 하늘(시간대) + 앞쪽의 큰 산 단면 + 점선 등산로.
// phase(0..8)가 시간과 고도를 함께 정한다: 0 해질녘 → 2 푸른 시간 → 4 밤 · 은하수 → 5.5 달 · 구름 바다 → 6.5 오로라 → 7.3 여명 → 8 일출.
// 좌표는 논리 픽셀(1920×1080, y 아래로). 산 단면 함수 prof(u)는 GLSL과 JS에 똑같이 있다(캠프 위치를 JS에서 계산하려고).
(() => {
  const T = window.THREE;
  const { clamp, lerp, rng } = Deck.util;
  const X0 = 40, XW = 1840, YB = 950, HS = 750, SUMMIT = 0.905;

  const prof = (u) => {
    const l = Math.pow(clamp(u / SUMMIT), 1.32);
    const r = 1 - Math.max(u - SUMMIT, 0) * 5.4;
    let h = u < SUMMIT ? l : r;
    const k = 1 - smooth(0.8, SUMMIT, u) + smooth(SUMMIT, 0.95, u);
    h += (0.022 * Math.sin(u * 29 + 1.3) + 0.014 * Math.sin(u * 63 + 0.4) + 0.008 * Math.sin(u * 131 + 2.1)) * k * (0.6 + 0.4 * (1 - u));
    return h;
  };
  function smooth(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  const X = (u) => X0 + u * XW;
  const Y = (u, rise = 1) => YB - prof(u) * HS * rise;
  // 등산로: 능선 조금 아래를 지그재그로
  const TY = (u, rise = 1) => Y(u, rise) + (24 + 9 * Math.sin(u * 47)) * rise * (1 - smooth(0.86, SUMMIT, u));

  const GLSL = /* glsl */ `${Deck.glsl.noise}
uniform vec4 uView; uniform float uPx, uPhase, uFront, uRise, uLand, uSnow, uSunUp, uGlow, uVeil;
const float X0=${X0}., XW=${XW}., YB=${YB}., HS=${HS}., SUMMIT=${SUMMIT};
float prof(float u){
  float l=pow(clamp(u/SUMMIT,0.,1.),1.32);
  float r=1.-max(u-SUMMIT,0.)*5.4;
  float h=u<SUMMIT?l:r;
  float k=1.-smoothstep(.8,SUMMIT,u)+smoothstep(SUMMIT,.95,u);
  h+=(.022*sin(u*29.+1.3)+.014*sin(u*63.+.4)+.008*sin(u*131.+2.1))*k*(.6+.4*(1.-u));
  return h;
}
// 시간대별 하늘 색 (천정 · 중간 · 지평선)
const int NK=7;
const float PK[7]=float[7](0.,2.,4.,5.5,6.6,7.3,8.);
const vec3 ZEN[7]=vec3[7](vec3(.035,.045,.15),vec3(.012,.025,.10),vec3(.003,.005,.018),vec3(.005,.008,.026),vec3(.004,.010,.024),vec3(.012,.018,.06),vec3(.06,.12,.32));
const vec3 MID[7]=vec3[7](vec3(.30,.15,.30),vec3(.05,.07,.20),vec3(.008,.012,.04),vec3(.016,.024,.06),vec3(.010,.030,.045),vec3(.07,.05,.15),vec3(.45,.32,.42));
const vec3 HOR[7]=vec3[7](vec3(1.05,.42,.18),vec3(.26,.20,.34),vec3(.03,.04,.08),vec3(.05,.065,.12),vec3(.03,.08,.09),vec3(.50,.17,.15),vec3(1.7,.72,.26));
vec3 key3(const vec3 A[7], float ph){
  vec3 c=A[0];
  for(int i=0;i<NK-1;i++){ float t=clamp((ph-PK[i])/(PK[i+1]-PK[i]),0.,1.); if(ph>=PK[i]) c=mix(A[i],A[i+1],t*t*(3.-2.*t)); }
  return c;
}
const float HZ=560.;
vec3 sky(vec2 p, float ph){
  float h=clamp((HZ-p.y)/760.,-.3,1.2);
  vec3 z=key3(ZEN,ph), m=key3(MID,ph), hr=key3(HOR,ph);
  vec3 c=mix(hr,m,smoothstep(0.,.32,h)); c=mix(c,z,smoothstep(.22,1.,h));
  // 해 / 해가 진 쪽의 빛
  vec2 sp=vec2(1560., HZ+40.-uSunUp*150.);
  float sd=length((p-sp)*vec2(1.,1.25));
  float glowA=exp(-sd/520.)*(.55*(1.-smoothstep(0.,1.,ph))+.5*smoothstep(6.9,8.,ph));
  c+=vec3(1.,.5,.2)*glowA;
  c+=vec3(1.,.85,.6)*exp(-sd/60.)*1.6*uSunUp;
  c+=vec3(1.,.95,.85)*(1.-smoothstep(40.,46.,sd))*14.*uSunUp;
  // 별
  float st=smoothstep(1.,3.2,ph)*(1.-smoothstep(6.9,7.9,ph));
  if(st>0.){
    for(int l=0;l<2;l++){
      float sc=l==0?3.2:1.7;
      vec2 g=p/sc/ (l==0?9.:5.5); vec2 i=floor(g), f=fract(g);
      vec3 hh=hash32(i+float(l)*31.7);
      float on=step(l==0?.86:.94,hh.z);
      float tw=.55+.45*sin(uTime*(1.5+hh.x*3.)+hh.y*40.);
      float d=length(f-.2-hh.xy*.6);
      c+=vec3(.8,.85,1.)*on*tw*(1.-smoothstep(0.,.09,d))*(l==0?.55:1.6)*st*smoothstep(-.05,.25,h);
    }
  }
  // 은하수
  float mw=smoothstep(3.,4.4,ph)*(1.-smoothstep(6.3,7.3,ph));
  if(mw>0.){
    vec2 q=p-vec2(900.,120.); float ang=-.42; vec2 r=vec2(q.x*cos(ang)-q.y*sin(ang), q.x*sin(ang)+q.y*cos(ang));
    float band=exp(-pow(r.y/170.,2.));
    float n=fbm(r*.004+vec2(uTime*.002,0.)), dust=fbm(r*.011+7.3);
    vec3 mwc=mix(vec3(.18,.2,.38),vec3(.42,.34,.30),smoothstep(.4,.8,n));
    c+=mwc*band*smoothstep(.3,.9,n)*(1.-.75*smoothstep(.45,.7,dust))*.55*mw*smoothstep(0.,.3,h);
  }
  // 달
  float moon=smoothstep(4.5,5.4,ph)*(1.-smoothstep(6.6,7.4,ph));
  if(moon>0.){
    vec2 mp=vec2(1460.,210.); float md=length(p-mp);
    c+=vec3(.55,.62,.85)*exp(-md/240.)*.35*moon;
    float disc=1.-smoothstep(32.,34.,md);
    float tex=.82+.18*fbm((p-mp)*.06);
    c=mix(c, vec3(1.25,1.25,1.15)*tex*1.4, disc*moon);
  }
  // 오로라
  float au=smoothstep(5.7,6.4,ph)*(1.-smoothstep(6.9,7.4,ph));
  if(au>0.){
    float x=p.x*.0016;
    float base=330.+70.*sin(x*2.3+uTime*.05)+40.*sin(x*5.1-uTime*.08);
    float dy=base-p.y;
    float curtain=smoothstep(-20.,60.,dy)*exp(-max(dy,0.)/230.);
    float rays=.55+.45*sin(p.x*.045+fbm(vec2(x*3.,uTime*.06))*9.);
    rays*=.6+.4*fbm(vec2(p.x*.012,uTime*.1));
    vec3 ac=mix(vec3(.08,1.,.45),vec3(.55,.25,1.),smoothstep(30.,260.,dy));
    c+=ac*curtain*rays*.42*au*smoothstep(-.1,.2,h);
  }
  return c;
}
// 먼 능선 (k=0 가장 멂)
float ridge(float x, float k){
  float f=.0011+k*.00045;
  float n=fbm(vec2(x*f+k*13.7, k*3.1));
  float n2=vnoise(vec2(x*f*4.+k*5., k));
  return n*.85+n2*.15;
}
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  float ph=uPhase;
  vec3 col=sky(p,ph);
  // 고도: 오를수록 먼 능선이 지평선 아래로 내려간다
  float alt=clamp(ph/8.,0.,1.);
  vec3 hz=key3(HOR,ph), md=key3(MID,ph);
  vec3 moonL=vec3(.5,.6,.9)*smoothstep(4.6,5.6,ph)*(1.-smoothstep(6.8,7.6,ph));
  vec3 sunL=vec3(1.4,.75,.35)*(smoothstep(7.2,8.,ph)+.6*(1.-smoothstep(0.,.8,ph)));
  for(int i=0;i<5;i++){
    float k=float(i);
    float y0=HZ-70.+k*58.+alt*(70.+k*95.);
    float amp=120.+k*40.;
    float ry=y0-ridge(p.x,k)*amp;
    float cover=smoothstep(ry-uPx,ry+uPx,p.y);
    float depth=(k+1.)/5.;
    vec3 rc=mix(mix(hz,md,.55), vec3(.006,.007,.014), depth*.82);
    float rim=exp(-max(p.y-ry,0.)/6.)*(.35+.65*(1.-depth));
    rc+=(sunL*.22+moonL*.25)*rim;
    // 능선 사이 골짜기의 안개
    float mist=exp(-max(p.y-ry,0.)/140.)*(1.-depth)*.25;
    rc=mix(rc, hz*.6+md*.3, mist);
    col=mix(col, rc, cover*uLand);
    // 구름 바다: 세 번째 능선 뒤에 깔린다
    if(i==2){
      float ca=smoothstep(3.2,5.,ph);
      if(ca>0.){
        float cy=760.-alt*60.+28.*fbm(vec2(p.x*.003+uTime*.004,1.))-p.y*0.;
        float n=fbm(vec2(p.x*.0045+uTime*.006, p.y*.012));
        float top=cy+(n-.5)*36.;
        float inC=smoothstep(top-6.,top+30.,p.y);
        float lit=exp(-max(p.y-top,0.)/34.);
        vec3 cc=mix(vec3(.02,.025,.05), vec3(.05,.06,.11), n)+moonL*lit*.55+sunL*lit*.7;
        cc+=vec3(.9,.5,.3)*lit*smoothstep(7.,8.,ph)*.6;
        col=mix(col, cc, inC*ca*uLand*(.85+.15*n));
      }
    }
  }
  // 앞쪽 큰 산
  float u=(p.x-X0)/XW;
  float h=prof(u);
  float ry=YB-h*HS*uRise;
  float d=p.y-ry;
  float body=smoothstep(-uPx,uPx,d)*uFront;
  if(body>0.){
    vec3 rock=vec3(.010,.011,.016)+vec3(.012,.012,.02)*fbm(p*vec2(.004,.012));
    // 층리
    rock*=.85+.3*smoothstep(.4,.6,vnoise(vec2(p.x*.002,p.y*.03-p.x*.004)));
    // 눈: 능선 가까이, 비탈을 따라 흘러내린 줄무늬로
    float sn=smoothstep(.66,.97,h)*exp(-max(d,0.)/(18.+70.*smoothstep(.78,1.,h)))*uSnow;
    float gul=fbm(vec2(p.x*.028+p.y*.016, p.y*.0045));
    sn*=smoothstep(.46,.64,gul);
    vec3 snowC=vec3(.11,.12,.16)+md*.35+moonL*.45+sunL*.55;
    rock=mix(rock, snowC, sn);
    float rim=exp(-max(d,0.)/3.5);
    vec3 rimC=sunL*.8+moonL*.6+md*.6+vec3(.05,.06,.1);
    // 해가 뜨면 오른쪽(해 쪽) 사면이 금빛으로
    float right=step(SUMMIT,u);
    rock+=sunL*.12*exp(-max(d,0.)/160.)*(right*.8+.2)*smoothstep(7.4,8.,ph);
    rock+=rimC*rim*(.6+uGlow);
    col=mix(col, rock, body);
  }
  // 정상을 가리는 구름
  if(uVeil>0.){
    vec2 sp=vec2(X0+SUMMIT*XW, YB-HS*uRise+16.); vec2 dq=(p-sp)*vec2(.62,1.35);
    float fog=exp(-dot(dq,dq)/(2.*115.*115.))*smoothstep(.32,.7,fbm(p*vec2(.0045,.009)+vec2(uTime*.03,uTime*.004)));
    vec3 fc=mix(md,hz,.35)*.85+vec3(.02,.022,.03);
    col=mix(col, fc, clamp(fog*1.35*uVeil,0.,.92));
  }
  o=vec4(col,1.);
}`;

  // 장면 하나가 쓰는 산 그리기. render(hdr, { phase, front, rise, land, snow, sun, trail, here, glow })
  function make(ctx) {
    const { g } = ctx;
    const pass = ctx.pass(GLSL, { uView: new T.Vector4(), uPx: 1, uPhase: 0, uFront: 1, uRise: 1, uLand: 1, uSnow: 1, uSunUp: 0, uGlow: 0, uVeil: 0 });
    // 등산로 점: 호 길이 간격으로
    const pts = [];
    let prev = [X(0.02), TY(0.02)];
    pts.push([0.02, ...prev]);
    for (let u = 0.02; u < SUMMIT; u += 0.0004) {
      const q = [X(u), TY(u)];
      if (Math.hypot(q[0] - prev[0], q[1] - prev[1]) >= 15) { pts.push([u, ...q]); prev = q; }
    }
    const n = pts.length;
    const pos = new Float32Array(n * 3), au = new Float32Array(n);
    pts.forEach(([u, x, y], i) => { pos[i * 3] = x; pos[i * 3 + 1] = y; au[i] = u; });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("au", new T.BufferAttribute(au, 1));
    const mat = new T.RawShaderMaterial({
      glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uTrail: { value: 1 }, uHere: { value: 0 }, uPpu: { value: 1 }, uRise: { value: 1 }, uTime: { value: 0 }, uA: { value: 1 } },
      vertexShader: `precision highp float; in vec3 position; in float au; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uTrail, uHere, uPpu, uRise, uTime, uA;
        out vec3 vC; out float vA;
        void main(){
          float vis=1.-smoothstep(uTrail-.012, uTrail, au);
          float done=1.-smoothstep(uHere-.004, uHere+.004, au);
          vec3 cDone=vec3(1.,.78,.45)*1.9, cTodo=vec3(.55,.62,.9)*.55;
          vC=mix(cTodo,cDone,done); vA=vis*uA;
          vec2 p=vec2(position.x, ${YB}.+(position.y-${YB}.)*uRise);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
          gl_PointSize=max(1.,(done>.5?4.2:3.2)*uPpu);
        }`,
      fragmentShader: `precision highp float; in vec3 vC; in float vA; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; float a=1.-smoothstep(.3,.5,length(d)); o=vec4(vC*a*vA,1.); }`,
    });
    const trail = new T.Points(geo, mat); trail.frustumCulled = false;
    const tsc = new T.Scene(); tsc.add(trail);
    return {
      pass,
      render(hdr, o = {}) {
        const vw = g.view, U = pass.u;
        U.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); U.uPx.value = 1 / Math.max(0.25, g.ppu);
        U.uTime.value = o.time ?? 0; U.uPhase.value = o.phase ?? 0; U.uFront.value = o.front ?? 1; U.uRise.value = o.rise ?? 1;
        U.uLand.value = o.land ?? 1; U.uSnow.value = o.snow ?? 1; U.uSunUp.value = o.sun ?? 0; U.uGlow.value = o.glow ?? 0; U.uVeil.value = o.veil ?? 0;
        pass.render(hdr);
        if ((o.trail ?? 0) > 0) {
          const m = mat.uniforms;
          m.uTrail.value = o.trail; m.uHere.value = o.here ?? 0; m.uPpu.value = g.ppu; m.uRise.value = o.rise ?? 1; m.uA.value = o.trailA ?? 1;
          ctx.draw(tsc, ctx.ortho, hdr);
        }
      },
    };
  }

  Deck.mountain = { make, prof, X, Y, TY, SUMMIT, X0, XW, YB, HS };
})();
