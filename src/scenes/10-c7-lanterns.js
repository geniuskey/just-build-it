// 10 · 7캠프 — 나누기
// 동트기 직전의 하늘. 능선 아래에서 풍등이 하나둘 떠오르고, 작품 카드도 풍등처럼 아래에서 떠올라 자리를 잡는다.
// 다음 비트가 오면 앞의 카드는 위로 날아가며 사라진다. 마지막은 학부모 자료집, 그리고 "내가 올라온 길이, 누군가의 길이 됩니다."
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;

  Deck.campMap(7, {
    note0: "7캠프, 나누기. 거의 다 왔습니다. 하늘이 밝아지기 시작하죠.",
    note1: "여기 필요한 장비는 코드가 아닙니다. 내가 아는 것, 남이 쓸 수 있게 다듬는 정성, 그리고 자랑할 용기.",
  });

  // 비트별 카드: [id, x, y, 너비]
  const ROWS = [
    [],
    [["vibe", 960, 470, 860]],
    [["koskills", 640, 470, 600], ["privacy", 1280, 470, 600]],
    [["sohwa", 960, 450, 820]],
  ];
  const CAP = {
    vibe: ["바이브 코딩 세미나", "입문부터 8시간 워크숍까지 — 덱 20개"],
    koskills: ["ko-skills", "AI 에이전트 스킬을 모아 한국어로"],
    privacy: ["개인정보 가이드", "개발자를 위한 개인정보보호법 실무"],
    sohwa: ["학부모 자료집", "아이들 통학로 안전을 지키기 위한 자료집"],
  };
  const NL = 520;

  const SKY = /* glsl */ `${Deck.glsl.noise}
uniform vec4 uView; uniform float uDawn;
float ridge(float x, float s){ return fbm(vec2(x*s, 3.7*s))*.9; }
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  float h=clamp((1080.-p.y)/1080.,0.,1.);
  vec3 zen=vec3(.012,.018,.06), mid=vec3(.06,.06,.17), hor=vec3(.55,.28,.2);
  vec3 c=mix(hor, mid, smoothstep(.0,.35,h)); c=mix(c, zen, smoothstep(.3,.95,h));
  c=mix(c*.6, c, uDawn);
  // 지평선 쪽 따뜻한 빛
  c+=vec3(1.,.45,.2)*exp(-abs(p.y-930.)/90.)*.25*uDawn*exp(-abs(p.x-1300.)/900.);
  // 별 (밝아지며 사라진다)
  vec2 g=p/6.; vec2 i=floor(g), f=fract(g); vec3 hh=hash32(i+3.);
  float st=step(.972,hh.z)*(1.-smoothstep(0.,.11,length(f-.5-(hh.xy-.5)*.6)))*(.6+.4*sin(uTime*1.7+hh.x*40.));
  c+=vec3(.85,.88,1.)*st*smoothstep(.25,.8,h)*(1.2-uDawn*.7);
  // 능선 두 겹
  float y1=905.-ridge(p.x/1920.,2.3)*170.;
  float y2=985.-ridge(p.x/1920.+4.,3.6)*120.;
  c=mix(c, vec3(.028,.03,.06)+vec3(.12,.06,.05)*uDawn*.4, smoothstep(y1-1.5,y1+1.5,p.y));
  c=mix(c, vec3(.01,.012,.025), smoothstep(y2-1.5,y2+1.5,p.y));
  o=vec4(c,1.);
}`;

  Deck.scene({
    id: "c7",
    title: "혼자 알기 아까워서",
    bg: "#04050d",
    ink: "#ffffff",
    mood: 0.7,
    transition: "dissolve",
    beats: [
      { dur: 3.6, note: "만들다 보면 어느 순간, 혼자 알기 아까운 게 생깁니다.\n그때부터는 만드는 게 아니라 나누는 게 재미있어집니다." },
      { dur: 2.8, note: "그래서 바이브 코딩 세미나 자료를 만들었습니다. 입문부터 8시간 워크숍까지, 덱이 스무 개쯤 됩니다.\n오늘 이 발표도 거기 하나 더 얹힙니다." },
      { dur: 2.8, note: "AI 에이전트 스킬을 한국어로 모은 저장소, 개발자를 위한 개인정보보호법 실무 가이드.\n제가 헤맸던 길을, 다음 사람은 덜 헤매도록." },
      { dur: 4.4, note: "그리고 이건, 제가 만든 것 중 가장 '코딩 같지 않은' 작품입니다.\n(사연: 학교 앞 공사 이야기 — 왜 만들게 됐는지 한두 문장)\n아이들 통학로 안전을 지키기 위한 학부모 자료집입니다. 코드는 결국 사람을 위한 거였습니다.\n…내가 올라온 길이, 누군가에게는 길이 됩니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const sky = ctx.pass(SKY, { uView: new T.Vector4(), uDawn: 0 });
      // 풍등: 점 하나가 등 하나. 위치는 셰이더에서 시간으로 계산
      const seed = new Float32Array(NL * 4);
      for (let i = 0; i < NL; i++) {
        const d = Math.pow(Math.random(), 1.8);
        seed.set([Math.random() * 2200 - 140, d, 0.6 + Math.random() * 0.6, Math.random()], i * 4);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(NL * 3), 3));
      geo.setAttribute("seed", new T.BufferAttribute(seed, 4));
      const mat = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPpu: { value: 1 }, uK: { value: 0 }, uRise: { value: 0 } },
        vertexShader: `precision highp float; in vec3 position; in vec4 seed; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uTime, uPpu, uK, uRise;
          out float vB; out float vF;
          void main(){
            float d=seed.y, H=1500.;
            float y=1160.-mod(uTime*(14.+46.*d)*seed.z + seed.w*H + uRise*(80.+200.*d), H);
            float x=seed.x+sin(uTime*.35+seed.w*20.)*(8.+22.*d)+ (1160.-y)*.06*(seed.w-.5);
            // 처음엔 능선 아래에서 하나씩 출발
            float born=step(seed.w, uK*1.05);
            vB=born*(.25+.75*d)*smoothstep(-60.,140.,y)*(1.-smoothstep(1040.,1160.,y));
            vF=.75+.25*sin(uTime*(6.+seed.z*5.)+seed.w*50.);
            gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,0.,1.);
            gl_PointSize=max(1.,(5.+30.*d)*uPpu);
          }`,
        fragmentShader: `precision highp float; in float vB; in float vF; out vec4 o;
          void main(){
            vec2 q=gl_PointCoord*2.-1.;              // 위가 -1
            float w=mix(.42,.3,(q.y+1.)*.5);          // 위가 넓고 아래가 좁은 종이등
            float body=(1.-smoothstep(w-.08,w,abs(q.x)))*(1.-smoothstep(.62,.72,abs(q.y+.05)));
            float flame=exp(-dot(q-vec2(0.,.55),q-vec2(0.,.55))*18.);
            float halo=exp(-dot(q,q)*2.2);
            vec3 c=vec3(1.,.5,.18)*body*(.55+.45*(q.y+1.)*.5)*1.3+vec3(1.4,.9,.45)*flame*1.6*vF+vec3(1.,.42,.15)*halo*.22;
            o=vec4(c*vB,1.);
          }`,
      });
      const pts = new T.Points(geo, mat); pts.frustumCulled = false;
      const sc = new T.Scene(); sc.add(pts);

      const ids = Object.keys(CAP);
      const cards = {};
      ids.forEach((id) => {
        const W = 860, H = Math.round(W * kit.CARD.H / kit.CARD.W);
        cards[id] = ctx.panel(W + 80, H + 80, { ppu: 1.6, draw: (c, w, h, cv) => {
          if (!cv) return;
          c.save(); c.shadowColor = "rgba(255,150,70,.55)"; c.shadowBlur = 50; kit.rr(c, 40, 40, W, H, 16); c.fillStyle = "#1a1210"; c.fill(); c.restore();
          c.save(); kit.rr(c, 40, 40, W, H, 16); c.clip(); c.drawImage(cv, 40, 40, W, H); c.restore();
          c.strokeStyle = "rgba(255,200,140,.6)"; c.lineWidth = 2; kit.rr(c, 41, 41, W - 2, H - 2, 16); c.stroke();
        } });
        cards[id]._W = W;
      });
      const capN = Object.fromEntries(ids.map((id) => [id, ctx.text(CAP[id][0], { size: 36, weight: 600, color: "#ffffff", align: "center", valign: "middle" })]));
      const capL = Object.fromEntries(ids.map((id) => [id, ctx.text(CAP[id][1], { size: 24, weight: 400, color: "#ffd9b0", align: "center", valign: "middle" })]));
      const head = ctx.text("혼자 알기 아까워서", { size: 96, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.5 } });
      const fin = ctx.text("내가 올라온 길이, 누군가의 길이 됩니다", { size: 54, weight: 400, tracking: -0.02, color: "#fff3e4", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        async init() { await Promise.all(ids.map(async (id) => cards[id].redraw("c", await kit.card(id)))); },
        render(s, hdr) {
          const vw = g.view, a0 = s.at(0), a3 = s.at(3);
          const dawn = prog(a0, 0, 3, ease.out2) * 0.6 + prog(a3, 0.5, 3.5, ease.inOut2) * 0.4;
          sky.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); sky.u.uTime.value = s.time; sky.u.uDawn.value = dawn;
          sky.render(hdr);
          mat.uniforms.uTime.value = s.time; mat.uniforms.uPpu.value = g.ppu;
          mat.uniforms.uK.value = prog(a0, 0.2, 3.0, ease.in2) * 0.55 + prog(s.at(1), 0, 2, ease.linear) * 0.15 + prog(s.at(2), 0, 2, ease.linear) * 0.1 + prog(a3, 0.3, 3, ease.linear) * 0.25;
          ctx.draw(sc, ctx.ortho, hdr);
          // 카드: 아래에서 떠올라 자리 잡고, 다음 비트에 위로 날아간다
          ids.forEach((id) => {
            let a = 0, x = 960, y = 470, W = 600;
            for (let b = 1; b < 4; b++) {
              const k = ROWS[b].findIndex((e) => e[0] === id);
              if (k < 0) continue;
              const e = ROWS[b][k], at = s.at(b), nx = s.at(b + 1);
              const pin = prog(at, 0.15 + k * 0.25, 1.4, ease.out3), out = prog(nx, 0, 1.2, ease.in2);
              a = Math.min(1, pin * 1.4) * (1 - out); x = e[1]; W = e[3]; y = e[2] + (1 - pin) * 220 - out * 260;
              s.cue(`card${b}${k}`, at > 0.2 + k * 0.25, "chime", { note: 72 + k * 5, vol: 0.06 });
            }
            const H = W * kit.CARD.H / kit.CARD.W;
            cards[id].center(x, y, W / cards[id]._W).alpha(a);
            capN[id].at(x, y + H / 2 + 50).show(a > 0.5 ? a : 0, { style: "fade" });
            capL[id].at(x, y + H / 2 + 92).show(a > 0.6 ? a : 0, { style: "fade" });
          });
          head.at(960, 500).show(prog(a0, 0.6, 1.4, ease.linear), { style: "blur", stagger: 0.35, out: prog(s.at(1), 0, 0.7, ease.linear) });
          fin.at(960, 990).show(prog(a3, 2.4, 1.4, ease.linear), { style: "blur", stagger: 0.3 });
          s.cue("swell", a0 > 0.2, "swell", { vol: 0.07 });
          s.cue("fin", a3 > 2.4, "shimmer", { vol: 0.07 });
          return { bloom: 0.85, threshold: 0.72, knee: 0.6, exposure: 1.02, vignette: 0.38, grain: 0.04, ca: 0.2, contrast: 1.04, saturation: 1.08, warm: 0.15 };
        },
      };
    },
  });
})();
