// 장면들이 같이 쓰는 도구: 스크린샷 불러오기, 브라우저 창 카드, 3D 카드 재질, 밤하늘(성운·별).
(() => {
  const T = window.THREE;
  const { rng, clamp } = Deck.util;
  const kit = {};

  // ── 스크린샷 ─────────────────────────────────────────────────────────
  // 빌드하면 window.__SHOTS에 data URL로 들어간다. 개발 중에는 src/shots/*.jpg를 그대로 읽는다.
  const imgs = {};
  kit.shotURL = (id) => (window.__SHOTS && window.__SHOTS[id]) || `shots/${id}.jpg`;
  kit.image = (id) => imgs[id] || (imgs[id] = new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => { console.warn("스크린샷 없음", id); res(null); };
    im.src = kit.shotURL(id);
  }));

  kit.rr = (c, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  const SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const MONO = '"Geist Mono", ui-monospace, Menlo, Consolas, monospace';
  kit.SANS = SANS; kit.MONO = MONO;

  // 프로젝트 하나를 브라우저 창 모양 카드로 그린다(캔버스). 스크린샷이 없으면 이름과 설명으로 된 표지를 그린다.
  // 크기: 가로 W, 주소창 BAR, 본문 16:10
  const W = 960, BAR = 46, H = BAR + Math.round(W * 10 / 16);
  kit.CARD = { W, H, BAR };
  const HUES = [222, 262, 198, 160, 32, 340, 280, 12];

  // 웹 화면이 없는 것(데스크톱 앱 · 사내 도구 · 내 전용)은 그 화면을 흉내 낸 그림으로. 숫자는 넣지 않는다(예시 화면).
  const T_ = (c, s, x, y, size, col, w = 400, fam = SANS) => { c.font = `${w} ${size}px ${fam}`; c.fillStyle = col; c.fillText(s, x, y); };
  const MOCK = {
    xlwings(c, w, h) {
      c.fillStyle = "#0d1117"; c.fillRect(0, 0, w, h);
      c.textBaseline = "alphabetic"; c.textAlign = "left";
      const L = [["> ", "#7ee787", "수율 시트에서 불량률 높은 로트만 새 시트로 정리해 줘"], ["", "#8b949e", ""], ["● ", "#d2a8ff", "excel.read_range  — 열려 있는 엑셀에서 직접 읽기 (DRM 문서)"], ["● ", "#d2a8ff", "excel.sort / excel.filter"], ["● ", "#d2a8ff", "excel.write_sheet('불량 상위')"], ["", "#8b949e", ""], ["✓ ", "#7ee787", "완료했습니다. '불량 상위' 시트를 확인해 주세요."]];
      L.forEach(([a, col, t], i) => { T_(c, a, 40, 70 + i * 46, 26, col, 500, MONO); T_(c, t, 74, 70 + i * 46, 26, i === 0 ? "#e6edf3" : "#c9d1d9", 400, MONO); });
      c.fillStyle = "#161b22"; c.fillRect(40, 420, w - 80, 170);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { c.fillStyle = r === 0 ? "#30363d" : (k === 3 && r < 3 ? "#5a1e1e" : "#21262d"); c.fillRect(52 + k * 142, 432 + r * 31, 134, 25); }
    },
    devbrief(c, w, h) {
      c.fillStyle = "#f6f7f9"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffffff"; c.fillRect(48, 30, w - 96, h - 50);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      T_(c, "개발 주간보고", 84, 96, 40, "#111827", 700);
      T_(c, "PR · 커밋 · 리뷰를 업무 단위로 묶은 초안", 86, 136, 22, "#6b7280");
      c.fillStyle = "#e5e7eb"; c.fillRect(84, 160, w - 168, 2);
      const S = [["이번 주 한 일", ["결제 모듈 리팩터링", "배포 파이프라인 캐시 개선", "로그인 오류 수정과 테스트 추가"]], ["다음 주", ["검색 API 응답 속도 개선"]]];
      let y = 210;
      S.forEach(([hd, items]) => { T_(c, "■ " + hd, 84, y, 26, "#1f2937", 700); y += 46; items.forEach((t) => { T_(c, "· " + t, 110, y, 24, "#374151"); c.fillStyle = "#dbeafe"; c.fillRect(w - 260, y - 22, 140, 28); T_(c, "PR · 커밋", w - 246, y, 18, "#1d4ed8", 500); y += 42; }); y += 20; });
    },
    meetings(c, w, h) {
      c.fillStyle = "#101318"; c.fillRect(0, 0, w, h);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      T_(c, "● 녹음 중", 40, 56, 22, "#ff6b6b", 600);
      const L = [["화자 1", "#7aa2ff", "다음 주까지 시제품 일정 다시 잡아야 할 것 같아요"], ["화자 2", "#ffb86b", "그럼 측정 장비는 수요일로 옮길게요"], ["화자 1", "#7aa2ff", "좋아요. 결과는 금요일에 공유하죠"]];
      L.forEach(([sp, col, t], i) => { const y = 112 + i * 92; c.fillStyle = col + "33"; kit.rr(c, 40, y - 30, 96, 36, 18); c.fill(); T_(c, sp, 56, y - 5, 19, col, 600); T_(c, t, 152, y - 4, 23, "#e5e7eb"); });
      c.fillStyle = "#1a1f27"; kit.rr(c, 40, 390, w - 80, 200, 14); c.fill();
      T_(c, "회의록 (자동)", 64, 432, 22, "#9ca3af", 600);
      T_(c, "결정  측정 장비 일정 수요일로 변경", 64, 480, 23, "#e5e7eb");
      T_(c, "할 일  시제품 일정 재수립 · 결과 금요일 공유", 64, 524, 23, "#e5e7eb");
      T_(c, "열린 질문  시제품 수량", 64, 568, 23, "#9ca3af");
    },
    jot(c, w, h) {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#1d3557"); gr.addColorStop(1, "#457b9d");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 30; c.shadowOffsetY = 12;
      c.fillStyle = "#fffdf5"; kit.rr(c, 230, 90, 500, 420, 16); c.fill(); c.restore();
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      T_(c, "일단적어", 262, 140, 24, "#9a8f6a", 700);
      ["내일 10시 회의 자료", "- 수율 그래프 갱신", "- 측정 일정 확인", "점심: 팀 회식 장소 예약"].forEach((t, i) => T_(c, t, 262, 206 + i * 52, 28, "#2b2b2b", i === 0 ? 600 : 400));
      c.fillStyle = "#2b2b2b"; c.fillRect(262, 400, 3, 34);
    },
    operations(c, w, h) {
      c.fillStyle = "#0b0f14"; c.fillRect(0, 0, w, h);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      T_(c, "운영 · 모든 서비스", 36, 52, 24, "#e5e7eb", 700);
      const names = ["books", "office", "live", "brag", "gather", "clock", "calendar", "stats", "irasutoya", "concepts", "elements", "gallery", "voice", "rooms", "tools", "news"];
      names.forEach((n, i) => { const x = 36 + (i % 4) * 222, y = 88 + Math.floor(i / 4) * 58; c.fillStyle = "#121821"; kit.rr(c, x, y, 206, 46, 8); c.fill(); c.fillStyle = "#3fb950"; c.beginPath(); c.arc(x + 20, y + 23, 6, 0, 7); c.fill(); T_(c, n, x + 36, y + 31, 19, "#c9d1d9", 500, MONO); });
      c.strokeStyle = "#58a6ff"; c.lineWidth = 3; c.beginPath();
      for (let i = 0; i <= 60; i++) { const x = 36 + i * 14.5, y = 520 - 60 * (0.5 + 0.3 * Math.sin(i * 0.4) + 0.2 * Math.sin(i * 1.3)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); T_(c, "방문 · 배포 · 비용 · 알림", 36, 590, 20, "#8b949e");
    },
    optional(c, w, h) {
      c.fillStyle = "#14110f"; c.fillRect(0, 0, w, h);
      const eps = ["가족회의", "AI가 못 하는 일", "빨간 펜", "아이스크림 회장님"];
      eps.forEach((t, i) => {
        const x = 40 + i * 222, y = 40, fw = 200, fh = 356;
        const gr = c.createLinearGradient(x, y, x, y + fh); gr.addColorStop(0, ["#f4a261", "#2a9d8f", "#e76f51", "#8ab17d"][i]); gr.addColorStop(1, "#1d1a17");
        c.fillStyle = gr; kit.rr(c, x, y, fw, fh, 12); c.fill();
        c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(x + fw / 2, y + 140, 44, 0, 7); c.fill();
        c.fillStyle = "#1d1a17"; c.beginPath(); c.arc(x + fw / 2 - 14, y + 134, 5, 0, 7); c.arc(x + fw / 2 + 14, y + 134, 5, 0, 7); c.fill();
        c.textAlign = "center"; T_(c, `「${t}」`, x + fw / 2, y + fh - 40, 21, "#ffffff", 600);
      });
      c.textAlign = "left"; T_(c, "대본 · 그림 · 목소리 · 편집", 40, 470, 30, "#f1e9dd", 600);
      T_(c, "AI가 집 안의 역할을 하나씩 가져가는 가족 시트콤", 40, 516, 24, "#bfb4a5");
    },
    heyalex(c, w, h) {
      c.fillStyle = "#0f172a"; c.fillRect(0, 0, w, h);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      T_(c, "● 오프라인 · 이 Mac 안에서", 40, 54, 22, "#34d399", 600);
      const B = [[0, "How was your weekend?"], [1, "I go to hiking last weekend."], [0, "Nice! Small tip: \"I went hiking.\""], [1, "Oh, I went hiking last weekend!"]];
      B.forEach(([me, t], i) => { c.font = `400 26px ${SANS}`; const tw = c.measureText(t).width + 44, y = 100 + i * 112, x = me ? w - 40 - tw : 40; c.fillStyle = me ? "#4f46e5" : "#1e293b"; kit.rr(c, x, y, tw, 70, 22); c.fill(); T_(c, t, x + 22, y + 45, 26, "#f8fafc"); });
    },
    compass(c, w, h) {
      c.fillStyle = "#06080f"; c.fillRect(0, 0, w, h);
      const img = c.createImageData(w, h - 80);
      for (let y = 0; y < h - 80; y++) for (let x = 0; x < w; x++) {
        const u = x / w, v = y / (h - 80);
        const f = 0.5 + 0.5 * Math.sin(u * 40 + Math.sin(v * 9) * 3 - v * 18) * Math.exp(-Math.abs(u - 0.5) * 2.2 * v);
        const k = (y * w + x) * 4, a = f * (0.4 + 0.6 * v);
        img.data[k] = 255 * Math.min(1, a * 1.6); img.data[k + 1] = 255 * Math.min(1, a * a * 1.1); img.data[k + 2] = 255 * (0.35 + 0.6 * (1 - a)) * (1 - v * 0.4); img.data[k + 3] = 255;
      }
      c.putImageData(img, 0, 0);
      c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2;
      [[0, 0.33], [0.33, 0.66], [0.66, 1]].forEach(([a, b]) => { c.beginPath(); c.ellipse(w * (a + b) / 2, 90, w * (b - a) / 2 - 6, 60, 0, Math.PI, 0); c.stroke(); });
      c.fillStyle = "#06080f"; c.fillRect(0, h - 80, w, 80);
      c.textAlign = "left"; T_(c, "빛이 픽셀에 들어가는 길 — 여러 전자기 솔버로 비교", 36, h - 30, 24, "#c7d2fe", 500);
    },
  };
  const cards = {};
  kit.card = (id) => cards[id] || (cards[id] = (async () => {
    const p = Deck.data.P[id] || { id, name: id, host: id, line: "" };
    const im = p.shot ? await kit.image(id) : null;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    // 창 틀
    c.fillStyle = "#1b1e26"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#23262f"; c.fillRect(0, 0, W, BAR);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(24 + i * 22, BAR / 2, 6.5, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = "#15171d"; kit.rr(c, 108, 9, W - 216, BAR - 18, 9); c.fill();
    c.fillStyle = "#9aa1b2"; c.font = `500 17px ${MONO}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(p.host || "", W / 2, BAR / 2 + 1);
    if (im) {
      const bw = W, bh = H - BAR, s = Math.max(bw / im.width, bh / im.height);
      c.drawImage(im, 0, 0, bw / s, bh / s, 0, BAR, bw, bh);
    } else if (MOCK[id]) {
      c.save(); c.translate(0, BAR); MOCK[id](c, W, H - BAR); c.restore();
    } else {
      // 스크린샷이 없는 것(데스크톱 앱 · 사내용 · 비공개): 표지
      const hue = HUES[[...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % HUES.length];
      const gr = c.createLinearGradient(0, BAR, W, H);
      gr.addColorStop(0, `hsl(${hue} 42% 16%)`); gr.addColorStop(1, `hsl(${(hue + 40) % 360} 50% 9%)`);
      c.fillStyle = gr; c.fillRect(0, BAR, W, H - BAR);
      const r = rng(id.length * 13 + 7);
      c.globalAlpha = 0.12; c.strokeStyle = `hsl(${hue} 70% 70%)`; c.lineWidth = 1;
      for (let i = 0; i < 14; i++) { const y = BAR + 40 + i * 38; c.beginPath(); c.moveTo(60, y); c.lineTo(60 + 200 + r() * 600, y); c.stroke(); }
      c.globalAlpha = 1;
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      c.fillStyle = "#ffffff"; c.font = `600 84px ${SANS}`; c.fillText(p.name, 64, H - 210);
      c.fillStyle = "rgba(255,255,255,.72)"; c.font = `400 36px ${SANS}`; c.fillText(p.line || "", 66, H - 140);
    }
    return cv;
  })());

  // 캔버스 → 텍스처 (sRGB 값 그대로. LDR 겹레이어에 그릴 때 색이 바뀌지 않게)
  kit.tex = (cv, { mip = true } = {}) => {
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.NoColorSpace; t.anisotropy = 8;
    t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    return t;
  };

  // 3D 카드 재질: 둥근 모서리 · 그림자 · 테두리 빛 · 어둡게. 평면 크기는 카드의 (1+2*PAD)배, uv는 카드 안쪽이 0..1이 되게 펼친다.
  // LDR(톤 매핑 뒤)에 그린다 — 스크린샷 색을 그대로 보이게.
  kit.PAD = 0.12;
  kit.cardGeo = (w, h) => {
    const geo = new T.PlaneGeometry(w * (1 + 2 * kit.PAD), h * (1 + 2 * kit.PAD));
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * (1 + 2 * kit.PAD) + 0.5, (uv.getY(i) - 0.5) * (1 + 2 * kit.PAD) + 0.5);
    return geo;
  };
  kit.cardMat = (tex, aspect = W / H) => new T.RawShaderMaterial({
    glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    uniforms: { tA: { value: tex }, uA: { value: 1 }, uDim: { value: 0 }, uGlow: { value: 0 }, uGlowC: { value: new T.Vector3(0.6, 0.7, 1) }, uAsp: { value: aspect }, uShadow: { value: 0.55 }, uR: { value: 0.022 }, uTint: { value: new T.Vector3(1, 1, 1) }, uRefl: { value: 0 } },
    vertexShader: `precision highp float; in vec3 position; in vec2 uv; uniform mat4 projectionMatrix, modelViewMatrix; out vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D tA; uniform float uA, uDim, uGlow, uAsp, uShadow, uR, uRefl; uniform vec3 uGlowC, uTint;
      float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
      void main(){
        vec2 p=(vUv-.5)*vec2(uAsp,1.); vec2 b=vec2(uAsp,1.)*.5;
        float px=fwidth(p.y)*1.2;
        float d=box(p,b,uR);
        float a=1.-smoothstep(-px,px,d);
        float sh=(1.-smoothstep(-.02,.11,box(p-vec2(0.,-.03),b,uR+.04)))*uShadow;
        float gl=uGlow*exp(-max(d,0.)*28.);
        vec3 c=texture(tA,clamp(vUv,0.,1.)).rgb*uTint;
        float rim=1.-smoothstep(0.,px*2.5,abs(d)); c=mix(c,vec3(1.),rim*.18);
        c*=1.-uDim;
        vec3 rgb=c*a+uGlowC*gl*(1.-a);
        float al=a+max(sh,gl*.0)*(1.-a);
        // 반사(바닥에 비친 모습): 그림자 없이, 바닥에서 멀어질수록 흐려진다
        if(uRefl>0.){ float f=.3*exp(-clamp(vUv.y,0.,1.)*3.4)*uRefl; rgb=c*a*f; al=a*f; }
        o=vec4(rgb,al)*uA;
      }`,
  });

  // ── 밤하늘: 성운 + 별 (HDR, 선형) ─────────────────────────────────────
  kit.nebula = /* glsl */ `${Deck.glsl.noise}
uniform float uAspect, uLift, uWarm; uniform vec2 uDrift;
vec3 nebula(vec2 uv){
  vec2 p=(uv-.5)*vec2(uAspect,1.)+uDrift;
  float t=uTime*.012;
  vec2 q=p*1.15;
  vec2 w=vec2(fbm(q+vec2(0.,t)), fbm(q+vec2(5.2,1.3)-t));
  float n=fbm(q+1.7*w+vec2(t*.6,-t*.3));
  float n2=fbm(q*2.3-w*.9+9.1);
  float r0=length(p*vec2(.8,1.1));
  vec3 c=vec3(.0035,.0045,.010)+vec3(.010,.012,.030)*exp(-r0*1.6);
  float d=smoothstep(.44,1.02,n);
  vec3 neb=mix(vec3(.060,.080,.40), vec3(.30,.075,.46), smoothstep(.30,.85,n2));
  neb=mix(neb, vec3(.05,.20,.34), smoothstep(.62,.9,fbm(q*.7-4.))*.55);
  neb=mix(neb, vec3(.62,.30,.26), smoothstep(.70,1.05,n)*(.35+.65*uWarm));
  c+=neb*d*d*(.62+uLift);
  c*=mix(1.,.35,smoothstep(.50,.80,n2)*(1.-d));
  return c;
}`;
  kit.stars = (n = 1500, seed = 11) => {
    const r = rng(seed), pos = new Float32Array(n * 3), aux = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = -400 + r() * 2720; pos[i * 3 + 1] = -300 + r() * 1680; pos[i * 3 + 2] = 0;
      const big = r() < 0.04;
      aux[i * 4] = big ? 2.2 + r() * 2.2 : 0.7 + r() * 1.3;
      aux[i * 4 + 1] = r() * 6.28;
      aux[i * 4 + 2] = big ? 1.6 + r() * 2.5 : 0.15 + r() * 0.7;
      aux[i * 4 + 3] = 0.2 + r() * 0.8;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("aux", new T.BufferAttribute(aux, 4));
    const mat = new T.RawShaderMaterial({
      glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPpu: { value: 1 }, uShift: { value: new T.Vector2() }, uA: { value: 1 } },
      vertexShader: `precision highp float; in vec3 position; in vec4 aux; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uTime, uPpu; uniform vec2 uShift;
        out float vB; void main(){ vec2 p=position.xy+uShift*aux.w; float tw=.6+.4*sin(uTime*(1.2+aux.w*2.)+aux.y); vB=aux.z*tw;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.); gl_PointSize=max(1.,aux.x*uPpu*1.6); }`,
      fragmentShader: `precision highp float; in float vB; out vec4 o; uniform float uA; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d)*2.; float a=exp(-r*r*5.)+.6*exp(-r*r*40.); o=vec4(vec3(.82,.86,1.)*vB*a*uA,1.); }`,
    });
    const pts = new T.Points(geo, mat); pts.frustumCulled = false;
    return pts;
  };

  // QR 코드 패널 (흰 바탕, 조용한 여백 포함). src/qr.js의 Deck.qr에서 행렬을 읽는다
  kit.qr = (ctx, url, size = 300) => ctx.panel(size, size, { ppu: 2, draw: (c, w, h) => {
    const rows = (Deck.qr || {})[url];
    c.fillStyle = "#ffffff"; kit.rr(c, 0, 0, w, h, w * 0.06); c.fill();
    if (!rows) { c.fillStyle = "#c00"; c.font = `600 20px ${SANS}`; c.fillText("QR 없음", 20, 40); return; }
    const n = rows.length, q = w / (n + 8);
    c.fillStyle = "#0b0d14";
    rows.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x] === "1") c.fillRect(Math.floor((x + 4) * q), Math.floor((y + 4) * q), Math.ceil(q), Math.ceil(q)); });
  } });

  // 밤의 책상 조명: 위에서 내려오는 따뜻한 빛기둥 + 책상 위 빛 웅덩이 + 떠다니는 먼지
  kit.lamp = (ctx) => {
    const { T, g } = ctx;
    const pass = ctx.pass(`${Deck.glsl.noise}
uniform vec4 uView; uniform float uK, uCool;
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  vec3 c=vec3(.014,.011,.009);
  vec2 lp=vec2(960.,-160.), d=p-lp;
  float ang=abs(atan(d.x,d.y));
  float cone=1.-smoothstep(.34,.66,ang), fall=exp(-length(d)/1250.);
  vec3 lc=mix(vec3(1.,.72,.42), vec3(.6,.7,1.), uCool);
  c+=lc*cone*fall*.2*uK;
  c+=lc*exp(-length((p-vec2(960.,1010.))/vec2(760.,130.)))*.22*uK;
  for(int i=0;i<2;i++){
    float fi=float(i), sc=70.+50.*fi;
    vec2 gp=(p+vec2(uTime*(7.+5.*fi), -uTime*(4.+3.*fi)))/sc; vec2 id=floor(gp), f=fract(gp);
    vec3 h=hash32(id+fi*17.);
    float dd=length(f-.5-(h.xy-.5)*.7);
    float sp=(1.-smoothstep(0.,.035+.02*fi,dd))*step(.55,h.z)*(.5+.5*sin(uTime*(1.+h.x*2.)+h.y*30.));
    c+=lc*sp*cone*fall*1.4*uK;
  }
  c*=.9+.1*vnoise(p*.01+uTime*.05);
  o=vec4(c,1.);
}`, { uView: new T.Vector4(), uK: 1, uCool: 0 });
    return {
      draw(hdr, s, k = 1, cool = 0) {
        const vw = g.view;
        pass.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); pass.u.uTime.value = s.time; pass.u.uK.value = k; pass.u.uCool.value = cool;
        pass.render(hdr);
      },
    };
  };

  // 숫자에 천 단위 쉼표
  kit.num = (v) => Math.round(v).toLocaleString("ko-KR");
  // 0..1 진행도로 숫자 세기(처음엔 빠르게, 끝에서 천천히)
  kit.count = (to, p) => Math.round(to * (1 - Math.pow(1 - clamp(p), 3)));

  Deck.kit = kit;
})();
