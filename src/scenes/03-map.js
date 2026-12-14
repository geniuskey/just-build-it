// 03 · 등산 지도
// 오늘 발표의 뼈대. 해 질 녘에 출발해 해 뜰 때 정상에 닿는 하룻밤 등산으로 그린다.
// 이 파일은 전체 지도 장면 하나를 등록하고, 캠프마다 쓰는 지도 장면을 만드는 Deck.campMap(c)를 내놓는다.
// 캠프 지도: 하늘이 다음 시간대로 넘어가는 동안 "현재 위치" 점이 등산로를 따라 다음 캠프로 올라가고, 챙길 것(장비) 목록이 뜬다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const M = Deck.mountain;
  const { camps } = Deck.data;
  const GOLD = "#ffcf8a";

  // 캠프 표시(점 · 이름 · 제목)를 산 위에 그리는 도우미
  function makeMarkers(ctx) {
    return camps.map((c, i) => {
      const x = M.X(c.x), y = M.TY(c.x);
      const top = i === camps.length - 1;
      return {
        c, i, x, y,
        ring: ctx.shape("circle", { stroke: GOLD, line: 2, fill: null }),
        dot: ctx.shape("circle", { fill: top ? "#ffffff" : "#0b0d16", stroke: GOLD, line: 2.5, glow: 0.0, glowColor: GOLD, glowRadius: 10 }),
        key: ctx.text(c.key, { size: 19, weight: 500, family: "mono", color: GOLD, align: "center", valign: "middle", tracking: 0.02 }),
        name: ctx.text(top ? "정상 · ?" : c.title, { size: 27, weight: 500, color: "#ffffff", align: "center", valign: "middle", tracking: -0.02 }),
      };
    });
  }
  // a: 전체 투명도, here: 현재 캠프 번호(강조), shown(i): i번째 표시가 보이는 정도
  function drawMarkers(mk, s, { a = 1, here = -1, shown = () => 1, rise = 1, dimOthers = 0.45 } = {}) {
    mk.forEach((m) => {
      const v = shown(m.i) * a;
      const y = M.YB + (m.y - M.YB) * rise;
      const isHere = m.i === here;
      const k = here < 0 ? 1 : isHere ? 1 : 1 - dimOthers;
      const pop = ease.outBack(clamp(shown(m.i) * 1.2), 2.2);
      m.dot.circle(m.x, y, (isHere ? 11 : 8) * pop).alpha(v * k);
      m.dot.style({ glow: isHere ? 0.8 : 0.15 });
      if (isHere) {
        const t = (s.time * 0.8) % 1;
        m.ring.circle(m.x, y, 12 + t * 34).alpha(v * (1 - t) * 0.9);
      } else m.ring.alpha(0);
      const ly = y + 44;
      m.key.at(m.x, ly).show(v > 0 ? 1 : 0); m.key.alpha = v * k;
      m.name.at(m.x, ly + 32).show(v > 0 ? 1 : 0); m.name.alpha = v * k;
      if (m._here !== isHere) { m._here = isHere; m.name.style({ size: isHere ? 31 : 26, weight: isHere ? 600 : 500 }); }
    });
  }

  // ── 전체 지도 ─────────────────────────────────────────────────────
  Deck.scene({
    id: "map",
    title: "오늘의 등산로",
    bg: "#05060c",
    ink: "#ffffff",
    mood: 0.4,
    transition: "fade",
    beats: [
      { dur: 4.2, note: "오늘의 등산로입니다. 베이스캠프에서 정상까지, 캠프가 일곱 개 있습니다.\n그리고 이 등산은 해 질 녘에 출발합니다. 퇴근하고 나서요. 정상에 닿을 때쯤 해가 뜹니다." },
      { dur: 2.2, note: "아까 손 드신 걸 보면, 대부분 여기, 베이스캠프에 계십니다. AI에게 묻고, 받은 걸 붙여 넣는 단계.\n저도 여기서 시작했습니다. 한 캠프씩, 제가 실제로 만든 것들을 보여 드리면서 올라가 보겠습니다." },
    ],
    create(ctx) {
      const mt = M.make(ctx);
      const mk = makeMarkers(ctx);
      const head = ctx.text("오늘의 등산로", { size: 76, weight: 300, tracking: -0.04, color: "#ffffff" });
      const sub = ctx.text("퇴근 후 해 질 녘에 출발해서, 해 뜰 무렵 정상에", { size: 32, weight: 400, color: "#d9dcef" });
      const here = ctx.text("여러분 대부분은 여기", { size: 30, weight: 500, color: GOLD, align: "center", valign: "middle" });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1);
          const tr = prog(a0, 0.3, 3.2, ease.inOut2);
          mt.render(hdr, { time: s.time + 10, phase: 0.85, trail: tr * M.SUMMIT + 0.02, here: 0, veil: 1 });
          const shown = (i) => prog(a0, 0.3 + (camps[i].x / M.SUMMIT) * 3.0, 0.6, ease.out3);
          drawMarkers(mk, s, { shown, here: a1 >= 0 ? 0 : -1, dimOthers: 0.35 * prog(a1, 0, 0.6) });
          head.at(110, 170).show(prog(a0, 0, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          sub.at(114, 236).show(prog(a0, 0.6, 1.0, ease.linear), { style: "blur", stagger: 0.4 });
          const b = mk[0];
          here.at(b.x + 210, b.y - 70).show(prog(a1, 0.2, 0.8, ease.linear), { style: "rise", stagger: 0.25 });
          mk.forEach((m) => s.cue("pop" + m.i, shown(m.i) > 0.05, "blip", { note: 72 + m.i * 2, vol: 0.03 }));
          s.cue("here", a1 > 0.2, "ding", { note: 76, vol: 0.06 });
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.34, grain: 0.04, contrast: 1.04, saturation: 1.06 };
        },
      };
    },
  });

  // ── 캠프 지도 (캠프마다 한 번) ──────────────────────────────────────
  Deck.mapKit = { makeMarkers, drawMarkers };

  Deck.campMap = (ci, { note0 = "", note1 = "" } = {}) => {
    const c = camps[ci], pc = camps[ci - 1];
    Deck.scene({
      id: "map" + ci,
      title: `${c.key} · ${c.title}`,
      bg: "#05060c",
      ink: "#ffffff",
      mood: 0.35 + ci * 0.04,
      transition: "fade",
      beats: [
        { dur: 3.4, note: note0 || `${c.key}, ${c.title}. ${c.sub}.` },
        { dur: 2.0, note: note1 || `여기까지 오는 데 필요한 장비입니다. ${c.gear.join(", ")}.` },
      ],
      create(ctx) {
        const mt = M.make(ctx);
        const mk = makeMarkers(ctx);
        const key = ctx.text(c.key, { size: 30, weight: 500, family: "mono", color: GOLD, tracking: 0.04 });
        const head = ctx.text(c.title, { size: 92, weight: 300, tracking: -0.045, color: "#ffffff" });
        const sub = ctx.text(c.sub, { size: 34, weight: 400, color: "#d9dcef" });
        const gearH = ctx.text("챙길 것", { size: 24, weight: 500, color: GOLD, tracking: 0.06 });
        const gear = c.gear.map((t) => ctx.text("·  " + t, { size: 31, weight: 400, color: "#f2f3fa", tracking: -0.01 }));
        const line = ctx.shape("rect", { fill: GOLD });
        return {
          render(s, hdr) {
            const a0 = s.at(0), a1 = s.at(1);
            const mv = prog(a0, 0.4, 2.4, ease.inOut3);
            const ph = lerp(pc.phase, c.phase, prog(a0, 0, 3.0, ease.inOut2));
            const u = lerp(pc.x, c.x, mv);
            mt.render(hdr, { time: s.time + 10 + ci * 30, phase: ph, trail: M.SUMMIT + 0.02, here: u, veil: 1 - 0.1 * ci });
            drawMarkers(mk, s, { here: mv > 0.98 ? ci : -2, dimOthers: 0.5 });
            // 움직이는 현재 위치 점
            const hx = M.X(u), hy = M.TY(u);
            const cur = mk[ci];
            if (mv < 0.98) { cur.ring.circle(hx, hy, 12 + ((s.time * 0.8) % 1) * 30).alpha((1 - ((s.time * 0.8) % 1)) * 0.9); }
            key.at(112, 128).show(prog(a0, 0.1, 0.7, ease.linear), { style: "rise", stagger: 0.2 });
            head.at(108, 236).show(prog(a0, 0.25, 1.1, ease.linear), { style: "rise", stagger: 0.3 });
            sub.at(112, 300).show(prog(a0, 0.8, 1.0, ease.linear), { style: "blur", stagger: 0.4 });
            const g1 = prog(a1, 0, 0.6);
            if (g1 > 0) line.rect(112, 362, 60 * ease.out3(g1), 2).alpha(g1); else line.alpha(0);
            gearH.at(112, 410).show(prog(a1, 0.05, 0.6, ease.linear), { style: "fade" });
            gear.forEach((t, i) => t.at(112, 466 + i * 54).show(prog(a1, 0.2 + i * 0.22, 0.8, ease.linear), { style: "rise", stagger: 0.2 }));
            s.cue("walk", a0 > 0.4, "sweep", { up: true, dur: 2.2 });
            s.cue("arrive", mv > 0.98, "ding", { note: 74 + ci, vol: 0.07 });
            gear.forEach((_, i) => s.cue("g" + i, a1 > 0.2 + i * 0.22, "tick"));
            const night = clamp((ph - 2) / 4);
            return { bloom: 0.45 + night * 0.15, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.34 + night * 0.08, grain: 0.04, contrast: 1.04, saturation: 1.06 };
          },
        };
      },
    });
  };
})();
