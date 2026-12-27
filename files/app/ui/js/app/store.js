// 기록 저장소: 설정, 풀이 기록, 복습 카드, 공부 시간. 파일은 data 폴더에 사람이 읽을 수 있는 글로 저장합니다.
// 수능(exam)과 흥미 공부(fun)는 같은 파일에 쌓이지만, 과목으로 구별해서 따로 집계합니다.
import { SUBJECTS, SPACES, inSpace, spaceOf } from '../core/engine.js';
const H = window.host; export const S = { settings: {}, attempts: [], cards: [], time: {}, units: null, gens: null, logs: [] };
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return day(d); };
export const daysTo = s => Math.round((new Date(s + 'T00:00:00') - new Date(day() + 'T00:00:00')) / 864e5);
const DEF = { theme: 'system', space: 'exam', examName: '2028 수능', examDate: '2027-11-18', count: 10, level: 0, form: '', fun: { count: 5, level: 0, form: '', view: 'path', goal: '' }, read: {}, ai: { provider: 'groq', model: { groq: 'openai/gpt-oss-120b', anthropic: 'claude-sonnet-5-6' }, base: '' }, off: [], update: { auto: true }, backup: { dir: '' } };
const parse = (t, d) => { try { return t ? JSON.parse(t) : d; } catch { return d; } };
export async function load() {
  const s = parse(await H.read('settings.json'), {}); S.settings = { ...DEF, ...s, fun: { ...DEF.fun, ...(s.fun || {}) }, read: { ...(s.read || {}) }, ai: { ...DEF.ai, ...(s.ai || {}), model: { ...DEF.ai.model, ...(s.ai?.model || {}) } }, update: { ...DEF.update, ...(s.update || {}) }, backup: { ...DEF.backup, ...(s.backup || {}) } }; if (!SPACES[S.settings.space]) S.settings.space = 'exam'; S.cards = parse(await H.read('review.json'), []); S.time = parse(await H.read('time.json'), {});
  S.attempts = ((await H.read('attempts.jsonl')) || '').split('\n').filter(Boolean).map(l => parse(l, null)).filter(Boolean);
}
export const saveSettings = () => H.write('settings.json', JSON.stringify(S.settings, null, 1));
export const saveCards = () => H.write('review.json', JSON.stringify(S.cards));
/** 지금 공간 */
export const space = () => S.settings.space;
/** 지금 공간의 문제 풀이 설정 (문제 수, 난도, 방식) */
export const prefs = () => (space() === 'fun' ? S.settings.fun : S.settings);
/** 풀이 한 건 기록 */
export async function addAttempt(p, r) { const a = { t: new Date().toISOString(), g: p.gen, n: p.title, s: p.subject, u: p.unit, l: p.level, k: p.kind, c: r.ok ? 1 : 0, ms: Math.round(r.ms || 0), h: r.hints || 0, a: r.answer ?? null, r: p.kind === 'choice' ? p.answer + 1 : p.answer, src: r.src || 'practice', seed: p.seed }; if (r.retry) a.retry = 1; if (r.skip) a.skip = 1; S.attempts.push(a); await H.append('attempts.jsonl', JSON.stringify(a) + '\n'); return a; }

/* ───────── 공부 시간: 창을 보고 있고 최근 8분 안에 움직임이 있을 때만 셉니다 ───────── */
let unsaved = 0; export const saveTime = () => { unsaved = 0; return H.write('time.json', JSON.stringify(S.time)); };
export function tick(sec) { const d = (S.time[day()] ||= {}); d[space()] = (d[space()] || 0) + sec; unsaved += sec; if (unsaved >= 60) saveTime(); }
/** 최근 k일 동안 공간별로 쓴 시간(초) */
export const spent = (k = 7) => { const o = { exam: 0, fun: 0 }; for (let i = 0; i < k; i++) { const d = S.time[addDays(day(), -i)]; if (d) for (const s in o) o[s] += d[s] || 0; } return o; };

/* ───────── 집계 ───────── */
const real = a => !a.retry; const W = { 1: 0.8, 2: 1, 3: 1.3 };
/** 한 공간의 풀이만 */
export const attempts = (sp = space()) => S.attempts.filter(a => spaceOf(a.s) === sp);
export function stat(list) { const n = list.length, c = list.reduce((s, a) => s + a.c, 0); return { n, c, rate: n ? c / n : null, ms: n ? list.reduce((s, a) => s + a.ms, 0) / n : 0 }; }
export const recent = (f, k = 20) => S.attempts.filter(a => real(a) && f(a)).slice(-k);
/** 단원 숙련도 0~5. 최근 20문제의 난도 가중 정답률에, 푼 문제가 적으면(8문제 미만) 낮춰 잡습니다 */
export function mastery(unit) { const l = recent(a => a.u === unit && a.g !== 'ai'); if (!l.length) return { lv: 0, n: 0, rate: null }; const w = l.reduce((s, a) => s + W[a.l], 0), sc = l.reduce((s, a) => s + W[a.l] * a.c * (a.h ? 0.7 : 1), 0) / w; return { lv: Math.max(1, Math.round(sc * Math.min(1, l.length / 8) * 5)), n: l.length, rate: stat(l).rate }; }
/** 배운 단원인지: 노트를 다 읽었거나, 문제를 넉넉히 풀어 숙련도가 4칸 이상 */
export const learned = unit => !!S.settings.read[unit] || mastery(unit).lv >= 4;
/** 배운 단원으로 표시하거나 지웁니다 */
export function markRead(unit, on = true) { if (on) S.settings.read[unit] ||= day(); else delete S.settings.read[unit]; return saveSettings(); }
export function weakTypes(k = 5, sp = space()) { const m = new Map(); for (const a of attempts(sp)) if (real(a) && a.g !== 'ai') { const x = m.get(a.g) || { g: a.g, n: a.n, u: a.u, list: [] }; x.list.push(a); m.set(a.g, x); } return [...m.values()].map(x => { const l = x.list.slice(-6), s = stat(l); return { ...x, tries: l.length, rate: s.rate, sc: (s.c + 0.8) / (l.length + 1.6) }; }).filter(x => x.tries >= 2 && x.rate < 0.75).sort((a, b) => a.sc - b.sc || b.tries - a.tries).slice(0, k); }
export const byDay = (sp = space()) => { const m = {}; for (const a of attempts(sp)) if (real(a)) { const d = day(new Date(a.t)); (m[d] ||= []).push(a); } return m; };

/* ───────── 복습: 1, 3, 7, 14, 30일 간격 ───────── */
export const STEPS = [1, 3, 7, 14, 30]; const slim = p => { const { tries, ...x } = p; return x; };
export const cards = (sp = space()) => S.cards.filter(c => spaceOf(c.p.subject) === sp);
export const due = (sp = space()) => cards(sp).filter(c => c.due <= day()).sort((a, b) => (a.due < b.due ? -1 : 1));
export const cardOf = p => S.cards.find(c => c.id === p.id);
export function addCard(p, why = '틀림') { const c = cardOf(p); if (c) { c.step = 0; c.due = addDays(day(), 1); c.why = why; } else S.cards.push({ id: p.id, p: slim(p), step: 0, due: addDays(day(), 1), added: day(), why, miss: 0 }); return saveCards(); }
export function dropCard(id) { S.cards = S.cards.filter(c => c.id !== id); return saveCards(); }
export function gradeCard(c, ok) { if (ok) { c.step++; if (c.step >= STEPS.length) { S.cards = S.cards.filter(x => x !== c); saveCards(); return null; } c.due = addDays(day(), STEPS[c.step]); } else { c.step = 0; c.miss++; c.due = addDays(day(), 1); } saveCards(); return STEPS[c.step]; }

/* ───────── Claude 가 읽을 기록: 수능은 학습기록.md, 흥미 공부는 흥미공부기록.md ───────── */
const plain = s => String(s).replace(/<svg[\s\S]*?<\/svg>/g, '[그림]').replace(/<\/t[hd]>/g, ' | ').replace(/<\/tr>/g, '\n').replace(/<br>|<\/p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{2,}/g, '\n').trim(); const pc = x => (x == null ? '-' : Math.round(x * 100) + '%'), mins = s => `${Math.round(s / 60)}분`;
export const LOGFILE = { exam: 'claude/학습기록.md', fun: 'claude/흥미공부기록.md' };
export async function writeLog(sp) {
  if (!sp) { const t = await writeLog(space()); const o = space() === 'exam' ? 'fun' : 'exam'; if (attempts(o).length) await writeLog(o); return t; } const fun = sp === 'fun';
  const A = attempts(sp).filter(real), L = [], uName = u => S.units?.get(u)?.name || u, all = stat(A), wk = stat(A.filter(a => new Date(a.t) > Date.now() - 7 * 864e5)), C = cards(sp); const LV = { 1: '기본', 2: '표준', 3: '심화' };
  L.push(fun ? '# PahoLab 흥미 공부 기록' : '# PahoLab 학습기록 (수능)', '', `이 파일은 PahoLab이 자동으로 고쳐 씁니다. Claude가 읽고 이어서 도울 수 있게 정리한 것입니다. ${fun ? '대학 수학과 물리, 전기와 반도체, 양자와 입자처럼 흥미로 하는 공부만 담았고, 수능 기록은 `학습기록.md`에 있습니다.' : '수능 공부만 담았고, 흥미로 하는 공부는 `흥미공부기록.md`에 있습니다.'} 원본은 \`../attempts.jsonl\`, 복습 목록은 \`../review.json\`, 공부 시간은 \`../time.json\`에 있습니다.`, '', `갱신: ${new Date().toLocaleString('ko-KR')}`, '', '## 요약', `- 전체 ${all.n}문제, 정답률 ${pc(all.rate)}`, `- 최근 7일 ${wk.n}문제, 정답률 ${pc(wk.rate)}`, `- 오늘 복습할 문제 ${due(sp).length}개, 복습 목록 전체 ${C.length}개`); if (!fun) L.push(`- ${S.settings.examName}까지 ${daysTo(S.settings.examDate)}일`); else { const rd = Object.entries(S.settings.read); L.push(`- 배운 단원 ${rd.length}개${rd.length ? ': ' + rd.map(([u, d]) => `${uName(u)}(${d})`).join(', ') : ''}`, '- 배우는 순서와 먼저 볼 단원은 프로그램 폴더의 `app/ui/js/core/path.js`에 있습니다'); }
  for (const f of S.logs) try { const x = f(sp); if (x?.length) L.push('', ...x); } catch (e) { H.logError('기록 덧붙이기: ' + e.stack); }
  L.push('', '## 최근 7일 동안 프로그램에서 보낸 시간', '| 날짜 | 수능 | 흥미 공부 |', '|---|---|---|'); for (let i = 0; i < 7; i++) { const d = addDays(day(), -i), t = S.time[d] || {}; if (t.exam || t.fun) L.push(`| ${d} | ${mins(t.exam || 0)} | ${mins(t.fun || 0)} |`); }
  L.push('', '## 단원별 (최근 20문제 기준)', '| 과목 | 단원 | 문제 수 | 정답률 | 평균 시간 | 숙련도(0~5) |', '|---|---|---|---|---|---|');
  for (const s of inSpace(sp)) for (const c of s.courses) for (const u of c.units) { const l = recent(a => a.u === u.id), t = stat(l); if (l.length) L.push(`| ${s.name} | ${c.name} ${u.name} | ${t.n} | ${pc(t.rate)} | ${Math.round(t.ms / 1000)}초 | ${mastery(u.id).lv} |`); }
  const w = weakTypes(10, sp); L.push('', '## 약한 유형 (같은 유형을 2번 이상 풀었고 최근 정답률이 75% 미만)'); if (!w.length) L.push('- 아직 없음'); for (const x of w) L.push(`- ${x.n} (${uName(x.u)}, 생성기 \`${x.g}\`): 최근 ${x.tries}번 중 정답률 ${pc(x.rate)}`);
  L.push('', '## 최근 틀린 문제'); const bad = C.slice().sort((a, b) => (a.added < b.added ? 1 : -1)).slice(0, 12); if (!bad.length) L.push('- 아직 없음'); for (const c of bad) { const p = c.p, same = S.attempts.filter(a => a.g === p.gen && a.seed === p.seed), at = same.filter(a => !a.c).pop() || same.pop(); L.push('', `### ${uName(p.unit)}: ${p.title} (${LV[p.level]}, ${c.added})`, '', plain(p.stem)); if (p.bogi) p.bogi.forEach(b => L.push(`${b.j}. ${plain(b.t)} [${b.v ? '옳음' : '틀림'}]`)); if (p.kind === 'choice') p.choices.forEach((x, i) => L.push(`${'①②③④⑤'[i]} ${plain(x)}`)); L.push('', `정답: ${p.kind === 'choice' ? '①②③④⑤'[p.answer] : p.kind === 'num' ? `$${p.ansTex}$` : p.answer}, 내 답: ${at?.skip ? '모르겠음' : at?.a ?? '-'}, 힌트 ${at?.h ?? 0}개, ${at ? Math.round(at.ms / 1000) + '초' : ''}, 이유: ${c.why}`); }
  L.push('', '## 최근 40문제', '| 시각 | 유형 | 난도 | 결과 | 시간 | 힌트 | 어디서 |', '|---|---|---|---|---|---|---|'); for (const a of A.slice(-40).reverse()) L.push(`| ${new Date(a.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })} | ${a.n} | ${LV[a.l]} | ${a.skip ? '모름' : a.c ? '맞음' : '틀림'} | ${Math.round(a.ms / 1000)}초 | ${a.h} | ${{ practice: '연습', exam: '모의고사', review: '복습', ai: 'AI' }[a.src] || a.src} |`);
  const text = L.join('\n') + '\n'; await H.write(LOGFILE[sp], text); return text;
}
