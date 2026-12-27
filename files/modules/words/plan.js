// 단어장의 규칙: 오늘 무엇을 복습하고 새로 배울지, 맞히고 틀리면 다음은 언제인지. 화면과 떼어 두어 tools/calc/words.mjs 로 확인합니다.
/** 연속으로 맞힌 수 → 다음 복습까지 며칠. 틀리면 내일 */
export const GAP = [1, 2, 4, 7, 14, 30]; export const LV = { 1: '기본', 2: '중급', 3: '고난도' };
const D8 = s => new Date(s + 'T12:00:00'), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; export const plus = (s, n) => { const d = D8(s); d.setDate(d.getDate() + n); return iso(d); };
export const blank = () => ({ v: 1, set: { per: 15, cap: 100, mix: 'even', how: 'pick', say: true }, w: {}, own: {}, log: {} });
export const rec = today => ({ on: today, n: 0, c: 0, k: 0, due: plus(today, 1) });
/** 채점: 맞히면 간격이 2·4·7·14·30일로 늘고, 틀리면 처음부터. 네 번 이어서 맞히고 정답률이 80% 이상이면 외운 것으로 */
export function grade(r, ok, today) { r.n++; if (ok) { r.c++; r.k++; r.due = plus(today, GAP[Math.min(r.k, 5)]); if (r.k >= 4 && r.c / r.n >= 0.8) r.ok = 1; } else { r.k = 0; r.due = plus(today, 1); delete r.ok; } return r; }
/** 이미 아는 단어: 나흘 뒤에 한 번 확인 */
export const known = (r, today) => Object.assign(r, { n: r.n + 1, c: r.c + 1, k: 2, due: plus(today, GAP[2]) });
const rate = r => (r.n ? r.c / r.n : 0);
/** 오늘 복습할 단어 전부. 정답률이 낮은 것, 이어서 맞힌 수가 적은 것, 오래 밀린 것부터 */
export const due = (W, today) => Object.entries(W.w).filter(([, r]) => r.due <= today).sort(([a, x], [b, y]) => !!x.ok - !!y.ok || rate(x) - rate(y) || x.k - y.k || (x.due < y.due ? -1 : x.due > y.due ? 1 : 0) || (a < b ? -1 : 1)).map(([w]) => w);
/** 오늘 볼 복습: 하루 최대 cap 개. 외운 단어는 확인용으로 세 개까지만 */
export function quiz(W, today, cap = W.set.cap) { const l = due(W, today), a = l.filter(w => !W.w[w].ok), b = l.filter(w => W.w[w].ok).slice(0, 3); return [...a.slice(0, Math.max(0, cap - Math.min(b.length, cap))), ...b].slice(0, cap); }
/** 최근 7일 정답률 { q, c, rate } */
export function week(W, today, k = 7) { let q = 0, c = 0; for (let i = 0; i < k; i++) { const d = W.log[plus(today, -i)]; if (d) { q += d.q || 0; c += d.c || 0; } } return { q, c, rate: q ? c / q : null }; }
/** 오늘 새 단어를 몇 개 배울지와 그 까닭 */
export function quota(W, today) { const per = W.set.per, late = due(W, today).filter(w => !W.w[w].ok).length + (W.log[today]?.q || 0) - W.set.cap, /* 오늘 벌써 한 것까지 더해야 하루 내내 같은 답 */ r = week(W, today); if (late > Math.max(20, per * 2)) return { n: 0, why: 'late', late }; if (r.q >= 30 && r.rate < 0.6) return { n: Math.max(1, Math.round(per * 2 / 3)), why: 'rate', rate: r.rate }; return { n: per, why: '' }; }
const MIX = { even: [6, 6, 3], easy: [15, 0, 0], hard: [2, 6, 7] };
/** 수준별 개수: 기본 6, 중급 6, 고난도 3 의 비로 */
export function share(n, mix = 'even') { const m = MIX[mix] || MIX.even, t = m.reduce((a, b) => a + b, 0), x = m.map(v => n * v / t), o = x.map(Math.floor); let left = n - o.reduce((a, b) => a + b, 0); for (const [i] of x.map((v, i) => [i, v - o[i]]).sort((a, b) => b[1] - a[1])) if (left-- > 0) o[i]++; return o; }
/** 새 단어 고르기: 직접 넣은 단어를 먼저, 그다음 단어장에서 수준별로 차례대로. 한 수준이 떨어지면 다른 수준에서 채움 */
export function fresh(W, bank, n) {
  const out = Object.keys(W.own).filter(w => !W.w[w]).slice(0, n), seen = new Set(out), S = share(n - out.length, W.set.mix), pool = [1, 2, 3].map(lv => bank.filter(b => b.lv === lv && !W.w[b.w] && !seen.has(b.w)).map(b => b.w)); const got = pool.map((p, i) => p.slice(0, S[i])); let lack = n - out.length - got.flat().length; for (const i of [1, 0, 2]) { const m = pool[i].slice(got[i].length, got[i].length + lack); got[i].push(...m); lack -= m.length; } return [...out, ...got.flat()];
}
/** 오늘 기록 칸 */
export const today = (W, d) => (W.log[d] ||= { new: [], got: 0, q: 0, c: 0 });
/** 이어서 공부한 날 수 (오늘 아직이면 어제까지) */
export function streak(W, d) { const did = x => { const l = W.log[x]; return !!l && (l.q > 0 || l.got > 0); }; let n = 0, x = did(d) ? d : plus(d, -1); while (did(x)) { n++; x = plus(x, -1); } return n; }

/* ───────── 뜻 비교와 문제 만들기 ───────── */
/** 'v. 억제하다, 참다' → ['억제하다', '참다'] */
export const senses = m => String(m).replace(/\([^)]*\)/g, ' ').replace(/\b(?:v|n|adj|adv|prep|conj|pron|int|phr|det)\.\s*/g, ',').split(/[,;/]/).map(s => s.replace(/~\s*/g, '').replace(/^(?:을|를|에|의|에게|와|과|로|이|가|은|는|에서|에 대해)\s+/, '').trim()).filter(Boolean);
export const pos = m => (/^\s*(v|n|adj|adv|prep|conj|pron|int|phr|det)\./.exec(m) || [, ''])[1];
const bare = s => s.replace(/[\s.,~!?'"’”·-]/g, ''), stem = s => bare(s).replace(/(?:하게\s*하다|시키다|되게하다|하다|되다|이다|스러운|스럽게|스럽다|적으로|적인|하는|되는|있는|없는|하게|한|된|인|의|히|게|다|것)$/, '');
/** 쓴 뜻이 맞는지. 확실할 때만 true, 아니면 스스로 판단하게 null */
export function same(typed, m) { const t = bare(typed); if (!t) return false; const S = senses(m), a = stem(typed); if (S.some(s => bare(s) === t)) return true; if (a.length >= 2 && S.some(s => stem(s) === a)) return true; return null; }
/** 보기로 함께 나오면 헷갈리는(뜻이 겹치는) 두 단어인지 */
export function near(a, b, syn) { if (syn?.get(a.w)?.has(b.w)) return true; const A = senses(a.m).map(stem), B = senses(b.m).map(stem); return A.some(x => B.some(y => x === y || (x.length >= 2 && y.length >= 2 && (x.slice(0, 2) === y.slice(0, 2) || (x.length > 2 && y.length > 2 && (x.includes(y) || y.includes(x))))))); }
export function synMap(groups) { const m = new Map(); for (const g of groups) for (const a of g) { const s = m.get(a) || m.set(a, new Set()).get(a); for (const b of g) if (b !== a) s.add(b); } return m; }
/** 예문에서 단어(변화형 포함)가 있는 자리 [시작, 끝] */
export function spot(ex, w) {
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), try1 = p => { const m = new RegExp(`(?<![A-Za-z])(?:${p})(?![A-Za-z])`, 'i').exec(ex); return m ? [m.index, m.index + m[0].length] : null; }, E = '(?:s|es|d|ed|ing|r|er|est|ly|\'s)?'; const parts = w.split(' ').map(esc);
  let r = try1(parts.join('\\s+') + E); if (r) return r; const b = esc(w); if (/e$/.test(w)) r = try1(esc(w.slice(0, -1)) + '(?:ing|ed|es|er|ation|ion|y|able|ably)'); if (!r && /y$/.test(w)) r = try1(esc(w.slice(0, -1)) + '(?:ies|ied|ier|iest|ily)'); if (!r) r = try1(b + b.slice(-1) + '(?:ed|ing|er)'); if (!r && IRR[w]) r = try1(IRR[w].join('|')); if (!r && w.length >= 6) r = try1(esc(w.slice(0, -2)) + '[a-z]{1,6}'); return r;
}
const IRR = { bear: ['bore', 'borne'], bend: ['bent'], bind: ['bound'], break: ['broke', 'broken'], breed: ['bred'], cast: ['cast'], cling: ['clung'], dwell: ['dwelt'], draw: ['drew', 'drawn'], forsake: ['forsook', 'forsaken'], lay: ['laid'], lead: ['led'], lend: ['lent'], mislead: ['misled'], overcome: ['overcame'], overthrow: ['overthrew'], seek: ['sought'], shed: ['shed'], shrink: ['shrank', 'shrunk'], spread: ['spread'], strike: ['struck'], strive: ['strove', 'striven'], sweep: ['swept'], tear: ['tore', 'torn'], undergo: ['underwent', 'undergone'], underlie: ['underlay', 'underlies', 'underlying'], uphold: ['upheld'], withdraw: ['withdrew', 'withdrawn'], withhold: ['withheld'], withstand: ['withstood'], yield: ['yielded'], wind: ['wound'], grind: ['ground'], swing: ['swung'], stick: ['stuck'], hypothesis: ['hypotheses'], phenomenon: ['phenomena'], criterion: ['criteria'], analysis: ['analyses'], stimulus: ['stimuli'], crisis: ['crises'], basis: ['bases'] };
/** 문제 하나. 익숙해질수록 뜻 고르기 → 영어 고르기 → 예문 빈칸 */
export function ask(x, bank, r, { syn, rnd = Math.random, own } = {}) {
  const k = r?.k || 0, at = x.ex ? spot(x.ex, x.w) : null, exact = at && x.ex.slice(...at).toLowerCase() === x.w.toLowerCase(), kind = own ? 'en' : k >= 3 && exact ? 'blank' : k === 2 ? 'ko' : 'en', P = pos(x.m), sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ok = (y, l) => y.w !== x.w && !near(x, y, syn) && !l.some(z => near(z, y, syn)), pick = []; for (const f of [y => pos(y.m) === P && Math.abs(y.lv - x.lv) <= 1, y => pos(y.m) === P, () => true]) { for (const y of sh(bank.filter(f))) { if (pick.length >= 4) break; if (ok(y, pick)) pick.push(y); } if (pick.length >= 4) break; }
  const opts = sh([x, ...pick]); return { kind, x, opts, answer: opts.indexOf(x), at };
}
/** 저장된 자료 살피기 */
export function tidy(j) {
  const W = blank(), N = v => (Number.isInteger(v) && v >= 0 ? v : 0), day = x => /^\d{4}-\d\d-\d\d$/.test(x || ''), S = x => (typeof x === 'string' ? x : ''); if (!j || typeof j !== 'object') return W; const s = j.set || {}; if (N(s.per) >= 1 && s.per <= 100) W.set.per = s.per; if (N(s.cap) >= 5 && s.cap <= 1000) W.set.cap = s.cap; if (MIX[s.mix]) W.set.mix = s.mix; if (s.how === 'write') W.set.how = 'write'; if (s.say === false) W.set.say = false;
  for (const [w, r] of Object.entries(j.w || {})) if (w.length <= 60 && r && day(r.due)) W.w[w] = { on: day(r.on) ? r.on : r.due, n: N(r.n), c: Math.min(N(r.c), N(r.n)), k: N(r.k), due: r.due, ...(r.ok ? { ok: 1 } : {}) };
  for (const [w, o] of Object.entries(j.own || {})) if (w.length <= 60 && S(o?.m)) W.own[w] = { m: S(o.m).slice(0, 200), lv: [1, 2, 3].includes(o.lv) ? o.lv : 2, ex: S(o.ex).slice(0, 400), ko: S(o.ko).slice(0, 400) };
  for (const [d, l] of Object.entries(j.log || {})) if (day(d) && l) W.log[d] = { new: (Array.isArray(l.new) ? l.new : []).filter(x => typeof x === 'string'), got: N(l.got), q: N(l.q), c: Math.min(N(l.c), N(l.q)) }; return W;
}
/** 붙여 넣은 단어 목록: 'word 뜻', 'word: 뜻', 'word - 뜻', 'word<탭>뜻' */
export function lines(text) { const out = [], bad = []; for (const l of String(text || '').split(/\r?\n/)) { const s = l.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s+)/, '').trim(); if (!s) continue; const m = /^([A-Za-z][A-Za-z '’\-]*?)\s*(?:\t|\s[-–:=|]\s|[:=|]|\s{2,}|\s+(?=[(~]*[가-힣]|(?:v|n|adj|adv|prep|conj|phr)\.))\s*(.+)$/.exec(s); if (m && /[가-힣]/.test(m[2])) out.push({ w: m[1].trim().replace(/’/g, "'"), m: m[2].trim() }); else bad.push(s); } return { out, bad }; }
/** 두 자료 합치기: 이미 외우던 단어는 더 많이 본 쪽을 남김 */
export function join(W, X) { let n = 0; for (const [w, r] of Object.entries(X.w)) { const o = W.w[w]; if (!o) n++; if (!o || r.n > o.n) W.w[w] = r; } for (const [w, o] of Object.entries(X.own)) W.own[w] ||= o; for (const [d, l] of Object.entries(X.log)) if (!W.log[d]) W.log[d] = l; return n; }
