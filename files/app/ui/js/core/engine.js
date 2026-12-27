// 문제 엔진: 생성기를 돌려 문제를 만들고, 독립 검산을 통과한 것만 내보냅니다.
import { Rng, Q, near, josa } from './math.js';
import { fixJosa } from './text.js';

/* ───────── 교육과정 (2022 개정, 2028 수능) ───────── */
export const SUBJECTS = [
  {
    id: 'math', name: '수학', ink: 'rose', space: 'exam', courses: [
      { id: 'c1', name: '공통수학1', indirect: true, units: [{ id: 'c1-poly', name: '다항식' }, { id: 'c1-eq', name: '방정식과 부등식' }, { id: 'c1-cnt', name: '경우의 수(순열·조합)' }, { id: 'c1-mat', name: '행렬' }] },
      { id: 'c2', name: '공통수학2', indirect: true, units: [{ id: 'c2-geo', name: '도형의 방정식' }, { id: 'c2-set', name: '집합과 명제' }, { id: 'c2-fn', name: '함수와 그래프' }] },
      { id: 'al', name: '대수', units: [{ id: 'al-exp', name: '지수함수와 로그함수' }, { id: 'al-trig', name: '삼각함수' }, { id: 'al-seq', name: '수열' }] },
      { id: 'ca', name: '미적분Ⅰ', units: [{ id: 'ca-lim', name: '함수의 극한과 연속' }, { id: 'ca-diff', name: '미분' }, { id: 'ca-int', name: '적분' }] },
      { id: 'st', name: '확률과 통계', units: [{ id: 'st-cnt', name: '경우의 수' }, { id: 'st-prob', name: '확률' }, { id: 'st-stat', name: '통계' }] },
    ],
  },
  {
    id: 'sci', name: '통합과학', ink: 'green', space: 'exam', courses: [
      { id: 's1', name: '통합과학1', units: [{ id: 's1-base', name: '과학의 기초' }, { id: 's1-mat', name: '물질과 규칙성' }, { id: 's1-sys', name: '시스템과 상호작용' }] },
      { id: 's2', name: '통합과학2', units: [{ id: 's2-chg', name: '변화와 다양성' }, { id: 's2-env', name: '환경과 에너지' }, { id: 's2-fut', name: '과학과 미래 사회' }] },
    ],
  },
  {
    id: 'soc', name: '통합사회', ink: 'ochre', space: 'exam', courses: [
      { id: 'h1', name: '통합사회1', units: [{ id: 'h1-view', name: '통합적 관점' }, { id: 'h1-happy', name: '인간, 사회, 환경과 행복' }, { id: 'h1-nat', name: '자연환경과 인간' }, { id: 'h1-cul', name: '문화와 다양성' }, { id: 'h1-spa', name: '생활공간과 사회' }] },
      { id: 'h2', name: '통합사회2', units: [{ id: 'h2-right', name: '인권 보장과 헌법' }, { id: 'h2-just', name: '사회정의와 불평등' }, { id: 'h2-mkt', name: '시장경제와 지속가능발전' }, { id: 'h2-peace', name: '세계화와 평화' }, { id: 'h2-fut', name: '미래와 지속가능한 삶' }] },
    ],
  },
  // 흥미 공부. 과목 안에서도 앞의 것이 뒤의 것에 쓰이게 놓았습니다. 과목을 넘나드는 배우는 순서는 path.js 에 있습니다
  {
    id: 'umath', name: '대학 수학', ink: 'ochre', space: 'fun', courses: [
      { id: 'la', name: '선형대수', units: [{ id: 'la-map', name: '행렬과 선형변환' }, { id: 'la-sys', name: '연립방정식과 계수' }, { id: 'la-det', name: '행렬식과 역행렬' }, { id: 'la-vec', name: '벡터공간과 직교' }, { id: 'la-eig', name: '고윳값과 대각화' }] },
      { id: 'uc', name: '미적분학', units: [{ id: 'uc-diff', name: '초월함수의 미분' }, { id: 'uc-int', name: '적분 기법과 이상적분' }, { id: 'uc-ser', name: '급수와 테일러 전개' }, { id: 'uc-mul', name: '다변수 미적분' }, { id: 'uc-vec', name: '벡터 해석' }] },
      { id: 'mm', name: '수리물리', units: [{ id: 'mm-cpx', name: '복소수와 오일러 공식' }, { id: 'mm-four', name: '푸리에 급수' }] },
      { id: 'de', name: '미분방정식', units: [{ id: 'de-1', name: '1계 미분방정식' }, { id: 'de-2', name: '2계 상수계수 방정식' }, { id: 'de-pde', name: '편미분방정식' }] },
      { id: 'mx', name: '더 넓은 수학', units: [{ id: 'mx-chaos', name: '카오스와 프랙탈' }, { id: 'mx-group', name: '군론과 대칭' }] },
    ],
  },
  {
    id: 'uphys', name: '대학 물리', ink: 'violet', space: 'fun', courses: [
      { id: 'gp', name: '일반물리학', units: [{ id: 'gp-mech', name: '역학' }, { id: 'gp-rot', name: '회전 운동' }, { id: 'gp-grav', name: '중력과 궤도' }, { id: 'gp-wave', name: '진동과 파동' }, { id: 'gp-em', name: '전기와 자기' }, { id: 'gp-therm', name: '열역학' }] },
      { id: 'cm', name: '고전역학', units: [{ id: 'cm-osc', name: '감쇠 진동과 공명' }, { id: 'cm-lag', name: '라그랑주 역학' }] },
      { id: 'em', name: '전자기학', units: [{ id: 'em-pot', name: '전위와 경계 조건' }, { id: 'em-max', name: '맥스웰 방정식' }, { id: 'em-wave', name: '전자기파와 편광' }, { id: 'em-gauge', name: '퍼텐셜과 게이지' }] },
      { id: 'mp', name: '현대물리', units: [{ id: 'mp-rel', name: '특수 상대론' }, { id: 'mp-qm', name: '양자역학 입문' }, { id: 'mp-hyd', name: '수소 원자와 오비탈' }, { id: 'mp-atom', name: '전자 배치와 주기율표' }, { id: 'mp-stat', name: '통계역학 맛보기' }] },
    ],
  },
  {
    id: 'uelec', name: '전기와 반도체', ink: 'green', space: 'fun', courses: [
      { id: 'ec', name: '회로 이론', units: [{ id: 'ec-dc', name: '직류 회로' }, { id: 'ec-rc', name: '과도 응답' }, { id: 'ec-ac', name: '교류와 임피던스' }, { id: 'ec-fil', name: '필터와 주파수 응답' }] },
      { id: 'sd', name: '반도체 물리', units: [{ id: 'sd-band', name: '에너지띠와 캐리어' }, { id: 'sd-tran', name: '드리프트와 확산' }, { id: 'sd-pn', name: 'PN 접합' }, { id: 'sd-mos', name: 'MOSFET' }] },
      { id: 'el', name: '전자 회로', units: [{ id: 'el-dio', name: '다이오드 회로' }, { id: 'el-amp', name: '트랜지스터 증폭기' }, { id: 'el-op', name: '연산 증폭기' }] },
      { id: 'dg', name: '디지털과 컴퓨터', units: [{ id: 'dg-log', name: '논리 회로' }, { id: 'dg-seq', name: '순차 회로' }, { id: 'dg-cpu', name: '컴퓨터 구조' }] },
      { id: 'ic', name: '반도체 만들기', units: [{ id: 'ic-cmos', name: 'CMOS 회로' }, { id: 'ic-fab', name: '공정과 수율' }] },
    ],
  },
  {
    id: 'upart', name: '양자와 입자', ink: 'rose', space: 'fun', courses: [
      { id: 'qa', name: '양자역학의 언어', units: [{ id: 'qa-ket', name: '브라켓과 연산자' }, { id: 'qa-delta', name: '델타함수와 위치·운동량' }, { id: 'qa-spin', name: '스핀과 각운동량' }] },
      { id: 'qe', name: '양자전기역학', units: [{ id: 'qe-path', name: '경로적분' }, { id: 'qe-field', name: '입자의 생성과 소멸' }, { id: 'qe-rel', name: '상대론적 방정식과 반입자' }, { id: 'qe-fey', name: '파인먼 도형과 QED' }] },
      { id: 'pp', name: '입자를 만들고 재기', units: [{ id: 'pp-acc', name: '입자가속기' }, { id: 'pp-kin', name: '충돌과 붕괴의 계산' }] },
      { id: 'qg', name: '대칭과 쿼크', units: [{ id: 'qg-lie', name: '행렬군과 리대수' }, { id: 'pp-iso', name: '아이소스핀과 기묘도' }, { id: 'qg-su3', name: 'SU(3)와 표현' }, { id: 'pp-quark', name: '쿼크모형' }] },
      { id: 'ps', name: '표준모형', units: [{ id: 'pp-color', name: '색과 무거운 쿼크' }, { id: 'pp-sm', name: '약력과 표준모형' }] },
    ],
  },
];
/** 두 공간: 수능과 흥미 공부. 문제·복습·통계·기록이 서로 섞이지 않습니다 */
export const SPACES = { exam: '수능', fun: '흥미 공부' };
export const inSpace = sp => SUBJECTS.filter(s => (s.space || 'exam') === sp);
export const spaceOf = subject => SUBJECTS.find(s => s.id === subject)?.space || 'exam';
/** 난도 → 배점 */
export const POINTS = { math: { 1: 2, 2: 3, 3: 4 }, sci: { 1: 1.5, 2: 2, 3: 2.5 }, soc: { 1: 1.5, 2: 2, 3: 2.5 } };
export const LEVEL_NAME = { 1: '기본', 2: '표준', 3: '심화' };

/** 시험지 구성. 2028 수능 예시문항(평가원, 2025)의 배점과 단원 비율을 따랐습니다. [단원 묶음, 난도, 형식] */
export const BLUEPRINT = {
  math: {
    name: '수학', minutes: 100, full: 100,
    items: [
      ['al', 1, 'c'], ['ca', 1, 'c'], ['st', 1, 'c'],
      ['al', 2, 'c'], ['ca', 2, 'c'], ['st', 2, 'c'], ['al', 2, 'c'], ['ca', 2, 'c'], ['st', 2, 'c'], ['al', 2, 'c'], ['ca', 2, 'c'], ['st', 2, 'c'], ['st', 2, 'c'],
      ['al', 3, 'c'], ['ca', 3, 'c'], ['al', 3, 'c'], ['ca', 3, 'c'], ['ca', 3, 'c'], ['al', 3, 'c'], ['ca', 3, 'c'], ['st', 3, 'c'],
      ['al', 2, 's'], ['ca', 2, 's'], ['al', 2, 's'], ['ca', 2, 's'],
      ['st', 3, 's'], ['al', 3, 's'], ['ca', 3, 's'], ['st', 3, 's'], ['al', 3, 's'],
    ],
  },
  sci: {
    name: '통합과학', minutes: 40, full: 50,
    items: [
      ['s2-env', 1], ['s1-base', 1], ['s1-base', 1], ['s1-mat', 1], ['s2-chg', 1], ['s2-fut', 1], ['s2-chg', 1], ['s2-chg', 1],
      ['s2-fut', 2], ['s2-env', 2], ['s1-mat', 2], ['s2-chg', 2], ['s1-mat', 2], ['s1-mat', 2], ['s1-sys', 2], ['s2-env', 2], ['s2-chg', 2],
      ['s1-sys', 3], ['s1-mat', 3], ['s1-sys', 3], ['s1-mat', 3], ['s1-sys', 3], ['s1-sys', 3], ['s2-chg', 3], ['s2-env', 3],
    ],
  },
  soc: {
    name: '통합사회', minutes: 40, full: 50,
    items: [
      ['h1-view', 1], ['h1-nat', 1], ['h2-right', 1], ['h1-cul', 1], ['h2-just', 1], ['h1-spa', 1], ['h2-mkt', 1], ['h2-peace', 1],
      ['h1-happy', 2], ['h1-nat', 2], ['h1-cul', 2], ['h2-right', 2], ['h1-spa', 2], ['h2-fut', 2], ['h1-nat', 2], ['h2-peace', 2], ['h1-cul', 2],
      ['h1-nat', 3], ['h2-mkt', 3], ['h1-cul', 3], ['h2-just', 3], ['h2-right', 3], ['h1-spa', 3], ['h2-mkt', 3], ['h2-fut', 3],
    ],
  },
};

export const CIRC = ['①', '②', '③', '④', '⑤'];
export const JAMO = ['ㄱ', 'ㄴ', 'ㄷ'];
const COMBOS = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]];
const comboText = c => c.map(i => JAMO[i]).join(', ');

/* ───────── 선택지 만들기 ───────── */
const valOf = x => (typeof x === 'number' ? x : x instanceof Q ? x.v : x.v);
const texOf = x => (typeof x === 'number' ? String(x) : x.t);

/** 수치 선택지: 정답과 흔한 오답을 받아 크기순 5개로 만듭니다. step 은 모자랄 때 채울 간격 */
export function numChoices(r, correct, wrong = [], o = {}) {
  const c = typeof correct === 'number' ? new Q(correct) : correct, cv = valOf(c); const lo = [], hi = []; const has = v => near(cv, v, 1e-9) || [...lo, ...hi].some(p => near(valOf(p), v, 1e-9));
  const ok = x => { const v = valOf(x); return Number.isFinite(v) && !has(v) && (o.min === undefined || v > o.min - 1e-12) && (o.max === undefined || v < o.max + 1e-12); };
  const put = x => { if (ok(x)) (valOf(x) < cv ? lo : hi).push(x); };
  for (const w of r.shuffle(wrong)) { const x = typeof w === 'number' ? (Number.isInteger(w) ? new Q(w) : { v: w, t: String(w) }) : w; if (x) put(x); }
  if (o.fill) for (const x of o.fill) put(x);
  // 정답이 놓일 순위를 먼저 정해 번호가 한쪽으로 몰리지 않게 합니다
  const step = c instanceof Q ? (o.step ? Q.of(o.step) : c.d > 1 ? new Q(1, c.d) : new Q(1)) : null; const room = (dir, need) => { const L = dir < 0 ? lo : hi; if (!step) return Math.min(L.length, need); for (let k = 1; L.length < need && k < 60; k++) put(c.add(step.mul(dir * k))); return Math.min(L.length, need); };
  for (const rank of r.shuffle([0, 1, 2, 3, 4])) {
    if (room(-1, rank) < rank || room(1, 4 - rank) < 4 - rank) continue;
    const take = (L, n) => { const w = L.slice(0, wrong.length + 1), out = w.slice(0, n); return out.length < n ? [...out, ...L.slice(out.length, n)] : out; };
    const all = [c, ...take(lo, rank), ...take(hi, 4 - rank)].sort((a, b) => valOf(a) - valOf(b)); return { list: all.map(x => `$${texOf(x)}$`), answer: all.indexOf(c) };
  }
  return null;
}
/** 글 선택지: 순서를 섞습니다 */
export function textChoices(r, correct, wrong, o = {}) {
  const w = r.shuffle([...new Set(wrong)].filter(x => x !== correct)).slice(0, 4); if (w.length < 4) return null;
  const all = o.keep ? [correct, ...w].sort((a, b) => o.keep.indexOf(a) - o.keep.indexOf(b)) : r.shuffle([correct, ...w]); return { list: all, answer: all.indexOf(correct) };
}
/** ㄱㄴㄷ 합답형. bank: [{t, v, why}] 에서 셋을 골라 보기로 냅니다 */
export function bogi(r, bank, o = {}) {
  let pick = null;
  for (let k = 0; k < 60; k++) {
    const b = o.fixed ? bank.slice(0, 3) : r.sample(bank, 3); const tags = b.map(x => x.g).filter(Boolean); if (new Set(tags).size !== tags.length) continue;
    const n = b.filter(x => x.v).length; if (n === 0) { if (o.fixed) return null; continue; } if (n === 3 && k < 30 && r.bool(0.45) && !o.fixed) continue; pick = b; break;
  }
  if (!pick) return null; if (o.order) pick.sort((a, b) => bank.indexOf(a) - bank.indexOf(b));
  const right = [0, 1, 2].filter(i => pick[i].v); const key = c => c.join();
  const others = r.sample(COMBOS.filter(c => key(c) !== key(right)), 4); const list = [right, ...others].sort((a, b) => COMBOS.findIndex(c => key(c) === key(a)) - COMBOS.findIndex(c => key(c) === key(b)));
  return { bogi: pick.map((x, i) => ({ j: JAMO[i], t: x.t, v: x.v, why: x.why || '' })), choices: { list: list.map(comboText), answer: list.findIndex(c => key(c) === key(right)) } };
}

/* ───────── 생성 ───────── */
export class GenError extends Error {}
export function makeProblem(gen, { seed, level, form } = {}) {
  level = gen.levels.includes(level) ? level : gen.levels[0]; const reasons = [];
  for (let k = 0; k < 80; k++) {
    const r = new Rng(`${gen.id}|${level}|${seed}|${k}`); let p;
    try { p = gen.make(r, level); } catch (e) { reasons.push('오류: ' + e.message); if (reasons.length > 25) throw new GenError(`${gen.id}: ${e.stack || e.message}`); continue; }
    if (!p) { reasons.push('조건 불일치'); continue; }
    const v = finish(gen, p, r, form); if (typeof v === 'string') { reasons.push(v); continue; }
    return { ...v, id: `${gen.id}|${level}|${seed}`, gen: gen.id, title: gen.title, subject: gen.subject, unit: gen.unit, level, seed, tries: k + 1, points: POINTS[gen.subject]?.[level] ?? null };
  }
  throw new GenError(`${gen.id} (난도 ${level}, 씨앗 ${seed}): 80번 시도해도 만들지 못했습니다. ${[...new Set(reasons)].slice(0, 4).join(' / ')}`);
}
function finish(gen, p, r, form) {
  if (p.frac) { p.short = p.frac.n + p.frac.d; } // 확률처럼 분수가 답인 문제: 단답형은 'q/p일 때 p+q'로 묻습니다
  const say = kind => { let t = p.stem || ''; if (p.frac && kind === 'short') return fixJosa(t + (t && !/\s$/.test(t) ? ' ' : '') + josa(p.ask, '은') + ' $\\frac{q}{p}$이다. $p+q$의 값을 구하시오.\n(단, $p$와 $q$는 서로소인 자연수이다.' + (p.tail ? ' ' + p.tail.replace(/^\(단, |\)$/g, '') : '') + ')'); if (p.ask) t += (t && !/\s$/.test(t) ? ' ' : '') + (/몇 ?(배|%|년|개|번)$/.test(p.ask) ? p.ask + (kind === 'short' ? '인지 구하시오.' : '인가?') : kind === 'short' ? josa(p.ask, '을') + ' 구하시오.' : josa(p.ask, '은') + '?'); if (p.tail) t += '\n' + p.tail; return fixJosa(t); };
  const out = { stem: '', hints: (p.hints || []).map(fixJosa), solution: (p.solution || []).map(fixJosa), sim: p.sim || null, target: p.target || null };
  if (p.check) { let ok; try { ok = p.check(); } catch (e) { return '검산 중 오류: ' + e.message; } if (!ok) return '검산 불일치'; out.verified = true; }
  // 답이 0이나 1이라 생각할 것이 없는 문제는 버립니다 (확률이 1, 경우의 수가 1 …)
  if (p.ask && !gen.allowTrivial) { const v = p.frac ? p.frac.v : p.short !== undefined && p.short !== null ? +p.short : p.choices ? +(/^\$(-?[\d.]+)\$$/.exec(p.choices.list[p.choices.answer] || '')?.[1] ?? NaN) : NaN; if ((v === 0 || v === 1) && (/확률$/.test(p.ask) || (/(경우의 수|개수)$/.test(p.ask) && !/근의 개수|교점/.test(p.ask)))) return '너무 뻔한 답'; }
  if (p.bogi) out.bogi = p.bogi.map(b => ({ ...b, t: fixJosa(b.t), why: fixJosa(b.why) }));
  // 숫자를 직접 쓰는 문제(대학 물리·수학): num: {v: 값, unit: 'm/s', tol: 상대 오차, text: 정답 표기}
  if (p.num && (form === 's' || !p.choices || (form !== 'c' && r.bool(0.45)))) { const n = p.num; if (!Number.isFinite(n.v)) return '숫자 정답이 이상함'; return { ...out, stem: say('short') + (n.unit ? ` [단위: $\\mathrm{${n.unit}}$]` : ''), kind: 'num', answer: n.v, ansUnit: n.unit || '', tol: n.tol ?? 0.01, exact: !!n.exact, digits: n.digits || 3, ansTex: n.text || sig(n.v) + (n.unit ? `\\,\\mathrm{${n.unit}}` : '') }; }
  const shortOk = p.short !== undefined && p.short !== null; let useShort = shortOk && (form === 's' || !p.choices || (form !== 'c' && r.bool(0.35)));
  if (form === 'c' && !p.choices) { if (!shortOk) return '객관식 불가'; const c = numChoices(r, p.short, [], { min: 0 }); if (!c) return '선택지 부족'; p.choices = c; useShort = false; }
  if (form === 's' && !shortOk) return '단답형 불가';
  if (useShort) { const a = p.short instanceof Q ? (p.short.isInt ? p.short.n : NaN) : p.short; if (!Number.isInteger(a) || a < 0 || a > 999) return `단답형 정답이 0~999 정수가 아님(${a})`; if (p.frac) out.solution.push(`$\\frac{q}{p}=${p.frac.t}$이므로 $p+q=${a}$입니다.`.replace('$\\frac{q}{p}=1$', '$p=q=1$')); return { ...out, stem: say('short'), kind: 'short', answer: a }; }
  const c = p.choices; if (!c || !c.list || c.list.length !== 5) return '선택지 부족'; if (new Set(c.list).size !== 5) return '선택지 중복'; if (!(c.answer >= 0 && c.answer < 5)) return '정답 번호 오류';
  return { ...out, stem: say('choice'), kind: 'choice', choices: c.list, answer: c.answer };
}

/** 유효숫자 n자리 표기 (TeX) */
export const sig = (x, n = 3) => { if (!Number.isFinite(x)) return String(x); if (x === 0) return '0'; const a = Math.abs(x); if (a >= 0.01 && a < 1e4) return String(+x.toPrecision(n)); const [m, e] = x.toExponential(n - 1).split('e'); return `${+m}\\times10^{${+e}}`; };
/** 맞았는지. 숫자를 직접 쓰는 문제에서 잰 값(p.exact 아님)은 상대 오차 tol까지, 정확한 값(p.exact: 정수·분수)은 똑같거나 소수로 쓴 자리(적어도 p.digits자리)까지 맞아야 합니다. raw는 쓴 글자 그대로 */
export function isRight(p, a, raw) {
  if (a === null || a === undefined) return false; if (p.kind !== 'num') return a === p.answer;
  const v = p.answer, V = Math.abs(v), d = Math.abs(a - v); if (!V) return d <= 1e-9; if (!p.exact) return d <= (p.tol ?? 0.01) * V; if (d <= 1e-6 * V) return true; if (Number.isInteger(v)) return false;
  const m = /^[-+−]?0*(\d*)(?:\.(\d*))?(?:e[-+]?\d+)?$/i.exec(String(raw ?? a).replace(/[\s,]/g, '')); if (!m) return false;
  const last = 10 ** (Math.floor(Math.log10(V)) + 1 - Math.max(p.digits || 3, (m[1] + (m[2] || '')).replace(/^0+/, '').length)); return d <= 0.5001 * last || (!!m[2] && d < last && a * v > 0 && Math.abs(a) < V); // 반올림했거나(0.667) 버림한 값(0.666)
}
/** 직접 쓴 숫자가 어떻게 틀렸는지 짚어 주는 글. 답을 알려 주지는 않습니다. 짐작이 안 되면 빈 글 */
export function missNote(p, a) {
  if (p.kind !== 'num' || !p.answer || !a) return ''; const k = a / p.answer, e = Math.round(Math.log10(Math.abs(k))), like = (x, y) => Math.abs(x / y - 1) < 0.012; if (like(k, -1)) return '부호를 다시 보세요.';
  if (p.exact && Math.abs(p.answer) < 10) return ''; // 작은 정수나 분수는 우연히 맞아떨어지는 일이 많습니다
  if (e && !p.exact && like(Math.abs(k), 10 ** e)) return '10의 거듭제곱이나 단위를 바꾼 곳을 다시 보세요.'; if (like(k, 2) || like(k, 0.5)) return '2를 빠뜨리거나 겹쳐 쓰지 않았는지 보세요.';
  return Math.abs(k - 1) < 0.05 ? (p.exact ? '아주 가까워요. 마지막 계산을 다시 보세요.' : '아주 가까워요. 중간에 반올림을 일찍 하지 않았는지 보세요.') : '';
}

/** 단답형으로 낼 수 있는지. short 에는 true 또는 난도 목록 [2,3] 을 적습니다 */
export const canShort = (g, L) => (Array.isArray(g.short) ? !L || g.short.includes(L) : !!g.short);

/* ───────── 등록부 ───────── */
export class Registry {
  constructor() { this.gens = new Map(); this.sims = new Map(); this.pages = new Map(); this.notes = new Map(); this.units = new Map(); this.modules = []; this.today = []; this.logs = []; this.takes = new Map(); this.current = null; for (const s of SUBJECTS) for (const c of s.courses) for (const u of c.units) this.units.set(u.id, { ...u, subject: s.id, course: c.id, courseName: c.name, indirect: !!c.indirect }); }
  gen(g) {
    if (!g.id || !g.unit || !g.make) throw new Error(`생성기에 id, unit, make 가 필요합니다: ${g.id}`); const u = this.units.get(g.unit); if (!u) throw new Error(`없는 단원: ${g.unit}`);
    if (this.gens.has(g.id)) throw new Error(`생성기 id 중복: ${g.id}`); this.gens.set(g.id, { levels: [2], ...g, subject: u.subject, module: this.current });
  }
  sim(s) { if (!s.id || !s.mount) throw new Error(`시뮬레이터에 id, mount 가 필요합니다: ${s.id}`); if (this.sims.has(s.id)) throw new Error(`시뮬레이터 id 중복: ${s.id}`); this.sims.set(s.id, { ...s, module: this.current }); }
  /** 새 화면: {id, name, mount, space, after: 메뉴에서 이 항목 바로 아래에, count: () => 메뉴에 붙일 수} */
  page(p) { this.pages.set(p.id, { ...p, module: this.current }); }
  /** 단원의 개념 노트: {unit, body, sims: [[id, p, 이름]]} */
  note(n) { if (!this.units.has(n.unit)) throw new Error(`없는 단원: ${n.unit}`); if (this.notes.has(n.unit)) throw new Error(`개념 노트 중복: ${n.unit}`); this.notes.set(n.unit, { ...n, module: this.current }); }
  /** 새 과목 추가: {id, name, ink, space: 'exam'|'fun', courses: [{id, name, units: [{id, name}]}]} */
  subject(s) { if (SUBJECTS.some(x => x.id === s.id)) throw new Error(`과목 id 중복: ${s.id}`); SUBJECTS.push({ space: 'fun', ink: 'violet', ...s }); for (const c of s.courses) for (const u of c.units) this.units.set(u.id, { ...u, subject: s.id, course: c.id, courseName: c.name, indirect: !!c.indirect }); }
  /** 새 단원 추가: {id, name, course, courseName, subject} */
  unit(u) { const s = SUBJECTS.find(x => x.id === u.subject); if (!s) throw new Error(`없는 과목: ${u.subject}`); let c = s.courses.find(x => x.id === u.course); if (!c) { c = { id: u.course, name: u.courseName || u.course, units: [], indirect: true }; s.courses.push(c); } if (!c.units.some(x => x.id === u.id)) c.units.push({ id: u.id, name: u.name }); this.units.set(u.id, { ...u, courseName: c.name, indirect: !!c.indirect }); }
  byUnit(unit) { return [...this.gens.values()].filter(g => g.unit === unit); }
}

/** 조건에 맞는 문제 하나 뽑기. pool: 생성기 배열 */
export function draw(pool, { level, form, avoid = new Set(), rnd = Math.random } = {}) {
  let c = pool.filter(g => (!level || g.levels.includes(level)) && (form !== 's' || canShort(g, level)) && (form !== 'c' || !g.shortOnly)); if (!c.length) c = pool.filter(g => (form !== 's' || canShort(g)) && (form !== 'c' || !g.shortOnly)); if (!c.length) { c = pool; form = undefined; } if (!c.length) return null; // 고른 방식이 없는 유형은 가능한 방식으로
  const fresh = c.filter(g => !avoid.has(g.id)); if (fresh.length) c = fresh;
  for (let k = 0; k < 6; k++) { const g = c[Math.floor(rnd() * c.length)]; try { return makeProblem(g, { seed: Math.floor(rnd() * 1e9).toString(36), level, form: k > 3 ? undefined : form }); } catch (e) { if (k === 5) throw e; } }
}
export function buildExam(reg, subject, rnd = Math.random) {
  const bp = BLUEPRINT[subject], used = new Set(), out = [];
  for (const [u, level, form] of bp.items) { const pool = [...reg.gens.values()].filter(g => g.unit === u || g.unit.startsWith(u + '-')); const p = draw(pool, { level, form, avoid: used, rnd }); if (!p) throw new Error(`${u} 단원에 난도 ${level} 문제가 없습니다`); used.add(p.gen); p.points = POINTS[subject][level]; out.push(p); }
  return { subject, name: bp.name, minutes: bp.minutes, full: bp.full, items: out };
}
