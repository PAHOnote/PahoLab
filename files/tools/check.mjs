// 문제 생성기 대량 검사
//   node tools/check.mjs                 모든 모듈, 유형·난도마다 300문제
//   node tools/check.mjs math-prob 1000  한 모듈을 1000문제씩
//   node tools/check.mjs --show st.prob.cond   한 유형의 문제와 풀이를 눈으로 보기
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const core = f => import(pathToFileURL(`${ROOT}/app/ui/js/core/${f}`));
const { createLab } = await core('lab.js'); const { makeProblem, canShort, isRight } = await core('engine.js'); const katex = (await import(pathToFileURL(`${ROOT}/app/lib/katex/katex.mjs`))).default;
const { splitTex } = await core('text.js'); const args = process.argv.slice(2), show = args.includes('--show') ? args[args.indexOf('--show') + 1] : null, lvl = args.includes('--level') ? +args[args.indexOf('--level') + 1] : null; const pre = args[0] && !args[0].startsWith('--') ? args[0] : ''; const N = +(args[1] || 300) || 300;
const lab = createLab(); lab.ui = {}; lab.kit = {}; const own = new Set(lab.reg.units.keys()); // engine.js 에 적힌 단원
for (const d of fs.readdirSync(`${ROOT}/modules`)) { if (d.startsWith('_') || (pre && !d.startsWith(pre))) continue; const f = `${ROOT}/modules/${d}/index.js`; if (!fs.existsSync(f)) continue; lab.reg.current = d; try { const m = await import(pathToFileURL(f)); await m.default(lab); } catch (e) { console.log('모듈 오류', d, e.stack); process.exitCode = 1; } }
const texCheck = s => {
  if (splitTex(s).reduce((n, p) => n + (p.k === 'text' ? p.v.split('**').length - 1 : 0), 0) % 2) return `굵은 글씨 ** 의 짝이 안 맞음: ${String(s).slice(0, 80)}`;
  for (const p of splitTex(s)) {
    if (p.k === 'text') { if (/undefined|NaN|\[object|\bnull\b/.test(p.v)) return `깨진 글: ${p.v.slice(0, 140)}`; if (/\\/.test(p.v)) return `수식 밖에 \\ 가 있음: ${p.v.slice(0, 140)}`; continue; }
    if (p.k === 'bad') return `$ 짝이 안 맞음: ${p.v.slice(0, 120)}`; const x = p.v.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    if (/[가-힣]/.test(x.replace(/\\text\{[^}]*\}/g, ''))) return `수식 안 한글: ${x}`; if (/\\top(?![a-z])/.test(x)) return `\\to 뒤에 빈칸이 없음: ${x}`; if (/undefined|NaN|\[object|null/.test(x)) return `깨진 값: ${x}`; if (/\+-|--|\+\+|(?<![\d._]|frac|sqrt)1[a-z]\b|(?<!\}|_\w)\^\{1\}|(^|[^\d}])1\\pi|(^|[^\d._])0[a-z]\b/.test(x.replace(/\^\{(\+\+|--)\}|\^[+-](?=[+-])/g, ''))) return `어색한 식: ${x}`;
    try { katex.renderToString(x, { throwOnError: true, strict: 'error' }); } catch (e) { return `수식 오류 [${x}]: ${e.message.slice(0, 120)}`; }
  } return null; };
if (show) { const g = lab.reg.gens.get(show); for (const L of lvl ? [lvl] : g.levels) for (let i = 0; i < 2; i++) { const p = makeProblem(g, { seed: 'show' + i + (args[1] || ''), level: L }); console.log(`\n── ${p.title} 난도${L} (${p.kind})\n${p.stem.replace(/<svg[\s\S]*?<\/svg>/g, '[그림]')}`); if (p.bogi) p.bogi.forEach(b => console.log(`  ${b.j}. ${b.t} [${b.v}] ${b.why}`)); if (p.choices) p.choices.forEach((c, k) => console.log(`  ${k + 1}) ${c}${k === p.answer ? '  ★' : ''}`)); else console.log('  답:', p.kind === 'num' ? `${p.ansTex}  (${p.answer})` : p.answer); console.log('  힌트:', p.hints.join(' | ')); console.log('  풀이:', p.solution.join('\n        ')); } process.exit(0); }
let bad = 0, total = 0; const stat = {}; const posAll = [0, 0, 0, 0, 0];
for (const g of lab.reg.gens.values()) for (const L of g.levels) {
  const stems = new Set(); let tries = 0, err = null, noCheck = 0; const pos = [0, 0, 0, 0, 0]; const kinds = {};
  for (let i = 0; i < N && !err; i++) {
    try { const p = makeProblem(g, { seed: i, level: L, form: i % 3 === 0 && canShort(g, L) ? 's' : i % 3 === 1 && !g.shortOnly ? 'c' : undefined }); total++; tries += p.tries; if (!pre && p.sim && !lab.reg.sims.has(p.sim.id)) err = `없는 시뮬레이터 ${p.sim.id}`; stems.add(p.stem + (p.bogi ? p.bogi.map(b => b.t).join() : '') + (p.choices || []).join()); if (!p.verified && !p.bogi) noCheck++; kinds[p.kind] = (kinds[p.kind] || 0) + 1; if (p.choices) { pos[p.answer]++; posAll[p.answer]++; }
      if (!p.hints.length) err = '힌트 없음'; if (!p.solution.length && !p.bogi) err = '풀이 없음';
      for (const [w, t] of [['발문', p.stem], ...p.hints.map(x => ['힌트', x]), ...p.solution.map(x => ['풀이', x]), ...(p.choices || []).map(x => ['선택지', x]), ...(p.bogi || []).flatMap(b => [['보기', b.t], ['보기풀이', b.why]])]) { const e = texCheck(t, w); if (e) { err = `${w}: ${e}`; break; } }
      if (canShort(g, L) && i % 3 === 0 && !['short', 'num'].includes(p.kind)) err = '단답형 안 됨'; if (p.kind === 'num') { const e = texCheck(`$${p.ansTex}$`); if (e) err = `정답 표기: ${e}`; if (!Number.isInteger(p.answer) && !isRight(p, +p.answer.toPrecision(p.digits))) err = `${p.digits}자리로 반올림한 답 ${p.answer.toPrecision(p.digits)} 이 틀린 것으로 처리됨 (${p.answer})`; }
    } catch (e) { err = e.message.slice(0, 700); }
  }
  stat[g.unit] = (stat[g.unit] || 0) + 1; const line = `${g.id} L${L}  서로다름 ${stems.size}/${N}  평균시도 ${(tries / N).toFixed(1)}  정답위치 ${pos.join('/')}${noCheck ? '  검산없음 ' + noCheck : ''}`;
  if (err) { bad++; console.log('✗ ' + line + '\n    ' + err); } else if (stems.size < Math.min(N * 0.12, 25) || tries / N > 25 || args.includes('--all')) console.log('△ ' + line);
}
// 개념 노트: 수식, 시뮬레이터 이름, 조각의 모양
const texts = b => (typeof b === 'string' ? [b] : [b.h, b.eq && `$$${b.eq}$$`, b.box, b.t, b.ask, b.ex, b.say, b.cap, ...[].concat(b.a || []), ...(b.list || []), ...(b.table || []).flat()].filter(x => typeof x === 'string'));
for (const n of lab.reg.notes.values()) n.body.forEach((b, i) => { let e = null; if (typeof b !== 'string' && !['h', 'eq', 'box', 'list', 'fig', 'table', 'ask', 'ex', 'sim'].some(k => k in b)) e = '모르는 조각'; for (const t of texts(b)) e ||= texCheck(t); if (b.sim && !pre && !lab.reg.sims.has(b.sim)) e = '없는 시뮬레이터 ' + b.sim; if (e) { bad++; console.log(`✗ 노트 ${n.unit} ${i + 1}번째 조각: ${e}`); } });
// 배우는 순서(core/path.js): 먼저 볼 단원이 정말 앞에 있는지, 빠지거나 겹친 단원이 없는지
if (!pre) {
  const { STEPS, ROADS, GOALS, pathOf } = await core('path.js'); const { inSpace } = await core('engine.js'); const say = e => { bad++; console.log('✗ 배우는 순서: ' + e); };
  const fun = new Set(inSpace('fun').flatMap(s => s.courses.flatMap(c => c.units.map(u => u.id)))), seen = new Set(), roads = ROADS.map(r => r.id);
  for (const t of STEPS) { if (!roads.includes(t.road)) say(`마디 ${t.id} 의 길 '${t.road}' 이 ROADS 에 없음`); for (const [id, [line, need, soft]] of Object.entries(t.units)) { if (!fun.has(id)) say(`engine.js 의 흥미 과목에 없는 단원 ${id}`); if (seen.has(id)) say(`${id} 가 두 번 나옴`); if (!line) say(`${id} 의 한 줄 소개가 없음`); for (const k in soft || {}) if (k in need) say(`${id} 가 ${k} 를 두 번 적음`); for (const [k, why] of [...Object.entries(need), ...Object.entries(soft || {})]) { if (!seen.has(k)) say(`${id} 가 먼저 볼 단원으로 꼽은 ${k} 가 앞에 없음`); if (!why) say(`${id} 가 ${k} 를 먼저 보는 까닭이 없음`); } seen.add(id); } }
  for (const g of GOALS) for (const id of g.to || []) if (!seen.has(id)) say(`목표 '${g.name}' 의 단원 ${id} 가 없음`);
  const p = pathOf(lab.reg); for (const c of inSpace('fun').flatMap(s => s.courses)) { const at = c.units.filter(u => own.has(u.id)).map(u => p.at.get(u.id)?.no).filter(Boolean); if (at.some((n, i) => i && n < at[i - 1])) console.log(`△ 묶음 '${c.name}' 의 단원 차례가 배우는 순서와 다름: ${at.join(', ')}번째`); }
  for (const u of p.list) if (!seen.has(u.id)) { if (own.has(u.id)) say(`${u.id} 를 path.js 에 적지 않음`); else console.log(`△ 모듈이 넣은 단원 ${u.id} 은 지금 ${u.no}번째${u.need.length ? '' : '(맨 뒤 갈래). 자리를 정하려면 lab.unit 의 need 나 path.js 에 적기'}`); } console.log(`배우는 순서 ${p.list.length}개 단원, 마디 ${p.roads.reduce((n, r) => n + r.steps.length, 0)}개`);
}
console.log(`개념 노트 ${lab.reg.notes.size}개`); console.log(`\n생성기 ${lab.reg.gens.size}종, 문제 ${total}개 생성, 오류 유형 ${bad}`); console.log('단원별 유형(난도 포함):', JSON.stringify(stat)); console.log('정답 위치 전체:', posAll.join(' / ')); if (bad) process.exitCode = 1;
