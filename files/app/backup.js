// 기록 백업: data 폴더의 공부 기록을 zip 하나로 묶고, 되돌립니다. AI 키(keys.json), 창 크기, 오류 기록, 저장한 PDF 는 넣지 않습니다.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'); const { unzip } = require('./update.js');
const SKIP = /^(keys\.json|window\.json)$|\.(tmp|bak|pdf)$/i, SKIPDIR = /^(logs|exams|백업|가져오기)$/i, INFO = '백업 정보.json', MARK = 'PahoLab 백업', KEEP = 14;
const OK = n => /^[\w가-힣][\w가-힣 .()\-]*(\/[\w가-힣][\w가-힣 .()\-]*)?$/.test(n) && !n.includes('..') && !SKIP.test(path.basename(n)) && !SKIPDIR.test(n.split('/')[0]);
const two = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

/** 글 파일 몇 개를 zip 으로 (이름은 UTF-8) */
function zip(files, m = new Date()) {
  const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = b => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }, P = [], C = []; let at = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name, 'utf8'), z = zlib.deflateRawSync(data, { level: 9 }), small = z.length < data.length, body = small ? z : data, h = Buffer.alloc(26); h.writeUInt16LE(20, 0); h.writeUInt16LE(0x800, 2); h.writeUInt16LE(small ? 8 : 0, 4); h.writeUInt16LE(m.getHours() << 11 | m.getMinutes() << 5 | m.getSeconds() >> 1, 6); h.writeUInt16LE((m.getFullYear() - 1980) << 9 | (m.getMonth() + 1) << 5 | m.getDate(), 8); h.writeUInt32LE(crc(data), 10); h.writeUInt32LE(body.length, 14); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 22);
    const c = Buffer.alloc(14); c.writeUInt32LE(at, 10); P.push(Buffer.from('PK\x03\x04', 'latin1'), h, n, body); C.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), h, c, n); at += 30 + n.length + body.length;
  }
  const cd = Buffer.concat(C), e = Buffer.alloc(22); e.write('PK\x05\x06', 0, 'latin1'); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...P, cd, e]);
}

module.exports = ({ data, dir, version }) => {
  /** 지금 기록 파일 모두: [이름, 내용][] */
  function files() { const out = []; const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) { if (!rel && !SKIPDIR.test(e.name)) walk(path.join(d, e.name), r); } else if (e.isFile() && OK(r)) out.push([r, fs.readFileSync(path.join(d, e.name))]); } }; walk(data, ''); return out; }
  const json = (l, n, or) => { try { return JSON.parse(l.find(([k]) => k === n)[1].toString('utf8')); } catch { return or; } }, lines = b => (b ? b.toString('utf8').split('\n').filter(Boolean) : []);
  /** 사람이 알아볼 요약 */
  function count(l) { const at = lines(l.find(([k]) => k === 'attempts.jsonl')?.[1]), w = json(l, 'words.json', {}), s = json(l, 'study.json', {}); return { attempts: at.length, words: Object.keys(w.w || {}).length, lectures: (s.log || []).filter(x => x.kind === 'lec').length, notes: Object.keys(json(l, 'settings.json', {}).read || {}).length, files: l.length }; }
  const hash = l => crypto.createHash('sha256').update(l.map(([n, b]) => n + ':' + crypto.createHash('sha256').update(b).digest('hex')).join('\n')).digest('hex');
  function make() { const l = files(), d = new Date(), info = { app: 'PahoLab', kind: 'backup', version: version(), at: d.toISOString(), day: ymd(d), count: count(l), hash: hash(l) }; return { info, buf: zip([[INFO, Buffer.from(JSON.stringify(info, null, 1))], ...l], d) }; }
  /** 백업 파일 읽기. 우리 파일이 아니거나 깨졌으면 오류 */
  function open(buf) { let Z; try { Z = unzip(buf, 5e8); } catch { throw new Error('백업 파일을 읽을 수 없어요. 파일이 깨졌거나 PahoLab 백업이 아니에요.'); } let info; try { info = JSON.parse(Z.get(INFO).toString('utf8')); } catch { throw new Error('PahoLab 백업 파일이 아니에요.'); } if (info?.app !== 'PahoLab' || info.kind !== 'backup') throw new Error('PahoLab 백업 파일이 아니에요.');
    const l = [...Z].filter(([n]) => n !== INFO); if (l.some(([n]) => !OK(n))) throw new Error('백업 파일 안에 알 수 없는 파일이 있어요.'); if (hash(l.sort((a, b) => cmp(a[0], b[0]))) !== info.hash) throw new Error('백업 파일의 내용이 저장할 때와 달라요. 다른 백업을 골라 주세요.'); return { info, list: l }; }
  // files() 는 폴더마다 이름순으로 모읍니다. 비교할 때도 같은 차례로
  const cmp = (a, b) => { const A = a.split('/'), B = b.split('/'); for (let i = 0; i < Math.min(A.length, B.length); i++) if (A[i] !== B[i]) return A[i] < B[i] ? -1 : 1; return A.length - B.length; };
  const put = (file, buf) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.tmp', buf); fs.renameSync(file + '.tmp', file); };
  const mine = d => { try { return fs.readdirSync(d).filter(n => new RegExp(`^${MARK} \\d{4}-\\d{2}-\\d{2}\\.zip$`).test(n)).sort(); } catch { return []; } };
  let last = '';
  /** 오늘 백업을 폴더마다 저장. 바뀐 것이 없으면 그대로 둠. 오래된 자동 백업은 KEEP 개만 남김 */
  function auto(more, force) { const b = make(), name = `${MARK} ${b.info.day}.zip`, out = []; if (!b.info.count.files) return out; for (const d of [dir, more].filter(Boolean)) { const f = path.join(d, name), k = d + b.info.hash + b.info.day; try { if (force || !last.includes(k) || !fs.existsSync(f)) { if (d !== dir && !fs.existsSync(d)) throw Object.assign(new Error('폴더가 없어요'), { code: 'ENOENT' }); put(f, b.buf); last += '|' + k; } for (const old of mine(d).slice(0, -KEEP)) fs.unlinkSync(path.join(d, old)); out.push({ dir: d, file: f, ok: true }); } catch (e) { out.push({ dir: d, ok: false, code: e.code || '', error: e.message }); } } return out; }
  /** 되돌리기: 지금 기록을 먼저 따로 저장한 다음, 백업에 있는 파일로 바꿈 */
  function restore(buf) { const { info, list } = open(buf), now = make(), d = new Date(), safe = path.join(dir, `되돌리기 전 ${ymd(d)} ${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.zip`); if (now.info.count.files) put(safe, now.buf); const keep = new Set(list.map(([n]) => n)); for (const [n] of files()) if (!keep.has(n)) fs.unlinkSync(path.join(data, n)); for (const [n, b] of list) put(path.join(data, n), b); return { info, safe: now.info.count.files ? safe : null }; }
  /** 마지막 자동 백업 날짜 */
  const status = more => [dir, more].filter(Boolean).map(d => { const l = mine(d); let at = null; if (l.length) try { at = fs.statSync(path.join(d, l.at(-1))).mtimeMs; } catch {} return { dir: d, n: l.length, at, there: fs.existsSync(d) }; });
  return { make, open, auto, restore, status, count: () => count(files()), nameFor: d => `${MARK} ${ymd(d)}.zip` };
};
Object.assign(module.exports, { zip });
