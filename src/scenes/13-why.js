// 13 · 왜 퇴근하고도
// 밤의 책상 조명 아래, 이유 세 가지가 하나씩 쌓인다. 마지막에 다 지우고 한 줄: "재미있으니까요."
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit;
  const GOLD = "#ffcf7a";
  const R = [
    ["내 문제를, 내가 푼다", "요청서도, 예산도, 우선순위 회의도 없이. 불편한 사람이 바로 고칩니다."],
    ["오늘 밤 생각한 게, 오늘 밤 돌아간다", "'언젠가 만들어야지'와 '돌아간다' 사이가, 하룻밤으로 줄었습니다."],
    ["누군가 쓴다", "내가 만든 링크가, 다른 사람의 하루를 조금 편하게 할 때."],
  ];

  Deck.scene({
    id: "why",
    title: "왜 퇴근하고도",
    bg: "#0b0806",
    ink: "#ffffff",
    mood: 0.48,
    transition: "dip",
    beats: [
      { dur: 2.4, note: "그럼 왜, 퇴근하고도 이걸 할까요. 이유는 세 가지입니다." },
      { dur: 2.6, note: "첫째, 내 문제를 내가 풉니다. 누가 만들어 주길 기다리지 않아도 됩니다.\n요청서도, 예산도, 우선순위 회의도 없이. 불편한 사람이 바로 고칩니다." },
      { dur: 2.6, note: "둘째, 오늘 밤 생각한 게 오늘 밤 돌아갑니다.\n예전엔 '언젠가 만들어야지'로 끝났던 것들이, 이제는 그날 밤에 생깁니다." },
      { dur: 2.6, note: "셋째, 누군가 씁니다. 제가 만든 링크를 누군가 쓰고 있다는 걸 알 때. (구체적인 사례 하나: 누가, 어떻게 썼는지)\n그게 제일 큰 연료입니다." },
      { dur: 3.0, note: "그리고 사실, 제일 큰 이유는 이겁니다.\n…재미있으니까요. (잠깐 멈추기)" },
    ],
    create(ctx) {
      const lamp = kit.lamp(ctx);
      const q = ctx.text("왜, 퇴근하고도?", { size: 120, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" });
      const rows = R.map(([t, sub], i) => ({
        n: ctx.text(String(i + 1), { size: 44, weight: 500, family: "mono", color: GOLD }),
        t: ctx.text(t, { size: 64, weight: 400, tracking: -0.03, color: "#ffffff" }),
        s: ctx.text(sub, { size: 28, weight: 400, color: "#d9cbb8" }),
      }));
      const fin = ctx.text("재미있으니까요.", { size: 140, weight: 300, tracking: -0.04, color: "#fff3e0", align: "center", valign: "middle", shadow: { blur: 40, alpha: 0.4 } });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a4 = s.at(4);
          const up = prog(s.at(1), 0, 0.8, ease.inOut3);
          const clear = prog(a4, 0, 0.8, ease.inOut2);
          lamp.draw(hdr, s, prog(a0, 0, 1.4, ease.out2) * lerp(1, 1.35, prog(a4, 0.4, 1.6)));
          // 질문: 가운데 → 왼쪽 위 작게
          q.at(lerp(960, 270, up), lerp(520, 150, up));
          q.scale = lerp(1, 0.42, up);
          q.show(prog(a0, 0.2, 1.0, ease.linear), { style: "blur", stagger: 0.3, out: clear });
          rows.forEach((r, i) => {
            const at = s.at(i + 1), k = prog(at, 0.25, 0.9, ease.linear), y = 360 + i * 210;
            const dim = s.beat > i + 1 && s.beat < 4 ? 0.55 : 1;
            r.n.at(150, y).show(k, { style: "fade", out: clear }); r.n.alpha = dim;
            r.t.at(230, y).show(k, { style: "rise", stagger: 0.25, out: clear }); r.t.alpha = dim;
            r.s.at(234, y + 62).show(prog(at, 0.7, 0.8, ease.linear), { style: "fade", out: clear }); r.s.alpha = dim;
            s.cue("r" + i, at > 0.25, "thud", { vol: 0.12 });
          });
          fin.at(960, 540).show(prog(a4, 0.8, 1.4, ease.linear), { style: "blur", stagger: 0.35 });
          s.cue("fin", a4 > 0.8, "swell", { vol: 0.08 });
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.05, vignette: 0.5, grain: 0.05, contrast: 1.04, saturation: 1.0, warm: 0.2 };
        },
      };
    },
  });
})();
