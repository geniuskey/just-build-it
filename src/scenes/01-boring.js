// 01 · 지루한 시작
// 회사에서 흔히 보는 발표 자료 세 장(표지 · 목차 · 개조식 보고서)으로 시작한다. 전환도 음악도 없다.
// 넷째 비트에 아래쪽에서 대화창이 올라와 "다시 만들어 줘"라고 입력하고, 다섯째 비트에 보내면
// 불이 꺼지듯 흰 바탕이 사라지고, 슬라이드의 글자들이 빛 알갱이가 되어 떠올랐다가 새 제목으로 모인다.
(() => {
  const { clamp, lerp, ease, prog, rng } = Deck.util;
  const PRESENTER = "○○팀  ○○○";      // 표지의 발표자 칸 (일부러 비워 둔 양식 그대로)
  const PROMPT = "너무 지루해. 퇴근하고도 코딩하고 싶어지게 다시 만들어 줘.";
  const TITLE = "바이브 코딩,\n어디까지 해봤니?";
  const SUB = "제가 올라가 본 데까지 보여 드리겠습니다";
  const ACCENT = "#8f9cff";
  const PPT = '"Malgun Gothic", "맑은 고딕", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const NP = 30000;
  const NAVY = "#1F3864", BLUE = "#2E75B6", ORANGE = "#ED7D31";

  // ── 슬라이드 세 장 (2D 캔버스) ─────────────────────────────────────────
  function footer(c, n) {
    c.fillStyle = "#D9D9D9"; c.fillRect(60, 1032, 1800, 2);
    c.font = `22px ${PPT}`; c.fillStyle = "#7F7F7F"; c.textBaseline = "alphabetic";
    c.textAlign = "left"; c.fillText("생성형 AI 활용 사례 공유", 62, 1066);
    c.textAlign = "right"; c.fillText(String(n), 1858, 1066);
  }
  function cover(c) {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1920, 1080);
    c.fillStyle = NAVY; c.fillRect(0, 0, 1920, 18);
    c.fillStyle = ORANGE; c.fillRect(0, 18, 1920, 5);
    // 2000년대 템플릿의 물결
    let gr = c.createLinearGradient(0, 860, 1920, 1080);
    gr.addColorStop(0, "#DEEBF7"); gr.addColorStop(1, "#9DC3E6");
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, 905); c.bezierCurveTo(520, 800, 1180, 1050, 1920, 860); c.lineTo(1920, 1080); c.lineTo(0, 1080); c.fill();
    gr = c.createLinearGradient(0, 960, 1920, 1080);
    gr.addColorStop(0, "#2E75B6"); gr.addColorStop(1, "#1F4E79");
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, 1000); c.bezierCurveTo(640, 930, 1260, 1090, 1920, 960); c.lineTo(1920, 1080); c.lineTo(0, 1080); c.fill();
    // 지구본 그림
    const gx = 960, gy = 268, R = 74;
    gr = c.createRadialGradient(gx - 24, gy - 28, 8, gx, gy, R);
    gr.addColorStop(0, "#9DC3E6"); gr.addColorStop(1, "#1F4E79");
    c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, R, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2;
    for (const k of [0.35, 0.7]) { c.beginPath(); c.ellipse(gx, gy, R * k, R, 0, 0, Math.PI * 2); c.stroke(); }
    for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(gx, gy + R * k, R * Math.sqrt(1 - k * k), R * 0.12, 0, 0, Math.PI * 2); c.stroke(); }
    c.strokeStyle = ORANGE; c.lineWidth = 4; c.beginPath(); c.ellipse(gx, gy, R * 1.55, R * 0.42, -0.35, 0, Math.PI * 2); c.stroke();
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = NAVY; c.font = `bold 78px ${PPT}`; c.fillText("바이브 코딩 어디까지 해봤니?", 960, 498);
    c.fillStyle = "#595959"; c.font = `36px ${PPT}`; c.fillText("- 생성형 AI 기반 개발 방법론 활용 사례 공유 -", 960, 572);
    c.fillStyle = "#404040"; c.font = `32px ${PPT}`; c.fillText("2026. 12.", 960, 712); c.fillText(PRESENTER, 960, 764);
  }
  function agenda(c) {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1920, 1080);
    c.fillStyle = NAVY; c.fillRect(0, 0, 620, 1080);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = "#ffffff"; c.font = `bold 70px ${PPT}`; c.fillText("CONTENTS", 92, 478);
    c.fillStyle = "#BDD7EE"; c.font = `38px ${PPT}`; c.fillText("목  차", 96, 548);
    c.fillStyle = ORANGE; c.fillRect(96, 586, 84, 7);
    const items = ["바이브 코딩 개요", "국내외 동향 및 시장 전망", "활용 사례", "시사점 및 향후 추진 방향", "Q & A"];
    items.forEach((t, i) => {
      const y = 196 + i * 162;
      c.fillStyle = BLUE; Deck.kit.rr(c, 760, y, 88, 88, 10); c.fill();
      c.fillStyle = "#ffffff"; c.font = `bold 38px ${PPT}`; c.textAlign = "center"; c.fillText(String(i + 1).padStart(2, "0"), 804, y + 58);
      c.fillStyle = "#262626"; c.font = `44px ${PPT}`; c.textAlign = "left"; c.fillText(t, 892, y + 60);
      c.strokeStyle = "#BFBFBF"; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(760, y + 120); c.lineTo(1800, y + 120); c.stroke(); c.setLineDash([]);
    });
    footer(c, 2);
  }
  function report(c) {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1920, 1080);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = NAVY; c.font = `bold 50px ${PPT}`; c.fillText("Ⅰ. 바이브 코딩 개요", 70, 98);
    c.fillStyle = NAVY; c.fillRect(60, 126, 1800, 4); c.fillStyle = ORANGE; c.fillRect(60, 126, 300, 4);
    c.fillStyle = BLUE; c.font = `bold 34px ${PPT}`; c.fillText("1. 정의 및 배경", 78, 186);
    const L = [
      [0, "b", "□ 바이브 코딩(Vibe Coding)의 정의"],
      [1, "", "○ 자연어로 AI에게 지시하여 소프트웨어를 개발하는 방식을 의미함"],
      [2, "", "- 2025년 2월 A. Karpathy가 처음 사용한 용어로, 코드를 직접 작성하기보다 AI와의 대화를 통해"],
      [3, "", "결과물을 생성하는 개발 방식을 지칭함"],
      [1, "", "○ 기존 개발 방식 대비 진입장벽이 낮아 비개발 직군의 활용 가능성 증대 예상"],
      [0, "b", "□ 주요 특징"],
      [1, "", "○ (생산성) 반복 업무 자동화를 통한 개발 소요 시간 단축 기대"],
      [1, "", "○ (접근성) 프로그래밍 지식 없이도 간단한 업무 도구 제작 가능"],
      [1, "r", "○ (리스크) 코드 품질 및 보안 검증 체계 마련 필요"],
      [0, "b", "□ 주요 도구 현황"],
    ];
    const Y = [246, 290, 330, 368, 410, 470, 514, 556, 598, 658];
    L.forEach(([ind, st, t], i) => {
      c.font = `${st === "b" ? "bold " : ""}${st === "b" ? 30 : 27}px ${PPT}`;
      c.fillStyle = "#262626";
      const x = 90 + [0, 34, 74, 92][ind];
      c.fillText(t, x, Y[i]);
      if (st === "r") { const w = c.measureText(t).width; c.fillStyle = "#C00000"; c.font = `bold 24px ${PPT}`; c.fillText("※ 세부 검토 필요", x + w + 18, Y[i]); }
    });
    // 표
    const cols = [190, 460, 560, 390], X0 = 120, TY = 684, RH = 50;
    const rows = [["구분", "주요 도구", "특징", "비고"], ["대화형", "ChatGPT, Claude, Gemini", "질의응답 기반 코드 생성", "웹 브라우저"], ["편집기형", "Cursor, GitHub Copilot", "편집기 내 코드 자동 완성", "별도 설치 필요"], ["에이전트형", "Claude Code, Codex", "작업 단위 자율 수행", "터미널 기반"]];
    rows.forEach((r, ri) => {
      let x = X0;
      r.forEach((t, ci) => {
        if (ri === 0) { c.fillStyle = "#D9E2F3"; c.fillRect(x, TY, cols[ci], RH); }
        c.strokeStyle = "#8EA9DB"; c.lineWidth = 1.5; c.strokeRect(x, TY + ri * RH, cols[ci], RH);
        c.fillStyle = "#262626"; c.font = `${ri === 0 ? "bold " : ""}24px ${PPT}`; c.textAlign = "center";
        c.fillText(t, x + cols[ci] / 2, TY + ri * RH + 33);
        x += cols[ci];
      });
    });
    c.textAlign = "left"; c.fillStyle = "#7F7F7F"; c.font = `20px ${PPT}`; c.fillText("※ 출처: 인터넷 검색 결과 종합 (2026. 12.)", 122, TY + RH * 4 + 32);
    c.fillStyle = "#DEEBF7"; c.fillRect(100, 948, 1720, 66); c.strokeStyle = BLUE; c.lineWidth = 2; c.strokeRect(100, 948, 1720, 66);
    c.fillStyle = NAVY; c.font = `bold 28px ${PPT}`; c.fillText("▶ 시사점: 생성형 AI 활용 역량 내재화를 위한 체계적인 교육 프로그램 마련 필요", 128, 991);
    footer(c, 3);
  }
  const SLIDES = [cover, agenda, report];

  Deck.scene({
    id: "boring",
    title: "지루한 시작",
    bg: "#000000",
    ink: (s) => (s.at(4) > 1.2 ? "#ffffff" : NAVY),
    hud: (s) => s.at(4) > 4,
    mood: 0.32,
    transition: "fade",
    beats: [
      { dur: 0.3, note: "(평범한 표정으로) 안녕하세요. 오늘 주제는 '바이브 코딩 어디까지 해봤니?'입니다.\n생성형 AI 활용 사례 공유, 한 시간 동안 진행하겠습니다." },
      { dur: 0.3, note: "목차는 이렇습니다. 개요, 국내외 동향, 활용 사례, 시사점, 그리고 Q&A.\n(잠깐 멈춤) …네, 다들 이런 발표 많이 들어 보셨죠." },
      { dur: 0.3, note: "먼저 정의부터 보겠습니다. 바이브 코딩이란 자연어로 AI에게 지시하여…\n(읽다가 멈추고) 사실 이 자료, 제가 AI한테 '평범한 사내 발표 자료 만들어 줘' 해서 받은 겁니다. 그대로 쓰면 이렇게 됩니다." },
      { dur: 4.6, note: "그래서 하나만 더 시켜 보겠습니다.\n(입력되는 문장을 같이 읽습니다) '너무 지루해. 퇴근하고도 코딩하고 싶어지게 다시 만들어 줘.'" },
      { dur: 5.6, note: "(보내기) …이게 바이브 코딩입니다. 말하면, 바뀝니다.\n오늘은 개요도, 동향도 없습니다. 제가 지난 1년 남짓, 퇴근 후에 실제로 만든 것들을 보여 드리겠습니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      // 슬라이드 패널(LDR 겹레이어, 색 그대로)
      const panel = ctx.panel(1920, 1080, { ppu: 1.5, draw: (c, w, h, i) => SLIDES[i](c) });
      panel.mesh.renderOrder = 2;
      // ── 밤하늘 (변신 뒤) ──
      const nebT = ctx.target({ scale: 0.5 });
      const neb = ctx.pass(Deck.kit.nebula + `uniform float uA; void main(){ o=vec4(nebula(vUv)*uA,1.); }`, { uAspect: 16 / 9, uLift: 0, uWarm: 0.2, uDrift: new T.Vector2(), uA: 0 });
      const space = new T.Scene(); const stars = Deck.kit.stars(1400, 5); space.add(stars);

      // ── 겹레이어: 대화창 · 새 제목 ──
      const box = ctx.shape("rect", { fill: "#0c0f1c", fillAlpha: 0.94, stroke: "#c9d0ff", strokeAlpha: 0.22, line: 1.5, radius: 54, shadow: { y: 26, blur: 70, alpha: 0.45 }, order: 10 });
      const dot = ctx.shape("circle", { fill: ACCENT, glow: 0.55, glowColor: ACCENT, glowRadius: 10, order: 11 });
      const prompt = ctx.text(PROMPT, { size: 36, weight: 400, color: "#eef0fa", valign: "middle", tracking: -0.01, order: 12 });
      const caret = ctx.shape("rect", { fill: ACCENT, radius: 2, order: 12 });
      const btn = ctx.shape("circle", { fill: "#2a3050", order: 11 });
      const arrow1 = ctx.shape("line", { stroke: "#0b0d18", line: 5, order: 12 });
      const arrow2 = ctx.shape("line", { stroke: "#0b0d18", line: 5, order: 12 });
      const title = ctx.text(TITLE, { size: 148, weight: 400, tracking: -0.045, leading: 1.16, align: "center", valign: "middle", color: "#ffffff", order: 14 });
      const sub = ctx.text(SUB, { size: 36, weight: 300, tracking: 0.08, align: "center", valign: "middle", color: "#b8bfe6", order: 14 });
      title.at(960, 452); sub.at(960, 724);

      const BOX = { cx: 960, cy: 912, w: 1240, h: 108 };
      const TX0 = BOX.cx - BOX.w / 2 + 100;

      // ── 입자: 보고서 슬라이드의 잉크 → 새 제목 ──
      const geo = new T.BufferGeometry();
      const pos = new Float32Array(NP * 3), a0 = new Float32Array(NP * 4), a1 = new Float32Array(NP * 4), a2 = new Float32Array(NP * 4);
      geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      geo.setAttribute("a0", new T.BufferAttribute(a0, 4));
      geo.setAttribute("a1", new T.BufferAttribute(a1, 4));
      geo.setAttribute("a2", new T.BufferAttribute(a2, 4));
      function buildParticles() {
        // 보고서 슬라이드를 작게 그려서 잉크가 있는 픽셀만 고른다
        const S = 0.5, cv = document.createElement("canvas"); cv.width = 960; cv.height = 540;
        const c = cv.getContext("2d"); c.setTransform(S, 0, 0, S, 0, 0); report(c);
        const px = c.getImageData(0, 0, 960, 540).data;
        const cand = [];
        for (let y = 0; y < 540; y++) for (let x = 0; x < 960; x++) {
          const k = (y * 960 + x) * 4, r = px[k] / 255, gg = px[k + 1] / 255, b = px[k + 2] / 255;
          const l = 0.3 * r + 0.59 * gg + 0.11 * b, sat = Math.max(r, gg, b) - Math.min(r, gg, b);
          if (l < 0.8 || sat > 0.25) cand.push(x, y, r, gg, b, l);
        }
        const nc = cand.length / 6;
        const dst = title.points(NP, { seed: 5, res: 0.55 });
        const tw = title.width, r = rng(17);
        for (let i = 0; i < NP; i++) {
          const j = Math.floor(r() * nc) * 6;
          const sx = (cand[j] + r()) / S, sy = (cand[j + 1] + r()) / S;
          const dx = dst[i * 2], dy = dst[i * 2 + 1];
          const nd = clamp((dx - (960 - tw / 2)) / tw);
          pos[i * 3] = sx; pos[i * 3 + 1] = sy;
          a0[i * 4] = sx; a0[i * 4 + 1] = sy; a0[i * 4 + 2] = dx; a0[i * 4 + 3] = dy;
          // 색(슬라이드 원래 색) + 난수
          a1[i * 4] = cand[j + 2]; a1[i * 4 + 1] = cand[j + 3]; a1[i * 4 + 2] = cand[j + 4]; a1[i * 4 + 3] = r();
          // 떠오르기 시작 · 도착 시각 · 난수 · 불씨 여부
          const lift = 0.9 + (1 - sy / 1080) * 0.35 + r() * 0.35;
          const arrive = 2.55 + nd * 0.9 + r() * 0.3;
          a2[i * 4] = lift; a2[i * 4 + 1] = arrive; a2[i * 4 + 2] = r(); a2[i * 4 + 3] = r() < 0.03 ? 1 : 0;
        }
        geo.attributes.position.needsUpdate = true;
      }
      const pmat = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { uT: { value: -1 }, uTime: { value: 0 }, uPpu: { value: 1 }, uOff: { value: 0 } },
        vertexShader: /* glsl */ `precision highp float;
          in vec3 position; in vec4 a0, a1, a2; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uT, uTime, uPpu, uOff;
          out vec3 vC; out float vA;
          vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
          vec2 bez(vec2 p0, vec2 p1, vec2 p2, vec2 p3, float t){ float u=1.-t; return u*u*u*p0+3.*u*u*t*p1+3.*u*t*t*p2+t*t*t*p3; }
          void main(){
            vec2 s=a0.xy, d=a0.zw; float rnd=a1.w, lift=a2.x, arr=a2.y, r2=a2.z;
            // 떠오르기: 제자리에서 흔들리며 위로
            float kA=clamp((uT-lift)/1.7,0.,1.); float eA=kA*kA*(3.-2.*kA);
            vec2 w=vec2(sin(uTime*.9+rnd*40.)*38.+sin(uTime*.31+r2*17.)*70., cos(uTime*.7+rnd*31.)*30.-150.*(.4+r2));
            vec2 cc=vec2(960.,520.), q0=s-cc; float ang=eA*(.35+r2*.35)*(q0.x>0.?1.:1.);
            vec2 qr=vec2(q0.x*cos(ang)-q0.y*sin(ang), q0.x*sin(ang)+q0.y*cos(ang));
            vec2 pA=cc+mix(q0,qr*.82,eA)+w*eA;
            // 모이기
            float kB=clamp((uT-arr)/1.35,0.,1.); float eB=kB<.5?4.*kB*kB*kB:1.-pow(-2.*kB+2.,3.)/2.;
            vec2 c1=pA+vec2((r2-.5)*300., -160.-rnd*220.);
            vec2 c2=d+vec2((rnd-.5)*260., 120.+r2*160.);
            vec2 p=bez(pA,c1,c2,d,eB);
            float after=max(uT-arr-1.35,0.);
            float ember=a2.w*smoothstep(.2,1.,after);
            float cyc=fract(uTime*.1+rnd*7.);
            p+=ember*vec2(sin(uTime*.8+r2*30.)*10., -cyc*80.);
            // 색: 슬라이드 잉크 → 차가운 빛 → 도착하며 하얗게 번쩍 → 사라짐(불씨만 남음)
            vec3 ink=toLin(a1.rgb);
            vec3 cold=mix(vec3(.38,.45,1.), vec3(.75,.55,1.), r2)*(1.2+rnd);
            vec3 col=mix(ink, cold, uOff);
            float flash=exp(-pow((uT-arr-1.3)/.16,2.))*2.2;
            col=mix(col, vec3(1.,.96,.92)*1.6, smoothstep(.7,1.,kB))*(1.+flash);
            float fade=mix(1.-smoothstep(.0,.6,after), sin(3.14159*cyc)*.5, ember);
            vA=fade*(.55+.45*uOff);
            vC=col;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
            gl_PointSize=max(1.,(1.5+rnd*1.6)*uPpu*(1.+.5*sin(3.14159*kB)));
          }`,
        fragmentShader: `precision highp float; in vec3 vC; in float vA; out vec4 o;
          void main(){ vec2 d=gl_PointCoord-.5; float a=exp(-dot(d,d)*12.); o=vec4(vC*a*vA,1.); }`,
      });
      const parts = new T.Points(geo, pmat); parts.frustumCulled = false;
      const fly = new T.Scene(); fly.add(parts);
      let built = false;

      return {
        render(s, hdr) {
          const tp = s.at(3), tx = s.at(4);
          const send = tx;
          if (s.live && window.Snd) window.Snd.hush(send < 0.2);
          // 슬라이드: 비트마다 툭툭 바뀐다(전환 없음). 보내면 불이 꺼지듯 사라진다
          const slide = Math.min(2, s.beat);
          panel.redraw(slide, slide);
          const off = send >= 0 ? prog(send, 0.35, 0.6, ease.inOut2) : 0;
          panel.place(0, 0).alpha(1 - off);

          // 밤하늘이 천천히 밝아 온다
          const night = send >= 0 ? prog(send, 1.0, 3.2, ease.inOut2) : 0;
          if (night > 0) {
            neb.u.uAspect.value = g.W / g.H; neb.u.uTime.value = s.time + 30; neb.u.uA.value = night;
            neb.u.uDrift.value.set(s.mouse.x * 0.02 + s.time * 0.002, -s.mouse.y * 0.012);
            neb.render(nebT); ctx.copy(nebT, hdr);
            stars.material.uniforms.uTime.value = s.time; stars.material.uniforms.uPpu.value = g.ppu; stars.material.uniforms.uA.value = night;
            stars.material.uniforms.uShift.value.set(-s.mouse.x * 14 - s.time * 1.5, -s.mouse.y * 9);
            ctx.draw(space, ctx.ortho, hdr);
          }
          if (send > 0.3) {
            if (!built) { buildParticles(); built = true; }
            pmat.uniforms.uT.value = send; pmat.uniforms.uTime.value = s.time; pmat.uniforms.uPpu.value = g.ppu; pmat.uniforms.uOff.value = off;
            ctx.draw(fly, ctx.ortho, hdr);
          }

          // 대화창: 아래에서 올라와 입력, 보내면 가라앉는다
          const boxIn = tp >= 0 ? prog(tp, 0, 0.8, ease.out4) : 0;
          const boxOut = send >= 0 ? prog(send, 0.12, 0.6, ease.in3) : 0;
          const ba = boxIn * (1 - boxOut);
          const cy = BOX.cy + (1 - boxIn) * 120 + boxOut * 60;
          const tt = tp - 0.8, CPS = 12;
          const nTyped = tp >= 0 ? clamp(Math.floor(tt * CPS), 0, prompt.n) : 0;
          const typed = nTyped >= prompt.n;
          s.ticks("type", nTyped, "key");
          box.center(BOX.cx, cy, BOX.w, BOX.h).alpha(ba);
          dot.circle(BOX.cx - BOX.w / 2 + 52, cy, 7 * (typed ? 1 : 0.75 + 0.25 * Math.sin(s.time * 3.2))).alpha(ba);
          prompt.at(TX0, cy); prompt.alpha = ba;
          prompt.animate((gl, o) => { const k = clamp((tt * CPS - gl.n) * 2.5); o.alpha = k; o.dy = (1 - ease.out3(k)) * 8; });
          if (ba > 0.4 && send < 0) {
            const cp = prompt.caret(clamp(Math.ceil(tt * CPS), 0, prompt.n));
            caret.rect(cp.x + 4, cy - 22, 3, 44).alpha(!typed || Math.floor(s.time * 1.9) % 2 === 0 ? ba : 0);
          } else caret.alpha(0);
          const bxc = BOX.cx + BOX.w / 2 - 56;
          const press = send >= 0 ? 1 - 0.14 * Math.sin(Math.PI * clamp(send / 0.25)) : 1;
          btn.style({ fill: typed ? ACCENT : "#2a3050", glow: typed ? 0.35 : 0, glowColor: ACCENT, glowRadius: 14 });
          btn.circle(bxc, cy, 33 * press).alpha(ba);
          arrow1.style({ stroke: typed ? "#0b0d18" : "#8a91b8" }).path([[bxc, cy + 13 * press], [bxc, cy - 13 * press]]).alpha(ba);
          arrow2.style({ stroke: typed ? "#0b0d18" : "#8a91b8" }).path([[bxc - 11 * press, cy - 2 * press], [bxc, cy - 13 * press], [bxc + 11 * press, cy - 2 * press]]).alpha(ba);

          // 새 제목: 입자가 도착하는 자리부터 또렷해진다
          if (send > 2.4) {
            const tw = title.width;
            title.animate((gl, o) => {
              const nd = clamp((gl.cx + tw / 2) / tw);
              const q = prog(send, 3.75 + nd * 0.9, 0.7, ease.out3);
              o.alpha = q; o.blur = (1 - q) * 26; o.scale = 1 + (1 - q) * 0.04;
            });
            sub.show(prog(send, 5.0, 1.1, ease.linear), { style: "blur", stagger: 0.5 });
          } else { title.hide(); sub.hide(); }

          s.cue("send", send > 0, "send");
          s.cue("off", send > 0.45, "thud", { vol: 0.3 });
          s.cue("lift", send > 1.0, "riser", { dur: 2.6, vol: 0.07 });
          s.cue("swell", send > 3.6, "swell", { root: 53, vol: 0.075 });
          for (let i = 0; i < 8; i++) s.cue("g" + i, send > 3.8 + i * 0.12, "chime", { note: 79 + [0, 2, 4, 7, 9, 12, 14, 16][i], vol: 0.03 });

          // 슬라이드일 때는 톤 매핑 없이 깨끗하게, 변신 뒤에는 밤하늘답게
          return {
            tone: off > 0 ? "agx" : "none", bloom: 0.55 * off, threshold: 0.72, knee: 0.6, radius: 1.0,
            exposure: lerp(1, 1.05, off), vignette: 0.42 * night, grain: lerp(0.0, 0.045, off), ca: 0.4 * night, contrast: lerp(1, 1.05, off), saturation: lerp(1, 1.06, off),
          };
        },
      };
    },
  });
})();
