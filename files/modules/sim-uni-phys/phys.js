// 대학 물리 시뮬레이터의 계산 부분. 화면과 무관하므로 Node 에서 그대로 검사할 수 있습니다
import { step } from '../_uni/draw.js';

/* ───────── 중심력 궤도: 끌어당기는 가속도 1/r^n, 처음 거리 1, 접선 속도 v (원 궤도의 속력이 1) ───────── */
const grav = n => (t, [x, y, u, w]) => { const r = Math.hypot(x, y), k = -1 / r ** (n + 1); return [u, w, k * x, k * y]; };
export function orbitRun(s, n, dt) { const f = grav(n); let left = dt, k = 0; while (left > 1e-12 && k++ < 4000) { const r = Math.hypot(s[0], s[1]); if (r < 0.012 || r > 400) return null; const h = Math.min(left, 0.012 * r ** ((n + 1) / 2)); s = step(f, s, 0, h); left -= h; } return s; }
export const orbitE = (s, n) => (s[2] ** 2 + s[3] ** 2) / 2 + (n === 1 ? Math.log(Math.hypot(s[0], s[1])) : -1 / (n - 1) / Math.hypot(s[0], s[1]) ** (n - 1));
/** n=2 일 때의 정확한 원뿔곡선: r = v² / (1 + (v²−1) cosθ) */
export const conic = v => { const e = v * v - 1, a = 1 / (2 - v * v); return { e: Math.abs(e), a, r: th => v * v / (1 + e * Math.cos(th)), peri: Math.min(1, v * v / (1 + Math.abs(e))), apo: v * v < 2 ? Math.max(1, v * v / (1 - Math.abs(e))) : Infinity, T: v * v < 2 ? a ** 1.5 : Infinity }; };

/* ───────── 감쇠·강제 진동 x'' + b x' + w0² x = F cos wt ───────── */
export const damped = ({ b, w0, F = 0, w = 0 }) => (t, [x, v]) => [v, F * Math.cos(w * t) - b * v - w0 * w0 * x];
export const steady = ({ b, w0, F, w }) => { const re = w0 * w0 - w * w, im = b * w; return { A: F / Math.hypot(re, im), ph: Math.atan2(im, re) }; };

/* ───────── 대칭행렬의 고윳값과 고유벡터 (야코비 회전). 고윳값이 작은 것부터 ───────── */
export function eigSym(M) {
  const n = M.length, A = M.map(r => r.slice()), V = M.map((_, i) => M.map((__, j) => +(i === j)));
  for (let s = 0; s < 80; s++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { off += A[p][q] ** 2; if (Math.abs(A[p][q]) < 1e-300) continue; const th = (A[q][q] - A[p][p]) / 2 / A[p][q], t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c; for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - z * b; A[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - z * b; A[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } if (off < 1e-24) break; }
  const o = A.map((r, i) => i).sort((i, j) => A[i][i] - A[j][j]); return { val: o.map(i => A[i][i]), vec: o.map(i => { const v = V.map(r => r[i]), k = v.reduce((m, x) => (Math.abs(x) > Math.abs(m) + 1e-9 ? x : m), 0); return k < 0 ? v.map(x => -x) : v; }) };
}
/** 벽–추–추–…–벽. 바깥 용수철 k, 사이 용수철 c, 질량 m → 정규모드 */
export function chain(n, k, c, m = 1) { const K = Array.from({ length: n }, () => new Array(n).fill(0)); for (let i = 0; i < n; i++) { const l = i ? c : k, r = i < n - 1 ? c : k; K[i][i] = (l + r) / m; if (i) K[i][i - 1] = -c / m; if (i < n - 1) K[i][i + 1] = -c / m; } const e = eigSym(K); return { w: e.val.map(x => Math.sqrt(Math.max(0, x))), v: e.vec }; }

/* ───────── 이중 진자 (가벼운 막대). s = [θ1, θ2, ω1, ω2] ───────── */
export const dpend = ({ m1 = 1, m2 = 1, l1 = 1, l2 = 1, g = 9.8 }) => (t, [a, b, u, v]) => { const d = a - b, S = Math.sin(d), Cc = Math.cos(d), D = 2 * m1 + m2 - m2 * Math.cos(2 * d); return [u, v, (-g * (2 * m1 + m2) * Math.sin(a) - m2 * g * Math.sin(a - 2 * b) - 2 * S * m2 * (v * v * l2 + u * u * l1 * Cc)) / (l1 * D), 2 * S * (u * u * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(a) + v * v * l2 * m2 * Cc) / (l2 * D)]; };
export const dpendE = ({ m1 = 1, m2 = 1, l1 = 1, l2 = 1, g = 9.8 }, [a, b, u, v]) => (m1 + m2) / 2 * l1 * l1 * u * u + m2 / 2 * l2 * l2 * v * v + m2 * l1 * l2 * u * v * Math.cos(a - b) - (m1 + m2) * g * l1 * Math.cos(a) - m2 * g * l2 * Math.cos(b);

/* ───────── 도는 고리에 꿰인 구슬: θ'' = (Ω²cosθ − g/R) sinθ − cθ' ───────── */
export const hoop = ({ W, gR, c }) => (t, [a, u]) => [u, (W * W * Math.cos(a) - gR) * Math.sin(a) - c * u];
export const hoopU = ({ W, gR }, a) => -gR * Math.cos(a) - W * W / 2 * Math.sin(a) ** 2;

/* ───────── 비탈 굴림. k = I/(mR²) ───────── */
export const roll = (k, th, mu, g = 9.8) => { const need = Math.tan(th) * k / (1 + k); if (k === 0) return { a: g * Math.sin(th), al: 0, slip: false, need: 0 }; if (mu >= need) { const a = g * Math.sin(th) / (1 + k); return { a, al: a, slip: false, need }; } return { a: g * (Math.sin(th) - mu * Math.cos(th)), al: mu * g * Math.cos(th) / k, slip: true, need }; };

/* ───────── 이차원 파동. 칸마다 빠르기를 정할 수 있고 가장자리는 물결을 삼킵니다 ───────── */
export class Wave {
  constructor(nx, ny) { this.nx = nx; this.ny = ny; const n = nx * ny; this.u = new Float32Array(n); this.p = new Float32Array(n); this.c2 = new Float32Array(n).fill(0.25); this.damp = new Float32Array(n).fill(1); this.wall = new Uint8Array(n); this.avg = new Float32Array(n); this.t = 0; const B = 26; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const d = Math.min(x, y, nx - 1 - x, ny - 1 - y); if (d < B) this.damp[y * nx + x] = 1 - 0.09 * ((B - d) / B) ** 2.2; } this.src = []; }
  clear() { this.u.fill(0); this.p.fill(0); this.avg.fill(0); this.t = 0; }
  /** src: [{i:[칸 번호들], w: 한 걸음에 도는 각, ph, a}] */
  step(n = 1) {
    const { nx, ny, c2, damp, wall, avg } = this; for (let k = 0; k < n; k++) { const { u, p } = this; for (let y = 1; y < ny - 1; y++) { let i = y * nx + 1; for (let x = 1; x < nx - 1; x++, i++) { if (wall[i]) continue; const l = u[i - 1] + u[i + 1] + u[i - nx] + u[i + nx], d = u[i - nx - 1] + u[i - nx + 1] + u[i + nx - 1] + u[i + nx + 1]; p[i] = ((2 * u[i] - p[i]) + c2[i] * ((4 * l + d - 20 * u[i]) / 6)) * damp[i]; } } this.u = p; this.p = u; this.t++; const v = this.u; for (const s of this.src) { const a = s.a * Math.sin(s.w * this.t + (s.ph || 0)) * Math.min(1, this.t / 60); for (const i of s.i) v[i] = s.add ? v[i] + a : a; } for (let i = 0; i < u.length; i++) { this.p[i] *= damp[i]; avg[i] += (v[i] * v[i] - avg[i]) * 0.004; } } }
}

/* ───────── 이차원 기체: 단단한 원판 N개 ───────── */
export class Gas {
  constructor(N, W, H, r, rnd = Math.random) { Object.assign(this, { N, W, H, r, rnd, hit: 0, t: 0, col: 0 }); this.x = new Float64Array(N); this.y = new Float64Array(N); this.u = new Float64Array(N); this.v = new Float64Array(N); this.k = new Uint8Array(N); const nx = Math.ceil(Math.sqrt(N * W / H)), ny = Math.ceil(N / nx); for (let i = 0; i < N; i++) { this.x[i] = (i % nx + 0.5) / nx * W; this.y[i] = (Math.floor(i / nx) + 0.5) / ny * H; } this.same(1); }
  /** 모두 같은 속력 s, 방향만 제각각 */
  same(s) { for (let i = 0; i < this.N; i++) { const a = this.rnd() * 2 * Math.PI; this.u[i] = s * Math.cos(a); this.v[i] = s * Math.sin(a); this.k[i] = 0; } this.t = this.hit = this.col = 0; }
  /** 왼쪽 절반은 빠르게, 오른쪽 절반은 느리게 */
  halves(a, b) { for (let i = 0; i < this.N; i++) { const s = this.x[i] < this.W / 2 ? a : b, t = this.rnd() * 2 * Math.PI; this.u[i] = s * Math.cos(t); this.v[i] = s * Math.sin(t); this.k[i] = this.x[i] < this.W / 2 ? 1 : 2; } this.t = this.hit = this.col = 0; }
  heat(f) { for (let i = 0; i < this.N; i++) { this.u[i] *= f; this.v[i] *= f; } }
  /** kT (질량 1): 이차원이므로 평균 운동 에너지와 같습니다 */
  get T() { let e = 0; for (let i = 0; i < this.N; i++) e += this.u[i] ** 2 + this.v[i] ** 2; return e / 2 / this.N; }
  step(dt) {
    const { N, W, H, r, x, y, u, v } = this, d2 = 4 * r * r, cs = Math.max(2 * r, 1e-9), nx = Math.max(1, Math.min(200, Math.floor(W / cs))), ny = Math.max(1, Math.min(200, Math.floor(H / cs))), head = (this.head && this.head.length === nx * ny ? this.head : (this.head = new Int32Array(nx * ny))).fill(-1), next = this.next ||= new Int32Array(N);
    for (let i = 0; i < N; i++) { x[i] += u[i] * dt; y[i] += v[i] * dt; if (x[i] < r) { x[i] = 2 * r - x[i]; if (u[i] < 0) { this.hit -= 2 * u[i]; u[i] = -u[i]; } } else if (x[i] > W - r) { x[i] = 2 * (W - r) - x[i]; if (u[i] > 0) { this.hit += 2 * u[i]; u[i] = -u[i]; } } if (y[i] < r) { y[i] = 2 * r - y[i]; if (v[i] < 0) { this.hit -= 2 * v[i]; v[i] = -v[i]; } } else if (y[i] > H - r) { y[i] = 2 * (H - r) - y[i]; if (v[i] > 0) { this.hit += 2 * v[i]; v[i] = -v[i]; } } const c = Math.min(ny - 1, Math.max(0, Math.floor(y[i] / H * ny))) * nx + Math.min(nx - 1, Math.max(0, Math.floor(x[i] / W * nx))); next[i] = head[c]; head[c] = i; }
    for (let cy = 0; cy < ny; cy++) for (let cx = 0; cx < nx; cx++) for (let i = head[cy * nx + cx]; i >= 0; i = next[i]) for (let qy = cy; qy <= Math.min(ny - 1, cy + 1); qy++) for (let qx = qy === cy ? cx : Math.max(0, cx - 1); qx <= Math.min(nx - 1, cx + 1); qx++) for (let j = qx === cx && qy === cy ? next[i] : head[qy * nx + qx]; j >= 0; j = next[j]) { const dx = x[j] - x[i], dy = y[j] - y[i], q = dx * dx + dy * dy; if (q >= d2 || q === 0) continue; const vn = (u[j] - u[i]) * dx + (v[j] - v[i]) * dy; if (vn >= 0) continue; const k = vn / q; u[i] += k * dx; v[i] += k * dy; u[j] -= k * dx; v[j] -= k * dy; this.col++; const l = Math.sqrt(q), o = (2 * r - l) / 2 / l; x[i] -= dx * o; y[i] -= dy * o; x[j] += dx * o; y[j] += dy * o; }
    this.t += dt;
  }
}
/** 이차원 맥스웰 분포: 속력 v 의 확률 밀도 */
export const maxwell2 = (v, T) => v / T * Math.exp(-v * v / 2 / T);

/* ───────── 점전하의 전기장 (k=1). q = [[x, y, 전하], …] ───────── */
export const field = (q, x, y) => { let a = 0, b = 0, V = 0; for (const [u, v, c] of q) { const dx = x - u, dy = y - v, r2 = dx * dx + dy * dy, r = Math.sqrt(r2); a += c * dx / r2 / r; b += c * dy / r2 / r; V += c / r; } return [a, b, V]; };
/** 전기력선 한 가닥: (x, y)에서 dir(+1: 장을 따라, −1: 거슬러) 으로 */
export function fline(q, x, y, dir, lim, h = 0.03) { const o = [[x, y]], f = (a, b) => { const [u, v] = field(q, a, b), m = Math.hypot(u, v); return m < 1e-9 ? null : [u / m * dir, v / m * dir]; }; for (let i = 0; i < 4000; i++) { const near = Math.min(...q.map(([a, b]) => Math.hypot(x - a, y - b))), s = Math.max(0.008, Math.min(0.12, near * 0.12, h * (1 + near))), a = f(x, y); if (!a) break; const b = f(x + a[0] * s / 2, y + a[1] * s / 2); if (!b) break; const c = f(x + b[0] * s / 2, y + b[1] * s / 2); if (!c) break; const d = f(x + c[0] * s, y + c[1] * s); if (!d) break; x += s * (a[0] + 2 * b[0] + 2 * c[0] + d[0]) / 6; y += s * (a[1] + 2 * b[1] + 2 * c[1] + d[1]) / 6; o.push([x, y]); if (Math.abs(x) > lim || Math.abs(y) > lim) break; if (i > 3 && q.some(([u, v, k]) => k * dir < 0 && Math.hypot(x - u, y - v) < 0.07)) break; } return o; }

/* ───────── 로런츠 변환 (c=1) ───────── */
export const gamma = b => 1 / Math.sqrt(1 - b * b);
export const boost = (b, x, t) => [gamma(b) * (x - b * t), gamma(b) * (t - b * x)];

/* ───────── 일차원 슈뢰딩거 방정식. 전자, 길이 nm, 에너지 eV, 시간 fs ───────── */
export const KE = 0.0380998, HB = 0.6582120; // ħ²/2m (eV·nm²), ħ (eV·fs)
/** 양 끝에서 0인 정상 상태들. V: 안쪽 점들의 퍼텐셜, h: 간격. 낮은 것부터 m개 */
export function bound(V, h, m) {
  const n = V.length, e = -KE / h / h, d = Float64Array.from(V, v => 2 * KE / h / h + v), below = E => { let c = 0, q = 1; for (let i = 0; i < n; i++) { q = d[i] - E - (i ? e * e / q : 0); if (q === 0) q = 1e-300; if (q < 0) c++; } return c; }; let lo0 = Infinity, hi0 = -Infinity; for (const v of V) { lo0 = Math.min(lo0, v); hi0 = Math.max(hi0, v); } hi0 += 4 * KE / h / h; const out = [];
  for (let k = 0; k < Math.min(m, n); k++) { let lo = lo0, hi = hi0; for (let i = 0; i < 200 && hi - lo > 1e-13 * Math.max(1, Math.abs(hi)); i++) { const c = (lo + hi) / 2; below(c) > k ? (hi = c) : (lo = c); } const E = (lo + hi) / 2; let x = Float64Array.from({ length: n }, (_, i) => Math.sin((i + 1) * 0.7 + k) + 0.3); // 역반복법
    for (let it = 0; it < 4; it++) { x = triSolve(d, e, E + 1e-12 * (1 + Math.abs(E)), x); for (const p of out) if (Math.abs(p.E - E) < 1e-3) { let s = 0; for (let i = 0; i < n; i++) s += x[i] * p.psi[i]; s *= h; for (let i = 0; i < n; i++) x[i] -= s * p.psi[i]; } let s = 0; for (const v of x) s += v * v; s = 1 / Math.sqrt(s * h); for (let i = 0; i < n; i++) x[i] *= s; } let b = 0; while (b < n && Math.abs(x[b]) < 0.05) b++; if (x[b] < 0) for (let i = 0; i < n; i++) x[i] = -x[i]; out.push({ E, psi: x }); } return out;
}
/** 부분 피벗을 쓰는 삼중대각 연립방정식 (H−E)x=b */
function triSolve(d0, e, E, b0) { const n = d0.length, a = new Float64Array(n), b = Float64Array.from(d0, v => v - E), c = new Float64Array(n).fill(e), c2 = new Float64Array(n), r = Float64Array.from(b0); a.fill(e); c[n - 1] = 0; for (let i = 0; i < n - 1; i++) { if (Math.abs(a[i + 1]) > Math.abs(b[i])) { let t = b[i]; b[i] = a[i + 1]; a[i + 1] = t; t = c[i]; c[i] = b[i + 1]; b[i + 1] = t; t = c2[i]; c2[i] = c[i + 1]; c[i + 1] = t; t = r[i]; r[i] = r[i + 1]; r[i + 1] = t; } if (b[i] === 0) b[i] = 1e-300; const m = a[i + 1] / b[i]; b[i + 1] -= m * c[i]; c[i + 1] -= m * c2[i]; r[i + 1] -= m * r[i]; } if (b[n - 1] === 0) b[n - 1] = 1e-300; const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) x[i] = (r[i] - c[i] * (x[i + 1] || 0) - c2[i] * (x[i + 2] || 0)) / b[i]; return x; }

/** 시간에 따라 움직이는 물결 뭉치: 크랭크–니컬슨 (전체 확률이 정확히 보존됩니다) */
export class Packet {
  constructor(V, h, dt) { this.h = h; this.dt = dt; this.n = V.length; this.re = new Float64Array(this.n); this.im = new Float64Array(this.n); this.t = 0; this.setV(V); }
  setV(V) { this.V = V; const { n, h, dt } = this, a = dt / 2 / HB, o = -KE / h / h * a; this.o = o; this.d = Float64Array.from(V, v => (2 * KE / h / h + v) * a); this.cr = new Float64Array(n); this.ci = new Float64Array(n); this.mr = new Float64Array(n); this.mi = new Float64Array(n); let cr = 0, ci = 0; for (let i = 0; i < n; i++) { const br = 1 + o * ci, bi = this.d[i] - o * cr, q = br * br + bi * bi; this.mr[i] = br / q; this.mi[i] = -bi / q; cr = -o * this.mi[i]; ci = o * this.mr[i]; this.cr[i] = cr; this.ci[i] = ci; } } // 위쪽 대각 원소는 i·o
  /** 가운데 x0(칸), 폭 s(nm), 에너지 E(eV) 로 오른쪽으로 가는 뭉치 */
  shoot(x0, s, E) { const k = Math.sqrt(E / KE), { h } = this; let N = 0; for (let i = 0; i < this.n; i++) { const x = (i - x0) * h, a = Math.exp(-x * x / 4 / s / s); this.re[i] = a * Math.cos(k * x); this.im[i] = a * Math.sin(k * x); N += a * a; } N = 1 / Math.sqrt(N * h); for (let i = 0; i < this.n; i++) { this.re[i] *= N; this.im[i] *= N; } this.t = 0; }
  step(m = 1) {
    const { n, o, d, re, im, cr, ci, mr, mi } = this, gr = this.gr ||= new Float64Array(n), gi = this.gi ||= new Float64Array(n); for (let k = 0; k < m; k++) { let pr = 0, pi = 0; for (let i = 0; i < n; i++) { const lr = (i ? re[i - 1] : 0) + (i < n - 1 ? re[i + 1] : 0), li = (i ? im[i - 1] : 0) + (i < n - 1 ? im[i + 1] : 0); const ar = re[i] + d[i] * im[i] + o * li + o * pi, ai = im[i] - d[i] * re[i] - o * lr - o * pr; pr = ar * mr[i] - ai * mi[i]; pi = ar * mi[i] + ai * mr[i]; gr[i] = pr; gi[i] = pi; } re[n - 1] = gr[n - 1]; im[n - 1] = gi[n - 1]; for (let i = n - 2; i >= 0; i--) { re[i] = gr[i] - (cr[i] * re[i + 1] - ci[i] * im[i + 1]); im[i] = gi[i] - (cr[i] * im[i + 1] + ci[i] * re[i + 1]); } this.t += this.dt; } }
  prob(a = 0, b = this.n) { let s = 0; for (let i = Math.max(0, a); i < Math.min(this.n, b); i++) s += this.re[i] ** 2 + this.im[i] ** 2; return s * this.h; }
}
/** 네모난 벽(V>0) 또는 우물(V<0)을 평면파가 지나갈 확률 */
export function transmit(E, V, a) { if (E <= 0) return 0; if (V === 0 || a === 0) return 1; const D = E - V; if (Math.abs(D) < 1e-12) return 1 / (1 + V * a * a / 4 / KE); const k = Math.sqrt(Math.abs(D) / KE), s = D > 0 ? Math.sin(k * a) : Math.sinh(Math.min(300, k * a)); return 1 / (1 + V * V * s * s / 4 / E / Math.abs(D)); }
/** 층층이 나눈 아무 모양 퍼텐셜을 평면파가 지나갈 확률 (전달 행렬). segs = [[폭, 높이], …] */
export function transmitSegs(E, segs, Vout = 0) {
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]], q0 = Math.sqrt(E / KE), Kc = D => (D >= 0 ? [Math.sqrt(D / KE) || 1e-9, 0] : [0, Math.sqrt(-D / KE)]); if (E <= Vout) return 0; const kt = Math.sqrt((E - Vout) / KE); // 오른쪽 끝에서 (ψ, ψ') = (1, ik) 로 놓고 왼쪽으로
  let psi = [1, 0], dp = [0, kt]; for (let i = segs.length - 1; i >= 0; i--) { const [w, V] = segs[i], k = Kc(E - V); let co, si; if (k[1] === 0) { co = Math.cos(k[0] * w); si = Math.sin(k[0] * w) / k[0]; } else { co = Math.cosh(k[1] * w); si = Math.sinh(k[1] * w) / k[1]; } const s2 = -(E - V) / KE * si; [psi, dp] = [ca(cm([co, 0], psi), cm([-si, 0], dp)), ca(cm([-s2, 0], psi), cm([co, 0], dp))]; } const A = [(psi[0] + dp[1] / q0) / 2, (psi[1] - dp[0] / q0) / 2]; return kt / q0 / (A[0] ** 2 + A[1] ** 2);
}

/* ───────── 수소 원자의 상태 (길이는 보어 반지름) ───────── */
const F = n => { let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; };
export function radial(n, l) { const N = Math.sqrt((2 / n) ** 3 * F(n - l - 1) / 2 / n / F(n + l)); return r => { const x = 2 * r / n, a = 2 * l + 1, m = n - l - 1; let p = 1, q = 1 + a - x; if (m === 0) q = 1; for (let k = 1; k < m; k++) [p, q] = [q, ((2 * k + 1 + a - x) * q - (k + a) * p) / (k + 1)]; return N * Math.exp(-r / n) * x ** l * q; }; }
/** 실수 구면조화함수. m<0 은 sin 쪽 */
export function Ylm(l, m) { const a = Math.abs(m), N = Math.sqrt((2 * l + 1) / 4 / Math.PI * F(l - a) / F(l + a)) * (m ? Math.SQRT2 : 1); return (ct, ph) => { const st = Math.sqrt(Math.max(0, 1 - ct * ct)); let p = 1; for (let i = 1; i <= a; i++) p *= (2 * i - 1) * st; let q = ct * (2 * a + 1) * p; if (l === a) q = p; else for (let k = a + 2; k <= l; k++) [p, q] = [q, ((2 * k - 1) * ct * q - (k + a - 1) * p) / (k - a)]; return N * q * (m > 0 ? Math.cos(a * ph) : m < 0 ? Math.sin(a * ph) : 1); }; }
/** |ψ|² 에 따라 점 N개를 뽑습니다. [x,y,z,부호, …] */
export function cloud(n, l, m, N, rnd = Math.random) { const R = radial(n, l), Y = Ylm(l, m), rm = n * (n * 2.6 + 9), M = 4000, cdf = new Float64Array(M + 1); for (let i = 0; i < M; i++) { const r = (i + 0.5) * rm / M; cdf[i + 1] = cdf[i] + (r * R(r)) ** 2; } let top = 0; for (let i = 0; i <= 60; i++) for (let j = 0; j < 48; j++) top = Math.max(top, Y(i / 30 - 1, j * Math.PI / 24) ** 2); top *= 1.03; const o = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const u = rnd() * cdf[M]; let a = 0, b = M; while (b - a > 1) { const c = (a + b) >> 1; cdf[c] > u ? (b = c) : (a = c); } const r = (a + (u - cdf[a]) / ((cdf[a + 1] - cdf[a]) || 1)) * rm / M; let ct, ph, y; do { ct = rnd() * 2 - 1; ph = rnd() * 2 * Math.PI; y = Y(ct, ph); } while (y * y < rnd() * top); const st = Math.sqrt(1 - ct * ct); o[4 * i] = r * st * Math.cos(ph); o[4 * i + 1] = r * st * Math.sin(ph); o[4 * i + 2] = r * ct; o[4 * i + 3] = R(r) * y >= 0 ? 1 : -1; } return o; }

/* ───────── 이차원 이징 모형 (J=1, 둘레는 이어 붙임). 가로 L, 세로 H (둘 다 짝수) ───────── */
export class Ising {
  constructor(L, rnd = Math.random, H = L) { this.L = L; this.H = H; this.rnd = rnd; this.s = new Int8Array(L * H); this.random(); }
  random() { for (let i = 0; i < this.s.length; i++) this.s[i] = this.rnd() < 0.5 ? 1 : -1; } all(v = 1) { this.s.fill(v); }
  /** 한 바퀴: 모든 칸에 한 번씩 뒤집을 기회 (체스판 순서) */
  sweep(T, h = 0) { const { L, H, s, rnd } = this, P = new Float64Array(20); for (let n = -4; n <= 4; n += 2) for (const v of [-1, 1]) P[(n + 4) + (v > 0 ? 1 : 0)] = Math.exp(-2 * v * (n + h) / T); for (let c = 0; c < 2; c++) for (let y = 0; y < H; y++) { const r = y * L, up = (y ? y - 1 : H - 1) * L, dn = (y < H - 1 ? y + 1 : 0) * L; for (let x = (y + c) & 1; x < L; x += 2) { const v = s[r + x], n = s[r + (x ? x - 1 : L - 1)] + s[r + (x < L - 1 ? x + 1 : 0)] + s[up + x] + s[dn + x], p = P[(n + 4) + (v > 0 ? 1 : 0)]; if (p >= 1 || rnd() < p) s[r + x] = -v; } } }
  /** 울프 방법: 한 무리를 통째로 뒤집기 (자기장이 없을 때) */
  wolff(T) { const { L, H, s, rnd } = this, n = L * H, p = 1 - Math.exp(-2 / T), i0 = Math.floor(rnd() * n), v = s[i0], st = [i0]; s[i0] = -v; let k = 0; while (st.length) { const i = st.pop(), x = i % L, y = (i - x) / L; k++; for (const j of [y * L + (x ? x - 1 : L - 1), y * L + (x < L - 1 ? x + 1 : 0), (y ? y - 1 : H - 1) * L + x, (y < H - 1 ? y + 1 : 0) * L + x]) if (s[j] === v && rnd() < p) { s[j] = -v; st.push(j); } } return k; }
  get m() { let a = 0; for (const v of this.s) a += v; return a / this.s.length; }
  get e() { const { L, H, s } = this; let a = 0; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) a -= s[y * L + x] * (s[y * L + (x < L - 1 ? x + 1 : 0)] + s[(y < H - 1 ? y + 1 : 0) * L + x]); return a / L / H; }
}
export const TC = 2 / Math.log(1 + Math.SQRT2);
/** 온사거의 정확한 자화 */
export const onsager = T => (T >= TC ? 0 : (1 - Math.sinh(2 / T) ** -4) ** 0.125);

/* ───────── 공기 속으로 던진 공: 속력의 제곱에 비례하는 저항 ───────── */
export const BALLS = { base: ['야구공', 0.145, 0.0366, 0.35], shuttle: ['셔틀콕', 0.005, 0.034, 0.6], ping: ['탁구공', 0.0027, 0.02, 0.47], iron: ['주먹만 한 쇠공', 2.05, 0.04, 0.47], beach: ['비치볼', 0.1, 0.18, 0.4] };
export const vterm = ([, m, r, cd], rho = 1.2, g = 9.8) => Math.sqrt(2 * m * g / rho / cd / Math.PI / r / r);
/** {path: [[x, y, t, 속력], …], R, H, T, v} 땅(y=0)에 닿을 때까지. ball 이 null 이면 공기 없음 */
export function throwBall(ball, v0, deg, wind = 0, h0 = 0, g = 9.8) { const k = ball ? g / vterm(ball) ** 2 : 0, a = deg * Math.PI / 180, f = (t, [, , u, w]) => { const s = Math.hypot(u - wind, w); return [u, w, -k * s * (u - wind), -g - k * s * w]; }; let y = [0, h0, v0 * Math.cos(a), v0 * Math.sin(a)], t = 0, H = h0; const dt = Math.min(0.01, 0.002 + v0 / g / 1500), path = [[0, h0, 0, v0]]; for (let i = 0; i < 60000; i++) { const n = step(f, y, t, dt); if (n[1] < 0) { const q = y[1] / (y[1] - n[1]), z = y.map((p, j) => p + (n[j] - p) * q); path.push([z[0], 0, t + q * dt, Math.hypot(z[2], z[3])]); return { path, R: z[0], H, T: t + q * dt, v: Math.hypot(z[2], z[3]) }; } y = n; t += dt; H = Math.max(H, y[1]); path.push([y[0], y[1], t, Math.hypot(y[2], y[3])]); } return { path, R: y[0], H, T: t, v: 0 }; }
export function bestAngle(ball, v0, wind = 0) { let lo = 1, hi = 89; for (let i = 0; i < 40; i++) { const a = lo + (hi - lo) * 0.382, b = lo + (hi - lo) * 0.618; throwBall(ball, v0, a, wind).R > throwBall(ball, v0, b, wind).R ? (hi = b) : (lo = a); } return (lo + hi) / 2; }

/* ───────── 한 줄에서의 충돌 ───────── */
export const collide = (m1, v1, m2, v2, e) => { const V = (m1 * v1 + m2 * v2) / (m1 + m2); return [V + e * m2 * (v2 - v1) / (m1 + m2), V + e * m1 * (v1 - v2) / (m1 + m2)]; };
/** 벽(x=0)과 작은 추(질량 1), 큰 추(질량 100^k): 다음 충돌까지의 시간과 종류 */
export class PiBlocks { constructor(k) { this.M = 100 ** k; this.x = 2; this.X = 4; this.v = 0; this.V = -1; this.n = 0; this.t = 0; }
  /** dt 만큼 진행. 한 번에 처리한 충돌 수를 돌려줍니다 */
  run(dt, max = 2e5) { let c = 0; while (dt > 0 && c < max) { const tw = this.v < 0 ? -this.x / this.v : Infinity, tb = this.v > this.V ? (this.X - this.x) / (this.v - this.V) : Infinity, t = Math.min(tw, tb); if (t > dt) { this.x += this.v * dt; this.X += this.V * dt; this.t += dt; break; } this.x += this.v * t; this.X += this.V * t; this.t += t; dt -= t; if (tw <= tb) { this.x = 0; this.v = -this.v; } else { this.x = this.X; [this.v, this.V] = collide(1, this.v, this.M, this.V, 1); } this.n++; c++; } return c; } get done() { return this.v >= 0 && this.V >= this.v; } }

/* ───────── 열기관: 이상 기체 1몰. 부피 L, 압력 kPa, 온도 K ───────── */
const Rg = 8.314;
export function engine(kind, { Th, Tc, r, gam }) {
  const Cv = Rg / (gam - 1), Cp = Cv + Rg, V0 = 5, st = (V, T) => ({ V, T, P: Rg * T / V }), seg = [], add = (type, a, b) => seg.push({ type, a, b }); let A, B, C, D;
  if (kind === 'carnot') { A = st(V0, Th); B = st(V0 * r, Th); const k = (Th / Tc) ** (1 / (gam - 1)); C = st(B.V * k, Tc); D = st(A.V * k, Tc); add('T', A, B); add('S', B, C); add('T', C, D); add('S', D, A); }
  else if (kind === 'otto') { A = st(V0 * r, Tc); B = st(V0, Tc * r ** (gam - 1)); if (B.T >= Th * 0.999) return null; C = st(V0, Th); D = st(V0 * r, Th / r ** (gam - 1)); add('S', A, B); add('V', B, C); add('S', C, D); add('V', D, A); }
  else if (kind === 'diesel') { A = st(V0 * r, Tc); B = st(V0, Tc * r ** (gam - 1)); if (B.T >= Th * 0.999) return null; const V3 = V0 * Th / B.T; if (V3 >= A.V) return null; C = st(V3, Th); D = st(A.V, Th * (V3 / A.V) ** (gam - 1)); add('S', A, B); add('P', B, C); add('S', C, D); add('V', D, A); }
  else if (kind === 'stirling') { A = st(V0, Th); B = st(V0 * r, Th); C = st(V0 * r, Tc); D = st(V0, Tc); add('T', A, B); add('V', B, C); add('T', C, D); add('V', D, A); }
  else { A = st(V0, Tc); const Pr = Th / Tc / r; if (Pr <= 1.001) return null; B = st(V0, Tc * Pr); C = st(V0 * r, Th); D = st(V0 * r, Tc * r); add('V', A, B); add('P', B, C); add('V', C, D); add('P', D, A); }
  let W = 0, Qin = 0, Qout = 0, S = 0; const pts = []; for (const g of seg) { const { a, b, type } = g, lv = Math.log(b.V / a.V); g.W = type === 'V' ? 0 : type === 'P' ? a.P * (b.V - a.V) : type === 'T' ? Rg * a.T * lv : Cv * (a.T - b.T); g.dU = Cv * (b.T - a.T); g.Q = type === 'S' ? 0 : g.dU + g.W; g.dS = type === 'S' ? 0 : Cv * Math.log(b.T / a.T) + Rg * lv; W += g.W; if (g.Q > 0) Qin += g.Q; else Qout -= g.Q; const n = 60; for (let i = 0; i < n; i++) { const t = i / n, V = type === 'V' ? a.V : a.V * (b.V / a.V) ** t, T = type === 'T' ? a.T : type === 'V' ? a.T * (b.T / a.T) ** t : type === 'P' ? a.T * V / a.V : a.T * (a.V / V) ** (gam - 1); pts.push({ V, T, P: Rg * T / V, S: S + (type === 'S' ? 0 : Cv * Math.log(T / a.T) + Rg * Math.log(V / a.V)), seg: seg.indexOf(g) }); } S += g.dS; } return { seg, pts, W, Qin, Qout, e: W / Qin, ec: 1 - Tc / Th, dS: S };
}
