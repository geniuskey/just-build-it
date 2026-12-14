// 08 · 5캠프 — 혼자 도는 시스템
// 달 뜬 밤, 유리벽 앞에 터미널 여섯 개가 혼자 일한다. 둘째 비트에 시계가 23:00 → 07:00으로 빨리 감기며
// 하늘이 새벽빛으로 바뀌고, 커밋 · 배포 숫자가 올라간다. 이어서 운영 대시보드 · 책상 위 LCD · 에이전트 게임, 그리고 AI 시트콤 · 오프라인 영어 코치.
// (터미널 내용은 연출. 실제로 이런 일을 맡긴다는 것을 보여 주는 그림이다)
(() => {
  const { clamp, lerp, ease, prog, rng } = Deck.util;
  const kit = Deck.kit;

  Deck.campMap(5, {
    note0: "5캠프, 혼자 도는 시스템. 제가 안 보고 있어도 돌아가는 것들입니다.",
    note1: "예약 실행, 다른 서비스와의 연결(MCP), 에이전트 여러 개를 동시에 부리는 법.\n그리고 늘 켜져 있는 컴퓨터 한 대. 저는 맥 스튜디오 한 대가 그 역할을 합니다.",
  });

  const TERMS = [
    ["books", ["> 3장에 반도체 공정 시뮬레이터 하나 더 넣어 줘", "● Read chapter-03.html", "● Edit chapter-03.html (+214)", "● Bash npm test", "  ✓ 48 passed", "● git commit -m \"3장: 식각 시뮬레이터\"", "✓ 배포 완료 → books"]],
    ["ops", ["[23:41] 가동 점검  모든 서비스 정상", "[23:41] 응답 시간 중앙값 정상", "[00:12] 배포 성공  office", "[01:30] 방문 급증  irasutoya  ↑", "[02:05] 사이트맵 다시 제출", "[03:00] 사용량 한도 점검  여유", "[04:12] 보안 알림 없음"]],
    ["office", ["> 한글 파일 표 병합이 깨지는 버그 고쳐 줘", "● Read src/hwp/table.ts", "● 재현 테스트 작성 → 실패 확인", "● Edit src/hwp/table.ts", "● Bash npm test", "  ✓ 재현 테스트 통과", "✓ PR 열고 리뷰 요청"]],
    ["irasutoya", ["새 일러스트 수집 중…", "  번역 (일→한·영)  ██████████░░  83%", "  검색 색인 갱신", "  썸네일 만들기", "✓ 오늘 추가 64장", "● 사이트 다시 빌드", "✓ 배포 완료"]],
    ["review", ["> 어제 만든 기능 전부 리뷰해 줘", "● 파일 23개 변경 확인", "  ! 입력값 검증 빠짐 (2곳)", "  ! 오류 메시지 영어로 남음", "● 고칠 것 3건 정리", "● 수정 → 테스트", "✓ 리뷰 반영 완료"]],
    ["news", ["> 이번 주 운영 기록으로 기사 초안 써 줘", "● 배포 기록 · 방문 추이 읽기", "● 초안 작성 (1,240자)", "● 맞춤법 · 사실 확인", "  ✓ 숫자 출처 표시", "● 아침에 검토할 목록에 추가", "✓ 대기 중 — 아침에 확인"]],
  ];
  const TW = 560, TH = 300;
  const tpos = (i) => ({ x: 340 + (i % 3) * 620, y: 400 + Math.floor(i / 3) * 360 });
  const CARDS = [
    [["operations", 420, 560], ["trofeo", 960, 560], ["herdrtycoon", 1500, 560]],
    [["optional", 640, 560], ["heyalex", 1280, 560]],
  ];
  const CAP = {
    operations: ["운영 대시보드", "모든 서비스 가동 · 배포 · 비용, 문제는 휴대폰으로"],
    trofeo: ["책상 위 LCD", "PC 상태와 AI 사용량을 작은 화면에"],
    herdrtycoon: ["herdr 타이쿤", "에이전트 여러 명을 놀리지 않는 게임"],
    optional: ["옵션인간 · 김씨네", "AI가 대본 · 그림 · 목소리를 만드는 시트콤"],
    heyalex: ["HeyAlex", "인터넷 없이 도는 영어회화 코치"],
  };

  const SKY = /* glsl */ `${Deck.glsl.noise}
uniform vec4 uView; uniform float uT;
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  float h=clamp((980.-p.y)/980.,0.,1.);
  vec3 night=mix(vec3(.02,.03,.07), vec3(.004,.006,.02), h);
  vec3 dawn=mix(vec3(.55,.26,.22), vec3(.05,.08,.2), smoothstep(0.,.75,h));
  vec3 c=mix(night, dawn, smoothstep(.55,1.,uT));
  // 별
  vec2 g=p/7.; vec2 i=floor(g), f=fract(g); vec3 hh=hash32(i);
  float st=step(.965,hh.z)*(1.-smoothstep(0.,.12,length(f-.5-(hh.xy-.5)*.6)))*(.6+.4*sin(uTime*2.+hh.x*30.));
  c+=vec3(.8,.85,1.)*st*1.3*(1.-smoothstep(.5,.9,uT))*h;
  // 달: 시간에 따라 하늘을 가로지른다
  vec2 mp=vec2(mix(1060.,1340.,uT), mix(120.,300.,uT)); float md=length(p-mp);
  c+=vec3(.5,.58,.85)*exp(-md/220.)*.3*(1.-uT*.6);
  c=mix(c, vec3(1.3,1.3,1.2)*(.85+.15*fbm((p-mp)*.07)), (1.-smoothstep(30.,32.,md))*(1.-uT*.5));
  // 멀리 도시 불빛
  float city=smoothstep(900.,1000.,p.y);
  vec2 cg=p/vec2(9.,5.); vec2 ci=floor(cg); vec3 ch=hash32(ci+71.);
  c+=vec3(1.,.7,.4)*step(.9,ch.z)*city*(.5+.5*sin(uTime*.5+ch.x*20.))*.6;
  c+=vec3(.25,.14,.08)*city*.25;
  // 유리에 비친 빛 줄기
  c+=vec3(.05,.06,.1)*smoothstep(.0,1.,1.-abs(fract((p.x+p.y*.6)/900.)-.5)*8.)*.15;
  o=vec4(c,1.);
}`;

  Deck.scene({
    id: "c5",
    title: "자는 동안에도",
    bg: "#02030a",
    ink: "#ffffff",
    mood: 0.58,
    transition: "dissolve",
    beats: [
      { dur: 3.0, note: "밤 11시. 에이전트들에게 일을 나눠 줄 수 있습니다.\n교과서 한 장 더 쓰기, 버그 고치기, 리뷰하기, 운영 점검. (화면은 연출입니다. 실제로 맡겨 본 일이 있다면 그 이야기로)" },
      { dur: 4.2, note: "맡겨 두면, 아침에 확인할 커밋과 배포가 쌓입니다.\n중요한 건 '다 맡긴다'가 아니라, 아침에 제가 확인할 목록이 생긴다는 것. 검토는 여전히 제 몫입니다." },
      { dur: 2.6, note: "그래서 운영 대시보드를 만들었습니다. 모든 서비스가 살아 있는지, 배포가 됐는지, 비용이 얼마인지. 문제가 생기면 휴대폰으로 옵니다.\n책상 위 작은 LCD에는 AI 사용량이 뜨고, 에이전트 여러 명을 굴리는 걸 아예 게임으로도 만들었습니다." },
      { dur: 2.6, note: "영상도 만듭니다. AI가 가족 역할을 하나씩 가져가는 시트콤인데, 대본·그림·목소리를 파이프라인으로 만듭니다.\n인터넷 없이 내 컴퓨터 안에서만 도는 영어회화 코치도 있습니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const sky = ctx.pass(SKY, { uView: new T.Vector4(), uT: 0 });
      const glow = ctx.pass(`uniform vec4 uView; uniform vec4 uR[6]; uniform float uK[6]; void main(){
        vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w); vec3 c=vec3(0.);
        for(int i=0;i<6;i++){ vec2 q=abs(p-uR[i].xy)-uR[i].zw; float d=length(max(q,0.)); c+=vec3(.25,.4,1.)*exp(-d/60.)*.22*uK[i]; }
        o=vec4(c,1.); }`, { uView: new T.Vector4(), uR: { value: Array.from({ length: 6 }, () => new T.Vector4()) }, uK: { value: new Array(6).fill(0) } }, { blending: T.AdditiveBlending });
      const terms = TERMS.map(([name, lines], i) => ({
        name, lines,
        p: ctx.panel(TW, TH, { ppu: 1.6, draw: (c, w, h, n, blink) => {
          c.fillStyle = "rgba(10,13,20,.92)"; kit.rr(c, 0, 0, w, h, 12); c.fill();
          c.strokeStyle = "rgba(140,160,255,.35)"; c.lineWidth = 1.5; kit.rr(c, 0.75, 0.75, w - 1.5, h - 1.5, 12); c.stroke();
          c.fillStyle = "rgba(255,255,255,.06)"; c.fillRect(0, 0, w, 34);
          ["#ff5f57", "#febc2e", "#28c840"].forEach((col, k) => { c.fillStyle = col; c.beginPath(); c.arc(18 + k * 16, 17, 5, 0, 7); c.fill(); });
          c.fillStyle = "#8b93a8"; c.font = `500 15px ${kit.MONO}`; c.textAlign = "center"; c.fillText(`agent · ${name}`, w / 2, 22);
          c.textAlign = "left";
          const shown = lines.slice(0, n);
          shown.forEach((ln, k) => {
            const col = ln.startsWith(">") ? "#e6edf3" : ln.startsWith("✓") ? "#7ee787" : ln.startsWith("  !") ? "#ffa657" : ln.startsWith("●") ? "#d2a8ff" : "#aab4c8";
            c.fillStyle = col; c.font = `${ln.startsWith(">") ? 500 : 400} 18px ${kit.MONO}`;
            c.fillText(ln.length > 44 ? ln.slice(0, 43) + "…" : ln, 18, 66 + k * 32);
          });
          if (blink && n < lines.length) { c.fillStyle = "#7ee787"; c.fillRect(18, 66 + shown.length * 32 - 14, 9, 17); }
        } }),
        speed: 0.55 + (i % 3) * 0.12, off: i * 0.37,
      }));
      const cards = {};
      Object.keys(CAP).forEach((id) => {
        const W = 500, H = Math.round(W * kit.CARD.H / kit.CARD.W);
        cards[id] = ctx.panel(W + 40, H + 40, { ppu: 2, draw: (c, w, h, cv) => {
          if (!cv) return;
          c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 24; c.shadowOffsetY = 10; kit.rr(c, 20, 20, W, H, 12); c.fillStyle = "#111"; c.fill(); c.restore();
          c.save(); kit.rr(c, 20, 20, W, H, 12); c.clip(); c.drawImage(cv, 20, 20, W, H); c.restore();
        } });
        cards[id]._h = H;
      });
      const capN = Object.fromEntries(Object.keys(CAP).map((id) => [id, ctx.text(CAP[id][0], { size: 32, weight: 600, color: "#ffffff", align: "center", valign: "middle" })]));
      const capL = Object.fromEntries(Object.keys(CAP).map((id) => [id, ctx.text(CAP[id][1], { size: 22, weight: 400, color: "#c9d2ff", align: "center", valign: "middle" })]));
      const head = ctx.text("자는 동안에도", { size: 62, weight: 300, tracking: -0.03, color: "#ffffff" });
      const clock = ctx.text("23:00", { size: 132, weight: 300, family: "mono", tracking: -0.02, color: "#ffffff", align: "right" });
      const stat = ctx.text("커밋 0 · 배포 0 · 테스트 0", { size: 26, weight: 500, family: "mono", color: "#9fb0ff", align: "right" });
      const dim = ctx.shape("rect", { fill: "#02030a", order: 3 });
      return {
        async init() { await Promise.all(Object.keys(CAP).map(async (id) => cards[id].redraw("c", await kit.card(id)))); },
        render(s, hdr) {
          const vw = g.view, a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          const lapse = prog(a1, 0.2, 3.6, ease.inOut2);
          sky.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); sky.u.uT.value = lapse; sky.u.uTime.value = s.time;
          sky.render(hdr);
          const wallA = prog(a0, 0.1, 1.0, ease.out3);
          const cardsOn = prog(a2, 0, 0.8, ease.inOut2);
          // 터미널
          const tt = Math.max(0, a0) + lapse * 22;
          terms.forEach((t, i) => {
            const q = tpos(i);
            const n = Math.min(t.lines.length, Math.floor(((tt * t.speed + t.off) % (t.lines.length + 3))));
            const blink = Math.floor(s.time * 2.4) % 2 === 0;
            t.p.redraw(`${n}|${blink}`, n, blink);
            const ap = prog(a0, 0.1 + i * 0.12, 0.7, ease.out3);
            t.p.center(q.x, q.y + (1 - ap) * 24, 1).alpha(ap * lerp(1, 0.25, cardsOn));
            glow.u.uR.value[i].set(q.x, q.y, TW / 2, TH / 2); glow.u.uK.value[i] = ap * (0.8 + 0.2 * Math.sin(s.time * 1.3 + i)) * lerp(1, 0.3, cardsOn);
            if (lapse < 0.01 && cardsOn < 0.01) s.ticks("tl" + i, n, "tick", { vol: 0.03 });
          });
          glow.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); glow.render(hdr);
          // 시계: 23:00 → 07:00
          // 시계: 첫 비트엔 천천히 흐르고(최대 40분), 빨리 감기가 끝나면 정확히 07:00에서 다시 천천히
          const drift = Math.min(Math.max(0, a0), 100) * 0.4;
          const minutes = lerp(23 * 60 + drift, 31 * 60, lapse) + (lapse >= 1 ? Math.min(Math.max(0, a1 - 3.8), 100) * 0.4 : 0);
          const hh = Math.floor(minutes / 60) % 24, mm = Math.floor(minutes % 60);
          clock.set(`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`);
          clock.at(1820, 190).show(wallA, { style: "fade" });
          clock.alpha = lerp(1, 0.4, cardsOn);
          const k = lapse;
          stat.set(`커밋 ${Math.round(k * 37)} · 배포 ${Math.round(k * 6)} · 테스트 ${kit.num(Math.round(k * 412))}`);
          stat.at(1820, 236).show(prog(a1, 0.1, 0.6, ease.linear), { style: "fade" }); stat.alpha = lerp(1, 0.4, cardsOn);
          head.at(110, 150).show(prog(a0, 0.2, 1.0, ease.linear), { style: "rise", stagger: 0.3, out: cardsOn, outStyle: "blur" });
          // 카드
          dim.rect(vw.x0, vw.y0, vw.w, vw.h).alpha(cardsOn * 0.35);
          CARDS.forEach((row, bi) => {
            const at = bi === 0 ? a2 : a3, nx = bi === 0 ? a3 : -1;
            row.forEach(([id, x, y], j) => {
              const pin = prog(at, 0.1 + j * 0.15, 0.8, ease.out3), out = prog(nx, 0, 0.5, ease.in2);
              const a = pin * (1 - out);
              cards[id].center(x, y + (1 - pin) * 40 - out * 20, 1).alpha(a);
              const ch = cards[id]._h / 2;
              capN[id].at(x, y + ch + 52).show(a > 0.5 ? a : 0, { style: "fade" });
              capL[id].at(x, y + ch + 92).show(a > 0.5 ? a : 0, { style: "fade" });
              s.cue(`c${bi}${j}`, at > 0.1 + j * 0.15, "pop", { pitch: 520 + j * 80, vol: 0.12 });
            });
          });
          s.cue("lapse", a1 > 0.2, "riser", { dur: 3.4, vol: 0.06 });
          s.cue("morning", lapse > 0.98, "chime", { note: 84, vol: 0.08 });
          return { bloom: 0.6, threshold: 0.7, knee: 0.6, exposure: 1.05, vignette: 0.4, grain: 0.04, contrast: 1.05, saturation: 1.06 };
        },
      };
    },
  });
})();
