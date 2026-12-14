// 04 · 1캠프 — 내 일 줄이기
// 퇴근 후의 책상. 스탠드 불빛 아래 나뭇결 책상에 포스트잇(귀찮은 일)이 하나씩 떨어진다.
// 비트마다 포스트잇이 뒤집히며 그 불편을 없앤 도구(실제 화면)로 바뀐다.
(() => {
  const { clamp, lerp, ease, prog, rng } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;

  Deck.campMap(1, {
    note0: "1캠프, 내 일 줄이기. 내 컴퓨터에서 도는 작은 도구들입니다.\n대단한 게 아닙니다. 매일 하는 귀찮은 일 하나를 없애는 것.",
    note1: "필요한 건 코딩 에이전트 하나, 터미널 창 하나. 터미널, 처음엔 무섭습니다. 근데 거기에 한국어로 말하면 됩니다.\n그리고 제일 중요한 장비는 '이거 귀찮은데' 하는 마음입니다.",
  });

  // [프로젝트, 포스트잇 문구, 비트]
  const ITEMS = [
    ["krenamer", "파일 수백 개\n이름 하나씩 고치기", 1],
    ["xlwings", "보안 걸린 엑셀은\nAI가 못 읽는다", 2],
    ["devbrief", "금요일 오후의\n주간보고", 2],
    ["meetings", "회의록은\n누가 쓰지?", 2],
    ["folderai", "C 드라이브\n또 꽉 참", 3],
    ["jot", "메모하려다\n까먹음", 3],
    ["agentguard", "settings.json\n무섭다", 3],
    ["dashwall", "숫자 하나 보려고\n창 다섯 개", 3],
  ];
  const NOTE = 290, CW = 420, CH = Math.round(CW * kit.CARD.H / kit.CARD.W);
  const slot = (i) => ({ x: 300 + (i % 4) * 440, y: 430 + Math.floor(i / 4) * 372 });
  const COLORS = ["#ffe873", "#ffd36e", "#fff27a", "#ffc4d6", "#c8f0a0", "#ffe873", "#a8e4ff", "#ffd36e"];

  const DESK = /* glsl */ `${Deck.glsl.noise}
uniform vec4 uView; uniform float uLamp;
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  // 나뭇결: 가로로 길게 늘인 잡음 + 나이테 줄
  float w=fbm(vec2(p.x*.0016, p.y*.022));
  float rings=sin((p.y+w*120.)*.09+fbm(p*vec2(.002,.01))*6.);
  float g=.5+.5*rings; g=pow(g,3.);
  vec3 a=vec3(.16,.085,.042), b=vec3(.30,.16,.075);
  vec3 wood=mix(a,b,w)*(.85+.25*g)*(.9+.2*vnoise(p*vec2(.05,.4)));
  // 스탠드 불빛: 왼쪽 위에서 비추는 따뜻한 원
  vec2 L=vec2(760.,330.);
  float d=length((p-L)*vec2(.85,1.15));
  float pool=exp(-d/560.)*1.6+exp(-d/180.)*.6;
  vec3 lampC=vec3(1.,.72,.42);
  vec3 c=wood*(.04+pool*lampC*uLamp*1.4);
  // 창밖 푸른 기운(오른쪽 위)
  c+=vec3(.02,.04,.09)*smoothstep(1200.,1920.,p.x)*smoothstep(700.,0.,p.y)*.6;
  o=vec4(c,1.);
}`;

  Deck.scene({
    id: "c1",
    title: "포스트잇이 도구가 되다",
    bg: "#0a0604",
    ink: "#ffffff",
    mood: 0.42,
    transition: "fade",
    beats: [
      { dur: 3.2, note: "제 책상 위 포스트잇들입니다. 회사에서, 집에서 매일 부딪히던 귀찮은 일들.\n예전 같으면 '누가 이런 프로그램 만들어 주면 좋겠다' 하고 끝났을 것들입니다." },
      { dur: 2.2, note: "2025년 8월, 제 첫 작품입니다. KRenamer. 파일 수백 개 이름을 한꺼번에 바꾸는 프로그램.\n파이썬으로 화면까지 있는 프로그램입니다. (코드를 직접 얼마나 썼는지 사실대로 한마디 + 실제 사용 이야기)" },
      { dur: 2.4, note: "회사 일도 됩니다. 보안이 걸린 엑셀은 AI가 못 읽는데, 엑셀을 직접 조종하는 연결 도구를 만들었습니다.\n주간보고는 커밋을 업무 단위로 묶어서 초안을 만들고, 회의는 제 컴퓨터 안에서 전사하고 회의록까지 씁니다." },
      { dur: 2.4, note: "데스크톱 앱도 만듭니다. 폴더 용량 보는 탐색기, 단축키 하나로 뜨는 메모장,\nAI 에이전트 권한 설정 화면, 바탕화면 대시보드." },
      { dur: 2.0, note: "포스트잇 하나가 도구 하나가 됐습니다. 여기까지가 1캠프.\n여기서 중요한 건 실력이 아니라, 귀찮음을 그냥 넘기지 않는 습관입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const desk = ctx.pass(DESK, { uView: new T.Vector4(), uLamp: 0 });
      const r = rng(4);
      const items = ITEMS.map(([id, pain, beat], i) => {
        const col = COLORS[i];
        const rot = (r() - 0.5) * 0.14;
        const note = ctx.panel(NOTE + 40, NOTE + 40, {
          ppu: 2, draw: (c, w, h) => {
            c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 18; c.shadowOffsetY = 8;
            c.fillStyle = col; c.fillRect(20, 20, NOTE, NOTE); c.restore();
            const gr = c.createLinearGradient(0, 20, 0, NOTE + 20); gr.addColorStop(0, "rgba(255,255,255,.25)"); gr.addColorStop(0.15, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.08)");
            c.fillStyle = gr; c.fillRect(20, 20, NOTE, NOTE);
            c.fillStyle = "#2a2622"; c.font = `600 38px ${kit.SANS}`; c.textAlign = "center"; c.textBaseline = "middle";
            pain.split("\n").forEach((ln, k, a) => c.fillText(ln, 20 + NOTE / 2, 20 + NOTE / 2 + (k - (a.length - 1) / 2) * 52));
          },
        });
        const card = ctx.panel(CW + 40, CH + 40, { ppu: 2, draw: (c, w, h, cv) => {
          if (!cv) return;
          c.save(); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 22; c.shadowOffsetY = 10;
          kit.rr(c, 20, 20, CW, CH, 10); c.fillStyle = "#111"; c.fill(); c.restore();
          c.save(); kit.rr(c, 20, 20, CW, CH, 10); c.clip(); c.drawImage(cv, 20, 20, CW, CH); c.restore();
        } });
        const name = ctx.text(P[id].name, { size: 27, weight: 600, color: "#ffffff", align: "center", valign: "middle" });
        const line = ctx.text(P[id].line, { size: 21, weight: 400, color: "#e8dccb", align: "center", valign: "middle" });
        return { id, beat, rot, note, card, name, line, drop: 0.15 + i * 0.16 + r() * 0.08, cv: null };
      });
      const head = ctx.text("제 책상 위 포스트잇들", { size: 64, weight: 300, tracking: -0.03, color: "#fff4e6" });
      const cap = ctx.text("포스트잇 하나가, 도구 하나가 됐습니다", { size: 46, weight: 400, tracking: -0.02, color: "#fff4e6", align: "center", valign: "middle" });
      const first = ctx.text("2025년 8월 · 첫 작품", { size: 26, weight: 500, family: "mono", color: "#ffcf8a", align: "center", valign: "middle" });
      return {
        async init() {
          await Promise.all(items.map(async (it) => { it.cv = await kit.card(it.id); it.card.redraw("c", it.cv); }));
          items.forEach((it) => it.note.redraw("n"));
        },
        render(s, hdr) {
          const vw = g.view;
          desk.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h);
          desk.u.uLamp.value = prog(s.at(0), 0, 1.6, ease.out2) * (0.9 + 0.04 * Math.sin(s.time * 0.7));
          desk.render(hdr);
          const a0 = s.at(0), aEnd = s.at(4);
          items.forEach((it, i) => {
            const sl = slot(i);
            const d = prog(a0, it.drop, 0.7, ease.out3);
            const fl = prog(s.at(it.beat), 0.15 + (i % 4) * 0.18, 0.75, ease.inOut3);
            const ang = fl * Math.PI;
            const sx = Math.abs(Math.cos(ang));
            const lift = Math.sin(ang) * 0.08;
            const y = sl.y - (1 - d) * 160;
            if (ang < Math.PI / 2) {
              it.note.center(sl.x, y, 1 + lift + (1 - d) * 0.25, it.rot * (1 - fl));
              it.note.mat.uniforms.uBox.value.x = sl.x; it.note.mat.uniforms.uBox.value.z = (NOTE + 40) * sx * (1 + lift);
              it.note.alpha(d);
              it.card.alpha(0);
            } else {
              it.note.alpha(0);
              it.card.center(sl.x, sl.y, 1 + lift, 0);
              it.card.mat.uniforms.uBox.value.z = (CW + 40) * sx * (1 + lift);
              it.card.alpha(1);
            }
            const lb = prog(s.at(it.beat), 0.9 + (i % 4) * 0.18, 0.6, ease.linear);
            it.name.at(sl.x, sl.y + CH / 2 + 34).show(lb, { style: "rise", stagger: 0.2 });
            it.line.at(sl.x, sl.y + CH / 2 + 68).show(lb, { style: "fade" });
            s.cue("drop" + i, d > 0.6, "tock", { vol: 0.06 });
            s.cue("flip" + i, fl > 0.5, "sweep", { up: true, dur: 0.35 });
          });
          head.at(110, 150).show(prog(a0, 0.1, 1.0, ease.linear), { style: "rise", stagger: 0.3, out: prog(aEnd, 0, 0.6, ease.linear), outStyle: "blur" });
          const s0 = slot(0);
          first.at(s0.x, s0.y - CH / 2 - 40).show(prog(s.at(1), 0.9, 0.6, ease.linear), { style: "rise", out: prog(s.at(2), 0, 0.5, ease.linear) });
          cap.at(960, 150).show(prog(aEnd, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          return { tone: "agx", bloom: 0.25, threshold: 0.9, exposure: 1.15, vignette: 0.5, grain: 0.05, warm: 0.1, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();
