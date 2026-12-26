// 새 버전 확인과 적용. 화면도 Electron도 쓰지 않아서 따로 시험할 수 있습니다 (tools/calc/update.mjs).
// 공개 저장소의 update.json 에 버전, 커밋(ref), 파일마다의 SHA-256, 바뀐 점이 있고 Ed25519 로 서명돼 있습니다.
// 서명이 app/source.json 의 열쇠와 맞고 모든 파일이 목록과 같을 때만 바꿉니다. data 와 runtime 은 건드리지 않습니다.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), wait = ms => new Promise(r => setTimeout(r, ms));
/** 바꿔도 되는 자리의 파일인지 */
const okPath = p => typeof p === 'string' && !/[\\:*?"<>|\x00-\x1f]/.test(p) && p.split('/').every(x => x && !/^\.+$|[. ]$/.test(x)) && (['CLAUDE.md', 'PahoLab 시작.bat'].includes(p) || /^(app|modules|tools)\//.test(p)) && p !== 'app/files.json';
const newer = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0); return false; };
/** zip 풀기: 이름 → 내용 */
function unzip(b, max = 2e8) {
  let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) throw new Error('받은 압축 파일이 깨졌어요.'); const out = new Map(); let p = b.readUInt32LE(e + 16), total = 0;
  for (let i = b.readUInt16LE(e + 10); i > 0; i--) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error('받은 압축 파일이 깨졌어요.'); const how = b.readUInt16LE(p + 10), size = b.readUInt32LE(p + 20), full = b.readUInt32LE(p + 24), n = b.readUInt16LE(p + 28), at = b.readUInt32LE(p + 42), name = b.toString('utf8', p + 46, p + 46 + n); p += 46 + n + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32); if (name.endsWith('/')) continue; if ((total += full) > max) throw new Error('받은 파일이 너무 커요.');
    const s = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28), z = b.subarray(s, s + size); out.set(name, how === 8 ? zlib.inflateRawSync(z, { maxOutputLength: full + 1 }) : Buffer.from(z));
  }
  return out;
}

/** root: PahoLab 폴더, source: {repo:'주인/저장소', key:'공개 열쇠'}, base: 시험할 때만 쓰는 가짜 저장소 주소 */
module.exports = function updater({ root, fetch, source = {}, electron, base = '' }) {
  const URLS = base ? { refs: `${base}/refs`, info: r => `${base}/raw/${r}/update.json`, zip: r => `${base}/zip/${r}`, setup: `${base}/zip/main` } : { refs: `https://github.com/${source.repo}.git/info/refs?service=git-upload-pack`, info: r => `https://raw.githubusercontent.com/${source.repo}/${r}/update.json`, zip: r => `https://codeload.github.com/${source.repo}/zip/${r}`, setup: `https://github.com/${source.repo}/archive/refs/heads/main.zip` };
  const at = p => path.join(root, ...p.split('/')), read = p => { try { return fs.readFileSync(at(p)); } catch { return null; } }, json = (p, d) => { try { return JSON.parse(read(p)); } catch { return d; } }, version = () => json('app/package.json', {})?.version || '0.0.0'; let found = null, busy = false;
  async function get(url, max, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw Object.assign(new Error(r.status === 404 ? '새 버전 소식을 찾지 못했어요.' : `깃허브가 답하지 않았어요. (${r.status})`), { mine: 1 }); const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw Object.assign(new Error('받은 파일이 너무 커요.'), { mine: 1 }); return b; }
    catch (e) { throw e.mine ? e : new Error('인터넷에 연결되지 않아서 확인하지 못했어요.'); } finally { clearTimeout(t); }
  }
  /** 새 버전이 있는지. next 가 null 이면 지금이 가장 새로운 버전 */
  async function check() {
    const cur = version(); if (!source.repo || !source.key) return { off: true, cur }; // 가지 이름(main)으로 물으면 깃허브가 5분쯤 묵은 답을 줍니다. 그래서 지금 커밋이 무엇인지 먼저 묻고 그 커밋의 소식을 받습니다
    let ref = 'main', b, box; try { ref = /([0-9a-f]{40}) refs\/heads\/main\b/.exec((await get(URLS.refs, 5e6, 10000)).toString('latin1'))?.[1] || ref; } catch {}
    try { b = await get(URLS.info(ref), 5e6, 15000); } catch (e) { if (ref === 'main') throw e; b = await get(URLS.info('main'), 5e6, 15000); } try { box = JSON.parse(b.toString('utf8')); } catch { throw new Error('새 버전 소식을 읽지 못했어요.'); }
    const key = crypto.createPublicKey({ key: Buffer.from(source.key, 'base64'), format: 'der', type: 'spki' }); if (typeof box.data !== 'string' || !crypto.verify(null, Buffer.from(box.data, 'utf8'), key, Buffer.from(String(box.sig), 'base64'))) throw new Error('서명이 맞지 않는 업데이트라서 받지 않았어요. 프로그램을 보내 준 사람에게 알려 주세요.');
    const d = JSON.parse(box.data); if (!/^\d+\.\d+\.\d+$/.test(d.version) || !/^[0-9a-f]{40}$/.test(d.ref) || !d.files || !Object.keys(d.files).length) throw new Error('새 버전 소식을 읽지 못했어요.'); found = newer(d.version, cur) ? d : null;
    return { cur, next: found && { version: d.version, date: d.date, log: (d.log || []).filter(x => newer(x.version, cur)), install: d.electron !== electron ? URLS.setup : '' } };
  }
  /** 받아서 바꾸기. 하나라도 틀리면 아무것도 바꾸지 않고, 바꾸다 막히면 처음대로 되돌립니다 */
  async function apply() {
    if (busy) throw new Error('이미 바꾸고 있어요.'); const d = found; if (!d) throw new Error('먼저 새 버전이 있는지 확인해 주세요.'); if (d.electron !== electron) throw new Error('이번 버전은 새로 설치해야 해요.'); busy = true;
    try {
      const Z = unzip(await get(URLS.zip(d.ref), 1e8, 300000)), top = [...Z.keys()][0].split('/')[0] + '/files/', old = json('app/files.json', {})?.files || {}, cur = version(), plan = [], kept = [];
      for (const [p, want] of Object.entries(d.files)) { if (!okPath(p)) throw new Error('바꾸면 안 되는 자리의 파일이 들어 있어요: ' + p); const b = Z.get(top + p); if (!b || sha(b) !== want) throw new Error('받은 파일이 목록과 달라서 바꾸지 않았어요: ' + p); const c = read(p), h = c && sha(c); if (h === want) continue; if (c && old[p] === want) { kept.push(p); continue; } plan.push({ p, b, c, mine: !!(c && old[p] && h !== old[p]) }); } // 이번에 안 바뀐 파일을 사용자가 고쳐 두었으면 그대로 둡니다
      for (const p of Object.keys(old)) if (!(p in d.files) && okPath(p)) { const c = read(p); if (c && sha(c) === old[p]) plan.push({ p, b: null, c }); }
      const T = new Date(), two = n => String(n).padStart(2, '0'), keep = path.join(root, '이전 버전', `${cur} (${T.getFullYear()}-${two(T.getMonth() + 1)}-${two(T.getDate())} ${two(T.getHours())}${two(T.getMinutes())}${two(T.getSeconds())})`);
      try { for (const x of plan) if (x.c) { const f = path.join(keep, ...x.p.split('/')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, x.c); } } catch (e) { throw new Error(`지금 버전을 보관하지 못해서 바꾸지 않았어요. (${e.code || e.message})`); }
      const put = async (p, b) => { const f = at(p); if (!b) { fs.rmSync(f, { force: true }); try { fs.rmdirSync(path.dirname(f)); } catch {} return; } fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.new', b); for (let i = 0; ; i++) try { fs.renameSync(f + '.new', f); return; } catch (e) { if (i >= 8) { fs.rmSync(f + '.new', { force: true }); throw e; } await wait(120); } }, done = [];
      // 버전이 적힌 파일은 맨 마지막에 바꿉니다. 중간에 꺼져도 다음에 켤 때 다시 업데이트할 수 있게
      plan.sort((a, b) => (a.p === 'app/package.json') - (b.p === 'app/package.json')); try { for (const x of plan) { done.push(x); await put(x.p, x.b); } await put('app/files.json', Buffer.from(JSON.stringify({ version: d.version, files: d.files }))); }
      catch (e) { for (const x of done.reverse()) for (let i = 0; i < 5; i++) try { x.c ? fs.writeFileSync(at(x.p), x.c) : await put(x.p, null); break; } catch { await wait(120); } throw new Error(`바꾸다가 막혀서 처음대로 되돌렸어요. (${e.code || e.message})`); }
      found = null; return { version: d.version, changed: plan.length, mine: plan.filter(x => x.mine).map(x => x.p), kept, restart: plan.some(x => /^app\/(main|preload|update)\.js$|^app\/source\.json$/.test(x.p)) };
    } finally { busy = false; }
  }
  return { check, apply, version };
};
Object.assign(module.exports, { unzip, okPath, newer, sha });
