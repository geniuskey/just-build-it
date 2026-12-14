// 02 · 손 들어 보세요
// 해 질 녘. 왼쪽에 질문이 하나씩 쌓이고, 오른쪽의 빛나는 점(청중)들이 "예"인 사람만 한 칸씩 위로 올라간다.
// 손을 내린 사람은 그 자리에 남아 어두워진다. 여섯 질문이 끝나면 점들이 쌓인 모양이 피라미드, 곧 산이 된다.
// 마지막 비트: 앞쪽에 큰 산이 솟고, 점들은 각자 올라간 높이만큼 산등성이에 흩어져 앉는다.
(() => {
  const { clamp, lerp, ease, prog, rng } = Deck.util;
  const M = Deck.mountain;
  const Q = [
    "ChatGPT나 Claude에게 질문해 본 적 있다",
    "AI가 짜 준 코드를 직접 실행해 본 적 있다",
    "그걸로 내 일을 실제로 줄여 본 적 있다",
    "내가 만든 걸 다른 사람이 써 본 적 있다",
    "퇴근하고 집에서 만들어 본 적 있다",
    "만들다 보니 새벽 2시였던 적 있다",
  ];
  const KEEP = [1, 0.62, 0.36, 0.18, 0.08, 0.025];   // k번째 질문까지 "예"인 비율 (말하기 위한 그림, 조사 값 아님)
  const N = 360, ROWY = (k) => 872 - k * 118, CX = 1400, SP = 19;

  Deck.scene({
    id: "hands",
    title: "손 들어 보세요",
    bg: "#05060c",
    ink: "#ffffff",
    mood: 0.36,
    transition: "dissolve",
    beats: [
      { dur: 2.4, note: "본론 전에, 손 한번 들어 보겠습니다.\nChatGPT나 Claude에게 뭐라도 물어본 적 있는 분? (거의 다 드실 겁니다)" },
      { dur: 2.0, note: "그럼 AI가 짜 준 코드를 직접 실행까지 해 본 분? 복사해서 붙여 넣고 돌려 본 것도 칩니다." },
      { dur: 2.0, note: "그걸로 내 일을 실제로 줄여 본 분? 엑셀 정리 한 번이라도요." },
      { dur: 2.0, note: "내가 만든 걸 다른 사람이 써 본 분? 동료든 가족이든." },
      { dur: 2.0, note: "퇴근하고 집에서 만들어 본 분? (여기서 확 줄어듭니다)" },
      { dur: 2.0, note: "마지막. 만들다 보니 새벽 2시였던 분? (웃음) …제 커밋 기록에는 새벽 3시 커밋만 서른여섯 개 있습니다." },
      { dur: 4.2, note: "보시면 산 모양이죠. 오늘은 이 산을 같이 올라가 보겠습니다.\n아래쪽은 대부분 와 보셨고, 위로 갈수록 사람이 적습니다. 위에 뭐가 있는지 보여 드리겠습니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const mt = M.make(ctx);
      const r = rng(9);
      // 점마다 몇 번째 질문까지 "예"인지
      const level = new Int8Array(N);
      const order = Array.from({ length: N }, (_, i) => i).sort(() => r() - 0.5);
      order.forEach((i, rank) => { let L = 0; for (let k = 1; k < 6; k++) if (rank / N < KEEP[k]) L = k; level[i] = L; });
      // 줄 안에서 촘촘히 놓기
      const pack = (ids, k) => {
        // 한 줄은 가로 30칸까지. 넘치면 아래로 쌓는다(첫 질문 때는 모두가 맨 아래 줄에 있으니까)
        const cols = Math.min(30, Math.ceil(ids.length / 5)), rows = Math.ceil(ids.length / cols), out = {};
        ids.forEach((id, j) => {
          const c = j % cols, rr = Math.floor(j / cols);
          out[id] = [CX + (c - (cols - 1) / 2) * SP + (rr % 2) * SP * 0.5 + (r() - 0.5) * 3, ROWY(k) + (rr - Math.min(2, (rows - 1) / 2)) * SP * 0.86 + (r() - 0.5) * 3];
        });
        return out;
      };
      const all = [], fin = [];
      for (let k = 0; k < 6; k++) {
        const up = []; const stay = [];
        for (let i = 0; i < N; i++) { if (level[i] >= k) up.push(i); if (level[i] === k) stay.push(i); }
        up.sort((a, b) => a - b); stay.sort((a, b) => a - b);
        all.push(pack(up, k)); fin.push(pack(stay, k));
      }
      // 마지막: 산등성이 위 자리 (높이 올라간 사람일수록 정상 가까이)
      const byLvl = Array.from({ length: N }, (_, i) => i).sort((a, b) => level[a] - level[b] || a - b);
      const ridge = {};
      byLvl.forEach((id, j) => {
        const u = 0.03 + (j / (N - 1)) * 0.86 + (r() - 0.5) * 0.004;
        ridge[id] = [M.X(u), M.Y(u) - 6 - r() * 10];
      });
      const start = Array.from({ length: N }, () => [CX + (r() - 0.5) * 700, 1180 + r() * 200]);
      const delay = Float32Array.from({ length: N }, () => r() * 0.6);

      const pos = new Float32Array(N * 3), col = new Float32Array(N * 4);
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      geo.setAttribute("col", new T.BufferAttribute(col, 4));
      const mat = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { uPpu: { value: 1 } },
        vertexShader: `precision highp float; in vec3 position; in vec4 col; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uPpu; out vec4 vC;
          void main(){ vC=col; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.); gl_PointSize=max(1.,col.a*uPpu); }`,
        fragmentShader: `precision highp float; in vec4 vC; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d)*2.; float a=exp(-r*r*3.5)+.8*(1.-smoothstep(.35,.5,r*.5)); o=vec4(vC.rgb*a,1.); }`,
      });
      const pts = new T.Points(geo, mat); pts.frustumCulled = false;
      const sc = new T.Scene(); sc.add(pts);

      // 겹레이어
      const head = ctx.text("먼저, 손 들어 보세요", { size: 64, weight: 300, tracking: -0.03, color: "#ffffff" });
      const rows = Q.map((q, k) => ({
        num: ctx.text(String(k + 1).padStart(2, "0"), { size: 30, weight: 500, family: "mono", color: "#ffcf8a", valign: "middle" }),
        txt: ctx.text(q, { size: 40, weight: 400, tracking: -0.02, color: "#ffffff", valign: "middle" }),
      }));
      const fin1 = ctx.text("오늘은 이 산을", { size: 88, weight: 300, tracking: -0.04, color: "#ffffff" });
      const fin2 = ctx.text("같이 올라가 보겠습니다", { size: 88, weight: 300, tracking: -0.04, color: "#ffffff" });

      const WARM = [1.6, 1.25, 0.85], DIM = [0.16, 0.2, 0.36];
      return {
        render(s, hdr) {
          const a6 = s.at(6);
          const grow = a6 >= 0 ? prog(a6, 0.0, 2.4, ease.inOut3) : 0;
          mt.render(hdr, { time: s.time + 10, phase: 0.85, land: 1, front: grow > 0 ? 1 : 0, rise: grow, snow: 1 });
          // 점 위치: 비트마다 목표 위치를 차례로 섞는다(뒤로 가면 시계가 감겨서 저절로 되돌아간다)
          for (let i = 0; i < N; i++) {
            let x = start[i][0], y = start[i][1], up = 0;
            for (let b = 0; b < 6; b++) {
              const p = prog(s.at(b), (b === 0 ? 0.5 : 0.25) + delay[i] * (b === 0 ? 1.2 : 0.8), 1.0, ease.inOut3);
              if (p <= 0) continue;
              const tgt = level[i] >= b ? all[b][i] : fin[level[i]][i];
              x = lerp(x, tgt[0], p); y = lerp(y, tgt[1], p);
              up = level[i] >= b ? 1 : lerp(up, 0, p);
            }
            const pr = a6 >= 0 ? prog(a6, 0.6 + delay[i] * 1.2, 1.6, ease.inOut3) : 0;
            if (pr > 0) { const t = ridge[i]; x = lerp(x, t[0], pr); y = lerp(y, t[1] + (1 - grow) * 600, pr); }
            const tw = 0.85 + 0.15 * Math.sin(s.time * 2.2 + i * 1.7);
            const k = lerp(up, 0.55 + 0.45 * (level[i] / 5), pr);
            pos[i * 3] = x; pos[i * 3 + 1] = y;
            col[i * 4] = lerp(DIM[0], WARM[0], k) * tw; col[i * 4 + 1] = lerp(DIM[1], WARM[1], k) * tw; col[i * 4 + 2] = lerp(DIM[2], WARM[2], k) * tw;
            col[i * 4 + 3] = lerp(9, 12, k) * lerp(1, 0.65, pr);
          }
          geo.attributes.position.needsUpdate = true; geo.attributes.col.needsUpdate = true;
          mat.uniforms.uPpu.value = g.ppu;
          ctx.draw(sc, ctx.ortho, hdr);

          // 질문들
          const out = a6 >= 0 ? prog(a6, 0, 0.8, ease.linear) : 0;
          head.at(110, 150).show(prog(s.at(0), 0, 1.0, ease.linear), { style: "rise", stagger: 0.3, out, outStyle: "blur" });
          rows.forEach((rw, k) => {
            const a = s.at(k), y = ROWY(k);
            rw.num.at(112, y).show(prog(a, 0.1, 0.6, ease.linear), { style: "rise", stagger: 0.2, out, outStyle: "blur" });
            rw.txt.at(180, y).show(prog(a, 0.15, 0.9, ease.linear), { style: "rise", stagger: 0.25, out, outStyle: "blur" });
            const past = s.at(k + 1) >= 0 && k < 5 ? prog(s.at(k + 1), 0, 0.6) : 0;
            rw.txt.alpha = 1 - past * 0.45; rw.num.alpha = 1 - past * 0.45;
            s.cue("q" + k, a > 0.15, "tock", { vol: 0.07 });
            s.cue("rise" + k, a > 0.4, "sweep", { up: true, dur: 0.7 });
          });
          fin1.at(110, 190).show(a6 >= 0 ? prog(a6, 1.6, 1.0, ease.linear) : 0, { style: "rise", stagger: 0.3 });
          fin2.at(110, 300).show(a6 >= 0 ? prog(a6, 1.9, 1.0, ease.linear) : 0, { style: "rise", stagger: 0.3 });
          s.cue("grow", a6 > 0.1, "rise", { dur: 2.2, vol: 0.08 });
          s.cue("land", a6 > 2.2, "swell", { root: 50, vol: 0.06 });
          return { bloom: 0.5, threshold: 0.85, knee: 0.6, exposure: 1.0, vignette: 0.38, grain: 0.04, contrast: 1.04, saturation: 1.05 };
        },
      };
    },
  });
})();
