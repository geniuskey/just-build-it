// 09 · 6캠프 — 내 전문 분야
// 어둠 속 웨이퍼 한 장. 프로버가 지나가듯 다이에 차례로 불이 들어온다(테스트 맵).
// 다음 비트부터 웨이퍼가 눕고, 금빛으로 빛나는 다이에서 빛기둥이 올라가 그 위에 작품 카드가 뜬다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;

  Deck.campMap(6, {
    note0: "6캠프, 내 전문 분야. 저는 본업이 반도체입니다. 여기서부터 회사에서 배운 것과 바이브 코딩이 만납니다.",
    note1: "필요한 장비는 이미 여러분이 갖고 있습니다. 전문 지식, 현장의 문제, 그리고 AI가 틀렸을 때 알아보는 눈.\n이건 AI가 대신 가져다줄 수 없는 것들입니다.",
  });

  const NDIE = 26;
  // 비트별 주인공 다이(웨이퍼 격자 좌표)와 카드: [id, 다이 x, 다이 y]
  const ROWS = [
    [],
    [["memorybook", 8, 11], ["sensorbook", 16, 9]],
    [["icstudio", 6, 15], ["klayout", 13, 7], ["compass", 19, 14]],
    [["aiready", 9, 18], ["worktwin", 14, 13], ["bpmn", 18, 19]],
  ];
  const SLOT = { 2: [660, 1260], 3: [430, 960, 1490] };
  const CWID = { 2: 560, 3: 470 };

  const FRAG = /* glsl */ `${Deck.glsl.noise}
uniform vec4 uView; uniform vec2 uC; uniform float uR, uSq, uRot, uSweep, uLift;
uniform vec4 uHi[3]; uniform vec4 uBeam[3]; uniform float uBeamK[3];
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  vec3 c=vec3(.006,.007,.014)+vec3(.035,.04,.07)*exp(-length((p-vec2(960.,560.))/vec2(1000.,700.))*1.6);
  vec2 q=(p-uC)/uR; q.y/=uSq;
  float cr=cos(uRot), sr=sin(uRot); vec2 w=vec2(cr*q.x+sr*q.y, -sr*q.x+cr*q.y);
  float r=length(q), aa=2./uR/uSq;
  // 그림자
  vec2 qs=(p-uC-vec2(0.,uR*uSq*.10))/uR; qs.y/=uSq;
  c*=1.-.65*(1.-smoothstep(.85,1.25,length(qs)));
  float m=1.-smoothstep(1.-aa,1.,r);
  m*=smoothstep(.028,.028+aa,length(w-vec2(0.,1.)));       // 노치
  if(m>0.){
    // 실리콘 + 박막 간섭색
    float th=.55+.35*fbm(w*1.6+uTime*.015)+.3*r*r;
    vec3 irid=.5+.5*cos(6.2831*(th*vec3(1.,1.17,1.33)*1.8+vec3(0.,.33,.67)));
    vec3 si=mix(vec3(.12,.13,.17), irid*.42, .55);
    // 다이 격자
    float D=2./${NDIE}.;
    vec2 g=(w+1.)/D, cell=floor(g), f=fract(g);
    vec2 cc=(cell+.5)*D-1.;
    float inside=step(length(abs(cc)+D*.5), .985);
    float street=smoothstep(.035,.06,f.x)*smoothstep(.035,.06,1.-f.x)*smoothstep(.035,.06,f.y)*smoothstep(.035,.06,1.-f.y);
    float die=inside*street;
    // 다이 안쪽 무늬 (셀 어레이 · 패드)
    float arr=step(.5,fract(f.x*9.))*step(.18,f.y)*step(f.y,.82)*step(.12,f.x)*step(f.x,.88);
    float pad=step(.9,f.y)*step(.5,fract(f.x*7.));
    vec3 dieC=si*(1.05+.18*arr)+vec3(.04,.045,.06)*pad;
    vec3 col=mix(si*.75, dieC, die);
    // 테스트 맵: 지그재그 순서로 검사
    float row=cell.y, xi=mod(row,2.)<.5?cell.x:${NDIE - 1}.-cell.x;
    float idx=(row*${NDIE}.+xi)/${NDIE * NDIE}.;
    float tested=step(idx,uSweep)*inside;
    vec3 hs=hash32(cell+7.);
    float pass=step(.09,hs.x);
    vec3 tc=pass>.5?vec3(.15,.75,1.)*(.55+.25*hs.y):vec3(1.,.3,.22)*.7;
    float flash=exp(-max(0.,(uSweep-idx))*${NDIE * NDIE}.*.12)*tested;
    col+=die*tested*tc*(.22+.25*uLift)+die*flash*vec3(1.2,1.3,1.5)*1.6;
    // 주인공 다이: 금빛
    for(int k=0;k<3;k++){ if(uHi[k].z>0.&&cell==uHi[k].xy){ col=mix(col,vec3(2.4,1.6,.7)*(.8+.2*sin(uTime*3.)),uHi[k].z*die); } }
    // 빛 쓸기 + 가장자리
    float spec=exp(-pow((w.x*.7+w.y*.7)-sin(uTime*.22)*1.1,2.)*6.)*.35;
    col+=vec3(.7,.8,1.)*spec*(.4+.6*die);
    col+=vec3(.6,.7,1.)*smoothstep(.965,1.,r)*.35;
    c=mix(c,col,m);
  }
  // 빛기둥: 다이 → 카드
  for(int k=0;k<3;k++){ if(uBeamK[k]>0.){
    float d=sdSeg(p,uBeam[k].xy,uBeam[k].zw);
    float along=clamp((p.y-uBeam[k].w)/max(1.,uBeam[k].y-uBeam[k].w),0.,1.);
    c+=vec3(1.,.72,.38)*(exp(-d/3.)*1.2+exp(-d/26.)*.25)*uBeamK[k]*(.35+.65*along);
  } }
  o=vec4(c,1.);
}`;

  Deck.scene({
    id: "c6",
    title: "내 분야 × 바이브 코딩",
    bg: "#030408",
    ink: "#ffffff",
    mood: 0.62,
    transition: "dissolve",
    beats: [
      { dur: 4.2, note: "웨이퍼 한 장입니다. 검사 장비가 지나가듯 다이에 불이 하나씩 들어옵니다.\n반도체 하시는 분들은 익숙한 그림이죠. 여기서부터는, 이 분야를 아는 사람만 만들 수 있는 것들입니다." },
      { dur: 2.8, note: "메모리 교과서와 이미지센서 교과서. 시뮬레이터를 직접 움직여 보며 배우는 책입니다.\n책으로만 보던 원리를, 손으로 만져 볼 수 있게 했습니다." },
      { dur: 2.8, note: "회로도부터 레이아웃까지 이어지는 IC 설계 툴, AI가 레이아웃을 직접 그리게 하는 연결, 픽셀 전자기 시뮬레이션.\n원래는 비싼 상용 툴이나 전담 개발팀이 필요했던 영역입니다. 완벽하진 않아도, 이제 내 손으로 실험해 볼 수 있습니다." },
      { dur: 3.4, note: "그리고 일하는 방식. 조직 데이터를 AI가 읽을 수 있게 정돈하는 법, 보고 전에 AI 동료가 먼저 리뷰하는 도구, 업무 프로세스 편집기.\nAI는 누구나 씁니다. 그런데 내 분야의 문제를 아는 건 나뿐입니다. 그게 제일 큰 무기입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const wafer = ctx.pass(FRAG, {
        uView: new T.Vector4(), uC: new T.Vector2(960, 560), uR: 430, uSq: 0.8, uRot: 0.2, uSweep: 0, uLift: 0,
        uHi: { value: [0, 1, 2].map(() => new T.Vector4()) }, uBeam: { value: [0, 1, 2].map(() => new T.Vector4()) }, uBeamK: { value: [0, 0, 0] },
      });
      const ids = ROWS.flat().map((e) => e[0]);
      const cards = {};
      ids.forEach((id) => {
        const W = 560, H = Math.round(W * kit.CARD.H / kit.CARD.W);
        cards[id] = ctx.panel(W + 40, H + 40, { ppu: 2, draw: (c, w, h, cv) => {
          if (!cv) return;
          c.save(); c.shadowColor = "rgba(255,190,110,.35)"; c.shadowBlur = 30; c.shadowOffsetY = 6; kit.rr(c, 20, 20, W, H, 12); c.fillStyle = "#111"; c.fill(); c.restore();
          c.save(); kit.rr(c, 20, 20, W, H, 12); c.clip(); c.drawImage(cv, 20, 20, W, H); c.restore();
          c.strokeStyle = "rgba(255,210,150,.55)"; c.lineWidth = 1.5; kit.rr(c, 20.75, 20.75, W - 1.5, H - 1.5, 12); c.stroke();
        } });
        cards[id]._W = W;
      });
      const capN = Object.fromEntries(ids.map((id) => [id, ctx.text(P[id].name, { size: 32, weight: 600, color: "#ffffff", align: "center", valign: "middle" })]));
      const capL = Object.fromEntries(ids.map((id) => [id, ctx.text(P[id].line, { size: 21, weight: 400, color: "#ffe2bd", align: "center", valign: "middle" })]));
      const head = ctx.text("내 분야 × 바이브 코딩", { size: 64, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const sub = ctx.text("이 분야를 아는 사람만 만들 수 있는 것", { size: 30, weight: 400, color: "#c9d2ff", align: "center", valign: "middle" });
      const fin = ctx.text("AI는 누구나 씁니다. 내 분야의 문제를 아는 건 나뿐입니다.", { size: 40, weight: 500, tracking: -0.02, color: "#ffffff", align: "center", valign: "middle" });
      // 다이 격자 좌표 → 화면 좌표
      const dieXY = (cx, cy, u) => {
        const D = 2 / NDIE, wx = (cx + 0.5) * D - 1, wy = (cy + 0.5) * D - 1;
        const cr = Math.cos(u.uRot.value), sr = Math.sin(u.uRot.value);
        const qx = cr * wx - sr * wy, qy = sr * wx + cr * wy;
        return [u.uC.value.x + qx * u.uR.value, u.uC.value.y + qy * u.uSq.value * u.uR.value];
      };
      return {
        async init() { await Promise.all(ids.map(async (id) => cards[id].redraw("c", await kit.card(id)))); },
        render(s, hdr) {
          const vw = g.view, u = wafer.u, a0 = s.at(0), a1 = s.at(1);
          const lay = prog(a1, 0, 1.4, ease.inOut3);
          u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); u.uTime.value = s.time;
          u.uC.value.set(960, lerp(590, 905, lay)); u.uR.value = lerp(400, 820, lay); u.uSq.value = lerp(0.78, 0.3, lay);
          u.uRot.value = 0.22 + s.time * 0.004;
          const sweep = prog(a0, 0.4, 3.4, ease.linear);
          u.uSweep.value = sweep; u.uLift.value = lay;
          // 지금 비트의 주인공
          let hb = 0; for (let b = 1; b < 4; b++) if (s.at(b) >= 0) hb = b;
          const row = ROWS[hb];
          for (let k = 0; k < 3; k++) {
            const e = row[k], hi = u.uHi.value[k], bm = u.uBeam.value[k];
            if (!e) { hi.z = 0; u.uBeamK.value[k] = 0; continue; }
            const at = s.at(hb), n = row.length;
            const on = prog(at, 0.25 + k * 0.2, 0.6, ease.out3);
            hi.set(e[1], e[2], on, 0);
            const [dx, dy] = dieXY(e[1], e[2], u);
            const cx = SLOT[n][k], W = CWID[n], H = W * kit.CARD.H / kit.CARD.W, cy = 330;
            const rise = prog(at, 0.45 + k * 0.2, 0.9, ease.out3);
            bm.set(dx, dy, lerp(dx, cx, rise), lerp(dy, cy + H / 2 + 100, rise));
            u.uBeamK.value[k] = on * (hb === 3 ? 1 - prog(s.at(3), 2.6, 0.8) * 0.6 : 1);
            s.cue(`d${hb}${k}`, at > 0.25 + k * 0.2, "glass", { note: 76 + k * 4, vol: 0.06 });
          }
          wafer.render(hdr);
          // 카드
          ids.forEach((id) => {
            let a = 0, x = 960, y = 330, W = 470;
            for (let b = 1; b < 4; b++) {
              const k = ROWS[b].findIndex((e) => e[0] === id);
              if (k < 0) continue;
              const at = s.at(b), nx = s.at(b + 1), n = ROWS[b].length;
              const pin = prog(at, 0.45 + k * 0.2, 0.9, ease.out3), out = prog(nx, 0, 0.5, ease.in2);
              a = pin * (1 - out); x = SLOT[n][k]; W = CWID[n]; y = lerp(420, 330, pin) - out * 30;
            }
            const sc = W / cards[id]._W, H = W * kit.CARD.H / kit.CARD.W;
            cards[id].center(x, y, sc).alpha(a);
            capN[id].at(x, y + H / 2 + 44).show(a > 0.4 ? a : 0, { style: "fade" });
            capL[id].at(x, y + H / 2 + 82).show(a > 0.5 ? a : 0, { style: "fade" });
          });
          head.at(960, 112).show(prog(a0, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.3, out: lay, outStyle: "blur" });
          sub.at(960, 178).show(prog(a0, 0.9, 1.0, ease.linear), { style: "fade", out: lay });
          fin.at(960, 96).show(prog(s.at(3), 2.2, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          s.cue("sweep", a0 > 0.4, "sweep", { dur: 3, vol: 0.05 });
          s.cue("lay", a1 > 0.05, "swell", { vol: 0.06 });
          s.cue("fin", s.at(3) > 2.2, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.7, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.45, grain: 0.04, ca: 0.25, contrast: 1.06, saturation: 1.05 };
        },
      };
    },
  });
})();
