// 발표에 쓰는 사실 자료: 프로젝트 목록과 커밋 통계.
// 숫자는 2026-12-14에 ~/git/geniuskey 아래 저장소들의 git 기록에서 뽑았다(포크·중복 저장소와 봇·다른 사람 커밋은 뺐다).
// 발표 전에 숫자를 새로 뽑으려면 README의 "숫자 다시 뽑기"를 따른다.
(() => {
  // shot: src/shots/<id>.jpg (실제 사이트 화면, 1600×1000을 줄인 것). 없으면 카드를 그림으로 대신 그린다.
  // host: 카드 주소창에 보이는 주소. line: 한 줄 설명. pain: 이걸 만들게 된 불편함.
  const P = {
    krenamer:   { name: "KRenamer", host: "pages.euiyun.com/krenamer", line: "파일 이름 한꺼번에 바꾸기", pain: "파일 수백 개 이름을 하나씩 고치기", camp: 1, shot: 1, first: "2025-08" },
    xlwings:    { name: "엑셀 MCP", host: "pypi.org/project/mcp-server-xlwings", line: "DRM 걸린 엑셀도 AI가 직접 다룬다", pain: "보안 걸린 엑셀은 AI가 못 읽는다", camp: 1, first: "2026-02" },
    devbrief:   { name: "DevBrief", host: "사내 GHES", line: "커밋·PR을 업무 단위로 묶은 주간보고", pain: "금요일 오후의 주간보고", camp: 1, first: "2026-10" },
    meetings:   { name: "서기", host: "로컬 · Mac Studio", line: "회의 실시간 전사 · 화자 구분 · 회의록", pain: "회의록 정리", camp: 1, first: "2026-12" },
    jot:        { name: "일단적어", host: "Windows 앱", line: "단축키 하나로 뜨는 메모", pain: "메모하려다 까먹기", camp: 1, first: "2026-12" },
    folderai:   { name: "FolderAI", host: "pages.euiyun.com/folderai", line: "용량 한눈에 · 파일은 말로 찾는 탐색기", pain: "C 드라이브가 꽉 찼다", camp: 1, shot: 1, first: "2026-11" },
    agentguard: { name: "AgentGuard", host: "pages.euiyun.com/AgentGuard", line: "AI 에이전트 권한을 화면에서 설정", pain: "settings.json이 무섭다", camp: 1, shot: 1, first: "2026-07" },
    dashwall:   { name: "DashWall", host: "pages.euiyun.com/dashwall", line: "바탕화면이 대시보드가 된다", pain: "창을 열어야 보이는 숫자들", camp: 1, shot: 1, first: "2026-12" },

    lottery:    { name: "추첨 게임", host: "pages.euiyun.com/lottery", line: "송년회 경품 추첨 게임 20종", pain: "송년회 추첨을 엑셀 RAND()로", camp: 2, shot: 1, first: "2025-12" },
    arcade:     { name: "아케이드", host: "pages.euiyun.com/arcade", line: "브라우저 미니게임 22종", pain: "아이와 할 게임", camp: 2, shot: 1, first: "2025-12" },
    clock:      { name: "시계", host: "clock.euiyun.com", line: "서버 시간에 맞춘 정확한 시계", pain: "내 PC 시계는 몇 초 틀린다", camp: 2, shot: 1, first: "2026-11" },
    calendar:   { name: "캘린더", host: "calendar.euiyun.com", line: "로그인 없이 내 맘대로 꾸미는 달력", pain: "", camp: 2, shot: 1, first: "2026-12" },
    word:       { name: "WORD.", host: "word.euiyun.com", line: "단어 임베딩으로 푸는 오늘의 단어", pain: "", camp: 2, shot: 1, first: "2026-11" },
    tools:      { name: "도구 모음", host: "tools.euiyun.com", line: "작지만 끝까지 만든 웹 도구들", pain: "", camp: 2, shot: 1, first: "2026-11" },
    slow:       { name: "SLOW", host: "slow.euiyun.com", line: "켜 두는 '멍' 화면", pain: "", camp: 2, shot: 1, first: "2026-12" },
    scenes:     { name: "풍경", host: "scenes.euiyun.com", line: "켜 두는 풍경 모음", pain: "", camp: 2, shot: 1, first: "2026-12" },

    home:       { name: "euiyun.com", host: "euiyun.com", line: "모든 것의 시작, 개인 랩 사이트", camp: 3, shot: 1, first: "2026-02" },
    pages:      { name: "pages", host: "pages.euiyun.com", line: "프로젝트 소개 페이지 허브", camp: 3, shot: 1, first: "2026-02" },
    books:      { name: "Books", host: "books.euiyun.com", line: "인터랙티브 웹 교과서 84권의 서가", camp: 3, shot: 1, first: "2026-10" },
    aibook:     { name: "AI 교과서", host: "computing.euiyun.com/ai", line: "브라우저에서 언어 모델까지 직접 학습", camp: 3, shot: 1, first: "2026-10" },
    concepts:   { name: "개념도감", host: "concepts.euiyun.com", line: "검색하고 직접 움직여 이해하는 개념", camp: 3, shot: 1, first: "2026-12" },
    elements:   { name: "원소 도감", host: "elements.euiyun.com", line: "118개 원소를 만나고 섞고 모은다", camp: 3, shot: 1, first: "2026-11" },
    physics:    { name: "물리 실험실", host: "physics.euiyun.com", line: "예측하고, 재고, 이론과 비교한다", camp: 3, shot: 1, first: "2026-11" },
    stats:      { name: "통계", host: "stats.euiyun.com", line: "공공통계로 229개 시군구의 2045년", camp: 3, shot: 1, first: "2026-11" },
    aiera:      { name: "AI 전시관", host: "aiera.euiyun.com", line: "AI의 역사 · 인물 · 원리", camp: 3, shot: 1, first: "2026-12" },
    gallery:    { name: "갤러리", host: "gallery.euiyun.com", line: "수학으로 그린 생성 예술 60점", camp: 3, shot: 1, first: "2026-11" },
    space:      { name: "천문관", host: "space.euiyun.com", line: "실제 관측값으로 검증한 플라네타리움", camp: 3, shot: 1, first: "2026-11" },
    voice:      { name: "숨", host: "voice.euiyun.com", line: "성대와 입을 물리로 계산하는 음성 합성", camp: 3, shot: 1, first: "2026-12" },
    irasutoya:  { name: "이라스토야 검색", host: "irasutoya.euiyun.com", line: "일러스트 25,422장을 한국어로 검색", pain: "일본어로만 찾을 수 있던 그림", camp: 3, shot: 1, first: "2026-10" },
    rooms:      { name: "ROOMS", host: "rooms.euiyun.com", line: "방 14개짜리 1인칭 중력 퍼즐", camp: 3, shot: 1, first: "2026-11" },
    news:       { name: "news", host: "news.euiyun.com", line: "1인 개발자의 운영 기록 기사", camp: 3, shot: 1, first: "2026-12" },
    screensavers: { name: "화면보호기", host: "pages.euiyun.com/screensavers", line: "갤러리 작품 60점을 윈도우 화면보호기로", camp: 3, shot: 1, first: "2026-12" },

    live:       { name: "Live Q&A", host: "live.euiyun.com", line: "가입 없는 실시간 세미나 질문 · 업보트", pain: "발표 끝나고 '질문 있으세요?' … 침묵", camp: 4, shot: 1, first: "2026-06" },
    gather:     { name: "취합", host: "gather.euiyun.com", line: "단톡방 번호 매기기를 링크 하나로", pain: "'28. 홍길동 아아 1' 복사해서 고쳐 붙이기", camp: 4, shot: 1, first: "2026-12" },
    coppong:    { name: "콧퐁", host: "coppong.com", line: "링크 하나로 단체 커피 주문 취합", pain: "커피 주문 받다가 회의 시작", camp: 4, shot: 1, first: "2026-01" },
    office:     { name: "office", host: "office.euiyun.com", line: "설치 · 업로드 없이 Word · 한글 · 엑셀 · PDF", pain: "한글 파일 하나 열려고 설치", camp: 4, shot: 1, first: "2026-11" },
    brag:       { name: "BRAG", host: "brag.euiyun.com", line: "천하제일 바이브 코딩 자랑대회", camp: 4, shot: 1, first: "2026-11" },
    whiteboard: { name: "화이트보드", host: "whiteboard.euiyun.com", line: "링크로 들어와 같이 그리는 조별과제 보드", camp: 4, shot: 1, first: "2026-12" },
    glossary:   { name: "Glossary", host: "pages.euiyun.com/glossary", line: "조직 용어를 한 사전에 · 사내 로그인 연동", pain: "약어 하나 물어보려고 세 사람", camp: 4, shot: 1, first: "2026-08" },

    trofeo:     { name: "trofeo-lcd", host: "pages.euiyun.com/trofeo-lcd", line: "책상 위 LCD에 PC 상태와 AI 사용량", camp: 5, shot: 1, first: "2026-11" },
    herdrtycoon:{ name: "herdr 타이쿤", host: "pages.euiyun.com/herdr-tycoon", line: "코딩 에이전트 여러 명을 놀리지 않는 게임", camp: 5, shot: 1, first: "2026-11" },
    operations: { name: "운영 대시보드", host: "Mac Studio · 내 전용", line: "전 서비스 가동률 · 배포 · 비용 · 휴대폰 알림", camp: 5, first: "2026-11" },
    optional:   { name: "옵션인간 · 김씨네", host: "영상 제작 파이프라인", line: "AI가 대본 · 그림 · 목소리를 만드는 시트콤", camp: 5, first: "2026-10" },
    heyalex:    { name: "HeyAlex", host: "Mac Studio · 오프라인", line: "인터넷 없이 도는 영어회화 코치", camp: 5, first: "2026-09" },

    icstudio:   { name: "IC Studio", host: "pages.euiyun.com/ic-studio", line: "회로도 · 시뮬레이션 · 레이아웃 IC 설계 툴", camp: 6, shot: 1, first: "2026-11" },
    memorybook: { name: "메모리 교과서", host: "semi.euiyun.com/memory", line: "시뮬레이터 90개로 배우는 메모리 반도체", camp: 6, shot: 1, first: "2026-10" },
    sensorbook: { name: "이미지센서 교과서", host: "semi.euiyun.com/sensor", line: "광자 하나에서 사진 한 장까지", camp: 6, shot: 1, first: "2026-10" },
    klayout:    { name: "KLayout MCP", host: "pages.euiyun.com/klayout-draw-mcp", line: "AI가 GDS 레이아웃을 직접 그린다", camp: 6, shot: 1, first: "2026-06" },
    aiready:    { name: "AI-Ready Data", host: "pages.euiyun.com/AI-Ready-Data", line: "AI가 읽을 수 있게 조직의 데이터 정돈하기", camp: 6, shot: 1, first: "2026-07" },
    worktwin:   { name: "WorkTwin", host: "pages.euiyun.com/WorkTwin", line: "보고 전에 AI 동료가 먼저 리뷰", camp: 6, shot: 1, first: "2026-07" },
    bpmn:       { name: "BPMN Flow", host: "pages.euiyun.com/bpmn-flow", line: "업무 프로세스 편집기 · 분석기", camp: 6, shot: 1, first: "2026-11" },
    compass:    { name: "COMPASS", host: "github.com/geniuskey/compass", line: "이미지센서 픽셀을 여러 전자기 솔버로 시뮬레이션", camp: 6, first: "2026-02" },

    vibe:       { name: "바이브 코딩 세미나", host: "vibe-coding.euiyun.com", line: "입문부터 8시간 워크숍까지 덱 20개", camp: 7, shot: 1, first: "2026-07" },
    koskills:   { name: "ko-skills", host: "ko-skills.pages.dev", line: "AI 에이전트 스킬을 모아 한국어로", camp: 7, shot: 1, first: "2026-01" },
    privacy:    { name: "개인정보 가이드", host: "pages.euiyun.com/privacy-guide", line: "개발자를 위한 개인정보보호법 실무", camp: 7, shot: 1, first: "2026-10" },
    sohwa:      { name: "학부모 자료집", host: "pages.euiyun.com/sohwa-stopping", line: "아이들 통학로 안전을 지키기 위한 자료집", camp: 7, shot: 1, first: "2026-07" },
  };
  for (const id in P) P[id].id = id;

  // 커밋 통계: 요일(월=0) × 시간(0~23) 커밋 수, 월별 커밋 수
  const stats = {
    total: 4816, repos: 72, activeDays: 254, projects: 70, domains: 30,
    first: "2025-08-01", last: "2026-12-14",
    afterHours: 3991,          // 평일 19시~다음 날 6시 + 주말 전체
    officeHours: 538,          // 평일 9~18시
    peakDay: ["2026-12-13", 227],
    grid: [
      [44, 14, 6, 23, 9, 1, 15, 13, 13, 13, 14, 10, 21, 18, 19, 8, 7, 6, 0, 17, 47, 61, 82, 76],
      [61, 13, 0, 1, 3, 6, 31, 4, 5, 6, 4, 4, 10, 4, 5, 5, 3, 4, 4, 11, 30, 62, 80, 81],
      [87, 59, 8, 3, 2, 3, 17, 11, 4, 10, 7, 18, 10, 10, 12, 2, 7, 4, 13, 9, 36, 97, 88, 93],
      [98, 45, 4, 0, 4, 7, 32, 22, 24, 14, 12, 12, 10, 14, 12, 7, 16, 20, 20, 18, 34, 57, 80, 88],
      [101, 54, 3, 1, 4, 2, 30, 13, 15, 18, 16, 39, 24, 15, 16, 21, 19, 12, 1, 5, 28, 52, 63, 78],
      [71, 42, 6, 1, 1, 1, 2, 6, 12, 15, 20, 52, 55, 38, 55, 56, 54, 53, 32, 33, 50, 86, 75, 74],
      [69, 53, 6, 7, 14, 19, 12, 3, 12, 73, 60, 57, 49, 55, 46, 33, 42, 54, 41, 38, 47, 67, 80, 125],
    ],
    months: [["2025-08", 36], ["2025-09", 0], ["2025-10", 0], ["2025-11", 0], ["2025-12", 82], ["2026-01", 760], ["2026-02", 276], ["2026-03", 41], ["2026-04", 8],
      ["2026-05", 127], ["2026-06", 145], ["2026-07", 317], ["2026-08", 164], ["2026-09", 201], ["2026-10", 406], ["2026-11", 1258], ["2026-12", 995]],
  };

  // 등산로의 캠프. x: 산 단면에서의 가로 위치(0..1)
  // phase: 이 캠프에 도착했을 때의 하늘(0 해질녘 → 8 일출). gear: 이 캠프까지 오는 데 필요한 것
  const camps = [
    { key: "베이스캠프", title: "물어보기", sub: "질문하고, 받은 코드를 붙여 넣는다", x: 0.05, phase: 0.85,
      gear: ["브라우저 하나", "ChatGPT · Claude 계정"] },
    { key: "1캠프", title: "내 일 줄이기", sub: "내 컴퓨터에서 도는 도구", x: 0.155, phase: 1.5,
      gear: ["코딩 에이전트 (Claude Code · Codex)", "터미널 창 하나 — 겁낼 필요 없음", "'이거 귀찮은데' 하는 마음"] },
    { key: "2캠프", title: "링크 하나", sub: "웹페이지 한 장으로 나눠 쓴다", x: 0.255, phase: 2.4,
      gear: ["HTML 파일 한 장", "GitHub Pages — 무료", "카톡에 붙일 주소 하나"] },
    { key: "3캠프", title: "세상에 공개", sub: "도메인 · 배포 · 검색", x: 0.355, phase: 3.3,
      gear: ["도메인 — 1년에 커피 몇 잔 값", "Cloudflare · GitHub", "검색 등록 (사이트맵)"] },
    { key: "4캠프", title: "진짜 서비스", sub: "데이터 · 로그인 · 실시간", x: 0.455, phase: 4.4,
      gear: ["데이터베이스 (D1 · Supabase)", "로그인 · 권한", "남의 데이터를 맡는다는 책임감"] },
    { key: "5캠프", title: "혼자 도는 시스템", sub: "에이전트 · 자동화 · 운영", x: 0.56, phase: 5.5,
      gear: ["예약 실행 · MCP 연결", "여러 에이전트를 동시에", "늘 켜져 있는 컴퓨터 한 대"] },
    { key: "6캠프", title: "내 전문 분야", sub: "본업의 깊이 × AI", x: 0.665, phase: 6.45,
      gear: ["여러분이 이미 가진 것: 전문 지식", "AI가 모르는 현장의 문제", "틀린 걸 알아보는 눈"] },
    { key: "7캠프", title: "나누기", sub: "가르치고 돕는다", x: 0.77, phase: 7.2,
      gear: ["내가 아는 것", "남이 쓸 수 있게 하는 정성", "자랑할 용기"] },
    { key: "정상", title: "?", sub: "", x: 0.905, phase: 8 },
  ];

  window.Deck = window.Deck || {};
  Deck.data = { P, stats, camps };
})();
