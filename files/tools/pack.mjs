// 다른 사람에게 보낼 설치 파일(zip) 만들기: node tools/pack.mjs [저장할 파일]
// 공부 기록(data), 실행기(runtime), 이 컴퓨터 주인의 것(CLAUDE.local.md, local)은 넣지 않습니다. 개인 정보로 보이는 글이 있으면 만들지 않고 멈춥니다.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const TAKE = ['app', 'modules', 'tools', 'CLAUDE.md', 'PahoLab 시작.bat'];
export const version = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'package.json'), 'utf8')).version, sha = b => crypto.createHash('sha256').update(b).digest('hex');

/** 보낼 파일 모두: [이름, 내용][]. app/files.json 에는 이 버전의 파일 목록이 들어가서, 업데이트할 때 무엇이 바뀌었는지 압니다 */
export function collect() {
  const files = [], walk = (abs, rel) => { if (fs.statSync(abs).isDirectory()) { for (const n of fs.readdirSync(abs).sort()) if (!/^(node_modules|\.git|\.DS_Store|Thumbs\.db|desktop\.ini)$|\.(new|tmp|bak)$/i.test(n)) walk(path.join(abs, n), rel + '/' + n); } else if (rel !== 'files/app/files.json') files.push([rel, fs.readFileSync(abs)]); };
  for (const n of ['설치하기.bat', '먼저 읽어 주세요.txt']) walk(path.join(ROOT, 'tools', 'share', n), n); for (const n of TAKE) walk(path.join(ROOT, n), 'files/' + n);
  const list = Object.fromEntries(files.filter(([n]) => n.startsWith('files/')).map(([n, b]) => [n.slice(6), sha(b)])); files.push(['files/app/files.json', Buffer.from(JSON.stringify({ version: version(), files: list }))]); return { files, list };
}
/** 개인 정보 찾기: 윈도우 계정이 든 경로, AI 키, 비밀 열쇠, 메일 주소, CLAUDE.local.md 의 '숨길 말' 줄에 적은 정규식 */
export function scan(files) {
  const local = path.join(ROOT, 'CLAUDE.local.md'), mine = fs.existsSync(local) ? (/^숨길 말:\s*(.+)$/m.exec(fs.readFileSync(local, 'utf8'))?.[1] || '').split(/\s+/).filter(Boolean).map(x => new RegExp(x.replace(/^\/|\/$/g, ''))) : [];
  const BAD = [/[A-Z]:\\+Users\\+(?![<(])[\w.-]+/i, /sk-ant-[\w-]{20,}/, /gsk_\w{20,}/, /AIza[\w-]{30,}/, /sk-(?:proj-)?\w{32,}/, /gh[pousr]_\w{30,}|github_pat_\w{30,}/, new RegExp('-----BEGIN [A-Z ]*PRIVATE' + ' KEY'), /[\w.+-]+@(?:gmail|naver|daum|kakao|hanmail|outlook)\.\w+/i, ...mine], found = [];
  const repo = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'source.json'), 'utf8')).repo; // 저장소 주소는 어차피 공개라 빼고 봅니다
  for (const [n, b] of files) { if (/(^|\/)(keys|settings|attempts|review|time|window|words|study)\.jsonl?$/i.test(n) || /\.pem$/i.test(n)) found.push(`${n}: 넣으면 안 되는 파일`); if (/\.(js|mjs|json|md|txt|bat|ps1|html|css)$/i.test(n)) { const t = b.toString('utf8').split(repo || '\0').join('(저장소)'); for (const r of BAD) { const m = r.exec(t); if (m) found.push(`${n}: ${t.slice(Math.max(0, m.index - 30), m.index + 50).replace(/\s+/g, ' ')}`); } } }
  return found;
}
/** zip 만들기 (한글 파일 이름은 UTF-8 표시를 붙입니다) */
export function zip(files, m = new Date()) {
  const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = b => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }, P = [], C = []; let at = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name, 'utf8'), z = zlib.deflateRawSync(data, { level: 9 }), small = z.length < data.length, body = small ? z : data, h = Buffer.alloc(26); h.writeUInt16LE(20, 0); h.writeUInt16LE(0x800, 2); h.writeUInt16LE(small ? 8 : 0, 4); h.writeUInt16LE(m.getHours() << 11 | m.getMinutes() << 5 | m.getSeconds() >> 1, 6); h.writeUInt16LE((m.getFullYear() - 1980) << 9 | (m.getMonth() + 1) << 5 | m.getDate(), 8); h.writeUInt32LE(crc(data), 10); h.writeUInt32LE(body.length, 14); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 22);
    const c = Buffer.alloc(14); c.writeUInt32LE(at, 10); P.push(Buffer.from('PK\x03\x04', 'latin1'), h, n, body); C.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), h, c, n); at += 30 + n.length + body.length;
  }
  const cd = Buffer.concat(C), e = Buffer.alloc(22); e.write('PK\x05\x06', 0, 'latin1'); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...P, cd, e]);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] || path.join(ROOT, 'PahoLab 설치.zip'), { files } = collect(), bad = scan(files); if (bad.length) { console.error('개인 정보로 보이는 것이 있어 만들지 않았습니다.\n' + bad.join('\n')); process.exit(1); }
  fs.writeFileSync(out, zip(files)); const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'source.json'), 'utf8')); console.log(`${out}\n파일 ${files.length}개, ${(fs.statSync(out).size / 2 ** 20).toFixed(1)}MB, PahoLab ${version()}, 개인 정보 없음, 업데이트 받는 곳: ${src.repo || '없음'}`);
}
