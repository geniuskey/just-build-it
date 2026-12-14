// 05 · 2캠프 — 링크 하나
// 푸른 저녁의 쇼룸. 웹페이지 카드 여덟 장이 둥글게 서서 천천히 돌고, 윤이 나는 바닥에 비친다.
// 비트마다 원이 돌아 한 장씩 앞으로 나온다(추첨 게임 → 아케이드). 마지막엔 모두 한 줄로 펼쳐진다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;

  Deck.campMap(2, {
    note0: "2캠프, 링크 하나. 여기서부터 내가 만든 걸 남이 씁니다.\n설치 없이, 가입 없이, 카톡에 주소 하나 보내면 끝.",
    note1: "필요한 건 HTML 파일 한 장, 그리고 무료로 올릴 곳. GitHub Pages면 됩니다.\n(처음 남이 써 줬을 때의 이야기가 있다면 여기서 한마디)",
  });

  const IDS = ["lottery", "arcade", "clock", "word", "calendar", "tools", "slow", "scenes"];
  const N = IDS.length, R = 3.7, CW = 2.5, CH = CW * kit.CARD.H / kit.CARD.W, FLOOR = -1.15;
  // 비트별로 앞에 세울 카드
  const FRONT = [0, 0, 1, 1, 1];

  const ROOM = /* glsl */ `${Deck.glsl.noise}
uniform vec4 uView; uniform float uA;
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  float hz=690.;
  vec3 wall=mix(vec3(.012,.02,.06), vec3(.05,.08,.2), smoothstep(0.,hz,p.y));
  wall+=vec3(.10,.13,.32)*exp(-length((p-vec2(960.,420.))*vec2(.6,1.))/520.)*.9;
  vec3 floorC=mix(vec3(.03,.045,.11), vec3(.004,.006,.016), smoothstep(hz,1080.,p.y));
  floorC+=vec3(.08,.1,.24)*exp(-length((p-vec2(960.,hz+40.))*vec2(.35,1.6))/300.)*.6;
  vec3 c=p.y<hz?wall:floorC;
  c+=vec3(.25,.3,.6)*exp(-abs(p.y-hz)/2.5)*.15;
  c*=.92+.08*vnoise(p*.5);
  o=vec4(c*uA,1.);
}`;

  Deck.scene({
    id: "c2",
    title: "링크 하나면",
    bg: "#02030a",
    ink: "#ffffff",
    mood: 0.46,
    transition: "zoom",
    beats: [
      { dur: 3.0, note: "링크 하나로 쓰는 웹페이지들입니다. 대부분 HTML 파일 몇 장이고, 따로 서버가 없습니다." },
      { dur: 2.2, note: "추첨 게임 모음입니다. 송년회 경품 추첨, 다들 엑셀 RAND로 하시죠? 화면에 띄우면 분위기가 다릅니다.\n이번 달 송년회에서 바로 쓰셔도 됩니다. (시간 되면 하나 띄워서 시연)" },
      { dur: 2.2, note: "브라우저에서 바로 하는 미니게임 스물두 개입니다. (만든 계기를 한 줄로)\n'이런 거 있으면 좋겠다' 싶으면, 그날 밤에 생깁니다." },
      { dur: 2.6, note: "정확한 서버 시간 시계, 단어 맞히기 게임, 달력, 작은 도구 모음, 켜 두는 화면들.\n하나하나는 작습니다. 그런데 작은 게 쌓이면, 다음 캠프로 갈 체력이 됩니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const room = ctx.pass(ROOM, { uView: new T.Vector4(), uA: 1 });
      const sc = new T.Scene();
      const cam = new T.PerspectiveCamera(30, 16 / 9, 0.1, 100);
      const geo = kit.cardGeo(CW, CH);
      const cards = IDS.map((id, i) => {
        const mat = kit.cardMat(null), rmat = kit.cardMat(null);
        rmat.uniforms.uRefl.value = 1;
        const m = new T.Mesh(geo, mat), rm = new T.Mesh(geo, rmat);
        sc.add(rm, m);
        return { id, i, m, rm, mat, rmat };
      });
      const top = new T.Scene();
      const T2 = (str, o) => { const t = ctx.text(str, { ...o, add: false }); top.add(t.mesh); return t; };
      const head = T2("링크 하나면 됩니다", { size: 70, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" });
      const sub = T2("설치도 가입도 없이, 카톡에 주소 하나", { size: 32, weight: 400, color: "#c9d2ff", align: "center", valign: "middle" });
      const capName = T2("브라우저 미니게임 22종", { size: 46, weight: 600, tracking: -0.02, color: "#ffffff", align: "center", valign: "middle" });
      const capLine = T2("설치 없이, 브라우저에서 바로 하는 게임들", { size: 30, weight: 400, color: "#c9d2ff", align: "center", valign: "middle" });
      const capHost = T2("pages.euiyun.com/lottery", { size: 24, weight: 500, family: "mono", color: "#8fa0ff", align: "center", valign: "middle" });
      const CAP = { lottery: ["추첨 게임 20여 종", "이번 달 송년회 경품 추첨에 바로"], arcade: ["브라우저 미니게임 22종", "설치 없이, 브라우저에서 바로 하는 게임들"] };
      let capKey = "";
      return {
        async init() {
          await Promise.all(cards.map(async (c) => { const t = kit.tex(await kit.card(c.id)); c.mat.uniforms.tA.value = t; c.rmat.uniforms.tA.value = t; }));
        },
        overlayDraw(s, ldr) {
          const a0 = s.at(0), a3 = s.at(3);
          // 원의 회전: 비트마다 앞에 올 카드 각도로
          let ang = 0;
          for (let b = 1; b < FRONT.length; b++) { const p = prog(s.at(b), 0, 1.4, ease.inOut3); if (p > 0) ang = lerp(ang, -FRONT[b] * (Math.PI * 2 / N), p); }
          ang += -s.time * 0.035 * (1 - prog(s.at(1), 0, 1.2));
          const spread = prog(a3, 0.2, 1.6, ease.inOut3);
          const zoom = prog(s.at(1), 0, 1.4, ease.inOut3) * (1 - spread);
          cam.position.set(0, lerp(0.75, 0.55, zoom), lerp(10.5, 8.6, zoom) + spread * 3.2);
          cam.lookAt(0, lerp(0.05, 0.1, zoom), 0);
          g.fit(cam);
          cards.forEach((c) => {
            const a = c.i * (Math.PI * 2 / N) + ang;
            const fly = prog(a0, 0.1 + c.i * 0.09, 1.3, ease.out4);
            let x = Math.sin(a) * R, z = Math.cos(a) * R - R * 0.35, ry = a;
            // 마지막: 한 줄(두 줄)로 펼치기
            const gx = ((c.i % 4) - 1.5) * (CW * 1.12), gy = c.i < 4 ? 1.02 : -0.9;
            x = lerp(x, gx, spread); z = lerp(z, 0.4, spread); ry = lerp(ry, 0, spread);
            const y = lerp(0, gy, spread) + (1 - fly) * 4 + Math.sin(s.time * 0.7 + c.i) * 0.03;
            c.m.position.set(x, y, z); c.m.rotation.set(0, ry, 0);
            c.m.scale.setScalar(lerp(1, 0.92, spread));
            const facing = Math.cos(a) * (1 - spread) + spread;
            c.mat.uniforms.uDim.value = clamp(0.62 - facing * 0.62);
            const back = clamp((Math.cos(a) + 0.25) / 0.5) * (1 - spread) + spread;   // 뒤로 돌아간 카드는 지운다
            c.mat.uniforms.uA.value = fly * back;
            c.mat.uniforms.uGlow.value = 0;
            c.m.renderOrder = Math.round(z * 100) + 1000;
            // 바닥 반사
            c.rm.position.set(x, 2 * FLOOR - y, z); c.rm.rotation.set(0, ry, 0); c.rm.scale.set(c.m.scale.x, -c.m.scale.y, 1);
            c.rmat.uniforms.uDim.value = c.mat.uniforms.uDim.value; c.rmat.uniforms.uA.value = fly * back * (1 - spread);
            c.rm.renderOrder = c.m.renderOrder - 2000;
            s.cue("in" + c.i, fly > 0.3, "tick");
          });
          g.r.setRenderTarget(ldr);
          g.r.render(sc, cam);
          // 글자
          const out0 = prog(s.at(1), 0, 0.6, ease.linear);
          const endMode = a3 >= 0;
          head.set(endMode ? "작은 것들이 쌓입니다" : "링크 하나면 됩니다");
          if (endMode) head.at(960, 120).show(prog(a3, 0.8, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          else head.at(960, 128).show(prog(a0, 0.2, 1.0, ease.linear), { style: "rise", stagger: 0.3, out: out0, outStyle: "blur" });
          sub.at(960, 196).show(endMode ? 0 : prog(a0, 0.7, 1.0, ease.linear), { style: "blur", out: out0 });
          let key = "", cp = 0;
          if (s.beat >= 1 && s.beat <= 2) { key = IDS[FRONT[s.beat]]; cp = prog(s.at(s.beat), 0.9, 0.8, ease.linear); }
          if (key && key !== capKey) { capKey = key; capName.set(CAP[key][0]); capLine.set(CAP[key][1]); capHost.set(P[key].host); }
          const capA = key ? cp * (1 - spread) : 0;
          capName.at(960, 972).show(capA, { style: "rise", stagger: 0.2 });
          capLine.at(960, 1026).show(capA, { style: "fade" });
          capHost.at(960, 922).show(capA, { style: "fade" });
          s.cue("turn1", s.at(1) > 0, "whoosh", { up: true, dur: 1.0 });
          s.cue("turn2", s.at(2) > 0, "whoosh", { up: true, dur: 1.0 });
          s.cue("spread", a3 > 0.2, "sweep", { up: true, dur: 1.2 });
          g.r.render(top, g.ortho);
        },
        render(s, hdr) {
          const vw = g.view;
          room.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h);
          room.render(hdr);
          return { tone: "agx", bloom: 0.3, threshold: 0.8, exposure: 1.1, vignette: 0.42, grain: 0.04, contrast: 1.04, saturation: 1.08 };
        },
      };
    },
  });
})();
