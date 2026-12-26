// 대학 과목 모듈들이 함께 쓰는 도구 (답 만들기, 단위 표기, 검산용 계산). 폴더 이름이 _ 로 시작해서 모듈로는 불러오지 않습니다.
export const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
export const rel = (a, b, e = 1e-3) => Math.abs(a - b) <= e * Math.max(1e-300, Math.abs(a), Math.abs(b));

/* ───────── 검산용 선형대수 ───────── */
export const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
export const app = (A, v) => A.map(r => r.reduce((s, x, k) => s + x * v[k], 0));
export const tr = A => A[0].map((_, j) => A.map(r => r[j]));
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = a => Math.sqrt(dot(a, a));
/** 가우스 소거로 구한 기약 행 사다리꼴과 계수 */
export function rref(M, cols) { const A = M.map(r => r.slice()), n = cols ?? A[0].length, piv = []; let r = 0; for (let c = 0; c < n && r < A.length; c++) { let p = r; for (let i = r; i < A.length; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; if (Math.abs(A[p][c]) < 1e-9) continue; [A[r], A[p]] = [A[p], A[r]]; const k = A[r][c]; A[r] = A[r].map(x => x / k); for (let i = 0; i < A.length; i++) if (i !== r) { const m = A[i][c]; A[i] = A[i].map((x, j) => x - m * A[r][j]); } piv.push(c); r++; } return { A, rank: r, piv }; }
export const rank = M => rref(M).rank;
/** 소거법으로 구한 행렬식 (여인수 전개로 만든 답을 검산할 때 씁니다) */
export function det(M) { const A = M.map(r => r.slice()), n = A.length; let d = 1; for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; if (Math.abs(A[p][c]) < 1e-12) return 0; if (p !== c) { [A[c], A[p]] = [A[p], A[c]]; d = -d; } d *= A[c][c]; for (let i = c + 1; i < n; i++) { const m = A[i][c] / A[c][c]; for (let j = c; j < n; j++) A[i][j] -= m * A[c][j]; } } return d; }
export const inv = M => { const n = M.length, R = rref(M.map((r, i) => [...r, ...M.map((_, j) => +(i === j))]), n); return R.rank < n ? null : R.A.map(r => r.slice(n)); };
export const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));

/* ───────── 검산용 수치 계산 ───────── */
/** 연립 미분방정식 y' = f(t, y) (y 는 배열) 를 4차 룽게-쿠타로 */
export function rk4(f, y0, t0, t1, n = 4000) { let y = y0.slice(), t = t0; const h = (t1 - t0) / n, ad = (a, b, k) => a.map((x, i) => x + k * b[i]); for (let i = 0; i < n; i++) { const a = f(t, y), b = f(t + h / 2, ad(y, a, h / 2)), c = f(t + h / 2, ad(y, b, h / 2)), d = f(t + h, ad(y, c, h)); y = y.map((v, j) => v + h * (a[j] + 2 * b[j] + 2 * c[j] + d[j]) / 6); t += h; } return y; }
export const simpson = (f, a, b, n = 2000) => { if (a === b) return 0; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
/** 반무한 구간 적분: x = t/(1-t) 로 바꿔 중점법으로 */
export const toInf = (f, a = 0, n = 40000) => { let s = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a + t / (1 - t), v = f(x) / (1 - t) ** 2; if (Number.isFinite(v)) s += v; } return s / n; };
export const dbl = (f, a, b, c, d, n = 160) => simpson(x => simpson(y => f(x, y), typeof c === 'function' ? c(x) : c, typeof d === 'function' ? d(x) : d, n), a, b, n);
/** 편미분 (중앙 차분) */
export const pd = (f, p, i, h = 1e-4) => { const a = p.slice(), b = p.slice(); a[i] += h; b[i] -= h; return (f(...a) - f(...b)) / (2 * h); };
export const pd2 = (f, p, i, j, h = 1e-3) => pd((...x) => pd(f, x, j, h), p, i, h);
/** 최댓값 찾기 (촘촘히 훑고 좁히기) */
export const maxOf = (f, a, b, n = 4000) => { let x = a, m = -Infinity; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, v = f(t); if (v > m) { m = v; x = t; } } let h = (b - a) / n; for (let k = 0; k < 60; k++) { for (const t of [x - h, x + h]) if (t >= a && t <= b && f(t) > m) { m = f(t); x = t; } h *= 0.6; } return { x, v: m }; };

/* ───────── 상수 (문제에 쓰는 값) ───────── */
export const K = { g: 9.8, c: 3.0e8, G: 6.67e-11, h: 6.63e-34, hbar: 1.055e-34, e: 1.6e-19, me: 9.11e-31, mp: 1.67e-27, k: 1.38e-23, R: 8.31, NA: 6.02e23, ke: 9.0e9, eps0: 8.85e-12, mu0: 4 * Math.PI * 1e-7, sigma: 5.67e-8, hc: 1240, ME: 5.97e24, RE: 6.37e6 };

const nice = x => { const p = 10 ** Math.floor(Math.log10(x)); return Math.max(1, Math.round([1, 2, 5, 10].find(k => k * p >= x) * p)); };
export default function tools(lab) {
  const { sig, num, txt, Q, q } = lab;
  /** 단위를 붙인 수식: u(3.2,'m/s') → 3.2\,\mathrm{m/s}. 퍼센트와 도는 숫자에 바로 붙입니다 */
  const un = unit => !unit ? '' : unit === '\\%' ? unit : unit === '^\\circ' ? '{}^\\circ' : `\\,\\mathrm{${unit}}`, u = (x, unit, n = 3) => (typeof x === 'number' ? sig(x, n) : x) + un(unit);
  /** 등호까지 붙이기: 딱 떨어지면 =, 반올림했으면 ≈ 를 씁니다. ap(3.2,'m/s') → =3.2\,\mathrm{m/s}, aq(1/3) → \approx 0.333 */
  const ex = (x, n) => (typeof x === 'number' && Math.abs(+x.toPrecision(n) - x) <= 1e-9 * Math.abs(x) ? '=' : '\\approx '), ap = (x, unit, n = 3) => ex(x, n) + u(x, unit, n), aq = (x, n = 3) => ex(x, n) + sig(x, n);
  /** 정답 하나와 흔한 오답으로 '직접 쓰기'와 '객관식'을 함께 만듭니다. 값이 크기순으로 놓이고 정답 번호가 고르게 퍼집니다 */
  function val(r, v, wrong = [], o = {}) {
    const unit = un(o.u), n = o.n || 3, show = x => (typeof x === 'object' ? x.t : sig(x, n)) + unit, V = x => (typeof x === 'object' ? x.v : x), out = { num: { v, unit: o.u, tol: o.tol, digits: o.digits || n, text: (o.t ?? sig(v, n)) + unit } };
    const L = [{ v, t: (o.t ?? sig(v, n)) + unit }], gap = o.gap ?? 0.04, ok = (a, t) => Number.isFinite(a) && (o.any || v === 0 || Math.sign(a) === Math.sign(v)) && !L.some(z => Math.abs(z.v - a) <= gap * Math.max(Math.abs(z.v), Math.abs(a)) || z.t === t); const side = [[], []], put = w => { const a = V(w), t = show(w); if (a !== v && ok(a, t) && ![...side[0], ...side[1]].some(z => z.t === t || Math.abs(z.v - a) <= gap * Math.max(Math.abs(z.v), Math.abs(a)))) side[+(a > v)].push({ v: a, t }); };
    r.shuffle(wrong).forEach(put); const given = [side[0].length, side[1].length]; if (!o.t && v !== 0) for (const k of r.shuffle([1 / 2, 2, 1 / 4, 4, 2 / 3, 3 / 2, 1 / 3, 3, 3 / 4, 4 / 3, 0.6, 1.7])) put(v * k); if (o.fill) o.fill.forEach(put);
    // 정답이 놓일 자리를 먼저 정합니다. 흔한 오답은 되도록 모두 살립니다
    const can = [0, 1, 2, 3, 4].filter(k => side[0].length >= k && side[1].length >= 4 - k), good = can.filter(k => k >= Math.min(given[0], 4 - Math.min(given[1], 4)) && 4 - k >= Math.min(given[1], 4 - Math.min(given[0], 4))), k = can.length ? r.pick(good.length && r.bool(0.6) ? good : can) : -1; if (k < 0) return out;
    const all = [L[0], ...side[0].slice(0, k), ...side[1].slice(0, 4 - k)].sort((a, b) => a.v - b.v); return { ...out, choices: { list: all.map(x => `$${x.t}$`), answer: all.indexOf(L[0]) } };
  }
  /** 정수·유리수 정답 */
  function int(r, v, wrong = [], o = {}) { const x = Q.of(v), a = Math.abs(x.v), c = num(r, x, wrong.filter(w => w instanceof Q || Number.isInteger(w)), a >= 40 && x.isInt && !o.step ? { ...o, step: nice(a / 11) } : o); // 흔한 오답과 가까우면 소수 자릿수를 더 요구합니다
    let digits = 3; if (!x.isInt) for (const w of wrong) { const g = Math.abs((w instanceof Q ? w.v : +w) - x.v); while (g > 1e-9 && digits < 6 && 0.6 * 10 ** (Math.floor(Math.log10(a || 1)) + 1 - digits) > g / 2) digits++; }
    return { num: { v: x.v, text: x.t + un(o.u), unit: o.u, exact: true, digits }, ...(c ? { choices: o.u ? { ...c, list: c.list.map(s => s.replace(/\$$/, () => un(o.u) + '$')) } : c } : {}) }; }
  /** 식이나 글이 답인 객관식 */
  const say = (r, right, wrong) => ({ choices: txt(r, right, wrong) });
  const mat = m => `\\begin{pmatrix}${m.map(r => r.map(x => (x instanceof Q ? x.t : typeof x === 'number' ? String(x) : x)).join(' & ')).join('\\\\')}\\end{pmatrix}`, vec = v => mat(v.map(x => [x]));
  /** 부호를 붙여 잇기: lin([[2,'x'],[-1,'y'],[3,'']]) → 2x-y+3 */
  const lin = ts => { let s = ''; for (const [k0, x] of ts) { const k = Q.of(k0); if (k.n === 0) continue; const a = k.abs(), b = x ? (a.eq(1) ? '' : a.t) + x : a.t; s += (k.n < 0 ? '-' : s ? '+' : '') + b; } return s || '0'; };
  /** ㄱㄴㄷ 문제. bank: [글, 참인지, 설명, 묶음(같은 묶음은 하나만), 참인지 계산으로 확인하는 함수] */
  function bq(r, stem, bank, hints, o = {}) {
    const b = lab.bogi(r, bank.filter(Boolean).map(([t, v, why, g]) => ({ t, v: !!v, why, g })), o); if (!b) return null; const T = new Map(bank.filter(Boolean).map(x => [x[0], x]));
    return { stem: stem + '\n옳은 것만을 &lt;보기&gt;에서 있는 대로 고른 것은?' + (o.tail ? '\n' + o.tail : ''), bogi: b.bogi, choices: b.choices, hints, solution: o.solution || [], check: () => b.bogi.every(x => { const f = T.get(x.t)?.[4]; return !f || !!f() === x.v; }), sim: o.sim };
  }
  return { u, ap, aq, val, int, say, mat, vec, lin, bq, near, rel, K, sig, q, Q };
}
