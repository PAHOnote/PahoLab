// 순수 계산 도구: 화면과 무관하므로 Node 검사에서도 그대로 씁니다.

/* ───────── 난수 (씨앗이 같으면 항상 같은 문제) ───────── */
function hash(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
}
export class Rng {
  constructor(seed) { const s = hash(String(seed)); this.a = s(); this.b = s(); this.c = s(); this.d = s(); for (let i = 0; i < 12; i++) this.next(); }
  next() {
    let { a, b, c, d } = this; const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11); c = (c + t) | 0; this.a = a; this.b = b; this.c = c; this.d = d; return (t >>> 0) / 4294967296;
  }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  nz(lo, hi) { let v; do v = this.int(lo, hi); while (v === 0); return v; }
  not(lo, hi, ...ex) { let v, k = 0; do v = this.int(lo, hi); while (ex.includes(v) && ++k < 500); return v; }
  pick(a) { return a[Math.floor(this.next() * a.length)]; }
  bool(p = 0.5) { return this.next() < p; }
  sign() { return this.bool() ? 1 : -1; }
  shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
  sample(a, k) { return this.shuffle(a).slice(0, k); }
  normal() { let u = 0, v = 0; while (!u) u = this.next(); while (!v) v = this.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
}

/* ───────── 정수·조합 ───────── */
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a, b) => Math.abs(a * b) / (gcd(a, b) || 1);
export const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
export const nPr = (n, r) => { if (r < 0 || r > n) return 0; let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
export const nCr = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };
export const nHr = (n, r) => (n === 0 ? (r === 0 ? 1 : 0) : nCr(n + r - 1, r));
export const isSquare = n => n >= 0 && Number.isInteger(Math.sqrt(n));
export const divisors = n => { const o = []; for (let i = 1; i <= Math.abs(n); i++) if (n % i === 0) o.push(i); return o; };
export const range = (a, b, s = 1) => { const o = []; for (let i = a; s > 0 ? i <= b : i >= b; i += s) o.push(i); return o; };
export const sum = (a, f = x => x) => a.reduce((s, x, i) => s + f(x, i), 0);
export const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
/** √n = k√m 꼴 */
export const surd = n => { let k = 1, m = n; for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return [k, m]; };
/** 배열의 모든 순열 */
export function* perms(a) { if (a.length <= 1) { yield a.slice(); return; } for (let i = 0; i < a.length; i++) { const rest = [...a.slice(0, i), ...a.slice(i + 1)]; for (const p of perms(rest)) yield [a[i], ...p]; } }
export function* combos(a, k, s = 0) { if (k === 0) { yield []; return; } for (let i = s; i <= a.length - k; i++) for (const c of combos(a, k - 1, i + 1)) yield [a[i], ...c]; }
/** 자리마다 choices 를 넣는 모든 경우 (중복순열) */
export function* tuples(choices, k) { if (k === 0) { yield []; return; } for (const c of choices) for (const t of tuples(choices, k - 1)) yield [c, ...t]; }

/* ───────── 유리수 ───────── */
export class Q {
  constructor(n, d = 1) {
    if (n instanceof Q) { this.n = n.n; this.d = n.d; return; }
    if (d === 0) throw new Error('분모 0');
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error(`유리수에 정수가 아닌 값: ${n}/${d}`);
    if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; this.n = n / g; this.d = d / g; if (Object.is(this.n, -0)) this.n = 0;
  }
  static of(x) { return x instanceof Q ? x : new Q(x); }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  inv() { return new Q(this.d, this.n); }
  abs() { return new Q(Math.abs(this.n), this.d); }
  pow(k) { return k >= 0 ? new Q(this.n ** k, this.d ** k) : new Q(this.d ** -k, this.n ** -k); }
  eq(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
  cmp(o) { o = Q.of(o); return this.n * o.d - o.n * this.d; }
  get v() { return this.n / this.d; }
  get isInt() { return this.d === 1; }
  valueOf() { return this.v; }
  toString() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`; }
  /** 분수 표기 */
  get t() { return this.d === 1 ? `${this.n}` : `${this.n < 0 ? '-' : ''}\\frac{${Math.abs(this.n)}}{${this.d}}`; }
}
export const q = (n, d = 1) => (n instanceof Q || d instanceof Q ? Q.of(n).div(d) : new Q(n, d));

/* ───────── 다항식 (유리수 계수, c[i] 는 x^i 의 계수) ───────── */
export class Poly {
  constructor(c) { this.c = c.map(Q.of); while (this.c.length > 1 && this.c[this.c.length - 1].n === 0) this.c.pop(); if (!this.c.length) this.c = [new Q(0)]; }
  /** 높은 차수부터: Poly.of(1,-3,2) = x²-3x+2 */
  static of(...hi) { return new Poly(hi.slice().reverse()); }
  static roots(lead, ...rs) { return rs.reduce((p, r) => p.mul(new Poly([Q.of(r).neg(), 1])), new Poly([lead])); }
  get deg() { return this.c.length - 1; }
  get isZero() { return this.deg === 0 && this.c[0].n === 0; }
  coef(i) { return this.c[i] || new Q(0); }
  at(x) { x = Q.of(x); return this.c.reduceRight((s, k) => s.mul(x).add(k), new Q(0)); }
  f = x => { let s = 0; for (let i = this.c.length - 1; i >= 0; i--) s = s * x + this.c[i].v; return s; };
  add(o) { o = Poly.from(o); const n = Math.max(this.c.length, o.c.length); return new Poly(range(0, n - 1).map(i => this.coef(i).add(o.coef(i)))); }
  sub(o) { return this.add(Poly.from(o).scale(-1)); }
  scale(k) { return new Poly(this.c.map(x => x.mul(k))); }
  mul(o) { o = Poly.from(o); const r = Array.from({ length: this.c.length + o.c.length - 1 }, () => new Q(0)); this.c.forEach((a, i) => o.c.forEach((b, j) => { r[i + j] = r[i + j].add(a.mul(b)); })); return new Poly(r); }
  static from(o) { return o instanceof Poly ? o : new Poly([o]); }
  d() { return this.deg === 0 ? new Poly([0]) : new Poly(this.c.slice(1).map((k, i) => k.mul(i + 1))); }
  int(c0 = 0) { return new Poly([c0, ...this.c.map((k, i) => k.div(i + 1))]); }
  /** 정적분 */
  I(a, b) { const F = this.int(); return F.at(b).sub(F.at(a)); }
  /** p(x) → p(x+h) */
  shift(h) { return this.c.reduceRight((s, k) => s.mul(new Poly([h, 1])).add(k), new Poly([0])); }
  tex(x = 'x') {
    let s = '';
    for (let i = this.deg; i >= 0; i--) {
      const k = this.c[i]; if (k.n === 0) continue; const m = k.abs();
      const sym = i === 0 ? '' : i === 1 ? x : `${x}^{${i}}`;
      const body = i === 0 ? m.t : (m.eq(1) ? '' : m.t) + sym;
      s += s === '' ? (k.n < 0 ? '-' : '') + body : (k.n < 0 ? '-' : '+') + body;
    }
    return s || '0';
  }
}
export const P = Poly;

/* ───────── 수치 검산 ───────── */
export function integrate(f, a, b, n = 2000) { if (a === b) return 0; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
export const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
export function zeros(f, a, b, steps = 4000) {
  const o = []; const push = x => { if (!o.some(y => Math.abs(y - x) < 1e-6)) o.push(x); }; let x0 = a, y0 = f(a);
  for (let i = 1; i <= steps; i++) {
    const x1 = a + (b - a) * i / steps, y1 = f(x1);
    if (Math.abs(y0) < 1e-12) push(x0);
    else if (y0 * y1 < 0) { let l = x0, r = x1, fl = y0; for (let k = 0; k < 80; k++) { const m = (l + r) / 2, fm = f(m); if (fl * fm <= 0) r = m; else { l = m; fl = fm; } } push((l + r) / 2); }
    x0 = x1; y0 = y1;
  }
  if (Math.abs(y0) < 1e-12) push(x0); return o.sort((p, r) => p - r);
}
/** 좌우에서 다가가는 극한값 근사 (다르면 NaN) */
export function limit(f, a, side = 0) { const g = s => { const v = [1e-3, 1e-4, 1e-5].map(h => f(a + s * h)); return v[2] + (v[2] - v[1]) / 9; }; if (side) return g(side); const l = g(-1), r = g(1); return near(l, r, 1e-3) ? (l + r) / 2 : NaN; }

/* ───────── 정규분포 ───────── */
export function erf(x) { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; }
export const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
export const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
/** 시험지에 실리는 표준정규분포표 P(0≤Z≤z) */
export const Z = { '0.5': 0.1915, '1.0': 0.3413, '1.5': 0.4332, '2.0': 0.4772, '2.5': 0.4938, '3.0': 0.4987 };
export const zp = z => { const k = Math.abs(z).toFixed(1); if (k === '0.0') return 0; if (!(k in Z)) throw new Error('표에 없는 z: ' + z); return Z[k]; };
/** 표만 써서 P(Z≤z) */
export const tableCdf = z => Math.round((0.5 + Math.sign(z) * zp(z)) * 1e4) / 1e4;

/* ───────── 표기 ───────── */
export const T = {
  frac: (n, d) => q(n, d).t,
  /** 음수면 괄호 */
  par: x => { x = Q.of(x); return x.n < 0 ? `(${x.t})` : x.t; },
  /** 계수 1 생략 */
  co: x => { x = Q.of(x); return x.eq(1) ? '' : x.eq(-1) ? '-' : x.t; },
  /** +3, -2 처럼 부호를 붙인 상수 */
  sg: x => { x = Q.of(x); return x.n === 0 ? '' : (x.n > 0 ? '+' : '') + x.t; },
  /** +3x 처럼 부호를 붙인 항 */
  sgt: (x, s) => { x = Q.of(x); return x.n === 0 ? '' : (x.n > 0 ? '+' : '-') + (x.abs().eq(1) ? '' : x.abs().t) + s; },
  /** (x-3), x, (x+2) */
  xm: (a, x = 'x') => { a = Q.of(a); return a.n === 0 ? x : `(${x}${T.sg(a.neg())})`; },
  xmo: (a, x = 'x') => { a = Q.of(a); return a.n === 0 ? x : `${x}${T.sg(a.neg())}`; },
  /** c√n (c 유리수, n 정수) */
  rt: (n, c = 1) => { c = Q.of(c); const [k, m] = surd(n); c = c.mul(k); if (m === 1 || c.n === 0) return c.t; const s = c.n < 0 ? '-' : '', a = Math.abs(c.n); const top = `${a === 1 ? '' : a}\\sqrt{${m}}`; return c.d === 1 ? s + top : `${s}\\frac{${top}}{${c.d}}`; },
  /** a+b√n */
  arb: (a, b, n) => { a = Q.of(a); b = Q.of(b); const r = T.rt(n, b); if (a.n === 0) return r; if (b.n === 0) return a.t; return a.t + (r.startsWith('-') ? r : '+' + r); },
  cases: rows => `\\begin{cases}${rows.map(([f, c]) => `${f} & (${c})`).join('\\\\[2pt]')}\\end{cases}`,
  mat: m => `\\begin{pmatrix}${m.map(r => r.map(x => Q.of(x).t).join(' & ')).join('\\\\')}\\end{pmatrix}`,
  pi: x => { x = Q.of(x); if (x.n === 0) return '0'; const a = Math.abs(x.n), s = x.n < 0 ? '-' : ''; const top = `${a === 1 ? '' : a}\\pi`; return x.d === 1 ? s + top : `${s}\\frac{${top}}{${x.d}}`; },
  num: x => Number(x).toLocaleString('ko-KR').replace(/,/g, '{,}'),
};

/* ───────── 조사 ───────── */
const DIGIT_END = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0]; // 영일이삼사오육칠팔구 받침
const LETTER_END = { l: 1, m: 1, n: 1, r: 1 };
/** josa('3','은') → '3은' … 받침 유무로 은/는, 이/가, 을/를, 과/와, 으로/로 를 고릅니다. 한글 뒤의 괄호는 건너뜁니다: 차(폭)는 */
export function josa(word, j) {
  const raw = String(word), w = raw.replace(/([가-힣])\s?\([^()]*\)$/, '$1').replace(/[\s$})\]'"’”]+$/g, ''); const ch = w[w.length - 1] || ''; let has = 0, rieul = false;
  if (/[가-힣]/.test(ch)) { const k = (ch.charCodeAt(0) - 0xac00) % 28; has = k ? 1 : 0; rieul = k === 8; }
  else if ('ⅠⅡⅢⅣⅤⅥ㉠㉡㉢㉣㉤'.includes(ch) && ch) { has = 'ⅠⅢⅥ㉠㉡㉢㉣㉤'.includes(ch) ? 1 : 0; rieul = 'Ⅰ㉣'.includes(ch); }
  else if (/\d/.test(ch)) { has = DIGIT_END[+ch]; rieul = '178'.includes(ch); }
  else if (/[a-z]/i.test(ch)) { has = LETTER_END[ch.toLowerCase()] || 0; rieul = /[lr]/i.test(ch); }
  const M = { 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 을: ['을', '를'], 를: ['을', '를'], 과: ['과', '와'], 와: ['과', '와'], 으로: ['으로', '로'], 로: ['으로', '로'] };
  if (!M[j]) return raw + j; if (j === '으로' || j === '로') return raw + (has && !rieul ? '으로' : '로'); return raw + (has ? M[j][0] : M[j][1]);
}
