// 06 · 3캠프 — 세상에 공개
// 밤하늘 한가운데 "euiyun.com"이 빛나고, 거기서 사이트 카드들이 터져 나와 공 모양으로 돈다(도메인 하나, 사이트 서른 개).
// 비트마다 카드 하나가 앞으로 나와 숫자와 함께 소개된다: 교과서 84권 → 일러스트 25,422장 → 공공통계 229곳.
(() => {
  const { clamp, lerp, ease, prog, rng } = Deck.util;
  const { P } = Deck.data;
  const kit = Deck.kit;

  Deck.campMap(3, {
    note0: "3캠프, 세상에 공개. 내 이름이 들어간 주소를 갖고, 검색에 걸리게 하는 단계입니다.",
    note1: "도메인은 1년에 커피 몇 잔 값입니다. 서버는 Cloudflare나 GitHub에 올리면 되고, 작은 사이트는 사실상 무료에 가깝습니다.\n그리고 검색 등록. 이것도 AI에게 '사이트맵 만들어서 등록하는 법 알려 줘' 하면 됩니다.",
  });

  const IDS = ["books", "irasutoya", "stats", "aibook", "concepts", "elements", "physics", "aiera", "gallery", "space", "voice", "rooms",
    "news", "screensavers", "office", "live", "brag", "tools", "calendar", "clock", "word", "scenes", "home", "pages"];
  const N = IDS.length, RAD = 4.1, CW = 1.85, CH = CW * kit.CARD.H / kit.CARD.W;
  // 비트별 주인공: [카드, 큰 숫자, 단위, 설명]
  const HERO = [null,
    ["books", 84, "권", "인터랙티브 웹 교과서 — 반도체부터 돈·집·건강까지"],
    ["irasutoya", 25422, "장", "일본 일러스트를 한국어로 검색 — 작가님께 허락받고"],
    ["stats", 229, "곳", "공공통계를 엮어 그린 시군구의 2045년"],
  ];

  Deck.scene({
    id: "c3",
    title: "도메인 하나, 사이트 서른 개",
    bg: "#020309",
    ink: "#ffffff",
    mood: 0.5,
    transition: "iris",
    beats: [
      { dur: 3.6, note: "euiyun.com. 도메인 하나에, 지금 서브 도메인이 서른 개쯤 붙어 있습니다.\n전부 이렇게, 퇴근 후에 만든 사이트들입니다." },
      { dur: 2.6, note: "인터랙티브 교과서 서가입니다. 반도체, AI, 소프트웨어부터 돈, 집, 건강까지.\n글만 있는 책이 아니라, 페이지마다 직접 움직여 보는 실험이 들어 있습니다." },
      { dur: 2.6, note: "일본의 무료 일러스트 사이트를 한국어로 검색하게 만들었습니다. 2만 5천 장이 넘습니다.\n중요한 건, 작가님께 허락을 받고 만들었다는 겁니다. 만드는 건 AI가 해도, 예의는 제가 챙겨야 합니다." },
      { dur: 2.6, note: "공공통계를 엮어서 전국 229개 시군구의 2045년을 그려 본 사이트입니다.\n궁금한 게 생기면, 검색하는 대신 만들어 봅니다. 이게 3캠프의 감각입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const nebT = ctx.target({ scale: 0.5 });
      const neb = ctx.pass(kit.nebula + `uniform float uA; void main(){ o=vec4(nebula(vUv)*uA,1.); }`, { uAspect: 16 / 9, uLift: 0.05, uWarm: 0.0, uDrift: new T.Vector2(0.4, -0.2), uA: 1 });
      const space = new T.Scene(); const stars = kit.stars(1600, 31); space.add(stars);
      // 가운데 빛 (HDR)
      const core = ctx.pass(`uniform vec2 uC; uniform float uK, uAsp; void main(){ vec2 d=(vUv-uC)*vec2(uAsp,1.); float r=length(d);
        vec3 c=vec3(.45,.55,1.)*(exp(-r*9.)*.9+exp(-r*30.)*2.5)*uK; o=vec4(c,1.); }`, { uC: new T.Vector2(0.5, 0.5), uK: 0, uAsp: 16 / 9 }, { blending: T.AdditiveBlending });

      const sc = new T.Scene();
      const cam = new T.PerspectiveCamera(32, 16 / 9, 0.1, 100);
      const geo = kit.cardGeo(CW, CH);
      // 피보나치 구
      const ga = Math.PI * (3 - Math.sqrt(5));
      const cards = IDS.map((id, i) => {
        const y = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - y * y), th = ga * i;
        const dir = new T.Vector3(Math.cos(th) * rr, y * 0.78, Math.sin(th) * rr).normalize();
        const mat = kit.cardMat(null);
        const m = new T.Mesh(geo, mat); sc.add(m);
        return { id, i, m, mat, dir };
      });
      const top = new T.Scene();
      const T2 = (str, o) => { const t = ctx.text(str, { ...o, add: false }); top.add(t.mesh); return t; };
      const name = T2("euiyun.com", { size: 118, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const head = T2("도메인 하나, 사이트 서른 개", { size: 34, weight: 400, tracking: 0.02, color: "#c9d2ff", align: "center", valign: "middle" });
      const big = T2("84", { size: 210, weight: 200, tracking: -0.05, color: "#ffffff", align: "right", valign: "baseline" });
      const unit = T2("권", { size: 64, weight: 300, color: "#c9d2ff", valign: "baseline" });
      const line = T2(HERO[2][3], { size: 32, weight: 400, color: "#dfe4ff", align: "left", valign: "middle" });
      const host = T2(P.irasutoya.host, { size: 24, weight: 500, family: "mono", color: "#8fa0ff", valign: "middle" });
      let heroKey = "";
      const _q = new T.Quaternion(), _m = new T.Matrix4(), _up = new T.Vector3(0, 1, 0), _o = new T.Vector3();
      return {
        async init() { await Promise.all(cards.map(async (c) => { c.mat.uniforms.tA.value = kit.tex(await kit.card(c.id)); })); },
        overlayDraw(s, ldr) {
          const a0 = s.at(0);
          const burst = prog(a0, 0.9, 1.8, ease.out4);
          // 지금 주인공
          let hb = 0; for (let b = 1; b < 4; b++) if (s.at(b) >= 0) hb = b;
          const heroP = hb ? prog(s.at(hb), 0.1, 1.2, ease.inOut3) : 0;
          const heroId = hb ? HERO[hb][0] : "";
          const rot = s.time * 0.08 + burst * 0.6;
          cam.position.set(0, 1.1, 15.5); cam.lookAt(0, 0.75, 0); g.fit(cam);
          cards.forEach((c) => {
            const d = c.dir.clone().applyAxisAngle(_up, rot);
            const r = RAD * lerp(0.05, 1, burst);
            let p = d.clone().multiplyScalar(r);
            // 카드는 구 바깥을 본다
            _m.lookAt(_o.set(0, 0, 0), d.clone().negate(), _up); _q.setFromRotationMatrix(_m);
            c.m.position.copy(p); c.m.quaternion.copy(_q);
            let sc1 = lerp(0.3, 1, burst);
            const facing = d.z;
            let alpha = burst * clamp((facing + 0.35) / 0.6);
            let dim = clamp(0.55 - facing * 0.55);
            if (c.id === heroId) {
              const fp = new T.Vector3(-2.35, -0.05, 6.2);
              c.m.position.lerp(fp, heroP);
              c.m.quaternion.slerp(new T.Quaternion(), heroP);
              sc1 = lerp(sc1, 1.95, heroP); alpha = lerp(alpha, 1, heroP); dim = lerp(dim, 0, heroP);
            } else if (heroP > 0) { dim = lerp(dim, Math.max(dim, 0.55), heroP); alpha *= lerp(1, 0.75, heroP); }
            c.m.scale.setScalar(sc1);
            c.mat.uniforms.uA.value = alpha; c.mat.uniforms.uDim.value = dim;
            c.m.renderOrder = c.id === heroId && heroP > 0 ? 5000 : Math.round(c.m.position.z * 100) + 1000;
          });
          g.r.setRenderTarget(ldr); g.r.render(sc, cam);
          // 글자
          head.at(960, 226).show(prog(a0, 1.9, 1.0, ease.linear), { style: "blur", stagger: 0.3, out: prog(s.at(1), 0, 0.6, ease.linear) });
          if (heroId && heroId !== heroKey) { heroKey = heroId; const H = HERO[hb]; line.set(H[3]); unit.set(H[2]); host.set(P[heroId].host); }
          if (hb) {
            const H = HERO[hb], a = s.at(hb);
            const cnt = kit.count(H[1], prog(a, 0.6, 1.6, ease.linear));
            big.set(kit.num(cnt));
            const k = prog(a, 0.5, 0.8, ease.linear);
            big.at(1500, 560).show(k, { style: "rise", stagger: 0.1 });
            unit.at(1514, 560).show(k, { style: "fade" });
            line.at(1080, 660).show(prog(a, 1.0, 0.8, ease.linear), { style: "blur", stagger: 0.3 });
            host.at(1082, 720).show(prog(a, 1.2, 0.8, ease.linear), { style: "fade" });
            s.cue("hero" + hb, a > 0.1, "whoosh", { up: true, dur: 0.9 });
            s.cue("num" + hb, a > 2.2, "ding", { note: 79, vol: 0.06 });
          } else { big.hide(); unit.hide(); line.hide(); host.hide(); }
          g.r.render(top, g.ortho);
        },
        render(s, hdr) {
          const a0 = s.at(0);
          neb.u.uAspect.value = g.W / g.H; neb.u.uTime.value = s.time + 80; neb.u.uA.value = 0.75;
          neb.render(nebT); ctx.copy(nebT, hdr);
          stars.material.uniforms.uTime.value = s.time; stars.material.uniforms.uPpu.value = g.ppu;
          stars.material.uniforms.uShift.value.set(-s.time * 2, 0);
          ctx.draw(space, ctx.ortho, hdr);
          const ignite = prog(a0, 0.1, 0.9, ease.out3), burst = prog(a0, 0.9, 1.8, ease.out4);
          core.u.uC.value.set(0.5, 1 - lerp(545, 600, burst) / 1080); core.u.uAsp.value = g.W / g.H; core.u.uK.value = ignite * (1.4 - burst * 0.9) * (1 - 0.4 * (s.beat > 0 ? 1 : 0));
          core.render(hdr);
          // 이름: 처음엔 크게, 카드가 퍼지면 작아지며 뒤로
          // 이름: 가운데서 빛나다가, 카드가 퍼지면 위로 올라가 제목이 된다
          name.at(960, lerp(545, 150, burst));
          name.alpha = 1; name.scale = lerp(1, 0.66, burst);
          name.animate((gl, o) => { const k = prog(a0, 0.2 + gl.n * 0.04, 0.8, ease.out3); o.alpha = k * (s.beat > 0 ? 1 - 0.65 * prog(s.at(1), 0, 0.6) : 1); o.blur = (1 - k) * 20; o.scale = lerp(1.1, 1, k); });
          s.cue("ignite", a0 > 0.15, "shimmer", { vol: 0.05 });
          s.cue("burst", a0 > 0.95, "impact", { vol: 0.3 });
          return { bloom: 0.65, threshold: 0.75, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.04, ca: 0.3, contrast: 1.05, saturation: 1.08 };
        },
      };
    },
  });
})();
