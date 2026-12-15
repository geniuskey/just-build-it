// src/index.html의 <link>/<script src>와 폰트 · 스크린샷을 모두 인라인해서 dist/index.html 한 파일로 만든다.
// 빌드할 때 src/build-info.js(이 발표 자체의 줄 수 · 셰이더 수 같은 숫자)도 새로 쓴다.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
const src = (p) => new URL("./src/" + p, import.meta.url);
const read = (p) => readFileSync(src(p), "utf8");

// ── 이 발표의 숫자 ──
const own = ["engine", "lib", "scenes"].flatMap((d) => readdirSync(src(d)).filter((f) => f.endsWith(".js")).map((f) => `${d}/${f}`)).concat(["audio.js", "data.js", "style.css"]);
const text = own.map(read).join("\n");
const info = {
  files: own.length,
  lines: text.split("\n").length,
  shaders: (text.match(/void main\s*\(/g) || []).length,
  scenes: readdirSync(src("scenes")).filter((f) => f.endsWith(".js")).length,
  shots: existsSync(src("shots")) ? readdirSync(src("shots")).filter((f) => f.endsWith(".jpg")).length : 0,
  built: new Date().toLocaleDateString("sv-SE"),
};
writeFileSync(src("build-info.js"), `// build.mjs가 만든 파일 (이 발표 자체의 숫자). 직접 고치지 마세요.\nDeck.build = ${JSON.stringify(info)};\n`);

let html = read("index.html");
const css = read("style.css").replace(/url\("(fonts\/[^"]+\.woff2)"\)/g, (_, p) => `url(data:font/woff2;base64,${readFileSync(src(p)).toString("base64")})`);
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`);
// 파비콘도 인라인 (파일 하나만 옮겨도 탭 아이콘이 보이게)
html = html.replace('href="favicon.svg"', () => `href="data:image/svg+xml;base64,${readFileSync(src("favicon.svg")).toString("base64")}"`);
// 스크린샷: window.__SHOTS = { id: data URL }
const shots = existsSync(src("shots")) ? Object.fromEntries(readdirSync(src("shots")).filter((f) => f.endsWith(".jpg")).map((f) => [f.slice(0, -4), `data:image/jpeg;base64,${readFileSync(src("shots/" + f)).toString("base64")}`])) : {};
html = html.replace('<script src="data.js"></script>', () => `<script>window.__SHOTS = ${JSON.stringify(shots)};</script>\n<script src="data.js"></script>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, p) => `<script>\n${read(p).replaceAll("</script", "<\\/script")}</script>`);
// node build.mjs --out <경로>  : 다른 곳에 빌드 (여러 사람이 동시에 시험할 때)
const oi = process.argv.indexOf("--out");
const out = oi > 0 ? process.argv[oi + 1] : new URL("./dist/index.html", import.meta.url);
if (oi < 0) mkdirSync(new URL("./dist/", import.meta.url), { recursive: true });
writeFileSync(out, html);
// iOS 홈 화면 아이콘은 data URL을 못 읽어서 파일로 따로 둔다
if (oi < 0) copyFileSync(src("apple-touch-icon.png"), new URL("./dist/apple-touch-icon.png", import.meta.url));
console.log(`${oi > 0 ? out : "dist/index.html"} ${(html.length / 1e6).toFixed(2)} MB · 코드 ${info.lines}줄 · 셰이더 ${info.shaders}개 · 장면 파일 ${info.scenes}개 · 스크린샷 ${Object.keys(shots).length}장`);
