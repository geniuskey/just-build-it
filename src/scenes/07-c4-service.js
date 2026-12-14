// 07 · 4캠프 — 진짜 서비스
// 화면 가장자리에 흩어진 작은 빛(사람들의 휴대폰)에서 빛 알갱이가 날아와 가운데 서비스로 모인다.
// 첫 주인공은 실시간 Q&A — QR을 띄워 지금 이 발표의 질문을 받는다. 이어서 취합 · 커피 주문, 그리고 office · BRAG · 용어집.
(() => {
  const { clamp, lerp, ease, prog, rng } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;
  const LIVE = "https://live.euiyun.com";

  Deck.campMap(4, {
    note0: "4캠프, 진짜 서비스. 여기서부터는 데이터를 저장하고, 로그인을 하고, 여러 사람이 동시에 씁니다.",
    note1: "데이터베이스, 로그인, 권한. 그리고 제일 무거운 장비는 책임감입니다. 남의 데이터를 맡는 순간부터는 장난이 아니니까요.\n그래서 이 캠프부터는 보안과 개인정보를 AI에게 꼭 같이 물어봅니다.",
  });

  // 비트별로 가운데에 놓을 카드들: [id, 중심 x, 중심 y, 너비]
  const LAYOUT = [
    [["live", 700, 560, 940]],
    [["live", 700, 560, 940]],
    [["gather", 540, 540, 760], ["coppong", 1380, 540, 760]],
    [["office", 380, 520, 560], ["brag", 960, 520, 560], ["glossary", 1540, 520, 560]],
  ];
  const CAP = {
    gather: ["취합", "단톡방 '28. 홍길동 아아 1' 복사·붙여넣기를 링크 하나로"],
    coppong: ["콧퐁", "단체 커피 주문 취합 — 자기 도메인까지"],
    office: ["office", "설치 · 업로드 없이 한글 · 워드 · 엑셀 · PDF"],
    brag: ["BRAG", "만들었으면 자랑하세요 — 바이브 코딩 자랑대회"],
    glossary: ["Glossary", "조직 용어를 한 사전에 — 사내 로그인 연동"],
  };
  const NN = 70;

  Deck.scene({
    id: "c4",
    title: "사람이 모이는 곳",
    bg: "#03040a",
    ink: "#ffffff",
    mood: 0.54,
    transition: "dissolve",
    beats: [
      { dur: 3.0, note: "실시간 Q&A 서비스입니다. 가입 없이 들어와서 질문하고, 좋은 질문에 '좋아요'를 누릅니다.\n발표 끝나고 '질문 있으세요?' 하면 조용하잖아요. 그게 싫어서 만들었습니다." },
      { dur: 2.4, note: "지금 바로 써 보시죠. QR 찍고 들어오셔서 질문 남겨 주세요. 끝나고 좋아요 많은 순서로 답하겠습니다.\n(발표자 화면에서 질문 들어오는 걸 한 번 보여 주기)" },
      { dur: 2.4, note: "회사에서 제일 많이 하는 일 중 하나, 취합. 단톡방에서 번호 매겨서 복사해 고쳐 붙이는 거, 링크 하나로 바꿨습니다.\n커피 주문 취합은 아예 자기 도메인을 가진 서비스가 됐습니다." },
      { dur: 2.6, note: "설치도 업로드도 없이 한글 파일을 브라우저에서 고치는 office, 바이브 코딩 자랑대회 BRAG,\n그리고 사내 로그인을 붙인 용어집. 다른 사람이 매일 쓰는 걸 만든다는 게, 4캠프의 기분입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const r = rng(77);
      // ── 배경: 어두운 하늘 + 사람들(점) + 빛 알갱이 ──
      const BG = ctx.pass(`${Deck.glsl.noise} uniform vec4 uView; void main(){ vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
        vec3 c=mix(vec3(.008,.01,.03), vec3(.02,.03,.08), smoothstep(1080.,0.,p.y));
        c+=vec3(.05,.07,.18)*exp(-length((p-vec2(960.,560.))*vec2(.55,1.))/600.);
        c*=.9+.1*vnoise(p*.3); o=vec4(c,1.); }`, { uView: new T.Vector4() });
      const nodes = Array.from({ length: NN }, (_, i) => {
        const a = (i / NN) * Math.PI * 2 + r() * 0.08, rr = 0.92 + r() * 0.2;
        return { x: 960 + Math.cos(a) * 1060 * rr, y: 540 + Math.sin(a) * 600 * rr, ph: r() * 10, sp: 0.35 + r() * 0.5 };
      });
      const NP = NN * 4;
      const ppos = new Float32Array(NP * 3), pcol = new Float32Array(NP * 4);
      const pgeo = new T.BufferGeometry();
      pgeo.setAttribute("position", new T.BufferAttribute(ppos, 3)); pgeo.setAttribute("col", new T.BufferAttribute(pcol, 4));
      const pmat = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uPpu: { value: 1 } },
        vertexShader: `precision highp float; in vec3 position; in vec4 col; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uPpu; out vec3 vC;
          void main(){ vC=col.rgb; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.); gl_PointSize=max(1.,col.a*uPpu); }`,
        fragmentShader: `precision highp float; in vec3 vC; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; float a=exp(-dot(d,d)*14.); o=vec4(vC*a,1.); }`,
      });
      const pts = new T.Points(pgeo, pmat); pts.frustumCulled = false;
      // 사람(휴대폰) 점
      const npos = new Float32Array(NN * 3), ncol = new Float32Array(NN * 4);
      const ngeo = new T.BufferGeometry();
      ngeo.setAttribute("position", new T.BufferAttribute(npos, 3)); ngeo.setAttribute("col", new T.BufferAttribute(ncol, 4));
      const npts = new T.Points(ngeo, pmat); npts.frustumCulled = false;
      // 사람 → 서비스로 이어지는 가는 선 (곡선 하나를 SEG 토막으로)
      const SEG = 16;
      const lpos = new Float32Array(NN * SEG * 2 * 3), lcol = new Float32Array(NN * SEG * 2 * 4);
      const lgeo = new T.BufferGeometry();
      lgeo.setAttribute("position", new T.BufferAttribute(lpos, 3)); lgeo.setAttribute("col", new T.BufferAttribute(lcol, 4));
      const lmat = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `precision highp float; in vec3 position; in vec4 col; uniform mat4 projectionMatrix, modelViewMatrix; out vec4 vC;
          void main(){ vC=col; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.); }`,
        fragmentShader: `precision highp float; in vec4 vC; out vec4 o; void main(){ o=vec4(vC.rgb*vC.a,1.); }`,
      });
      const links = new T.LineSegments(lgeo, lmat); links.frustumCulled = false;
      const bez = (n, tg, e, out) => {
        const mx = (n.x + tg.x) / 2 + (n.y - tg.y) * 0.18, my = (n.y + tg.y) / 2 - (n.x - tg.x) * 0.18, u = 1 - e;
        out[0] = u * u * n.x + 2 * u * e * mx + e * e * tg.x; out[1] = u * u * n.y + 2 * u * e * my + e * e * tg.y; return out;
      };
      const _b = [0, 0];
      const sc = new T.Scene(); sc.add(links, npts, pts);

      // ── 카드 · QR · 글자 (겹레이어) ──
      const panels = {};
      const ids = ["live", "gather", "coppong", "office", "brag", "glossary"];
      ids.forEach((id) => {
        const W = 940, H = Math.round(W * kit.CARD.H / kit.CARD.W);
        panels[id] = ctx.panel(W + 60, H + 60, { ppu: 1.5, draw: (c, w, h, cv) => {
          if (!cv) return;
          c.save(); c.shadowColor = "rgba(40,60,160,.55)"; c.shadowBlur = 40; c.shadowOffsetY = 12;
          kit.rr(c, 30, 30, W, H, 14); c.fillStyle = "#111"; c.fill(); c.restore();
          c.save(); kit.rr(c, 30, 30, W, H, 14); c.clip(); c.drawImage(cv, 30, 30, W, H); c.restore();
        } });
        panels[id]._w = W + 60;
      });
      const qr = kit.qr(ctx, LIVE, 330);
      const qrCap = ctx.text("지금 질문 남겨 주세요", { size: 40, weight: 600, color: "#ffffff", align: "center", valign: "middle" });
      const qrUrl = ctx.text("live.euiyun.com", { size: 30, weight: 500, family: "mono", color: "#9fb0ff", align: "center", valign: "middle" });
      const head = ctx.text("남의 데이터를 맡는 순간", { size: 56, weight: 300, tracking: -0.03, color: "#ffffff" });
      const capN = Object.fromEntries(Object.keys(CAP).map((id) => [id, ctx.text(CAP[id][0], { size: 34, weight: 600, color: "#ffffff", align: "center", valign: "middle" })]));
      const capL = Object.fromEntries(Object.keys(CAP).map((id) => [id, ctx.text(CAP[id][1], { size: 23, weight: 400, color: "#c9d2ff", align: "center", valign: "middle", maxWidth: 700 })]));
      const liveN = ctx.text("Live Q&A — 가입 없는 실시간 질문 · 좋아요", { size: 30, weight: 500, color: "#dfe4ff", align: "center", valign: "middle" });

      // 각 카드가 지금 얼마나 보이는지 + 위치
      const state = (s, id) => {
        let a = 0, x = 960, y = 540, w = 800;
        for (let b = 0; b < LAYOUT.length; b++) {
          const at = s.at(b); if (at < 0) continue;
          const L = LAYOUT[b].find((e) => e[0] === id);
          const pin = prog(at, 0.15 + (L ? LAYOUT[b].indexOf(L) * 0.15 : 0), 0.9, ease.out3);
          if (L) { if (a === 0) { x = L[1]; y = L[2]; w = L[3]; } else { x = lerp(x, L[1], pin); y = lerp(y, L[2], pin); w = lerp(w, L[3], pin); } a = lerp(a, 1, pin); }
          else a = lerp(a, 0, prog(at, 0, 0.5, ease.linear));
        }
        return { a, x, y, w };
      };
      return {
        async init() { await Promise.all(ids.map(async (id) => panels[id].redraw("c", await kit.card(id)))); qr.redraw("q"); },
        render(s, hdr) {
          const vw = g.view;
          BG.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); BG.render(hdr);
          const a0 = s.at(0), a1 = s.at(1);
          const net = prog(a0, 0.2, 1.6, ease.out3);
          const boost = 1 + prog(a1, 0.4, 1.2) * 1.6;
          // 지금 보이는 카드 중심들 (빛 알갱이의 목적지)
          const targets = ids.map((id) => ({ id, ...state(s, id) })).filter((t) => t.a > 0.3);
          nodes.forEach((n, i) => {
            const k = prog(a0, 0.1 + (i % 10) * 0.05, 0.8);
            npos[i * 3] = n.x; npos[i * 3 + 1] = n.y;
            const tw = 0.7 + 0.3 * Math.sin(s.time * 3 + n.ph);
            ncol[i * 4] = 0.9 * tw * k; ncol[i * 4 + 1] = 1.1 * tw * k; ncol[i * 4 + 2] = 2.2 * tw * k; ncol[i * 4 + 3] = 9;
            for (let j = 0; j < 4; j++) {
              const idx = i * 4 + j;
              const tgt = targets.length ? targets[(i + j) % targets.length] : { x: 960, y: 540 };
              let t = ((s.time * n.sp * boost * 0.5 + n.ph + j * 0.25) % 1);
              const e = t * t * (3 - 2 * t);
              const mx = (n.x + tgt.x) / 2 + (n.y - tgt.y) * 0.18, my = (n.y + tgt.y) / 2 - (n.x - tgt.x) * 0.18;
              const u = 1 - e;
              ppos[idx * 3] = u * u * n.x + 2 * u * e * mx + e * e * tgt.x;
              ppos[idx * 3 + 1] = u * u * n.y + 2 * u * e * my + e * e * tgt.y;
              const b = net * Math.sin(Math.PI * t) * (targets.length ? 1 : 0);
              pcol[idx * 4] = 2.2 * b; pcol[idx * 4 + 1] = 1.7 * b; pcol[idx * 4 + 2] = 1.3 * b + 0.8 * b; pcol[idx * 4 + 3] = 7 + 5 * Math.sin(Math.PI * t);
            }
          });
          // 선: 노드마다 가장 가까운(첫) 목적지로
          nodes.forEach((n, i) => {
            const tg = targets.length ? targets[i % targets.length] : null;
            const grow = prog(a0, 0.3 + (i % 7) * 0.08, 1.2, ease.out3);
            for (let k = 0; k < SEG; k++) {
              for (let h = 0; h < 2; h++) {
                const e = ((k + h) / SEG) * grow, v = (i * SEG + k) * 2 + h;
                if (tg) bez(n, tg, e, _b); else { _b[0] = n.x; _b[1] = n.y; }
                lpos[v * 3] = _b[0]; lpos[v * 3 + 1] = _b[1];
                const a = tg ? net * (0.16 + 0.5 * e) * (0.75 + 0.25 * Math.sin(s.time * 2 + n.ph)) : 0;
                lcol[v * 4] = 0.45; lcol[v * 4 + 1] = 0.6; lcol[v * 4 + 2] = 1.4; lcol[v * 4 + 3] = a;
              }
            }
          });
          lgeo.attributes.position.needsUpdate = true; lgeo.attributes.col.needsUpdate = true;
          pgeo.attributes.position.needsUpdate = true; pgeo.attributes.col.needsUpdate = true;
          ngeo.attributes.position.needsUpdate = true; ngeo.attributes.col.needsUpdate = true;
          pmat.uniforms.uPpu.value = g.ppu;
          ctx.draw(sc, ctx.ortho, hdr);

          // 카드들
          ids.forEach((id) => {
            const st = state(s, id), p = panels[id];
            const k = st.w / (p._w - 60);
            p.center(st.x, st.y + (1 - st.a) * 30, k).alpha(st.a);
            if (CAP[id]) {
              const ch = (st.w * kit.CARD.H / kit.CARD.W) / 2;
              capN[id].at(st.x, st.y + ch + 46).show(st.a > 0.6 ? prog(st.a, 0.6, 0.4) : 0, { style: "fade" });
              capL[id].at(st.x, st.y + ch + 88).show(st.a > 0.7 ? prog(st.a, 0.7, 0.3) : 0, { style: "fade" });
            }
          });
          const lv = state(s, "live");
          liveN.at(lv.x, lv.y + (lv.w * kit.CARD.H / kit.CARD.W) / 2 + 46).show(lv.a > 0.6 ? prog(lv.a, 0.6, 0.4) : 0, { style: "fade" });
          // QR (둘째 비트)
          const qa = prog(a1, 0.3, 0.8, ease.out3) * (1 - prog(s.at(2), 0, 0.5));
          qr.center(1480, 520 + (1 - qa) * 30, lerp(0.9, 1, qa)).alpha(qa);
          qrCap.at(1480, 750).show(qa, { style: "rise" }); qrUrl.at(1480, 800).show(qa, { style: "fade" });
          head.at(110, 130).show(prog(a0, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.3, out: prog(a1, 0, 0.6, ease.linear), outStyle: "blur" });
          s.cue("qr", a1 > 0.3, "ding", { note: 81, vol: 0.07 });
          s.cue("b2", s.at(2) > 0.1, "whoosh", { up: true, dur: 0.8 });
          s.cue("b3", s.at(3) > 0.1, "whoosh", { up: true, dur: 0.8 });
          return { bloom: 0.55, threshold: 0.7, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.04, contrast: 1.04, saturation: 1.08 };
        },
      };
    },
  });
})();
