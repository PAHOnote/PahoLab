// 편미분방정식·혼돈·대칭 시뮬레이터의 계산. 화면과 떼어 놓아 tools/calc/math2.mjs 가 이론값과 비교합니다
export const PI = Math.PI;

/* ───────── 열: 사인·코사인으로 나눠 정확히 푸는 막대 (길이 1) ───────── */
/** bc: fix(양 끝 온도 a,b) ins(양 끝 단열) mix(왼쪽 온도 a, 오른쪽 단열). src: 안에서 생기는 열 (u_t = u_xx + src) */
export class Rod {
  constructor({ bc = 'fix', a = 0, b = 0, src = 0, M = 160, N = 320 } = {}) { Object.assign(this, { bc, a, b, src, M, N }); this.k = Array.from({ length: M }, (_, n) => (bc === 'ins' ? n : bc === 'mix' ? n + 0.5 : n + 1) * PI); this.phi = this.k.map(k => Float64Array.from({ length: N + 1 }, (_, i) => (bc === 'ins' ? Math.cos(k * i / N) : Math.sin(k * i / N)))); this.c = new Float64Array(M); this.t = 0; this.drift = 0; this.st = Float64Array.from({ length: N + 1 }, (_, i) => this.steady(i / N)); }
  /** 한참 뒤의 온도. 단열이면 평균만 남으므로 0 으로 두고 평균은 첫 계수가 맡습니다 */
  steady(x) { const { bc, a, b, src } = this; return bc === 'ins' ? 0 : bc === 'mix' ? a + src * (x - x * x / 2) : a + (b - a) * x + src * x * (1 - x) / 2; }
  /** 처음 온도(길이 N+1 배열)를 계수로 */
  set(u) { const { N, M } = this, h = 1 / N; for (let n = 0; n < M; n++) { const f = this.phi[n]; let s = 0; for (let i = 0; i <= N; i++) s += (u[i] - this.st[i]) * f[i] * (i === 0 || i === N ? 0.5 : 1); this.c[n] = s * h * (this.bc === 'ins' && n === 0 ? 1 : 2); } this.t = 0; this.drift = 0; return this; }
  /** 시간을 dt 만큼 (음수도 됨) */
  go(dt) { for (let n = 0; n < this.M; n++) this.c[n] *= Math.exp(Math.min(60, -(this.k[n] ** 2) * dt)); if (this.bc === 'ins') this.c[0] += this.src * dt; this.t += dt; return this; }
  /** 아주 작은 측정 오차 */
  noise(e, rnd = Math.random) { for (let n = 0; n < this.M; n++) this.c[n] += e * (rnd() - 0.5); return this; }
  u() { const o = Float64Array.from(this.st); for (let n = 0; n < this.M; n++) { const c = this.c[n], f = this.phi[n]; if (Math.abs(c) < 1e-9) continue; for (let i = 0; i <= this.N; i++) o[i] += c * f[i]; } return o; }
}

/* ───────── 줄: 오른쪽으로 가는 것 R 과 왼쪽으로 가는 것 L ───────── */
export class Wire {
  constructor(N = 400, l = 'fix', r = 'fix') { this.N = N; this.R = new Float64Array(N + 1); this.L = new Float64Array(N + 1); this.l = l; this.r = r; }
  /** 모양 f 로 잡고 있다가 가만히 놓기 */
  rest(f) { for (let i = 0; i <= this.N; i++) this.R[i] = this.L[i] = f[i] / 2; return this.ends(); }
  /** 평평한 줄에 속도 g(파동의 속력으로 나눈 값)를 주기 */
  hit(g) { let s = 0; for (let i = 0; i <= this.N; i++) { if (i) s += (g[i] + g[i - 1]) / 2 / this.N; this.L[i] = s / 2; this.R[i] = -s / 2; } return this.ends(); }
  /** 끝에서 들어올 값에 더할 상수: 자유로운 끝은 기울기만 0 이고, 끝없는 줄은 바깥도 같은 값으로 이어짐 */
  ends() { const { N, R, L } = this; this.c = { l: R[0] - L[0], r: L[N] - R[N], fl: R[0], fr: L[N] }; return this; }
  /** 파동이 한 칸 가는 만큼 (정확한 해) */
  step(damp = 0) { const { N, R, L, c } = this, k = 1 - damp; if (damp) for (const q in c) c[q] *= k; const edge = (kind, x, add, far) => (kind === 'fix' ? -x : kind === 'free' ? x + add : far); for (let i = N; i > 0; i--) R[i] = R[i - 1] * k; for (let i = 0; i < N; i++) L[i] = L[i + 1] * k; R[0] = edge(this.l, L[0], c.l, c.fl); L[N] = edge(this.r, R[N], c.r, c.fr); }
  u(i) { return this.R[i] + this.L[i]; }
}

/* ───────── 북 ───────── */
export function besselJ(n, x) { const m = 240; let s = 0; for (let i = 0; i <= m; i++) { const t = PI * i / m; s += Math.cos(n * t - x * Math.sin(t)) * (i === 0 || i === m ? 0.5 : 1); } return s / m; }
const ZC = new Map();
/** J_n 의 k 번째 양수 근 */
export function besselZero(n, k) { const key = n + ',' + k; if (ZC.has(key)) return ZC.get(key); let x = Math.max(0.5, n * 0.95), a = besselJ(n, x), c = 0; for (;;) { const y = x + 0.12, b = besselJ(n, y); if (a * b < 0 && ++c === k) { let lo = x, hi = y; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; besselJ(n, lo) * besselJ(n, m) <= 0 ? (hi = m) : (lo = m); } const z = (lo + hi) / 2; ZC.set(key, z); return z; } x = y; a = b; } }
/** 북의 진동 모양들: 진동수가 낮은 순. w 는 파동의 속력과 짧은 변(또는 반지름)이 1일 때의 각진동수 */
export function drumModes(shape, asp = 1, n = 40) { const O = []; if (shape === 'circle') { for (let m = 0; m <= 9; m++) for (let k = 1; k <= 6; k++) { const z = besselZero(m, k); O.push({ m, n: k, w: z, q: 0, f: (x, y) => { const r = Math.hypot(x, y); return r > 1 ? NaN : besselJ(m, z * r) * Math.cos(m * Math.atan2(y, x)); } }); if (m) O.push({ m, n: k, w: z, q: 1, f: (x, y) => { const r = Math.hypot(x, y); return r > 1 ? NaN : besselJ(m, z * r) * Math.sin(m * Math.atan2(y, x)); } }); } } else for (let m = 1; m <= 12; m++) for (let k = 1; k <= 12; k++) O.push({ m, n: k, w: PI * Math.hypot(m / asp, k), q: 0, f: (x, y) => Math.sin(m * PI * x / asp) * Math.sin(k * PI * y) }); return O.sort((a, b) => a.w - b.w || a.q - b.q || a.m - b.m).slice(0, n); }

/* ───────── 라플라스: 칠한 칸은 온도가 정해져 있고 나머지는 이웃의 평균 ───────── */
export class Plate {
  /** edge: [위, 오른쪽, 아래, 왼쪽] 온도 (null 이면 단열) */
  constructor(nx, ny, edge) { this.nx = nx; this.ny = ny; this.V = new Float64Array(nx * ny); this.F = new Uint8Array(nx * ny); this.edges(edge); }
  edges(e) { const { nx, ny, V, F } = this, set = (i, j, t) => { const k = j * nx + i; if (F[k] === 2) return; F[k] = t === null ? 0 : 1; if (t !== null) V[k] = t; }; for (let j = 0; j < ny; j++) { set(0, j, e[3]); set(nx - 1, j, e[1]); } for (let i = 0; i < nx; i++) { set(i, 0, e[0]); set(i, ny - 1, e[2]); } for (const [i, j, a, b] of [[0, 0, 0, 3], [nx - 1, 0, 0, 1], [nx - 1, ny - 1, 2, 1], [0, ny - 1, 2, 3]]) if (e[a] !== null && e[b] !== null) set(i, j, (e[a] + e[b]) / 2); }
  paint(i, j, t) { if (i < 0 || j < 0 || i >= this.nx || j >= this.ny) return; const k = j * this.nx + i; if (t === null) { if (this.F[k] === 2) this.F[k] = 0; } else { this.F[k] = 2; this.V[k] = t; } }
  /** 빠르게 고르게 하기 (SOR). 가장 크게 변한 양을 돌려줌 */
  relax(n = 1, w = 1.9) { const { nx, ny, V, F } = this; let mx = 0; for (let s = 0; s < n; s++) { mx = 0; for (let c = 0; c < 2; c++) for (let j = 0; j < ny; j++) for (let i = (j + c) & 1; i < nx; i += 2) { const k = j * nx + i; if (F[k]) continue; const a = i > 0 ? V[k - 1] : V[k + 1], b = i < nx - 1 ? V[k + 1] : V[k - 1], d = j > 0 ? V[k - nx] : V[k + nx], e = j < ny - 1 ? V[k + nx] : V[k - nx], z = w * ((a + b + d + e) / 4 - V[k]); V[k] += z; const q = Math.abs(z); if (q > mx) mx = q; } } return mx; }
  /** 무작위로 걷다가 온도가 정해진 칸에 닿으면 그 온도 */
  walk(i, j, rnd = Math.random, path) { const { nx, ny, V, F } = this; for (let s = 0; s < 400000; s++) { const k = j * nx + i; if (F[k]) return V[k]; const q = Math.floor(rnd() * 4); if (q === 0) i = i > 0 ? i - 1 : i + 1; else if (q === 1) i = i < nx - 1 ? i + 1 : i - 1; else if (q === 2) j = j > 0 ? j - 1 : j + 1; else j = j < ny - 1 ? j + 1 : j - 1; if (path) path.push(i, j); } return NaN; }
}

/* ───────── 되풀이하는 규칙 ───────── */
export const MAPS = { log: { n: '로지스틱', f: (r, x) => r * x * (1 - x), d: (r, x) => r * (1 - 2 * x), r: [2.5, 4], x: [0, 1], r0: 3.2, fix: r => (r > 1 ? 1 - 1 / r : 0), tex: 'x_{n+1}=r\\,x_n(1-x_n)' }, sin: { n: '사인', f: (r, x) => r * Math.sin(PI * x), d: (r, x) => r * PI * Math.cos(PI * x), r: [0.6, 1], x: [0, 1], r0: 0.75, tex: 'x_{n+1}=r\\sin\\pi x_n' }, sq: { n: '제곱 더하기 c', f: (r, x) => x * x + r, d: (r, x) => 2 * x, r: [0.25, -2], x: [-2, 2], r0: -0.8, fix: r => (1 - Math.sqrt(1 - 4 * r)) / 2, tex: 'x_{n+1}=x_n^2+c' } };
/** 오래 되풀이한 뒤의 주기 (못 찾으면 0) */
export function period(f, x0, max = 128, warm = 20000) { let x = x0; for (let i = 0; i < warm; i++) { x = f(x); if (!(Math.abs(x) < 1e6)) return -1; } const y = x; for (let k = 1; k <= max; k++) { x = f(x); if (Math.abs(x - y) < 1e-7) return k; } return 0; }
export function lyapunov(f, d, x0, n = 4000, warm = 500) { let x = x0, s = 0; for (let i = 0; i < warm; i++) x = f(x); for (let i = 0; i < n; i++) { s += Math.log(Math.max(1e-300, Math.abs(d(x)))); x = f(x); } return s / n; }

/* ───────── 3차원 흐름 ───────── */
export const FLOW = { lorenz: { n: '로렌츠', f: ({ s = 10, r = 28, b = 8 / 3 }) => ([x, y, z]) => [s * (y - x), x * (r - z) - y, x * y - b * z], x0: [1, 1, 20], c: [0, 0, 25], k: 26, h: 0.005 }, rossler: { n: '뢰슬러', f: ({ c = 5.7 }) => ([x, y, z]) => [-y - z, x + 0.2 * y, 0.2 + z * (x - c)], x0: [1, 1, 0], c: [0, 0, 8], k: 15, h: 0.02 } };
export const rk = (f, y, h) => { const n = y.length, ad = (a, b, k) => { const o = new Array(n); for (let i = 0; i < n; i++) o[i] = a[i] + k * b[i]; return o; }, a = f(y), b = f(ad(y, a, h / 2)), c = f(ad(y, b, h / 2)), d = f(ad(y, c, h)), o = new Array(n); for (let i = 0; i < n; i++) o[i] = y[i] + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6; return o; };

/* ───────── 만델브로 ───────── */
/** 달아난 걸음 수를 매끄럽게 만든 값. 달아나지 않으면 -1 */
export function escape(cr, ci, zr, zi, max) { if (zr === 0 && zi === 0) { const q = (cr - 0.25) ** 2 + ci * ci; if (q * (q + (cr - 0.25)) <= 0.25 * ci * ci || (cr + 1) ** 2 + ci * ci <= 0.0625) return -1; } let x = zr, y = zi, x2 = x * x, y2 = y * y, n = 0, px = 0, py = 0, pc = 8; while (x2 + y2 <= 256 && n < max) { y = 2 * x * y + ci; x = x2 - y2 + cr; x2 = x * x; y2 = y * y; n++; if (x === px && y === py) return -1; if (n === pc) { px = x; py = y; pc *= 2; } } return n >= max ? -1 : n + 1 - Math.log2(Math.log2(x2 + y2) / 2); }
/** z→z²+c 에서 0 이 끌려간 주기. 달아나면 -1, 못 찾으면 0 */
export function mandelPeriod(cr, ci, max = 64) { let x = 0, y = 0; const st = () => { const t = x * x - y * y + cr; y = 2 * x * y + ci; x = t; }; for (let i = 0; i < 8000; i++) { st(); if (x * x + y * y > 16) return -1; } const a = x, b = y; for (let k = 1; k <= max; k++) { st(); if (Math.hypot(x - a, y - b) < 1e-7) return k; } return 0; }

/* ───────── 프랙탈: 상자 세기 ───────── */
/** bits: 한 변이 S 인 0/1 배열. 한 변을 k 칸으로 나눴을 때 닿는 칸의 수 */
export function boxes(bits, S, k) { const on = new Uint8Array(k * k); let c = 0; for (let y = 0; y < S; y++) { const j = Math.min(k - 1, Math.floor(y * k / S)) * k; for (let x = 0; x < S; x++) if (bits[y * S + x]) { const i = j + Math.min(k - 1, Math.floor(x * k / S)); if (!on[i]) { on[i] = 1; c++; } } } return { c, on }; }
export const slope = P => { const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n; return P.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / P.reduce((s, p) => s + (p[0] - mx) ** 2, 0); };

/* ───────── 정다각형의 대칭: 원소 (k, f) = r^k s^f ───────── */
export const dmul = (n, [a, f], [b, g]) => [(((f ? a - b : a + b) % n) + n) % n, f ^ g];
export const dname = (k, f) => (f ? (k === 0 ? 's' : k === 1 ? 'rs' : `r^{${k}}s`) : k === 0 ? 'e' : k === 1 ? 'r' : `r^{${k}}`);
export const dplain = (k, f) => { const p = String(k).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return f ? (k === 0 ? 's' : k === 1 ? 'rs' : `r${p}s`) : k === 0 ? 'e' : k === 1 ? 'r' : `r${p}`; };
/** 부분군 모두: [이름, 원소의 번호들] (번호 = k + n f) */
export function subgroups(n) { const el = Array.from({ length: 2 * n }, (_, i) => [i % n, Math.floor(i / n)]), idx = ([k, f]) => k + n * f, gen = G => { const S = new Set([0]); let ch = true; while (ch) { ch = false; for (const a of [...S]) for (const g of G) { const x = idx(dmul(n, el[a], el[g])); if (!S.has(x)) { S.add(x); ch = true; } } } return [...S].sort((a, b) => a - b); }, seen = new Map(); for (let a = 0; a < 2 * n; a++) for (let b = a; b < 2 * n; b++) { const s = gen([a, b]); seen.set(s.join(), s); } return [...seen.values()].sort((a, b) => a.length - b.length || a[1] - b[1]); }

/* ───────── 벽지 무늬 17가지 ───────── */
// 원소는 'x+1/2,-y' 처럼 국제 결정학 표의 좌표로 적습니다. L 은 격자: ob 빗각, re 직사각형, sq 정사각형, hx 육각
const G6 = ['x,y', '-y,x-y', '-x+y,-x', '-x,-y', 'y,-x+y', 'x-y,x'], G3 = G6.slice(0, 3);
export const WALL = { p1: { L: 'ob', t: '옮기기만', o: ['x,y'] }, p2: { L: 'ob', t: '180도 회전', o: ['x,y', '-x,-y'] }, pm: { L: 're', t: '나란한 거울', o: ['x,y', '-x,y'] }, pg: { L: 're', t: '미끄러짐 거울', o: ['x,y', '-x,y+1/2'] }, cm: { L: 're', t: '거울과 미끄러짐 거울', o: ['x,y', '-x,y', 'x+1/2,y+1/2', '-x+1/2,y+1/2'] }, pmm: { L: 're', t: '서로 수직인 거울', o: ['x,y', '-x,-y', '-x,y', 'x,-y'] }, pmg: { L: 're', t: '거울과 180도 회전', o: ['x,y', '-x,-y', '-x+1/2,y', 'x+1/2,-y'] }, pgg: { L: 're', t: '서로 수직인 미끄러짐', o: ['x,y', '-x,-y', '-x+1/2,y+1/2', 'x+1/2,-y+1/2'] }, cmm: { L: 're', t: '벽돌 쌓기', o: ['x,y', '-x,-y', '-x,y', 'x,-y', 'x+1/2,y+1/2', '-x+1/2,-y+1/2', '-x+1/2,y+1/2', 'x+1/2,-y+1/2'] }, p4: { L: 'sq', t: '90도 회전', o: ['x,y', '-x,-y', '-y,x', 'y,-x'] }, p4m: { L: 'sq', t: '90도 회전과 거울', o: ['x,y', '-x,-y', '-y,x', 'y,-x', '-x,y', 'x,-y', 'y,x', '-y,-x'] }, p4g: { L: 'sq', t: '바람개비와 거울', o: ['x,y', '-x,-y', '-y,x', 'y,-x', '-x+1/2,y+1/2', 'x+1/2,-y+1/2', 'y+1/2,x+1/2', '-y+1/2,-x+1/2'] }, p3: { L: 'hx', t: '120도 회전', o: G3 }, p3m1: { L: 'hx', t: '회전 중심이 모두 거울 위', o: [...G3, '-y,-x', '-x+y,y', 'x,x-y'] }, p31m: { L: 'hx', t: '거울 밖에도 회전 중심', o: [...G3, 'y,x', 'x-y,-y', '-x,-x+y'] }, p6: { L: 'hx', t: '60도 회전', o: G6 }, p6m: { L: 'hx', t: '눈송이', o: [...G6, '-y,-x', '-x+y,y', 'x,x-y', 'y,x', 'x-y,-y', '-x,-x+y'] } };
/** 'x+1/2,-y' → [a,b,c,d,e,f]: (x,y) → (ax+by+e, cx+dy+f) */
export const parseOp = t => { const row = s => { let a = 0, b = 0, c = 0; for (const [, sg, v] of s.matchAll(/([+-]?)(x|y|\d+\/\d+)/g)) { const k = sg === '-' ? -1 : 1; if (v === 'x') a += k; else if (v === 'y') b += k; else { const [p, q] = v.split('/'); c += k * p / q; } } return [a, b, c]; }, [p, q] = t.split(',').map(row); return [p[0], p[1], q[0], q[1], p[2], q[2]]; };
export const mulOp = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3], A[0] * B[4] + A[1] * B[5] + A[4], A[2] * B[4] + A[3] * B[5] + A[5]];
export const LAT = { ob: [[1, 0], [0.32, 0.86]], re: [[1, 0], [0, 0.78]], sq: [[1, 0], [0, 1]], hx: [[1, 0], [-0.5, Math.sqrt(3) / 2]] };
/** 한 칸 안의 대칭 요소: 회전 중심 [x,y,차수] 과 거울·미끄러짐 [x,y,방향x,방향y,미끄러짐인지] (모두 격자 좌표) */
/** 방향을 서로소인 정수 쌍으로. 같은 방향이면 언제나 같은 쌍 */
export const prim2 = ([u, v]) => { let k = 1; for (const m of [1, 2, 3]) if (Math.abs(u * m - Math.round(u * m)) < 1e-6 && Math.abs(v * m - Math.round(v * m)) < 1e-6) { k = m; break; } const p = Math.round(u * k), q = Math.round(v * k); return p < 0 || (p === 0 && q < 0) ? [-p, -q] : [p, q]; };
export function elements(g) {
  const O = WALL[g].o.map(parseOp), C = new Map(), M = new Map(), md = v => { const x = ((v % 1) + 1) % 1; return x > 1 - 1e-6 ? 0 : x; }, key = (...v) => v.map(x => x.toFixed(4)).join(); for (const [a, b, c, d, e0, f0] of O) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const e = e0 + i, f = f0 + j, det = a * d - b * c; if (det > 0) { if (a === 1 && d === 1 && !b && !c) continue; const tr = a + d, n = { '-2': 2, '-1': 3, 0: 4, 1: 6 }[tr], D = (1 - a) * (1 - d) - b * c, x = ((1 - d) * e + b * f) / D, y = (c * e + (1 - a) * f) / D, k = key(md(x), md(y)); if (!(C.get(k)?.[2] >= n)) C.set(k, [md(x), md(y), n]); } else { const vx = ((a + 1) * e + b * f) / 2, vy = (c * e + (d + 1) * f) / 2, x = (e - vx) / 2, y = (f - vy) / 2; const dir = Math.abs(a + 1) + Math.abs(c) > 1e-9 ? [a + 1, c] : [b, d + 1], q = Math.abs(dir[0]) >= Math.abs(dir[1]) ? dir[0] : dir[1], u = [dir[0] / q, dir[1] / q]; const gl = Math.abs(vx) + Math.abs(vy) > 1e-9; if (gl) { const t = Math.abs(u[0]) > 1e-9 ? vx / u[0] : vy / u[1]; const prim = Math.abs(u[0]) + Math.abs(u[1]); if (Math.abs(t - Math.round(t)) < 1e-9 && prim) { /* 격자만큼의 미끄러짐은 거울과 같음 */ } if (Math.abs(t) > 1.01) continue; } const pr = prim2(u), off = x * pr[1] - y * pr[0], k = key(pr[0], pr[1], md(off)); const cur = M.get(k), lat = gl && Number.isInteger(+vx.toFixed(6)) && Number.isInteger(+vy.toFixed(6)); if (!cur || (cur[4] && (!gl || lat))) M.set(k, [x, y, u[0], u[1], gl && !lat]); } }
  return { rot: [...C.values()], mir: [...M.values()] };
}

/* ───────── 공간의 회전 ───────── */
export const rotM = (ax, deg) => { const t = deg * PI / 180, c = Math.cos(t), s = Math.sin(t); return ax === 'x' ? [[1, 0, 0], [0, c, -s], [0, s, c]] : ax === 'y' ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
export const mm3 = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const mv3 = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
export const axisRot = ([x, y, z], deg) => { const t = deg * PI / 180, c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; };
/** 회전 행렬 → { 축, 각(도, 0~180) } */
export const axisOf = R => { const c = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), th = Math.acos(c) * 180 / PI; if (th < 1e-4) return { v: [0, 0, 1], th: 0 }; if (th > 179.99) { const d = [0, 1, 2].map(i => Math.sqrt(Math.max(0, (R[i][i] + 1) / 2))), k = d.indexOf(Math.max(...d)), v = [0, 1, 2].map(i => (i === k ? d[k] : (R[k][i] + R[i][k]) / 4 / d[k])); return { v, th: 180 }; } const v = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]], n = Math.hypot(...v); return { v: v.map(x => x / n), th }; };
