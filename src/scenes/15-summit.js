// 15 · 정상 — 해돋이
// 7캠프에서 정상까지 마지막 걸음. 구름 베일이 걷히고 해가 뜬다.
// 제목의 질문이 다시 뜨고 → "정상은 없었습니다" → 베이스캠프가 빛나며 "여러분의 베이스캠프는, 오늘 밤입니다."
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { camps } = Deck.data;
  const M = Deck.mountain;
  const GOLD = "#ffcf7a";

  Deck.scene({
    id: "summit",
    title: "정상",
    bg: "#0a0a14",
    ink: "#ffffff",
    mood: 0.85,
    transition: "fade",
    beats: [
      { dur: 4.6, note: "그리고, 정상입니다. (해가 뜨는 동안 잠깐 멈추기)" },
      { dur: 2.4, note: "오늘 제목이 '바이브 코딩, 어디까지 해봤니?'였죠." },
      { dur: 3.0, note: "올라와 보니, 정상은 없었습니다. 올라갈수록 보이는 게 많아질 뿐이었어요.\n저도 아직 올라가는 중입니다." },
      { dur: 3.4, note: "그리고 여러분 대부분은 아까, 여기 베이스캠프에 계셨습니다.\n여러분의 베이스캠프는, 오늘 밤입니다." },
    ],
    create(ctx) {
      const mt = M.make(ctx);
      const mk = Deck.mapKit.makeMarkers(ctx);
      const q = ctx.text("바이브 코딩, 어디까지 해봤니?", { size: 76, weight: 300, tracking: -0.04, color: "#ffffff", shadow: { blur: 24, alpha: 0.45 } });
      const a1t = ctx.text("정상은 없었습니다.", { size: 56, weight: 500, tracking: -0.03, color: GOLD, shadow: { blur: 20, alpha: 0.5 } });
      const a1s = ctx.text("올라갈수록, 보이는 게 많아질 뿐.", { size: 36, weight: 400, color: "#fff1dc", shadow: { blur: 16, alpha: 0.5 } });
      const base = ctx.text("여러분의 베이스캠프는, 오늘 밤입니다", { size: 40, weight: 600, color: "#ffffff", align: "left", valign: "middle", shadow: { blur: 18, alpha: 0.7 } });
      const ring = ctx.shape("circle", { stroke: GOLD, line: 3, fill: null, glow: 0.6, glowColor: GOLD, glowRadius: 12 });
      const stem = ctx.shape("rect", { fill: GOLD, fillAlpha: 0.7 });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          const walk = prog(a0, 0.2, 2.4, ease.inOut3);
          const sun = prog(a0, 0.8, 3.6, ease.inOut2);
          const ph = lerp(camps[7].phase, 8, prog(a0, 0, 3.4, ease.inOut2));
          const u = lerp(camps[7].x, M.SUMMIT, walk);
          mt.render(hdr, { time: s.time + 300, phase: ph, sun, glow: sun * 0.9, veil: 1 - prog(a0, 0.6, 2.2, ease.inOut2), trail: M.SUMMIT + 0.02, here: u });
          const arrived = walk > 0.98;
          Deck.mapKit.drawMarkers(mk, s, { here: arrived ? 8 : -2, dimOthers: a3 >= 0 ? 0.3 : 0.5, a: 1 - prog(a1, 0, 0.8) * 0.5 + prog(a3, 0, 0.6) * 0.5 });
          if (!arrived) { const t = (s.time * 0.8) % 1; mk[8].ring.alpha(0); ring.circle(M.X(u), M.TY(u), 12 + t * 30).alpha((1 - t) * 0.9); }
          // 베이스캠프 강조
          const bk = prog(a3, 0.2, 0.8);
          if (bk > 0) {
            const b = mk[0], t = (s.time * 0.7) % 1;
            ring.circle(b.x, b.y, 16 + t * 46).alpha(bk * (1 - t));
            const tk = prog(a3, 0.4, 1.0, ease.linear);
            base.at(110, 600).show(tk, { style: "rise", stagger: 0.25 });
            const top = 632, len = (b.y - 26 - top) * ease.out3(prog(a3, 0.2, 0.8));
            stem.rect(b.x - 1, top, 2, Math.max(0, len)).alpha(bk * 0.8);
          } else { stem.alpha(0); if (arrived) ring.alpha(0); }
          q.at(110, 190).show(prog(a1, 0.1, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          a1t.at(112, 300).show(prog(a2, 0.2, 0.9, ease.linear), { style: "rise", stagger: 0.25 });
          a1s.at(114, 362).show(prog(a2, 0.9, 1.0, ease.linear), { style: "blur", stagger: 0.3 });
          s.cue("walk", a0 > 0.2, "sweep", { up: true, dur: 2.2 });
          s.cue("arrive", arrived, "shimmer", { vol: 0.08 });
          s.cue("sun", a0 > 1.2, "swell", { vol: 0.09 });
          s.cue("q", a1 > 0.1, "ding", { note: 76, vol: 0.06 });
          s.cue("base", a3 > 0.2, "chime", { note: 72, vol: 0.08 });
          return { bloom: 0.6 + sun * 0.25, threshold: 0.78, knee: 0.6, exposure: 1.0, vignette: 0.36, grain: 0.04, contrast: 1.04, saturation: 1.08 };
        },
      };
    },
  });
})();
