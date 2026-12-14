// 17 · 끝 — 오늘 밤, 하나만
// 해 뜬 직후의 하늘색. "오늘 밤, 하나만 만들어 보세요." → QR 두 개(발표 자료 · 질문) → 감사합니다 · 출처.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit;
  const SLIDES = "https://vibe-coding.euiyun.com", LIVE = "https://live.euiyun.com";

  Deck.scene({
    id: "end",
    title: "오늘 밤, 하나만",
    bg: "#0d0f1c",
    ink: "#ffffff",
    mood: 0.7,
    transition: "dissolve",
    beats: [
      { dur: 3.0, note: "오늘 밤, 하나만 만들어 보세요. 아까 적은 세 개 중에 제일 작은 걸로.\n완벽할 필요 없습니다. 내일 아침에 '어, 돌아가네' 하면 성공입니다." },
      { dur: 3.0, note: "발표 자료와 세미나 자료는 왼쪽, 질문은 오른쪽 QR로 받겠습니다.\n좋아요 많이 받은 질문부터 답하겠습니다." },
      { dur: 3.0, note: "들어 주셔서 감사합니다. 여러분의 베이스캠프에서 뵙겠습니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const sky = ctx.pass(`${Deck.glsl.noise} uniform vec4 uView; uniform float uK; void main(){
        vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
        float h=clamp((1080.-p.y)/1080.,0.,1.);
        vec3 c=mix(vec3(.95,.5,.28), vec3(.16,.2,.48), smoothstep(0.,.5,h)); c=mix(c, vec3(.025,.04,.13), smoothstep(.4,1.,h));
        c+=vec3(1.,.75,.45)*exp(-length((p-vec2(960.,1180.))/vec2(900.,340.)))*.9;
        c*=mix(.35,1.,uK); c*=.94+.06*fbm(p*.004+uTime*.02);
        o=vec4(c,1.); }`, { uView: new T.Vector4(), uK: 0 });
      const big = ctx.text("오늘 밤, 하나만 만들어 보세요", { size: 108, weight: 300, tracking: -0.045, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.35 } });
      const qa = kit.qr(ctx, SLIDES, 280), qb = kit.qr(ctx, LIVE, 280);
      const la = ctx.text("발표 자료 · 세미나", { size: 32, weight: 600, color: "#ffffff", align: "center", valign: "middle" });
      const ua = ctx.text("vibe-coding.euiyun.com", { size: 24, weight: 500, family: "mono", color: "#ffe2c4", align: "center", valign: "middle" });
      const lb = ctx.text("질문 · 실시간 Q&A", { size: 32, weight: 600, color: "#ffffff", align: "center", valign: "middle" });
      const ub = ctx.text("live.euiyun.com", { size: 24, weight: 500, family: "mono", color: "#ffe2c4", align: "center", valign: "middle" });
      const thanks = ctx.text("감사합니다", { size: 72, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const credit = ctx.text("형식 영감: ‘The Last Boring Slide’ (claude.ai 공개 아티팩트)  ·  글꼴: Pretendard, Geist Mono (SIL OFL 1.1)  ·  three.js (MIT)  ·  이 발표는 바이브 코딩으로 만들었습니다", { size: 19, weight: 400, color: "#d8d2e8", align: "center", valign: "middle" });
      return {
        async init() { qa.redraw("q"); qb.redraw("q"); },
        render(s, hdr) {
          const vw = g.view, a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          sky.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); sky.u.uTime.value = s.time; sky.u.uK.value = prog(a0, 0, 2.0, ease.out2);
          sky.render(hdr);
          const up = prog(a1, 0, 0.9, ease.inOut3);
          big.at(960, lerp(520, 190, up)); big.scale = lerp(1, 0.62, up);
          big.show(prog(a0, 0.3, 1.4, ease.linear), { style: "blur", stagger: 0.3 });
          const qk = prog(a1, 0.4, 0.9, ease.out3);
          qa.center(700, 530 + (1 - qk) * 30, 1).alpha(qk); qb.center(1220, 530 + (1 - qk) * 30, 1).alpha(qk);
          la.at(700, 715).show(qk, { style: "fade" }); ua.at(700, 758).show(qk, { style: "fade" });
          lb.at(1220, 715).show(qk, { style: "fade" }); ub.at(1220, 758).show(qk, { style: "fade" });
          thanks.at(960, 900).show(prog(a2, 0.2, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          credit.at(960, 1030).show(prog(a2, 0.8, 1.0, ease.linear), { style: "fade" });
          s.cue("big", a0 > 0.3, "swell", { vol: 0.08 });
          s.cue("qr", a1 > 0.4, "ding", { note: 79, vol: 0.07 });
          s.cue("thx", a2 > 0.2, "chime", { note: 72, vol: 0.08 });
          return { bloom: 0.4, threshold: 0.85, knee: 0.6, exposure: 1.0, vignette: 0.32, grain: 0.035, contrast: 1.06, saturation: 1.18 };
        },
      };
    },
  });
})();
