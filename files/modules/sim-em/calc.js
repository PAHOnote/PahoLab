// 전자기 시뮬레이터의 계산. 이론값과의 비교는 tools/calc/em.mjs
export const PI = Math.PI, MU = 4 * PI * 1e-7, C0 = 2.99792458e8, E0 = 1 / (MU * C0 * C0), KC = 8.9875517923e9;
const clip = (x, a, b) => Math.max(a, Math.min(b, x));

/* ───────── 거울 속의 전하 (전위 q/r, 길이는 아무 단위나) ───────── */
/** 전하 하나와 그 상들. kind: plane(x=0 의 왼쪽이 금속), corner(원점에서 벌어진 각 π/n), sphere(원점의 반지름 R 인 접지한 공) */
export function images(kind, q, [x, y], { n = 2, R = 2 } = {}) {
  if (kind === 'plane') return [{ x, y, q }, { x: -x, y, q: -q }];
  if (kind === 'sphere') { const d2 = x * x + y * y, d = Math.sqrt(d2); return [{ x, y, q }, { x: x * R * R / d2, y: y * R * R / d2, q: -q * R / d }]; }
  const r = Math.hypot(x, y), a = Math.atan2(y, x), o = []; for (let k = 0; k < n; k++) { const t = 2 * PI * k / n; o.push({ x: r * Math.cos(a + t), y: r * Math.sin(a + t), q }, { x: r * Math.cos(t - a), y: r * Math.sin(t - a), q: -q }); } return o;
}
/** 전기장과 전위 [Ex, Ey, V] */
export function field(L, x, y) { let a = 0, b = 0, V = 0; for (const c of L) { const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy + 1e-12, r = Math.sqrt(r2), k = c.q / r2 / r; a += k * dx; b += k * dy; V += c.q / r; } return [a, b, V]; }
/** 금속이 아닌 곳인지 */
export function free(kind, x, y, { n = 2, R = 2 } = {}) { if (kind === 'plane') return x > 0; if (kind === 'sphere') return x * x + y * y > R * R; const a = Math.atan2(y, x); return a > 0 && a < PI / n; }
/** 상들이 진짜 전하를 미는 힘 [Fx, Fy] 와, 멀리 떼어 놓는 데 드는 일 */
export function pull(L) { const [c, ...r] = L, [a, b, V] = field(r, c.x, c.y); return { F: [c.q * a, c.q * b], W: -c.q * V / 2 }; }
/** 금속 겉의 전하 밀도: 바깥을 향한 전기장 / 4π */
export const skin = (L, x, y, nx, ny) => { const [a, b] = field(L, x, y); return (a * nx + b * ny) / 4 / PI; };

/* ───────── 고른 전기장 속의 공 ───────── */
/** 유전 상수 k 인 공(반지름 1, 금속이면 Infinity) 둘레의 전기장. 처음 전기장은 x 방향 1 */
export const beta = k => (k === Infinity ? 1 : (k - 1) / (k + 2)), inner = k => (k === Infinity ? 0 : 3 / (k + 2));
export function ball(k, x, y) { const r2 = x * x + y * y; if (r2 < 1) return [inner(k), 0]; const b = beta(k), r5 = r2 ** 2.5; return [1 + b * (3 * x * x - r2) / r5, b * 3 * x * y / r5]; }

/* ───────── 극판 사이의 자기장 ───────── */
/** 축에서 r 인 고리 안의 변위 전류의 몫 */
export const share = (r, R) => Math.min(1, (r / R) ** 2);
/** 자기장 (T). 고리가 극판 사이에 있을 때, 도선 둘레에 있을 때 */
export const Bgap = (I, r, R) => MU * I * share(r, R) / (2 * PI * r), Bwire = (I, r) => MU * I / (2 * PI * r);
/** 고리에 씌운 막을 지나는 [진짜 전류, 변위 전류]. at: 'gap'(극판 사이의 평평한 막), 'flat'(도선을 자르는 평평한 막), 'bag'(극판 사이까지 부풀린 막). 부풀린 막의 옆면은 극판을 자르고, 거기로는 극판에 퍼지는 전류가 지나갑니다 */
export const through = (at, I, r, R) => (at === 'flat' ? [I, 0] : at === 'gap' ? [0, I * share(r, R)] : [I * (1 - share(r, R)), I * share(r, R)]);
/** 전류 I, 길이마다의 저항 rl(Ω/m), 반지름 a 인 도선의 겉: 전기장, 자기장, 포인팅 벡터, 1 m 에 들어오는 일률 */
export function wire(I, rl, a) { const E = I * rl, B = MU * I / (2 * PI * a), S = E * B / MU; return { E, B, S, P: S * 2 * PI * a }; }

/* ───────── 편광 ───────── */
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]], cj = a => [a[0], -a[1]], mul = (A, B) => [[ca(cm(A[0][0], B[0][0]), cm(A[0][1], B[1][0])), ca(cm(A[0][0], B[0][1]), cm(A[0][1], B[1][1]))], [ca(cm(A[1][0], B[0][0]), cm(A[1][1], B[1][0])), ca(cm(A[1][0], B[0][1]), cm(A[1][1], B[1][1]))]], dag = A => [[cj(A[0][0]), cj(A[1][0])], [cj(A[0][1]), cj(A[1][1])]];
/** 편광판(축이 가로에서 th 라디안)과 파장판(빠른 축 th, 늦어지는 위상 d)의 존스 행렬 */
export const polarizer = th => { const c = Math.cos(th), s = Math.sin(th); return [[[c * c, 0], [c * s, 0]], [[c * s, 0], [s * s, 0]]]; };
export const plate = (th, d) => { const c = Math.cos(th), s = Math.sin(th), e = [Math.cos(d), Math.sin(d)], k = [1 - e[0], -e[1]]; return [[[c * c + s * s * e[0], s * s * e[1]], [c * s * k[0], c * s * k[1]]], [[c * s * k[0], c * s * k[1]], [s * s + c * c * e[0], c * c * e[1]]]]; };
/** 빛: 세기 1 인 [Jxx, Jxy, Jyx, Jyy] 행렬. 존스 벡터로 만들거나, 편광되지 않은 빛 */
export const light = v => [[cm(v[0], cj(v[0])), cm(v[0], cj(v[1]))], [cm(v[1], cj(v[0])), cm(v[1], cj(v[1]))]], NAT = [[[0.5, 0], [0, 0]], [[0, 0], [0.5, 0]]];
export const pass = (J, M) => mul(mul(M, J), dag(M));
/** 스토크스 값: 세기 I, 편광된 정도 p, 타원의 기울기 psi, 납작한 정도 chi(±π/4 면 원) */
export function stokes(J) { const I = J[0][0][0] + J[1][1][0], a = J[0][0][0] - J[1][1][0], b = 2 * J[0][1][0], c = -2 * J[0][1][1], P = Math.hypot(a, b, c); return { I, p: I > 1e-12 ? P / I : 0, psi: Math.atan2(b, a) / 2, chi: P > 1e-12 ? Math.asin(clip(c / P, -1, 1)) / 2 : 0 }; }
/** 두 성분의 크기와 박자 차이에서 타원: 긴 쪽, 짧은 쪽, 기울기, 도는 방향 */
export const ellipse = (ax, ay, d) => { const s = stokes(light([[ax, 0], [ay * Math.cos(d), ay * Math.sin(d)]])), r = Math.sqrt(s.I); return { a: r * Math.cos(s.chi), b: Math.abs(r * Math.sin(s.chi)), psi: s.psi, sg: Math.sign(Math.round(s.chi * 1e9)) }; };

/* ───────── 경계면 ───────── */
/** 굴절률 n1 → n2, 입사각 th(라디안). r, t 는 [실수부, 허수부] */
export function fresnel(n1, n2, th) {
  const s1 = Math.sin(th), c1 = Math.cos(th), s2 = n1 * s1 / n2, q = 1 - s2 * s2, c2 = q >= 0 ? [Math.sqrt(q), 0] : [0, Math.sqrt(-q)], dv = (a, b) => { const m = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }, k = (a, z) => [a * z[0], a * z[1]];
  const A = [n1 * c1, 0], B = k(n2, c2), D = [n2 * c1, 0], F = k(n1, c2), rs = dv([A[0] - B[0], -B[1]], ca(A, B)), rp = dv([D[0] - F[0], -F[1]], ca(D, F)), ts = dv(k(2, A), ca(A, B)), tp = dv(k(2 * n1 * c1, [1, 0]), ca(D, F)), m = z => z[0] ** 2 + z[1] ** 2;
  return { rs, rp, ts, tp, Rs: m(rs), Rp: m(rp), c2, tir: q < 0, th2: q >= 0 ? Math.asin(s2) : null };
}
export const brewster = (n1, n2) => Math.atan(n2 / n1), critical = (n1, n2) => (n1 > n2 ? Math.asin(n2 / n1) : null);
/** 전반사일 때 스며든 물결이 1/e 로 줄어드는 깊이 (빈 곳에서의 파장을 1로) */
export const skinDepth = (n1, n2, th) => { const q = (n1 * Math.sin(th)) ** 2 - n2 * n2; return q > 0 ? 1 / (2 * PI * Math.sqrt(q)) : Infinity; };

/* ───────── 움직이는 전하 (빛의 속력 = 1) ───────── */
/** 평면에서 움직이는 전하가 남긴 기록. 전기력선마다 '그 순간 떠난 방향' th 를 함께 적어 둡니다.
 *  소식은 떠난 방향으로 곧게 빛의 속력으로 가고, 떠나는 방향은 dth/dt = γ² [(n−β)×β′] 로 바뀝니다. 전기장의 정확한 식(리에나르-비헤르트)에서 나온 것이라 어림이 아닙니다. */
export class Trail {
  constructor(K, max) { this.K = K; this.max = max; this.h = []; this.t = 0; }
  /** 처음 상태: 그동안 속도 b 로 곧게 달려온 것으로 과거를 채웁니다 */
  reset([x, y], [u, v], T, dt) { const s = Math.hypot(u, v), a = Math.atan2(v, u), th = Float64Array.from({ length: this.K }, (_, k) => { const q = 2 * PI * (k + 0.5) / this.K, c = clip((Math.cos(q) + s) / (1 + s * Math.cos(q)), -1, 1); return a + (q <= PI ? 1 : -1) * Math.acos(c); }); this.t = 0; this.h = []; const n = Math.min(this.max, Math.ceil(T / dt)); for (let i = n; i >= 0; i--) this.h.push({ t: -i * dt, x: x - u * i * dt, y: y - v * i * dt, u, v, ax: 0, ay: 0, th }); }
  get now() { return this.h[this.h.length - 1]; }
  /** 다음 순간의 자리와 속도를 적습니다 */
  push(dt, [x, y], [u, v]) { const p = this.now, ax = (u - p.u) / dt, ay = (v - p.v) / dt, th = new Float64Array(this.K), n = 2, f = dt / n; p.ax = ax; p.ay = ay; for (let k = 0; k < this.K; k++) { let a = p.th[k]; for (let i = 0; i < n; i++) { const m = (i + 0.5) / n, bu = p.u + (u - p.u) * m, bv = p.v + (v - p.v) * m, g = 1 / (1 - bu * bu - bv * bv), F = q => g * ((Math.cos(q) - bu) * ay - (Math.sin(q) - bv) * ax), a1 = F(a); a += f * F(a + f / 2 * a1); } th[k] = a; } this.t = p.t + dt; this.h.push({ t: this.t, x, y, u, v, ax, ay, th }); if (this.h.length > this.max) this.h.shift(); }
  /** k 번째 전기력선의 점들. 가까운 곳부터 원점에서 far 를 벗어날 때까지. 기록보다 먼 옛날에는 똑같이 달려온 것으로 보고 곧게 잇습니다 */
  line(k, far) { const o = [], N = this.h.length; for (let i = N - 1; i >= 0; i--) { const p = this.h[i], R = this.t - p.t, x = p.x + R * Math.cos(p.th[k]), y = p.y + R * Math.sin(p.th[k]); o.push([x, y]); if (Math.hypot(x, y) > far) return o; } const p = this.h[0], q = p.th[k], u = Math.cos(q) - p.u, v = Math.sin(q) - p.v, m = Math.hypot(u, v), [x, y] = o[o.length - 1]; o.push([x + u / m * 2 * far, y + v / m * 2 * far]); return o; }
  /** (x, y) 에 지금 도착한 소식이 떠난 순간의 번호와 섞을 비율 */
  heard(x, y) { const H = this.h, f = i => this.t - H[i].t - Math.hypot(x - H[i].x, y - H[i].y); let a = 0, b = H.length - 1; if (f(a) < 0) return null; if (f(b) >= 0) return [b, 0]; while (b - a > 1) { const m = (a + b) >> 1; if (f(m) >= 0) a = m; else b = m; } const p = f(a), q = f(b); return [a, p / (p - q)]; }
  /** 전기장: [가까운 전기장의 두 성분, 퍼져 나가는(가속 때문에 생긴) 전기장의 두 성분, 거리]. 전하 1. 가속도는 걸음의 한가운데 값이라 이웃과 이어 줍니다 */
  E(x, y) { const z = this.heard(x, y); if (!z) { const o = this.h[0], a = this.t - o.t, X = x - o.x - o.u * a, Y = y - o.y - o.v * a, r2 = X * X + Y * Y, d = X * o.u + Y * o.v, g2 = 1 / (1 - o.u * o.u - o.v * o.v), k = 1 / g2 / (r2 / g2 + d * d) ** 1.5; return [k * X, k * Y, 0, 0, g2 * (d + Math.sqrt(d * d + r2 / g2))]; } const p = this.h[z[0]], q = this.h[Math.min(z[0] + 1, this.h.length - 1)], m = z[1], L = k => p[k] + (q[k] - p[k]) * m, X = x - L('x'), Y = y - L('y'), R = Math.hypot(X, Y) || 1e-9, nx = X / R, ny = Y / R, u = L('u'), v = L('v'), H = this.h, w = H[m < 0.5 ? Math.max(0, z[0] - 1) : Math.min(z[0] + 1, H.length - 1)], f = Math.abs(m - 0.5), ax = p.ax + (w.ax - p.ax) * f, ay = p.ay + (w.ay - p.ay) * f, k = 1 - nx * u - ny * v, g2 = 1 - u * u - v * v, s = (nx - u) * ay - (ny - v) * ax, k3 = k * k * k; return [(nx - u) * g2 / k3 / R / R, (ny - v) * g2 / k3 / R / R, s * ny / k3 / R, -s * nx / k3 / R, R]; }
  /** 빛으로 내보내는 일률 (느릴 때 가속도 1 이면 2/3) */
  get power() { const p = this.h[this.h.length - 2] || this.now, g2 = 1 / (1 - p.u * p.u - p.v * p.v), c = p.u * p.ay - p.v * p.ax; return 2 / 3 * g2 ** 3 * (p.ax ** 2 + p.ay ** 2 - c * c); }
}

/* ───────── 두 틈과 솔레노이드 ───────── */
/** 화면의 자리 x 에 도착할 확률의 모양. 무늬 간격 1, 틈의 너비 때문에 생기는 넓은 무늬 W, 선속 f(h/e 단위). in 이 거짓이면 솔레노이드가 두 길 밖에 있음 */
export const fringe = (x, f, W = 7, within = true) => { const u = PI * x / W, env = Math.abs(u) < 1e-9 ? 1 : (Math.sin(u) / u) ** 2; return env * Math.cos(PI * (x - (within ? f : 0))) ** 2; };
/** 곧은 솔레노이드(반지름 a, 선속 F)의 벡터 퍼텐셜 */
export const solenoid = (F, a, x, y) => { const r2 = x * x + y * y, k = r2 > a * a ? F / (2 * PI * r2) : F / (2 * PI * a * a); return [-k * y, k * x]; };
