// 12 · 언제 만들었나 — 커밋 도시
// 요일 × 시간(7 × 24) 커밋 수를 건물 높이로 세운 밤의 도시. 평일 낮(9~18시)은 낮고 파랗고, 나머지는 높고 따뜻하다.
// 비트: 도시가 자란다 → 평일 낮 구역을 표시하고 83% → 밤 11시 줄과 가장 높은 건물(일요일 23시)에 불.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { stats } = Deck.data;
  const kit = Deck.kit;
  const G = stats.grid, MAX = Math.max(...G.flat());
  const cat = (d, h) => (d < 5 && h >= 9 && h <= 17 ? 0 : d < 5 && (h >= 6 && h <= 8 || h === 18) ? 1 : 2);
  const sum = (f) => G.reduce((a, row, d) => a + row.reduce((b, v, h) => b + (f(d, h) ? v : 0), 0), 0);
  const OFFICE = sum((d, h) => cat(d, h) === 0), AFTER = sum((d, h) => cat(d, h) === 2), H23 = sum((d, h) => h === 23);
  const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
  const ZX = 1.3;   // 요일 간격

  const VERT = `precision highp float;
in vec3 position; in vec3 normal; in vec4 aCell;
uniform mat4 projectionMatrix, viewMatrix; uniform float uGrow, uHmax;
out vec3 vN; out vec3 vP; out vec3 vL; out vec4 vCell;
void main(){
  float g=clamp(uGrow*2.2-aCell.x/23.*1.2,0.,1.); g=1.-pow(1.-g,3.);
  float h=(.05+aCell.z*uHmax)*g;
  vec3 p=position; vL=vec3(position.x+.5, position.y*h, position.z+.5);
  p.x*=.74; p.z*=.9*${ZX}; p.y*=h;
  vec3 wp=vec3(aCell.x-11.5+p.x, p.y, (aCell.y-3.)*${ZX}+p.z);
  vN=normal; vP=wp; vCell=aCell;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
  const FRAG = `precision highp float;
in vec3 vN; in vec3 vP; in vec3 vL; in vec4 vCell; uniform float uTime, uFocus, uCol, uPeak; out vec4 o;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  float cat=vCell.w, v=vCell.z; vec3 n=normalize(vN);
  float side=1.-step(.5,abs(n.y)), roof=step(.5,n.y);
  vec2 fc=abs(n.x)>.5?vec2(vL.z,vL.y):vec2(vL.x,vL.y);
  vec2 wg=vec2(fc.x*4.,fc.y/.17), wi=floor(wg), wf=fract(wg);
  float win=step(.2,wf.x)*step(wf.x,.8)*step(.28,wf.y)*step(wf.y,.78)*side;
  float col23=step(22.5,vCell.x), peak=col23*step(5.5,vCell.y);
  float lit=max(step(h21(wi+vCell.xy*17.31+n.xz*3.1),.25+v*.6), col23*uCol);
  vec3 warm=vec3(1.,.6,.26), cool=vec3(.42,.58,1.), mid=vec3(.85,.78,.7);
  vec3 wc=cat>1.5?warm:(cat<.5?cool:mid);
  float k=cat>1.5?mix(1.,1.5,uFocus):(cat<.5?mix(1.,.35,uFocus):mix(1.,.55,uFocus));
  vec3 c=vec3(.03,.035,.06)*(.55+.45*max(0.,dot(n,normalize(vec3(-.4,.8,.5)))));
  c+=wc*win*lit*(.45+.6*v)*k*(1.3+col23*uCol*.6);
  c+=wc*roof*(.04+.3*v)*k;
  c+=vec3(1.,.66,.3)*col23*uCol*roof*.5;
  c+=vec3(1.6,1.,.45)*uPeak*peak*(roof*1.2+side*win*.8)*(1.+.25*sin(uTime*5.));
  c*=.65+.35*smoothstep(0.,.5,vP.y);
  o=vec4(c,1.);
}`;
  const GROUND = `precision highp float;
in vec3 position; uniform mat4 projectionMatrix, viewMatrix; out vec3 vP;
void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
  const GROUNDF = `precision highp float; in vec3 vP; uniform float uZone, uTime; out vec4 o;
void main(){
  vec2 p=vP.xz; vec3 c=vec3(.012,.014,.026);
  vec2 gl=abs(fract(p-.5)-.5); float line=1.-smoothstep(0.,.03,min(gl.x,gl.y));
  c+=vec3(.08,.1,.2)*line*.35*exp(-length(p)/14.);
  // 평일 낮 구역
  vec2 lo=vec2(9.-11.5-.5, -3.*${ZX}-.65), hi=vec2(17.-11.5+.5, 1.*${ZX}+.65);
  vec2 q=max(lo-p,p-hi); float d=max(q.x,q.y);
  float edge=1.-smoothstep(.0,.06,abs(d)); float fill=step(d,0.);
  c+=vec3(.3,.45,1.)*uZone*(edge*1.6+fill*.12);
  c*=1.-smoothstep(10.,26.,length(p*vec2(.8,1.2)));
  o=vec4(c,1.);
}`;

  Deck.scene({
    id: "city",
    title: "언제 만들었나",
    bg: "#020309",
    ink: "#ffffff",
    mood: 0.62,
    transition: "dissolve",
    beats: [
      { dur: 4.0, note: "언제 만들었는지도 세어 봤습니다. 가로는 하루 24시간, 안쪽으로 월요일부터 일요일. 건물 높이가 그 시간에 한 커밋 수입니다.\n(도시가 자라는 동안 잠깐 기다리기)" },
      { dur: 3.4, note: "파랗게 표시한 곳이 평일 낮, 9시부터 6시까지입니다. 낮고 어둡죠. 11%.\n(평일 낮 커밋은 점심시간·휴가·업무용 도구 등 — 필요하면 한마디)\n나머지, 4,816개 중 83%가 퇴근 후와 주말입니다." },
      { dur: 3.4, note: "그리고 제일 많이 만든 시간은, 밤 11시입니다. 615개.\n제일 높은 건물은 일요일 밤 11시네요. 월요일 출근 전날 밤이 제일 신났던 모양입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = ctx.pass(`uniform vec4 uView; void main(){ vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
        float h=clamp((1080.-p.y)/1080.,0.,1.); vec3 c=mix(vec3(.05,.05,.12), vec3(.008,.01,.03), smoothstep(.1,.9,h));
        c+=vec3(.25,.12,.06)*exp(-abs(p.y-560.)/160.)*.25; o=vec4(c,1.); }`, { uView: new T.Vector4() });
      // 건물 168채를 한 덩어리로
      const box = new T.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
      const nb = box.attributes.position.count, idx = box.index.array;
      const N = 7 * 24, pos = new Float32Array(N * nb * 3), nor = new Float32Array(N * nb * 3), cell = new Float32Array(N * nb * 4), ind = new Uint32Array(N * idx.length);
      let i = 0;
      G.forEach((row, d) => row.forEach((v, h) => {
        pos.set(box.attributes.position.array, i * nb * 3); nor.set(box.attributes.normal.array, i * nb * 3);
        for (let k = 0; k < nb; k++) cell.set([h, d, v / MAX, cat(d, h)], (i * nb + k) * 4);
        for (let k = 0; k < idx.length; k++) ind[i * idx.length + k] = idx[k] + i * nb;
        i++;
      }));
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.BufferAttribute(nor, 3));
      geo.setAttribute("aCell", new T.BufferAttribute(cell, 4)); geo.setIndex(new T.BufferAttribute(ind, 1));
      const mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG,
        uniforms: { uGrow: { value: 0 }, uHmax: { value: 5 }, uTime: { value: 0 }, uFocus: { value: 0 }, uCol: { value: 0 }, uPeak: { value: 0 } } });
      const city = new T.Mesh(geo, mat); city.frustumCulled = false;
      const gmat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: GROUND, fragmentShader: GROUNDF, uniforms: { uZone: { value: 0 }, uTime: { value: 0 } } });
      const plane = new T.PlaneGeometry(80, 60); plane.rotateX(-Math.PI / 2);
      const ground = new T.Mesh(plane, gmat); ground.frustumCulled = false;
      const sc = new T.Scene(); sc.add(ground, city);
      const cam = new T.PerspectiveCamera(34, 16 / 9, 0.1, 300);

      const head = ctx.text("언제 만들었을까요", { size: 60, weight: 300, tracking: -0.03, color: "#ffffff" });
      const big = ctx.text(`4,816개 중 ${Math.round((AFTER / stats.total) * 100)}%가 퇴근 후와 주말`, { size: 60, weight: 400, tracking: -0.03, color: "#ffffff" });
      const peakH = ctx.text("제일 많이 만든 시간: 밤 11시", { size: 60, weight: 400, tracking: -0.03, color: "#ffffff" });
      const zoneL = ctx.text(`평일 낮 · ${kit.num(OFFICE)}개 (${Math.round((OFFICE / stats.total) * 100)}%)`, { size: 30, weight: 600, color: "#a9bcff", align: "center", valign: "middle", shadow: { blur: 12, alpha: 0.8 } });
      const afterL = ctx.text(`퇴근 후 · 주말 ${kit.num(AFTER)}개`, { size: 30, weight: 600, color: "#ffd9a0", align: "left", valign: "middle", shadow: { blur: 12, alpha: 0.8 } });
      const colL = ctx.text(`23시 · ${kit.num(H23)}개`, { size: 34, weight: 700, color: "#ffe2a8", align: "center", valign: "middle", shadow: { blur: 14, alpha: 0.9 } });
      const hours = [0, 6, 9, 12, 18, 23].map((h) => ({ h, t: ctx.text(`${h}시`, { size: 22, weight: 500, family: "mono", color: "#8f9ac0", align: "center", valign: "middle" }) }));
      const days = DAYS.map((d, k) => ({ k, t: ctx.text(d, { size: 22, weight: 600, color: k >= 5 ? "#ffd9a0" : "#8f9ac0", align: "center", valign: "middle" }) }));
      const V = new T.Vector3();
      return {
        render(s, hdr) {
          const vw = g.view, a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); bg.render(hdr);
          const grow = prog(a0, 0.3, 2.6, ease.linear);
          const focus = prog(a1, 0.2, 1.0, ease.inOut2), zone = prog(a1, 0.1, 0.8, ease.out2) * (1 - prog(a2, 0, 0.8));
          const toCol = prog(a2, 0, 1.6, ease.inOut3);
          mat.uniforms.uGrow.value = grow; mat.uniforms.uTime.value = s.time; mat.uniforms.uFocus.value = focus;
          mat.uniforms.uCol.value = prog(a2, 0.6, 0.8); mat.uniforms.uPeak.value = prog(a2, 1.1, 0.8);
          gmat.uniforms.uZone.value = zone;
          // 카메라: 앞쪽 위에서 천천히 돌다가, 마지막엔 23시 쪽으로
          const ang = -0.3 + Math.min(Math.max(0, a0), 24) * 0.01 - toCol * 0.15;
          const R = lerp(27, 20, toCol);
          const tx = lerp(0, 6, toCol);
          cam.position.set(tx + Math.sin(ang) * R, lerp(12.5, 9, toCol), Math.cos(ang) * R);
          cam.lookAt(tx, lerp(0.4, 1.8, toCol), lerp(0.6, 0, toCol));
          ctx.draw(sc, cam, hdr);
          // 축 이름
          const axA = prog(a0, 1.0, 1.0) * (1 - toCol * 0.6);
          hours.forEach(({ h, t }) => { const [x, y] = ctx.project(V.set(h - 11.5, 0, 3 * ZX + 1.2), cam); t.at(x, y).show(axA, { style: "fade" }); });
          days.forEach(({ k, t }) => { const [x, y] = ctx.project(V.set(-11.5 - 1.9, 0, (k - 3) * ZX), cam); t.at(x, y).show(axA, { style: "fade" }); });
          // 글자
          head.at(110, 140).show(prog(a0, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.3, out: prog(a1, 0, 0.5, ease.linear), outStyle: "blur" });
          big.at(110, 140).show(prog(a1, 0.6, 1.0, ease.linear), { style: "rise", stagger: 0.25, out: prog(a2, 0, 0.5, ease.linear), outStyle: "blur" });
          peakH.at(110, 140).show(prog(a2, 0.5, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          { const [x, y] = ctx.project(V.set(1.5, 0.2, -1.3 * ZX), cam); zoneL.at(x, y).show(zone, { style: "fade" }); }
          { const [x, y] = ctx.project(V.set(-11.5, 4.6, 3 * ZX), cam); afterL.at(x, y).show(prog(a1, 1.2, 0.8) * (1 - prog(a2, 0, 0.5)), { style: "fade" }); }
          { const [x, y] = ctx.project(V.set(11.5, 6.4, 3 * ZX), cam); colL.at(x, y).show(prog(a2, 1.2, 0.8), { style: "pop" }); }
          for (let h = 0; h < 24; h++) s.cue("g" + h, grow * 2.2 - (h / 23) * 1.2 > 0.05, "tick", { vol: 0.025, pitch: 500 + h * 25 });
          s.cue("zone", a1 > 0.1, "swell", { vol: 0.05 });
          s.cue("peak", a2 > 1.1, "ding", { note: 84, vol: 0.08 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.45, grain: 0.04, ca: 0.2, contrast: 1.06, saturation: 1.08 };
        },
      };
    },
  });
})();
