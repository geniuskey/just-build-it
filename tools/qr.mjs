// QR 코드 행렬 만들기 (발표 화면에 그릴 용도). qrcode.react에 들어 있는 qrcodegen(Nayuki, MIT)을 잘라 와서 쓴다.
// node tools/qr.mjs [<주소> ...]  → src/qr.js 에 Deck.qr = { 주소: [행, ...] } ("1"=검은 칸)로 쓴다.
// 주소를 안 주면 발표에 쓰는 기본 주소들. 실시간 Q&A 방 주소를 바꾸면 이걸 다시 돌린다.
import { readFileSync, writeFileSync } from "node:fs";
const DEFAULT = ["https://live.euiyun.com", "https://vibe-coding.euiyun.com", "https://brag.euiyun.com"];
// 기본값: 옆 폴더 live 프로젝트의 node_modules. 다른 곳에 있으면 QRLIB=<경로>로 지정
const src = readFileSync(process.env.QRLIB || new URL("../../live/node_modules/qrcode.react/lib/index.js", import.meta.url), "utf8");
const lines = src.split("\n");
const a = lines.findIndex((l) => l.startsWith("var qrcodegen;"));
const b = lines.findIndex((l) => l.startsWith("var qrcodegen_default"));
const code = lines.slice(a, b).join("\n") + "\nreturn qrcodegen;";
const qrcodegen = new Function("__publicField", code)((o, k, v) => (o[k] = v));
const out = {};
const urls = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT;
for (const url of urls) {
  const q = qrcodegen.QrCode.encodeText(url, qrcodegen.QrCode.Ecc.MEDIUM);
  const rows = [];
  for (let y = 0; y < q.size; y++) { let r = ""; for (let x = 0; x < q.size; x++) r += q.getModule(x, y) ? "1" : "0"; rows.push(r); }
  out[url] = rows;
}
const file = new URL("../src/qr.js", import.meta.url);
writeFileSync(file, `// tools/qr.mjs가 만든 파일. 직접 고치지 말고 다시 만드세요.\nDeck.qr = ${JSON.stringify(out, null, 0)};\n`);
console.log("src/qr.js", Object.keys(out).join(", "));
