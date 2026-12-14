// 11 · 돌아보니 — 숫자
// 지금까지 나온 화면 전부가 깊은 곳에서 날아와 벽 하나를 이룬다. 그 위에 숫자: 1년 4개월 · 프로젝트 70 · 커밋 4,816 · 도메인 30.
// 다음 비트에 벽이 어두워지고, 달마다 쌓은 커밋이 막대로 올라온다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const { P, stats } = Deck.data;
  const kit = Deck.kit;

  const COLS = 8, ROWS = 6, TW = 320, TH = 200;
  const IDS = Object.keys(P).filter((id) => P[id].shot).slice(0, COLS * ROWS);

  const VERT = `precision highp float;
in vec3 position; in vec2 uv; in vec4 aTile;
uniform mat4 projectionMatrix, viewMatrix; uniform float uT, uGap, uTW, uTH;
out vec2 vUv; out float vK; out vec2 vTile;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
void main(){
  float col=aTile.x, row=aTile.y, del=aTile.z, sd=aTile.w;
  vec3 tgt=vec3((col-${(COLS - 1) / 2})*(uTW+uGap), (${(ROWS - 1) / 2}-row)*(uTH+uGap), 0.);
  vec3 st=tgt*1.6+vec3((h1(sd)-.5)*8., (h1(sd+3.)-.5)*6., -40.-h1(sd+7.)*40.);
  float k=clamp((uT-del)/1.5,0.,1.); k=1.-pow(1.-k,4.);
  float rz=(1.-k)*(h1(sd+9.)-.5)*2.4;
  vec2 q=position.xy*vec2(uTW,uTH); q=mat2(cos(rz),sin(rz),-sin(rz),cos(rz))*q;
  vec3 p=mix(st,tgt,k)+vec3(q,0.);
  vUv=uv; vK=k; vTile=vec2(col,row);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
  const FRAG = `precision highp float;
in vec2 vUv; in float vK; in vec2 vTile; uniform sampler2D tA; uniform float uDim, uA; out vec4 o;
void main(){
  vec2 d=abs(vUv-.5)*vec2(${TW / TH},1.)-vec2(${TW / TH / 2}-.05,.45); float r=length(max(d,0.))-.05;
  float m=1.-smoothstep(-.01,.0,r);
  vec2 uv=vec2((vTile.x+vUv.x)/${COLS}., 1.-(vTile.y+1.-vUv.y)/${ROWS}.);
  vec3 c=texture(tA,uv).rgb*(1.-uDim);
  float a=m*smoothstep(0.,.35,vK)*uA;
  o=vec4(c*a,a);
}`;

  Deck.scene({
    id: "numbers",
    title: "돌아보니",
    bg: "#05060b",
    ink: "#ffffff",
    mood: 0.6,
    transition: "zoom",
    beats: [
      { dur: 4.4, note: "잠깐 뒤를 돌아보겠습니다. 오늘 보여 드린 화면들입니다. 전부, 퇴근하고 만든 것들이에요.\n2025년 8월에 첫 커밋. 1년 4개월 동안 프로젝트 70개, 커밋 4,816개, 도메인 서른 개.\n그중 277개는 AI 에이전트가 자기 이름으로 직접 남긴 커밋입니다." },
      { dur: 3.4, note: "달마다 쌓인 커밋입니다. 중간에 석 달은 쉬었습니다. (쉬었던 이유가 있다면 한 줄로)\n1월에 크게 한 번 치솟은 건 커피 주문 서비스, 콧퐁입니다. 그달 커밋 760개 중 560개가 콧퐁이었습니다.\n그리고 지난달, 11월. 한 달에 1,258개. 12월은 2주 만에 995개입니다. 점점 빨라집니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      // 아틀라스: 스크린샷 48장을 한 장에
      const atlas = document.createElement("canvas"); atlas.width = COLS * TW; atlas.height = ROWS * TH;
      const tex = kit.tex(atlas);
      const geo = new T.InstancedBufferGeometry();
      const base = new T.PlaneGeometry(1, 1);
      geo.index = base.index; geo.setAttribute("position", base.attributes.position); geo.setAttribute("uv", base.attributes.uv);
      const tiles = new Float32Array(COLS * ROWS * 4);
      for (let i = 0; i < COLS * ROWS; i++) {
        const c = i % COLS, r = Math.floor(i / COLS);
        const d = Math.hypot(c - (COLS - 1) / 2, r - (ROWS - 1) / 2);
        tiles.set([c, r, 0.15 + d * 0.16 + Math.random() * 0.25, i * 1.37], i * 4);
      }
      geo.setAttribute("aTile", new T.InstancedBufferAttribute(tiles, 4));
      geo.instanceCount = COLS * ROWS;
      const mat = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false,
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: { tA: { value: tex }, uT: { value: 0 }, uGap: { value: 0.14 }, uTW: { value: 2.4 }, uTH: { value: 1.5 }, uDim: { value: 0 }, uA: { value: 1 } },
      });
      const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false;
      const sc = new T.Scene(); sc.add(mesh);
      const cam = new T.PerspectiveCamera(30, 16 / 9, 0.1, 200);

      // 숫자
      const top = new T.Scene();
      const T2 = (str, o) => { const t = ctx.text(str, { ...o, add: false }); top.add(t.mesh); return t; };
      const since = T2("2025년 8월부터, 1년 4개월", { size: 36, weight: 500, color: "#c9d2ff", align: "center", valign: "middle" });
      const NUMS = [["프로젝트", stats.projects], ["커밋", stats.total], ["도메인", stats.domains]];
      const nums = NUMS.map(([label, v], i) => ({
        v, x: 960 + (i - 1) * 520,
        n: T2("0", { size: 150, weight: 200, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" }),
        l: T2(label, { size: 34, weight: 500, color: "#dfe4ff", align: "center", valign: "middle" }),
      }));
      // 막대
      const M = stats.months, maxV = Math.max(...M.map((m) => m[1]));
      const X0 = 250, XW = 1420, BASE = 900, HMAX = 520, BW = (XW / M.length) * 0.6;
      const bars = M.map(([ym, v], i) => {
        const x = X0 + (i + 0.5) * (XW / M.length), mo = +ym.slice(5);
        const hot = ym >= "2026-11";
        return {
          x, v, ym, hot,
          r: ctx.shape("rect", { fill: hot ? "#ffd27a" : "#7f95ff", radius: 6, glow: hot ? 0.6 : 0.25, glowColor: hot ? "#ffb347" : "#7f95ff", glowRadius: 18, order: 20, add: false }),
          lab: T2(`${mo}월`, { size: 21, weight: 500, color: "#8f9ac0", align: "center", valign: "middle" }),
          year: i === 0 || mo === 1 ? T2(ym.slice(0, 4), { size: 22, weight: 600, family: "mono", color: "#c9d2ff", align: "center", valign: "middle" }) : null,
          val: [ "2026-01", "2026-11", "2026-12"].includes(ym) ? T2(kit.num(v) + (ym === "2026-12" ? "*" : ""), { size: 30, weight: 600, family: "mono", color: hot ? "#ffe2a8" : "#c9d2ff", align: "center", valign: "middle" }) : null,
        };
      });
      bars.forEach((b) => top.add(b.r.mesh));
      const head = T2("그리고 점점 빨라집니다", { size: 60, weight: 300, tracking: -0.03, color: "#ffffff" });
      const note = T2("* 12월은 14일까지", { size: 22, weight: 400, color: "#8f9ac0", align: "right", valign: "middle" });
      const axis = ctx.shape("rect", { fill: "#ffffff", fillAlpha: 0.25, order: 19, add: false }); top.add(axis.mesh);
      const shade = ctx.shape("rect", { fill: "#05060b", order: 1, add: false }); top.add(shade.mesh);

      let loaded = false;
      return {
        async init() {
          const c = atlas.getContext("2d"); c.fillStyle = "#111"; c.fillRect(0, 0, atlas.width, atlas.height);
          await Promise.all(IDS.map(async (id, i) => {
            const img = await kit.image(id).catch(() => null); if (!img) return;
            const x = (i % COLS) * TW, y = Math.floor(i / COLS) * TH;
            const s = Math.max(TW / img.width, TH / img.height);
            c.drawImage(img, 0, 0, TW / s, TH / s, x, y, TW, TH);
          }));
          tex.needsUpdate = true; loaded = true;
        },
        overlayDraw(s, ldr) {
          const a0 = s.at(0), a1 = s.at(1);
          const toBars = prog(a1, 0, 1.0, ease.inOut3);
          mat.uniforms.uT.value = Math.max(0, a0);
          mat.uniforms.uDim.value = lerp(prog(a0, 2.4, 1.2, ease.inOut2) * 0.8, 0.88, toBars);
          const dolly = lerp(19.5, 22, prog(a0, 0, 6, ease.out2)) + toBars * 4;
          cam.position.set(0, -toBars * 2, dolly); cam.lookAt(0, -toBars * 1.2, 0); g.fit(cam);
          g.r.setRenderTarget(ldr); g.r.render(sc, cam);
          // 숫자들
          const nk = prog(a0, 2.6, 1.0, ease.linear) * (1 - toBars);
          since.at(960, 330).show(nk, { style: "rise" });
          nums.forEach((n, i) => {
            const t = prog(a0, 2.8 + i * 0.25, 1.6, ease.out3);
            n.n.set(kit.num(Math.round(n.v * t)));
            n.n.at(n.x, 540).show(nk, { style: "fade" });
            n.l.at(n.x, 650).show(nk, { style: "fade" });
          });
          // 막대
          const bk = toBars;
          axis.rect(X0 - 20, BASE, XW + 40, 2).alpha(bk);
          bars.forEach((b, i) => {
            const t = prog(a1, 0.5 + i * 0.07, 0.9, ease.out3);
            const h = Math.max(3, (b.v / maxV) * HMAX * t);
            b.r.rect(b.x - BW / 2, BASE - h, BW, h).alpha(bk * (b.v ? 1 : 0.4));
            b.lab.at(b.x, BASE + 30).show(bk, { style: "fade" });
            if (b.year) b.year.at(b.x, BASE + 64).show(bk, { style: "fade" });
            if (b.val) b.val.at(b.x, BASE - h - 30).show(prog(a1, 1.2 + i * 0.07, 0.5, ease.linear), { style: "fade" });
            s.cue("bar" + i, a1 > 0.5 + i * 0.07 && b.v > 0, "tick", { vol: 0.04, pitch: 600 + i * 40 });
          });
          head.at(250, 190).show(prog(a1, 0.3, 0.9, ease.linear), { style: "rise", stagger: 0.3 });
          note.at(1670, 980).show(prog(a1, 2.4, 0.6, ease.linear), { style: "fade" });
          shade.rect(0, 0, 1920, 1080).alpha(0);
          s.cue("wall", a0 > 0.3, "whoosh", { up: true, dur: 1.2 });
          s.cue("nums", a0 > 2.8, "impact", { vol: 0.25 });
          s.cue("hot", a1 > 0.5 + 15 * 0.07, "ding", { note: 84, vol: 0.07 });
          g.r.render(top, g.ortho);
        },
        render(s, hdr) {
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.45, grain: 0.04, contrast: 1.05 };
        },
      };
    },
  });
})();
