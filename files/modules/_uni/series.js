// 식의 나무(app/ui/js/sim/expr.js 의 compile 결과 f)를 따라가며 테일러 계수와 복소수 값을 정확히 구합니다
import { compile } from '../../app/ui/js/sim/expr.js';
export { compile };

/* ───────── 거듭제곱급수: [c0, c1, …, cn] 끼리의 계산 ───────── */
const con = (v, n) => { const o = new Array(n + 1).fill(0); o[0] = v; return o; };
const mulS = (a, b) => a.map((_, k) => { let s = 0; for (let i = 0; i <= k; i++) s += a[i] * b[k - i]; return s; });
const divS = (a, b) => { const c = []; for (let k = 0; k < a.length; k++) { let s = a[k]; for (let i = 1; i <= k; i++) s -= b[i] * c[k - i]; c.push(s / b[0]); } return c; };
const expS = a => { const E = [Math.exp(a[0])]; for (let k = 1; k < a.length; k++) { let s = 0; for (let i = 1; i <= k; i++) s += i * a[i] * E[k - i]; E.push(s / k); } return E; };
const lnS = a => { const L = [Math.log(a[0])]; for (let k = 1; k < a.length; k++) { let s = 0; for (let i = 1; i < k; i++) s += i * L[i] * a[k - i]; L.push((a[k] - s / k) / a[0]); } return L; };
const powS = (a, r) => { if (Number.isInteger(r) && r >= 0 && r <= 64) { let o = con(1, a.length - 1); for (let i = 0; i < r; i++) o = mulS(o, a); return o; } const P = [Math.pow(a[0], r)]; for (let k = 1; k < a.length; k++) { let s = 0; for (let i = 1; i <= k; i++) s += (r * i - (k - i)) * a[i] * P[k - i]; P.push(s / k / a[0]); } return P; };
const scS = a => { const S = [Math.sin(a[0])], C = [Math.cos(a[0])]; for (let k = 1; k < a.length; k++) { let s = 0, c = 0; for (let i = 1; i <= k; i++) { s += i * a[i] * C[k - i]; c -= i * a[i] * S[k - i]; } S.push(s / k); C.push(c / k); } return [S, C]; };
/** 안쪽 함수의 미분에 g'(a) 를 곱해 적분: y = g(a) */
const viaD = (a, y0, d) => { const da = a.map((_, k) => (k + 1 < a.length ? (k + 1) * a[k + 1] : 0)), p = mulS(da, d); return a.map((_, k) => (k ? p[k - 1] / k : y0)); };
const isC = a => a.every((x, i) => !i || x === 0);
const SER = {
  '+': (a, b) => a.map((x, i) => x + b[i]), '-': (a, b) => a.map((x, i) => x - b[i]), '*': mulS, '/': divS, neg: a => a.map(x => -x),
  '^': (a, b) => (isC(b) ? powS(a, b[0]) : expS(mulS(b, lnS(a)))), exp: expS, ln: lnS, log: (a, b) => { const k = lnS(b || a), q = b ? lnS(a) : con(Math.LN10, a.length - 1); return divS(k, q); },
  sqrt: a => powS(a, 0.5), cbrt: a => (a[0] < 0 ? powS(a.map(x => -x), 1 / 3).map(x => -x) : powS(a, 1 / 3)), sin: a => scS(a)[0], cos: a => scS(a)[1], tan: a => { const [s, c] = scS(a); return divS(s, c); },
  atan: a => viaD(a, Math.atan(a[0]), divS(con(1, a.length - 1), SER['+'](con(1, a.length - 1), mulS(a, a)))), asin: a => viaD(a, Math.asin(a[0]), powS(SER['-'](con(1, a.length - 1), mulS(a, a)), -0.5)), acos: a => SER.neg(SER.asin(a)).map((x, i) => (i ? x : Math.acos(a[0]))),
  abs: a => (a[0] > 0 ? a : a[0] < 0 ? a.map(x => -x) : con(NaN, a.length - 1)),
};
/** f(식의 나무)를 x=a 둘레에서 n차까지 펼친 계수. 펼칠 수 없으면 null */
export function series(f, a, n, v = 'x', env = {}) {
  const go = t => { if (t.k === 'num') return con(t.v, n); if (t.k === 'var') { if (t.v !== v) return con(+env[t.v], n); const o = con(a, n); if (n) o[1] = 1; return o; } const g = SER[t.k]; if (!g) throw 0; return g(...t.c.map(go)); };
  try { const o = go(f); return o.every(Number.isFinite) ? o : null; } catch { return null; }
}

/** 수렴 반지름의 어림값. 모든 실수면 Infinity, 알 수 없으면 null. 높은 차수 계수가 줄어드는 빠르기를 봅니다 */
export function radius(f, a) {
  const T = series(f, a, 120); if (!T) return null; const top = (lo, hi) => { let b = null; for (let k = lo; k <= hi; k++) if (T[k] !== 0 && (!b || Math.log(Math.abs(T[k])) > b[1])) b = [k, Math.log(Math.abs(T[k]))]; return b; };
  const A = top(18, 42), B = top(58, 82), D = top(96, 120); if (!A || !B || !D) return T.slice(43).every(x => x === 0) ? Infinity : null; const s1 = (B[1] - A[1]) / (B[0] - A[0]), s2 = (D[1] - B[1]) / (D[0] - B[0]), r = Math.exp(-s2); if (s1 - s2 > 0.16) return Infinity;
  // 계산 오차가 만든 가짜 벽인지 확인: 정말 벽이라면 바로 바깥에서 다항식이 크게 빗나갑니다
  for (const x of [1.12 * r, -1.12 * r]) { let y = 0; for (let k = 120; k >= 0; k--) y = y * x + T[k]; const v = +f({ x: a + x }); if (Number.isFinite(v) && Math.abs(y - v) < 0.02 * (1 + Math.abs(v))) return null; } return r;
}

/* ───────── 복소수 [실수부, 허수부] ───────── */
export const C = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return d < 1e-300 ? [NaN, NaN] : [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  abs: a => Math.hypot(a[0], a[1]), arg: a => Math.atan2(a[1], a[0]), exp: a => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; }, ln: a => [Math.log(C.abs(a)), C.arg(a)],
  pow: (a, b) => { if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 64) { let o = [1, 0]; for (let i = 0; i < Math.abs(b[0]); i++) o = C.mul(o, a); return b[0] < 0 ? C.div([1, 0], o) : o; } if (a[0] === 0 && a[1] === 0) return b[0] > 0 ? [0, 0] : [NaN, NaN]; return C.exp(C.mul(b, C.ln(a))); },
  sqrt: a => C.pow(a, [0.5, 0]), sin: a => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])], cos: a => [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])], tan: a => C.div(C.sin(a), C.cos(a)),
};
const CF = { '+': C.add, '-': C.sub, '*': C.mul, '/': C.div, neg: a => [-a[0], -a[1]], '^': C.pow, exp: C.exp, ln: C.ln, sqrt: C.sqrt, sin: C.sin, cos: C.cos, tan: C.tan, abs: a => [C.abs(a), 0] };
/** 'z^2+i' → z => [실수부, 허수부] */
export function complexFn(src) {
  const c = compile(src), bad = [...c.vars].find(v => !['z', 'i'].includes(v)); if (bad) throw new Error(`글자는 z와 i만 쓸 수 있어요 (‘${bad}’)`);
  const go = t => { if (t.k === 'num') { const v = [t.v, 0]; return () => v; } if (t.k === 'var') { if (t.v === 'i') { const v = [0, 1]; return () => v; } return z => z; } const g = CF[t.k]; if (!g) throw new Error('복소수에서는 쓸 수 없는 기호가 있어요'); const [a, b] = t.c.map(go); return b ? z => g(a(z), b(z)) : z => g(a(z)); }; return go(c.f);
}
