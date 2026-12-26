// 부울 대수: 식 계산, 수식 표기, 진리표, 카르노 맵 최소화. 식은 'A' | ['!',x] | ['&',…] | ['|',…] | ['^',a,b]
const R = n => Array.from({ length: n }, (_, i) => i);
export const ev = (e, m) => (typeof e === 'string' ? (e === '0' ? 0 : e === '1' ? 1 : m[e]) : e[0] === '!' ? 1 - ev(e[1], m) : e[0] === '&' ? +e.slice(1).every(x => ev(x, m)) : e[0] === '|' ? +e.slice(1).some(x => ev(x, m)) : ev(e[1], m) ^ ev(e[2], m));
export const envs = vs => R(2 ** vs.length).map(k => Object.fromEntries(vs.map((v, i) => [v, (k >> (vs.length - 1 - i)) & 1])));
/** 진리표의 출력 열을 '0110…' 문자열로 */
export const tt = (e, vs) => envs(vs).map(m => ev(e, m)).join('');
export const vars = e => (typeof e === 'string' ? (/[01]/.test(e) ? [] : [e]) : [...new Set(e.slice(1).flatMap(vars))]).sort();
/** 수식으로 쓰기 */
export function tx(e) {
  if (typeof e === 'string') return e; if (e[0] === '!') return `\\overline{${tx(e[1])}}`; if (e[0] === '|') return e.slice(1).map(x => (typeof x !== 'string' && x[0] === '|' ? `(${tx(x)})` : tx(x))).join('+'); if (e[0] === '^') return e.slice(1).map(x => (typeof x !== 'string' && x[0] !== '!' ? `(${tx(x)})` : tx(x))).join('\\oplus ');
  return e.slice(1).map((x, i, a) => { const t = typeof x !== 'string' && x[0] !== '!' ? `(${tx(x)})` : tx(x), p = a[i - 1]; return (i && typeof x !== 'string' && x[0] === '!' && typeof p !== 'string' && p[0] === '!' ? '\\,' : '') + t; }).join('');
}
export const count = e => (typeof e === 'string' ? 1 : e.slice(1).reduce((s, x) => s + count(x), 0));

/* ───── 카르노 맵 ───── */
export const GRAY = [0, 1, 3, 2];
const bits = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
/** 켜진 칸 on(번호 배열)을 덮는 가장 간단한 곱의 합. 묶음은 {m: 무시하는 자리, v: 값}. all 은 비용이 가장 작은 모든 답 */
export function minimize(on, n, dc = []) {
  const N = 1 << n, S = new Set(on), D = new Set([...on, ...dc]); if (!S.size) return { all: [[]], primes: [] }; const cubes = []; for (let m = 0; m < N; m++) for (let v = 0; v < N; v++) if (!(v & m)) { let ok = true; for (let s = m; ; s = (s - 1) & m) { if (!D.has(v | s)) { ok = false; break; } if (!s) break; } if (ok) cubes.push({ m, v }); }
  const P = cubes.filter(a => !cubes.some(b => b !== a && (a.m & b.m) === a.m && a.m !== b.m && (a.v & ~b.m) === b.v)), cov = P.map(p => [...S].filter(x => (x & ~p.m) === p.v)), U = P.map((p, i) => i).filter(i => cov[i].length);
  let best = Infinity, all = []; const L = [...S], lit = p => n - bits(p.m); const go = (left, use, cost) => { if (cost > best) return; if (!left.length) { const k = use.slice().sort((a, b) => a - b); if (cost < best) { best = cost; all = []; } if (!all.some(a => a.join() === k.join())) all.push(k); return; } const x = left[0]; for (const i of U) if (cov[i].includes(x) && !use.includes(i)) go(left.filter(y => !cov[i].includes(y)), [...use, i], cost + 100 + lit(P[i])); }; go(L, [], 0);
  // 필요 없는 묶음이 섞인 덮개는 뺍니다
  all = all.filter(a => a.every(i => L.some(x => a.filter(j => cov[j].includes(x)).length === 1 && cov[i].includes(x)))); return { all: all.map(a => a.map(i => P[i])), primes: U.map(i => P[i]) };
}
/** 묶음 → 곱 항 */
export const cube = (c, vs) => { const n = vs.length, t = vs.map((v, i) => { const b = 1 << (n - 1 - i); return c.m & b ? null : c.v & b ? v : ['!', v]; }).filter(Boolean); return !t.length ? '1' : t.length === 1 ? t[0] : ['&', ...t]; };
export const sop = (cs, vs) => { const t = cs.map(c => cube(c, vs)).sort((a, b) => { const k = x => vs.map(v => { const z = typeof x === 'string' ? [x] : x[0] === '!' ? [x] : x.slice(1); return z.some(y => y === v) ? 0 : z.some(y => y[0] === '!' && y[1] === v) ? 1 : 2; }).join(''); return k(a) < k(b) ? -1 : 1; }); return !t.length ? '0' : t.length === 1 ? t[0] : ['|', ...t]; };
