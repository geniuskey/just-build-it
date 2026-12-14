// 14 · 여러분 차례
// 사무실에서 흔한 불편 여덟 장이 포스트잇으로 붙는다 → 하나씩 "✓ 이미 만듦" 도장이 찍힌다 →
// 다 떨어지고, 빈 포스트잇 세 장만 남는다. "여러분의 포스트잇은요?"
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;
  const NOTES = [
    ["단톡방 취합,\n복사해서 고쳐 붙이기", "gather", "#ffe680"],
    ["커피 주문 받다가\n회의 시작", "coppong", "#ffb3c7"],
    ["금요일 오후의\n주간보고", "devbrief", "#a8e6ff"],
    ["회의록 정리", "meetings", "#c4f0a8"],
    ["송년회 추첨을\n엑셀 RAND()로", "lottery", "#ffd2a1"],
    ["파일 수백 개 이름\n하나씩 고치기", "krenamer", "#d9c7ff"],
    ["약어 하나 물어보려고\n세 사람", "glossary", "#fff0a8"],
    ["보안 걸린 엑셀은\nAI가 못 읽는다", "xlwings", "#b8f2e6"],
  ];
  const NW = 330, NH = 300;
  const pos = (i) => ({ x: 960 + ((i % 4) - 1.5) * 410, y: 395 + Math.floor(i / 4) * 360, r: (((i * 37) % 7) - 3) * 0.018 });

  function paper(c, w, h, color) {
    c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 26; c.shadowOffsetY = 14;
    c.fillStyle = color; c.fillRect(14, 10, w - 28, h - 28); c.restore();
    const gr = c.createLinearGradient(0, 10, 0, h - 18); gr.addColorStop(0, "rgba(255,255,255,.18)"); gr.addColorStop(0.2, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.08)");
    c.fillStyle = gr; c.fillRect(14, 10, w - 28, h - 28);
    c.fillStyle = "rgba(0,0,0,.06)"; c.fillRect(14, 10, w - 28, 34);
  }

  Deck.scene({
    id: "yours",
    title: "여러분 차례",
    bg: "#0b0806",
    ink: "#ffffff",
    mood: 0.5,
    transition: "dissolve",
    beats: [
      { dur: 3.0, note: "이번엔 여러분 이야기입니다. 회사에서 흔히 듣는 불편들을 붙여 봤습니다. 익숙한 거 있으시죠?" },
      { dur: 3.2, note: "그런데 이것들, 전부 제가 퇴근하고 하나씩 풀어 본 문제들입니다.\n대단한 문제가 아니었어요. '이거 귀찮은데'에서 시작했습니다." },
      { dur: 3.6, note: "이제 여러분 차례입니다. 휴대폰 메모장이든 종이든, 딱 세 개만 적어 보세요.\n요즘 나를 귀찮게 하는 것 세 개. (30초 정도 기다리기)\n그게 여러분의 베이스캠프입니다." },
    ],
    create(ctx) {
      const lamp = kit.lamp(ctx);
      const notes = NOTES.map(([txt, id, color]) => ({
        txt, id, color,
        p: ctx.panel(NW, NH, { ppu: 1.6, draw: (c, w, h) => {
          paper(c, w, h, color);
          c.fillStyle = "#2a2118"; c.font = `600 30px ${kit.SANS}`; c.textAlign = "center";
          const lines = txt.split("\n"); lines.forEach((ln, k) => c.fillText(ln, w / 2, h / 2 - 4 + (k - (lines.length - 1) / 2) * 42));
        } }),
        st: ctx.panel(250, 70, { ppu: 2, draw: (c, w, h) => {
          c.strokeStyle = "#1f8f4e"; c.lineWidth = 4; kit.rr(c, 4, 4, w - 8, h - 8, 12); c.stroke();
          c.fillStyle = "rgba(31,143,78,.12)"; kit.rr(c, 4, 4, w - 8, h - 8, 12); c.fill();
          c.fillStyle = "#1f8f4e"; c.font = `800 30px ${kit.SANS}`; c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(`✓ ${P[id].name}`, w / 2, h / 2 + 1);
        } }),
      }));
      const blanks = [0, 1, 2].map((k) => ctx.panel(400, 360, { ppu: 1.6, draw: (c, w, h) => {
        paper(c, w, h, ["#ffe680", "#ffb3c7", "#a8e6ff"][k]);
        c.fillStyle = "#2a2118"; c.font = `700 44px ${kit.SANS}`; c.fillText(`${k + 1}.`, 46, 108);
        c.strokeStyle = "rgba(42,33,24,.45)"; c.lineWidth = 2.5; c.setLineDash([10, 9]);
        [170, 240].forEach((y) => { c.beginPath(); c.moveTo(46, y); c.lineTo(w - 46, y); c.stroke(); });
      } }));
      const head0 = ctx.text("익숙한 거, 있으시죠?", { size: 56, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const head1 = ctx.text("전부, 퇴근하고 풀어 본 문제들입니다", { size: 56, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const head2 = ctx.text("여러분의 포스트잇은요?", { size: 84, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" });
      const sub2 = ctx.text("요즘 나를 귀찮게 하는 것 세 개. 지금 적어 보세요.", { size: 34, weight: 400, color: "#ffd9a0", align: "center", valign: "middle" });
      return {
        async init() { notes.forEach((n) => { n.p.redraw("n"); n.st.redraw("s"); }); blanks.forEach((b) => b.redraw("b")); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          lamp.draw(hdr, s, prog(a0, 0, 1.2, ease.out2));
          notes.forEach((n, i) => {
            const P0 = pos(i);
            const inK = prog(a0, 0.2 + i * 0.12, 0.6, ease.out3);
            const fall = prog(a2, i * 0.05, 0.9, ease.in3);
            const y = P0.y - (1 - inK) * 60 + fall * 900;
            const rot = P0.r + fall * (i % 2 ? 0.6 : -0.5);
            n.p.center(P0.x, y, lerp(1.15, 1, inK), rot).alpha(inK * (1 - prog(a2, 0.3 + i * 0.05, 0.6)));
            const sk = prog(a1, 0.3 + i * 0.22, 0.35, (t) => ease.outBack(t, 2));
            n.st.center(P0.x + 20, y + 92, lerp(1.8, 1, sk), rot - 0.08).alpha(clamp(sk * 2) * (1 - prog(a2, 0.3 + i * 0.05, 0.6)));
            s.cue("in" + i, a0 > 0.2 + i * 0.12, "pop", { vol: 0.08, pitch: 420 + i * 30 });
            s.cue("st" + i, a1 > 0.3 + i * 0.22, "stamp", { vol: 0.12 });
          });
          blanks.forEach((b, k) => {
            const kk = prog(a2, 1.0 + k * 0.25, 0.8, ease.out3);
            b.center(960 + (k - 1) * 450, 600 + (1 - kk) * 80, 1, (k - 1) * 0.03).alpha(kk);
            s.cue("b" + k, a2 > 1.0 + k * 0.25, "pop", { vol: 0.1, pitch: 360 + k * 60 });
          });
          head0.at(960, 112).show(prog(a0, 0.4, 0.8, ease.linear), { style: "rise", stagger: 0.25, out: prog(a1, 0, 0.4, ease.linear) });
          head1.at(960, 112).show(prog(a1, 0.2, 0.8, ease.linear), { style: "rise", stagger: 0.25, out: prog(a2, 0, 0.4, ease.linear) });
          head2.at(960, 210).show(prog(a2, 0.6, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          sub2.at(960, 300).show(prog(a2, 1.2, 0.8, ease.linear), { style: "fade" });
          s.cue("drop", a2 > 0.05, "whoosh", { dur: 0.8 });
          return { bloom: 0.35, threshold: 0.85, knee: 0.6, exposure: 1.05, vignette: 0.5, grain: 0.05, contrast: 1.04, warm: 0.15 };
        },
      };
    },
  });
})();
