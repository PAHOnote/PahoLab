// 무작위 시행 실험. 화면(index.js)과 작업자(worker.js)가 함께 씁니다.
// run(횟수, 조건, 개수표, 난수) 는 결과 번호마다 나온 횟수를 셉니다. theory(조건) 는 정확한 확률입니다.
import { compile } from '../../app/ui/js/sim/expr.js';

/** 빠른 난수 (xoshiro128**) */
export class Rand {
  constructor(seed) { let z = seed >>> 0; const n = () => { z = (z + 0x9e3779b9) | 0; let t = z ^ (z >>> 16); t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15; t = Math.imul(t, 0x735a2d97); return t ^ (t >>> 15); }; this.a = n(); this.b = n(); this.c = n(); this.d = n() | 1; }
  u() { const m = Math.imul(this.b, 5), r = Math.imul((m << 7) | (m >>> 25), 9), t = this.b << 9; this.c ^= this.a; this.d ^= this.b; this.b ^= this.c; this.a ^= this.d; this.c ^= t; this.d = (this.d << 11) | (this.d >>> 21); return r >>> 0; }
  /** 0 이상 k 미만의 정수 */
  k(k) { return (this.u() * k / 4294967296) | 0; }
  f() { return this.u() / 4294967296; }
}
const C = (n, r) => { if (r < 0 || r > n) return 0; let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return x; };
const lf = [0]; for (let i = 1; i < 400; i++) lf[i] = lf[i - 1] + Math.log(i); const bin = (n, k, p) => (p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)));
const yes = p => [1 - p, p];
const LET = ['a', 'b', 'c', 'd', 'f', 'g'];
/** 조건식 실험: 쓰인 글자를 차례로 뽑은 수로 봅니다 */
export function condition(src, m, distinct) {
  const c = compile(src), vs = [...c.vars].sort((x, y) => LET.indexOf(x) - LET.indexOf(y)); for (const v of vs) if (!LET.includes(v)) throw new Error(`‘${v}’는 쓸 수 없어요. 뽑은 수는 a, b, c, d, f, g로 써 주세요`); if (!vs.length) throw new Error('뽑은 수 a, b, c가 들어간 조건을 써 주세요');
  const n = LET.indexOf(vs[vs.length - 1]) + 1; if (distinct && n > m) throw new Error('뽑을 수보다 뽑는 횟수가 더 많아요'); return { f: c.f, n };
}
/** 모든 경우를 하나씩 세어 정확한 확률을 구합니다 */
export function exact(src, m, distinct) { const { f, n } = condition(src, m, distinct), e = {}; let hit = 0, all = 0; const used = new Uint8Array(m + 1); if ((distinct ? 1 : m ** n) > 3e7) return null; const go = i => { if (i === n) { all++; if (f(e)) hit++; return; } for (let v = 1; v <= m; v++) { if (distinct && used[v]) continue; used[v]++; e[LET[i]] = v; go(i + 1); used[v]--; } }; go(0); return { hit, all, n }; }

export const EXPS = {
  cond: {
    name: '조건을 직접 쓰기', q: '조건을 만족시킬 확률', args: [['m', '1부터 몇까지', 2, 20, 1, 6]], text: ['src', '조건 (a, b, c는 차례로 나온 수)', 'a<b<c'], flag: ['distinct', '한 번 나온 수는 다시 안 나오게', false], bool: true, size: () => 2,
    run(n, { src, m, distinct }, h, r) { const { f, n: k } = condition(src, m, distinct), e = {}; if (!distinct) { for (let i = 0; i < n; i++) { for (let j = 0; j < k; j++) e[LET[j]] = 1 + r.k(m); h[f(e) ? 1 : 0]++; } return; } const d = Array.from({ length: m }, (_, i) => i + 1); for (let i = 0; i < n; i++) { for (let j = 0; j < k; j++) { const q = j + r.k(m - j), t = d[j]; d[j] = d[q]; d[q] = t; e[LET[j]] = d[j]; } h[f(e) ? 1 : 0]++; } },
    theory({ src, m, distinct }) { const x = exact(src, m, distinct); return x ? yes(x.hit / x.all) : null; },
    one({ src, m, distinct }, r) { const { f, n } = condition(src, m, distinct), e = {}, L = []; for (let j = 0; j < n; j++) { let v; do v = 1 + r.k(m); while (distinct && L.includes(v)); L.push(v); e[LET[j]] = v; } const ok = f(e) ? 1 : 0; return [ok, `${L.map((v, i) => `${LET[i]}=${v}`).join(', ')} → ${ok ? '만족' : '아님'}`]; },
  },
  dice: {
    name: '주사위 여러 개의 눈의 합', q: '합이 고른 범위에 있을 확률', args: [['k', '주사위 수', 1, 10, 1, 2]], size: a => 5 * a.k + 1, val: (i, a) => i + a.k,
    run(n, { k }, h, r) { for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += r.k(6); h[s]++; } },
    theory({ k }) { let p = [1]; for (let j = 0; j < k; j++) { const q = new Array(p.length + 5).fill(0); p.forEach((x, i) => { for (let v = 0; v < 6; v++) q[i + v] += x / 6; }); p = q; } return p; },
    one({ k }, r) { const L = Array.from({ length: k }, () => r.k(6)); const s = L.reduce((a, b) => a + b, 0); return [s, `${L.map(v => '⚀⚁⚂⚃⚄⚅'[v]).join(' ')}  합 ${s + k}`]; },
  },
  bag: {
    name: '주머니에서 공을 한꺼번에 꺼내기', q: '흰 공의 수가 고른 범위에 있을 확률', args: [['a', '흰 공', 1, 12, 1, 4], ['b', '검은 공', 1, 12, 1, 3], ['k', '꺼내는 공', 1, 12, 1, 3]], fix: a => { a.k = Math.min(a.k, a.a + a.b); }, size: a => a.k + 1, val: i => i,
    run(n, { a, b, k }, h, r) { const T = a + b; for (let i = 0; i < n; i++) { let w = a, s = 0; for (let j = 0; j < k; j++) if (r.k(T - j) < w) { w--; s++; } h[s]++; } },
    theory: ({ a, b, k }) => Array.from({ length: k + 1 }, (_, i) => C(a, i) * C(b, k - i) / C(a + b, k)),
    one({ a, b, k }, r) { let w = a, s = 0, t = ''; for (let j = 0; j < k; j++) { const y = r.k(a + b - j) < w; if (y) { w--; s++; } t += y ? '○' : '●'; } return [s, `${t}  흰 공 ${s}개`]; },
  },
  walk: {
    name: '동전을 던져 점 움직이기', q: '위치가 고른 범위에 있을 확률', args: [['n', '던지는 횟수', 1, 60, 1, 8], ['u', '앞면이면 +', 1, 5, 1, 2], ['d', '뒷면이면 −', 0, 5, 1, 1], ['p', '앞면이 나올 확률', 0.05, 0.95, 0.01, 0.5]], size: a => a.n + 1, val: (i, a) => a.u * i - a.d * (a.n - i),
    run(n, { n: m, p }, h, r) { const t = p * 4294967296; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < m; j++) if (r.u() < t) s++; h[s]++; } },
    theory: ({ n, p }) => Array.from({ length: n + 1 }, (_, i) => bin(n, i, p)),
    one({ n, u, d, p }, r) { let s = 0, t = ''; for (let j = 0; j < n; j++) { const y = r.f() < p; if (y) s++; if (n <= 24) t += y ? '앞' : '뒤'; } return [s, `${t} 앞면 ${s}번 → 위치 ${u * s - d * (n - s)}`]; },
  },
  birth: {
    name: '생일이 같은 사람이 있을까', q: '생일이 같은 두 사람이 있을 확률', args: [['k', '사람 수', 2, 80, 1, 23]], bool: true, size: () => 2,
    run(n, { k }, h, r) { const s = new Int32Array(365).fill(-1); for (let i = 0; i < n; i++) { let y = 0; for (let j = 0; j < k; j++) { const d = r.k(365); if (s[d] === i) { y = 1; break; } s[d] = i; } h[y]++; } },
    theory({ k }) { let q = 1; for (let i = 0; i < k; i++) q *= (365 - i) / 365; return yes(1 - q); },
    one({ k }, r) { const L = Array.from({ length: k }, () => r.k(365)), S = new Set(), D = new Set(); L.forEach(d => (S.has(d) ? D.add(d) : S.add(d))); const nm = d => { const x = new Date(2027, 0, 1 + d); return `${x.getMonth() + 1}월 ${x.getDate()}일`; }; return [D.size ? 1 : 0, D.size ? `${[...D].map(nm).join(', ')}이 겹침` : '모두 다름']; },
  },
  monty: {
    name: '문 뒤의 자동차 (몬티 홀)', q: '자동차를 얻을 확률', args: [['m', '문의 수', 3, 10, 1, 3]], flag: ['sw', '사회자가 나머지를 연 뒤 선택을 바꾼다', true], bool: true, size: () => 2,
    run(n, { m, sw }, h, r) { for (let i = 0; i < n; i++) { const car = r.k(m), my = r.k(m); let left = car; if (my === car) { left = r.k(m - 1); if (left >= my) left++; } h[(sw ? left : my) === car ? 1 : 0]++; } },
    theory: ({ m, sw }) => yes(sw ? (m - 1) / m : 1 / m),
    one({ m, sw }, r) { const car = r.k(m), my = r.k(m); let left = car; if (my === car) { left = r.k(m - 1); if (left >= my) left++; } const w = (sw ? left : my) === car ? 1 : 0; return [w, `처음 ${my + 1}번, 남은 문 ${left + 1}번, 자동차 ${car + 1}번 → ${w ? '성공' : '실패'}`]; },
  },
  match: {
    name: '모자 되찾기 (자기 것을 받는 사람 수)', q: '자기 모자를 받은 사람 수가 고른 범위에 있을 확률', args: [['k', '사람 수', 2, 12, 1, 5]], size: a => a.k + 1, val: i => i, lo0: true,
    run(n, { k }, h, r) { const d = new Uint8Array(k); for (let i = 0; i < k; i++) d[i] = i; for (let i = 0; i < n; i++) { let s = 0; for (let j = k - 1; j > 0; j--) { const q = r.k(j + 1), t = d[j]; d[j] = d[q]; d[q] = t; if (d[j] === j) s++; } if (d[0] === 0) s++; h[s]++; } },
    theory({ k }) { const D = [1, 0]; for (let i = 2; i <= k; i++) D[i] = (i - 1) * (D[i - 1] + D[i - 2]); let F = 1; for (let i = 2; i <= k; i++) F *= i; return Array.from({ length: k + 1 }, (_, i) => C(k, i) * D[k - i] / F); },
    one({ k }, r) { const d = Array.from({ length: k }, (_, i) => i); for (let j = k - 1; j > 0; j--) { const q = r.k(j + 1); [d[j], d[q]] = [d[q], d[j]]; } const s = d.filter((x, i) => x === i).length; return [s, `받은 모자: ${d.map(x => x + 1).join(' ')} → 맞은 사람 ${s}명`]; },
  },
  coupon: {
    name: '모든 종류를 모을 때까지 뽑기', q: '뽑은 횟수가 고른 범위에 있을 확률', args: [['k', '종류 수', 2, 20, 1, 6]], size: a => Math.ceil(a.k * (Math.log(a.k) + 7)) + 1, val: i => i,
    run(n, { k }, h, r) { const s = new Int32Array(k).fill(-1), M = h.length - 1; for (let i = 0; i < n; i++) { let got = 0, t = 0; while (got < k) { t++; const c = r.k(k); if (s[c] !== i) { s[c] = i; got++; } } h[t < M ? t : M]++; } },
    theory({ k }) { const M = Math.ceil(k * (Math.log(k) + 7)), o = new Array(M + 1).fill(0); let p = new Array(k + 1).fill(0); p[0] = 1; let done = 0; for (let t = 1; t <= M; t++) { const q = new Array(k + 1).fill(0); for (let j = 0; j < k; j++) { q[j] += p[j] * j / k; q[j + 1] += p[j] * (k - j) / k; } o[t] = q[k]; done += q[k]; q[k] = 0; p = q; } o[M] += 1 - done; return o; },
    one({ k }, r) { const S = new Set(); let t = 0; while (S.size < k) { S.add(r.k(k)); t++; } return [Math.min(t, Math.ceil(k * (Math.log(k) + 7))), `${t}번 만에 ${k}종류를 다 모음`]; },
  },
  streak: {
    name: '앞면이 이어서 나온 최대 횟수', q: '가장 긴 연속 횟수가 고른 범위에 있을 확률', args: [['n', '던지는 횟수', 2, 200, 1, 100]], size: a => Math.min(a.n, 40) + 1, val: i => i,
    run(n, { n: m }, h, r) { const M = h.length - 1; for (let i = 0; i < n; i++) { let b = 0, c = 0, w = 0, k = 0; for (let j = 0; j < m; j++) { if (!k) { w = r.u(); k = 32; } if (w & 1) { if (++c > b) b = c; } else c = 0; w >>>= 1; k--; } h[b < M ? b : M]++; } },
    theory({ n }) { const M = Math.min(n, 40), F = []; for (let m = 0; m <= M; m++) { const a = [1]; for (let i = 1; i <= n; i++) { let s = i <= m ? 0.5 ** i : 0; for (let j = 0; j <= m && j < i; j++) s += 0.5 ** (j + 1) * a[i - j - 1]; a[i] = s; } F.push(m === M ? 1 : a[n]); } return F.map((x, i) => x - (i ? F[i - 1] : 0)); },
    one({ n }, r) { let b = 0, c = 0, t = ''; for (let j = 0; j < n; j++) { const y = r.u() & 1; if (y) { if (++c > b) b = c; } else c = 0; if (j < 40) t += y ? '앞' : '뒤'; } return [Math.min(b, 40), `${t}${n > 40 ? '…' : ''}  최대 ${b}번 연속`]; },
  },
  pi: {
    name: '점을 찍어 원주율 구하기', q: '점이 사분원 안에 찍힐 확률 (4배 하면 π)', args: [], bool: true, size: () => 2,
    run(n, _, h, r) { let s = 0; for (let i = 0; i < n; i++) { const x = r.u() / 4294967296, y = r.u() / 4294967296; if (x * x + y * y < 1) s++; } h[1] += s; h[0] += n - s; },
    theory: () => yes(Math.PI / 4),
    one(_, r) { const x = r.f(), y = r.f(), w = x * x + y * y < 1 ? 1 : 0; return [w, `(${x.toFixed(3)}, ${y.toFixed(3)}) → 원 ${w ? '안' : '밖'}`]; },
  },
};
