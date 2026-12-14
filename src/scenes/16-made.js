// 16 · 이 발표도
// 프롬프트 창에 이 발표를 만들 때 실제로 쓴 첫 요청이 타이핑된다 → 이 발표 자체의 숫자 →
// 지금까지 지나온 장면 전부가 필름처럼 흘러간다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit;
  const PROMPT = "바이브 코딩 어디까지 해봤니? 라는 1시간 발표를 하려해. 우선 발표자료는 바이브코딩으로 만들고 … 뭔가 심심한듯하며 시작하다가 점점 더 큰 감동을 주는 프레젠테이션을 하려해. 내가 그동안 만든 것들이 많으니 그런것도 소개하며, 바이브 코딩을 더 하고 싶고, 퇴근해서도 하고 싶고, 내가 가진 문제들을 다 직접 바이브 코딩을 통해 해결하고 싶게 하는 것이 목표";
  const CH = Array.from(PROMPT);
  const PW = 1320, PH = 330;

  Deck.scene({
    id: "made",
    title: "이 발표도",
    bg: "#05060b",
    ink: "#ffffff",
    mood: 0.75,
    transition: "glitch",
    snapshots: true,
    beats: [
      { dur: 7.0, note: "마지막으로 하나 고백하겠습니다. 이 발표도, 바이브 코딩으로 만들었습니다.\n처음에 보신 지루한 슬라이드부터 방금 그 해돋이까지. 시작은 이 요청 하나였습니다." },
      { dur: 3.0, note: "그림 파일은 사이트 스크린샷 말고는 한 장도 없습니다. 산도, 별도, 풍등도, 도시도 전부 코드로 그렸습니다.\n(실제로 걸린 시간과, 몇 번이나 고쳐 달라고 했는지 — 직접 채우기)" },
      { dur: 3.4, note: "제가 한 일은, 원하는 걸 또렷하게 말하고, 나온 걸 보고, 다시 말한 것뿐입니다.\n그게 바이브 코딩입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const neb = ctx.pass(kit.nebula + `uniform float uA; void main(){ o=vec4(nebula(vUv)*uA,1.); }`, { uAspect: 16 / 9, uLift: 0.02, uWarm: 0.25, uDrift: new T.Vector2(0.2, -0.1), uA: 0.6 });
      const box = ctx.panel(PW, PH, { ppu: 1.5, draw: (c, w, h, n, blink) => {
        n = n || 0;
        c.fillStyle = "rgba(12,15,24,.94)"; kit.rr(c, 0, 0, w, h, 22); c.fill();
        c.strokeStyle = "rgba(201,208,255,.22)"; c.lineWidth = 1.5; kit.rr(c, 0.75, 0.75, w - 1.5, h - 1.5, 22); c.stroke();
        c.fillStyle = "#ffcf7a"; c.font = `600 30px ${kit.MONO}`; c.fillText(">", 40, 74);
        c.fillStyle = "#eef0fa"; c.font = `400 31px ${kit.SANS}`;
        const maxW = w - 120; let line = "", y = 74, cx = 0;
        const out = CH.slice(0, n);
        for (const ch of out) {
          const test = line + ch;
          if (c.measureText(test).width > maxW && ch !== " ") { c.fillText(line, 80, y); line = ch === " " ? "" : ch; y += 50; }
          else line = test;
        }
        c.fillText(line, 80, y); cx = 80 + c.measureText(line).width;
        if (blink || n < CH.length) { c.fillStyle = "#ffcf7a"; c.fillRect(cx + 4, y - 28, 3, 36); }
      } });
      const head = ctx.text("이 발표도, 바이브 코딩으로 만들었습니다", { size: 64, weight: 300, tracking: -0.035, color: "#ffffff", align: "center", valign: "middle" });
      const B = Deck.build || { lines: 0, shaders: 0, scenes: 0, shots: 48 };
      const STATS = [[String(Deck.scenes ? Deck.scenes.length : 0), "장면"], [kit.num(B.lines), "줄의 코드"], [String(B.shaders), "개의 셰이더"], ["0", "장의 그림 파일*"]];
      const stats = STATS.map(([v, l], i) => ({
        v: ctx.text(v, { size: 120, weight: 200, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" }),
        l: ctx.text(l, { size: 30, weight: 500, color: "#c9d2ff", align: "center", valign: "middle" }), x: 960 + (i - 1.5) * 420,
      }));
      const foot = ctx.text(`* 사이트 스크린샷 ${B.shots || 48}장 말고는, 산도 별도 풍등도 도시도 전부 코드로 그렸습니다`, { size: 24, weight: 400, color: "#8f9ac0", align: "center", valign: "middle" });
      const said = ctx.text("원하는 걸 또렷하게 말하고, 보고, 다시 말한 것뿐", { size: 46, weight: 400, tracking: -0.02, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 20, alpha: 0.6 } });
      // 필름: 장면 스냅숏들
      const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 16 / 9, 0.1, 200);
      const FW = 3.2, FH = 1.8, GAP = 0.35;
      let frames = null;
      const build = () => {
        if (frames || !Deck.snapshots) return;
        const ids = (Deck.scenes || []).map((d) => d.id).filter((id) => id !== "made" && id !== "end" && Deck.snapshots[id]);
        if (!ids.length) return;
        const geo = kit.cardGeo(FW, FH);
        frames = ids.map((id, i) => {
          const mat = kit.cardMat(Deck.snapshots[id], FW / FH);
          mat.uniforms.tA.value = Deck.snapshots[id];
          const m = new T.Mesh(geo, mat); sc.add(m); return { m, mat, i };
        });
      };
      let typed = -1, blinkOn = null;
      return {
        overlayDraw(s, ldr) {
          const a2 = s.at(2);
          const fk = prog(a2, 0, 1.2, ease.inOut3);
          if (fk <= 0) return;
          build(); if (!frames) return;
          const n = frames.length, L = n * (FW + GAP);
          const off = Math.max(0, a2) * 1.1;
          cam.position.set(0, 0.6, 11.5); cam.lookAt(0, 0, 0); g.fit(cam);
          frames.forEach((f) => {
            let x = ((f.i * (FW + GAP) - off) % L + L) % L - L / 2;
            const z = -Math.abs(x) * 0.28 - 0.3 * Math.abs(x) * Math.abs(x) * 0.02;
            f.m.position.set(x, lerp(-4, 0.2, fk), z);
            f.m.rotation.y = -x * 0.05;
            f.mat.uniforms.uA.value = fk * clamp(1 - Math.abs(x) / (L / 2) * 0.6);
            f.mat.uniforms.uDim.value = clamp(Math.abs(x) / 14);
          });
          g.r.setRenderTarget(ldr); g.r.render(sc, cam);
        },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          neb.u.uAspect.value = g.W / g.H; neb.u.uTime.value = s.time + 200; neb.render(hdr);
          const away = prog(a1, 0, 0.6, ease.inOut2);
          // 타이핑
          const nT = Math.min(CH.length, Math.floor(Math.max(0, a0 - 1.6) * 44));
          const blink = Math.floor(s.time * 2) % 2 === 0;
          if (nT !== typed || blink !== blinkOn) { typed = nT; blinkOn = blink; box.redraw(`${nT}|${blink}`, nT, blink); }
          const bk = prog(a0, 1.0, 0.7, ease.out3);
          box.center(960, lerp(600, 560, bk) - away * 40, 1).alpha(bk * (1 - away));
          s.ticks("type", Math.floor(nT / 3), "key", { vol: 0.03 });
          head.at(960, 230).show(prog(a0, 0.2, 1.0, ease.linear), { style: "rise", stagger: 0.25, out: away });
          // 숫자
          const sk = prog(a1, 0.3, 0.8, ease.linear) * (1 - prog(a2, 0, 0.5));
          stats.forEach((st, i) => {
            const t = prog(a1, 0.4 + i * 0.2, 1.4, ease.out3);
            const raw = STATS[i][0].replace(/,/g, "");
            st.v.set(kit.num(Math.round(+raw * t)));
            st.v.at(st.x, 500).show(sk, { style: "fade" });
            st.l.at(st.x, 610).show(sk, { style: "fade" });
          });
          foot.at(960, 760).show(prog(a1, 1.4, 0.8, ease.linear) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          said.at(960, 930).show(prog(a2, 1.2, 1.2, ease.linear), { style: "blur", stagger: 0.3 });
          s.cue("nums", a1 > 0.4, "impact", { vol: 0.22 });
          s.cue("film", a2 > 0.05, "riser", { dur: 1.4, vol: 0.05 });
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.04, contrast: 1.04 };
        },
      };
    },
  });
})();
