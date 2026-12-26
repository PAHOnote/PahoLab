// 새 버전을 공개 저장소에 올리기: node tools/publish.mjs <저장소를 받아 둔 폴더> <서명 열쇠.pem> [--push] "바뀐 점" "바뀐 점" …
// 저장소는 설치 zip 과 같은 모양(설치하기.bat, 먼저 읽어 주세요.txt, files/…)에 update.json(서명된 소식)을 더한 것입니다.
//   node tools/publish.mjs --check   올린 뒤 공개 주소에서 실제로 받아 확인
// 커밋을 두 번 합니다. 첫 번째는 프로그램, 두 번째는 첫 커밋을 가리키는 소식. 그래서 받는 쪽은 언제나 짝이 맞는 파일을 받습니다.
import fs from 'fs'; import os from 'os'; import path from 'path'; import crypto from 'crypto'; import { execFileSync } from 'child_process'; import { createRequire } from 'module'; import { ROOT, version, collect, scan } from './pack.mjs';
const stop = m => { console.error('올리지 않았습니다. ' + m); process.exit(1); }, args = process.argv.slice(2); if (args.includes('--check')) { await live(); process.exit(); }
const push = args.includes('--push'), [dir, pem, ...notes] = args.filter(x => x !== '--push'); if (!dir || !pem || !notes.length) stop('쓰는 법: node tools/publish.mjs <저장소 폴더> <열쇠.pem> [--push] "바뀐 점" …');
const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim(), { newer } = createRequire(import.meta.url)('../app/update.js'), src = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'source.json'), 'utf8')), v = version(), key = crypto.createPrivateKey(fs.readFileSync(pem));

// 1. 올려도 되는지
if (crypto.createPublicKey(key).export({ type: 'spki', format: 'der' }).toString('base64') !== src.key) stop('서명 열쇠가 app/source.json 의 공개 열쇠와 짝이 아닙니다. 친구들의 프로그램이 받지 않습니다.');
const remote = git('remote', 'get-url', 'origin'); if (src.repo && !remote.replace(/\.git$/, '').toLowerCase().endsWith('/' + src.repo.toLowerCase())) stop(`저장소가 다릅니다. source.json 은 ${src.repo}, 받아 둔 곳은 ${remote}`); if (git('status', '--porcelain')) stop('받아 둔 저장소에 올리지 않은 변경이 있습니다.');
const U = path.join(dir, 'update.json'), before = fs.existsSync(U) ? JSON.parse(JSON.parse(fs.readFileSync(U, 'utf8')).data) : null; if (before && !newer(v, before.version)) stop(`app/package.json 의 버전(${v})을 이미 올린 버전(${before.version})보다 크게 하세요.`);
const { files, list } = collect(), bad = scan([...files, ['바뀐 점.txt', Buffer.from(notes.join('\n'))]]); if (bad.length) stop('개인 정보로 보이는 것이 있습니다.\n' + bad.join('\n'));
const ps = fs.readFileSync(path.join(ROOT, 'app', 'setup.ps1'), 'utf8'), electron = /\$ver = '([\d.]+)'/.exec(ps)[1];

// 2. 프로그램 커밋
fs.rmSync(path.join(dir, 'files'), { recursive: true, force: true }); for (const [n, b] of files) { const f = path.join(dir, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); }
fs.writeFileSync(path.join(dir, '.gitattributes'), '* -text\n'); fs.writeFileSync(path.join(dir, 'README.md'), fs.readFileSync(path.join(ROOT, 'tools', 'share', 'README.md'), 'utf8').replaceAll('{{repo}}', src.repo));
git('add', '-A'); git('commit', '-q', '-m', `PahoLab ${v}`, '-m', notes.map(x => '- ' + x).join('\n')); const ref = git('rev-parse', 'HEAD');

// 3. 서명한 소식 커밋
const d = new Date(), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, data = JSON.stringify({ version: v, date, ref, electron, log: [{ version: v, date, notes }, ...(before?.log || [])].slice(0, 30), files: list }), sig = crypto.sign(null, Buffer.from(data, 'utf8'), key).toString('base64');
fs.writeFileSync(U, JSON.stringify({ data, sig })); git('add', 'update.json'); git('commit', '-q', '-m', `업데이트 소식 ${v}`); if (push) git('push', 'origin', 'HEAD');
console.log(`PahoLab ${v}: 파일 ${files.length}개, 프로그램 커밋 ${ref.slice(0, 7)}${push ? ', 올렸습니다' : '. 아직 올리지 않았습니다(--push)'}`);

/** 공개 주소에서 빈 폴더로 받아 보고, 이 폴더와 같은지 확인 */
async function live() {
  const updater = createRequire(import.meta.url)('../app/update.js'), src = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'source.json'), 'utf8')), T = fs.mkdtempSync(path.join(os.tmpdir(), 'paho-live-')), electron = /\$ver = '([\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'app', 'setup.ps1'), 'utf8'))[1], u = updater({ root: T, fetch, source: src, electron });
  try { const c = await u.check(), r = await u.apply(), { list } = collect(), other = Object.entries(list).filter(([p, h]) => { try { return updater.sha(fs.readFileSync(path.join(T, p))) !== h; } catch { return true; } }).map(([p]) => p); console.log(`공개 주소에서 PahoLab ${r.version}을 받아 파일 ${r.changed}개를 확인했습니다. 서명 맞음. ` + (other.length ? `이 폴더와 다른 파일 ${other.length}개: ${other.slice(0, 8).join(', ')}` : '이 폴더와 모두 같음') + `\n바뀐 점: ${c.next.log.map(x => x.version + ' ' + x.notes.join(' / ')).join('\n        ')}`); process.exitCode = other.length ? 1 : 0; }
  catch (e) { console.error('공개 주소 확인 실패: ' + e.message); process.exitCode = 1; } finally { fs.rmSync(T, { recursive: true, force: true }); }
}
