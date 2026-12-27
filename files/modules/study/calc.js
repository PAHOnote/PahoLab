// 인강과 공부 시간의 계산. 화면과 떼어 두어 tools/calc/study.mjs 로 확인합니다.
/** 과목: 수능 시간표 차례 */
export const SUBJ = [['kor', '국어'], ['math', '수학'], ['eng', '영어'], ['his', '한국사'], ['soc', '통합사회'], ['sci', '통합과학'], ['for', '제2외국어'], ['etc', '기타']];
export const subjName = id => SUBJ.find(s => s[0] === id)?.[1] || '기타'; export const subjAt = id => { const i = SUBJ.findIndex(s => s[0] === id); return i < 0 ? 99 : i; };
export const HUES = ['blue', 'violet', 'orange', 'teal', 'magenta', 'yellow', 'green', 'pink', 'red', 'brown'];
/** 1시간 14분. 60분보다 짧으면 분만 */
export const hm = m => { m = Math.round(m || 0); return m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간 ${m % 60}분`; };
/** 배속으로 들었을 때 실제로 걸린 시간(분) */
export const real = (m, x) => Math.round(m / (x || 1));
export const blank = () => ({ v: 1, courses: [], log: [], goal: {}, clock: null });
/** 하루치 합: { n: 강의 수, m: 강의 길이, r: 실제 시간 } */
export const sum = l => l.reduce((a, x) => ({ n: a.n + (x.kind === 'lec' ? 1 : 0), m: a.m + (x.m || 0), r: a.r + (x.r || 0) }), { n: 0, m: 0, r: 0 });
/** 강좌 하나의 진도 */
export function course(D, c) { const done = D.log.filter(x => x.kind === 'lec' && x.c === c.id), left = c.left, s = sum(done), lm = left.reduce((a, l) => a + l.m, 0); return { done, left, n: done.length + left.length, total: s.m + lm, heard: s.m, spent: s.r, rest: lm, next: left[0] || null, last: done.reduce((a, x) => (x.d > a ? x.d : a), '') }; }
/** 남은 시간을 배속으로. 시트처럼 모두 더한 뒤 한 번만 반올림합니다 */
export const restAt = (c, rest) => Math.round(rest / (c.x || 1.5));
export const sorted = l => l.map((c, i) => [c, i]).sort((a, b) => subjAt(a[0].s) - subjAt(b[0].s) || a[1] - b[1]).map(x => x[0]);
/** 날짜별로 묶기 (새 날짜가 위) */
export function days(D) { const m = new Map(); for (const x of D.log) (m.get(x.d) || m.set(x.d, []).get(x.d)).push(x); return [...m].sort((a, b) => (a[0] < b[0] ? 1 : -1)); }
let k = 0; export const uid = () => Date.now().toString(36) + (k++).toString(36);
/** 강의를 들었다고 기록 */
export function hear(D, c, l, { d, x, memo = '' }) { const i = c.left.indexOf(l); if (i < 0) throw new Error('이미 들은 강의예요'); c.left.splice(i, 1); const y = { id: uid(), kind: 'lec', d, s: c.s, c: c.id, no: l.no, t: l.t, m: l.m, x, r: real(l.m, x), st: '수강완료', memo }; D.log.push(y); c.x = x; return y; }
/** 기록을 지우고 수강 예정으로 되돌리기. 강의 번호 차례에 맞는 자리로 */
export function unhear(D, y) { D.log = D.log.filter(x => x !== y); const c = D.courses.find(c => c.id === y.c); if (y.kind === 'lec' && c) { let i = c.left.findIndex(l => l.no > y.no); if (i < 0) i = c.left.length; c.left.splice(i, 0, { no: y.no, t: y.t, m: y.m }); } return D; }
/** 새 강의 목록을 강좌에 합치기: 이미 있는 강의(번호와 제목)는 두고 새 것만 붙임 */
export function merge(D, c, list) { const key = l => `${l.t}`.replace(/\s+/g, ''), have = new Set([...c.left, ...D.log.filter(x => x.c === c.id)].map(key)), add = list.filter(l => !have.has(key(l))); let no = Math.max(0, ...c.left.map(l => l.no), ...D.log.filter(x => x.c === c.id).map(x => x.no)); const fresh = !c.left.length && !D.log.some(x => x.c === c.id); for (const l of add) c.left.push({ no: fresh ? l.no : ++no, t: l.t, m: l.m, ...(l.on ? { on: l.on } : {}) }); return add.length; }
const D8 = s => new Date(s + 'T12:00:00'), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; export const plus = (s, n) => { const d = D8(s); d.setDate(d.getDate() + n); return iso(d); }; export const wd = s => D8(s).getDay(); export const WD = ['일', '월', '화', '수', '목', '금', '토'];
/** 하루 g분씩 들으면 끝나는 날 (오늘부터 셈) */
export const endBy = (rest, g, today) => (rest <= 0 ? null : g > 0 ? plus(today, Math.ceil(rest / g) - 1) : null);
/** 최근 k일 하루 평균(분) */
export const pace = (D, today, k = 14, s) => { const from = plus(today, 1 - k); return D.log.filter(x => x.d >= from && x.d <= today && (!s || x.s === s)).reduce((a, x) => a + (x.r || 0), 0) / k; };
/** 이번 주(월요일부터) */
export const weekStart = t => plus(t, -((wd(t) + 6) % 7));
/** 저장된 자료 살피기: 모르는 값이 섞여도 화면이 멈추지 않게 */
export function tidy(j) {
  const D = blank(), S = x => (typeof x === 'string' ? x : ''), N = x => (Number.isFinite(+x) && +x >= 0 ? +x : 0), day = x => (/^\d{4}-\d\d-\d\d$/.test(x) ? x : null), sub = x => (SUBJ.some(s => s[0] === x) ? x : 'etc'); if (!j || typeof j !== 'object') return D;
  for (const c of j.courses || []) if (c && S(c.name)) D.courses.push({ id: S(c.id) || uid(), s: sub(c.s), name: S(c.name), short: S(c.short) || S(c.name), hue: HUES.includes(c.hue) ? c.hue : HUES[D.courses.length % HUES.length], x: N(c.x) || 1.5, left: (c.left || []).filter(l => l && S(l.t)).map((l, i) => ({ no: N(l.no) || i + 1, t: S(l.t), m: N(l.m), ...(day(l.on) ? { on: l.on } : {}) })), ...(c.hide ? { hide: true } : {}) });
  for (const x of j.log || []) if (x && day(x.d)) D.log.push({ id: S(x.id) || uid(), kind: x.kind === 'lec' ? 'lec' : 'self', d: x.d, s: sub(x.s), ...(x.kind === 'lec' ? { c: S(x.c), no: N(x.no), x: N(x.x) || 1 } : {}), t: S(x.t), m: N(x.m), r: N(x.r), st: ['수강완료', '수강중', '복습필요'].includes(x.st) ? x.st : '수강완료', memo: S(x.memo) });
  for (const [k, v] of Object.entries(j.goal || {})) if (SUBJ.some(s => s[0] === k) && N(v)) D.goal[k] = N(v); if (j.clock && N(j.clock.at)) D.clock = { at: N(j.clock.at), s: sub(j.clock.s), t: S(j.clock.t) }; return D;
}
/** 두 자료 합치기(가져오기): 같은 강좌는 이름으로, 같은 기록은 날짜·강좌·제목으로 알아봅니다 */
export function join(D, X) {
  const id = new Map(); let nc = 0, nl = 0, nw = 0; for (const c of X.courses) { const o = D.courses.find(y => y.name === c.name); if (o) { id.set(c.id, o); } else { const y = { ...c, id: uid(), left: [] }; D.courses.push(y); id.set(c.id, y); nc++; } }
  for (const x of X.log) { const c = x.kind === 'lec' ? id.get(x.c) : null; if (D.log.some(y => y.d === x.d && y.kind === x.kind && y.t === x.t && (y.c || '') === (c?.id || ''))) continue; D.log.push({ ...x, id: uid(), ...(c ? { c: c.id } : {}) }); nw++; if (c) c.left = c.left.filter(l => l.t !== x.t); }
  for (const c of X.courses) { const o = id.get(c.id), have = new Set([...o.left.map(l => l.t), ...D.log.filter(x => x.c === o.id).map(x => x.t)]); for (const l of c.left) if (!have.has(l.t)) { o.left.push(l); nl++; } o.left.sort((a, b) => a.no - b.no); }
  for (const [k, v] of Object.entries(X.goal)) D.goal[k] ||= v; return { courses: nc, left: nl, log: nw };
}
