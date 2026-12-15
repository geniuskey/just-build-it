# 바이브 코딩, 어디까지 해봤니?

1시간 발표용 덱. 이 덱도 바이브 코딩으로 만들었습니다. HTML 한 장 + WebGL2(three.js)로 된 덱이고, 장면 하나가 움직이는 그림 한 장입니다.
처음엔 평범한 사내 발표 자료처럼 시작하다가, 해 질 녘에 출발해 밤새 산을 올라 해 뜰 때 정상에 닿는 이야기로 바뀝니다.

## 보기

- **온라인**: https://pages.euiyun.com/just-build-it/ — `main`에 올리면 GitHub Actions가 `node build.mjs`로 빌드해서 GitHub Pages에 배포합니다(`.github/workflows/pages.yml`).
- **발표할 때**: `dist/index.html`을 Chrome에서 엽니다. 글꼴 · 스크린샷 · 코드가 전부 한 파일에 들어 있어서 인터넷 없이 돌아갑니다.
- **고칠 때**: `src/`를 정적 서버로 띄웁니다. 예: `cd src && python3 -m http.server 8931` 후 `http://127.0.0.1:8931/`
  - `#/장면/비트` 주소로 바로 이동합니다(1부터 셉니다). 예: `#/9/2`
  - `?quick`: 주소에 있는 장면만 먼저 컴파일합니다(빨리 열림). `?q=0.7`: 렌더 품질 고정.

## 조작

| 키 | 동작 |
|---|---|
| → ↓ Space Enter PageDown | 다음 비트 |
| ← ↑ Backspace PageUp | 이전 비트 |
| Home / End | 처음 / 끝 |
| N | 발표자 노트 (화면 안) |
| W | 발표자 창 (노트 · 다음 장면 · 경과 시간) |
| O / Esc | 전체 보기 |
| F | 전체 화면 |
| M / B | 소리 끄기 / 배경음악 |
| P | 진행 표시 켜고 끄기 |
| A | 자동 진행 |
| . | 화면 검게 |
| ? / H | 도움말 |

## 흐름 (24장면)

| # | 장면 | 내용 |
|---|---|---|
| 1 | boring | 평범한 사내 발표 자료 3장 → "너무 지루해…" 프롬프트 → 글자가 입자로 흩어져 제목이 됨 |
| 2 | hands | 손 들기 6문항 → 점들이 산 모양으로 쌓임 |
| 3 | map | 오늘의 등산로: 베이스캠프 → 7캠프 → 정상 |
| 4–17 | map1–7, c1–c7 | 캠프마다 지도(챙길 것) + 작품 장면 |
| | c1 내 일 줄이기 | 책상 위 포스트잇 → 뒤집히면 도구 |
| | c2 링크 하나 | 반사되는 쇼룸의 카드 링 |
| | c3 세상에 공개 | euiyun.com에서 터져 나오는 사이트 구 · 84권 / 25,422장 / 229곳 |
| | c4 진짜 서비스 | 사람들 → 서비스로 모이는 빛 · 실시간 Q&A QR |
| | c5 혼자 도는 시스템 | 밤새 일하는 에이전트 터미널 6개 · 23:00 → 07:00 |
| | c6 내 전문 분야 | 웨이퍼 테스트 맵 · 다이에서 올라가는 빛기둥 |
| | c7 나누기 | 동트기 전 풍등 · "내가 올라온 길이, 누군가의 길이 됩니다" |
| 18 | numbers | 스크린샷 48장 벽 · 70 / 4,816 / 30 · 월별 커밋 막대 |
| 19 | city | 요일 × 시간 커밋 도시 · 83%가 퇴근 후와 주말 · 밤 11시 |
| 20 | why | 이유 세 가지 → "재미있으니까요." |
| 21 | yours | 흔한 불편 포스트잇 8장 → 도장 → 빈 포스트잇 3장 |
| 22 | summit | 해돋이 · "정상은 없었습니다" · "여러분의 베이스캠프는, 오늘 밤입니다" |
| 23 | made | 이 덱을 만든 첫 프롬프트 · 이 덱의 숫자 · 지나온 장면 필름 |
| 24 | end | "오늘 밤, 하나만 만들어 보세요" · QR 두 개 · 감사합니다 · 출처 |

## 발표 전에 채울 것

발표자 노트(N)에서 `( … )` 괄호 안은 **직접 겪은 이야기로 채울 자리**입니다. 지어내지 않으려고 비워 두었습니다.
예: KRenamer를 실제로 쓴 이야기, 처음 남이 써 줬을 때, 학교 앞 공사 자료집을 만든 사연, 이 덱을 만드는 데 걸린 시간.

- 19 city의 "평일 낮 11%" 구역은 지워도 흐름이 깨지지 않습니다. 회사에서 발표할 때 부담되면 `src/scenes/12-city.js`의 `zoneL`과 둘째 비트 노트를 고치면 됩니다.
- 실시간 Q&A를 특정 방으로 받으려면 `node tools/qr.mjs https://live.euiyun.com/room/<방> https://vibe-coding.euiyun.com`으로 QR을 다시 만들고, `07-c4-service.js`와 `17-end.js`의 주소를 같은 값으로 바꿉니다.

## 파일

```
build.mjs            src → dist/index.html 한 파일로 (글꼴 · 스크린샷 · 스크립트 인라인, src/build-info.js 생성)
tools/qr.mjs         QR 행렬 → src/qr.js
src/favicon.svg      탭 아이콘 (빌드 때 인라인) · apple-touch-icon.png은 같은 그림의 iOS 홈 화면용 180px
src/engine/          덱 엔진 (boring-slide/vibe에서 가져옴: 비트 시계 · 글자 · 도형 · 패널 · 전환 · 후처리)
src/audio.js         효과음 · 배경음악 (전부 Web Audio로 합성)
src/data.js          작품 56개 · 커밋 통계 · 캠프
src/lib/kit.js       카드(브라우저 틀 + 스크린샷/목업) · 카드 재질 · 별 · 성운 · QR · 책상 조명
src/lib/mountain.js  산 · 하늘(해 질 녘 → 밤 → 오로라 → 해돋이) · 등산로
src/scenes/          장면 17개 파일 (03-map.js가 캠프 지도 7장을 만든다)
src/shots/           사이트 스크린샷 48장 (1120px JPEG)
shots/raw/           원본 PNG (용량이 커서 git에는 안 올림)
dist/                빌드 결과 (git에는 안 올림 — node build.mjs로 만든다)
```

## 숫자 다시 만들기

- **커밋 통계** (`src/data.js`의 `stats`): 내 저장소 72개의 `git log --all`에서 커밋 해시로 중복을 지우고,
  남의 커밋 · 봇 · 포크(github-readme-stats)는 뺐습니다. 요일 × 시간 격자는 커밋 시각(로컬 시간) 기준, 월요일이 0입니다.
  AI 에이전트가 자기 이름(noreply@anthropic.com)으로 남긴 커밋 277개는 포함입니다.
- **스크린샷**: 1600×1000으로 찍어 `shots/raw/`에 두고 `sips -s format jpeg -s formatOptions 64 -Z 1120`으로 줄여 `src/shots/<id>.jpg`.
  스크린샷이 없는 작품은 `kit.js`의 목업(MOCK)이나 그라데이션 표지로 그립니다.
- **빌드**: `node build.mjs` → `dist/index.html` (약 9 MB).

## 출처

- 형식 영감: ‘The Last Boring Slide’ (claude.ai 공개 아티팩트)
- 글꼴: Pretendard, Geist Mono — SIL Open Font License 1.1 (`licenses/`)
- three.js — MIT (`licenses/`)
- QR 인코더: qrcodegen (Project Nayuki, MIT) — qrcode.react에 들어 있는 것을 `tools/qr.mjs`에서 불러 씀
