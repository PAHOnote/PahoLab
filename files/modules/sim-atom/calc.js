// 수소 원자의 계산. 길이는 보어 반지름, 에너지는 하트리(27.2114 eV)가 바탕입니다. 이론값과의 비교는 tools/calc/atom.mjs
import { radial, Ylm } from '../sim-uni-phys/phys.js';
export const HA = 27.211386, A0 = 0.0529177, RY = 13.605693, LET = 'spdfghik';
const ALPHA = 7.2973525693e-3, C0 = 2.99792458e8, HBAR = 6.582119569e-16, A0M = 5.29177210903e-11;
/** 핵의 전하가 Z 인 수소꼴 원자의 R(r) */
export const Rnl = (n, l, Z = 1) => { const f = radial(n, l), k = Z ** 1.5; return r => k * f(Z * r); };
/** 거리에 대한 확률 (rR)² */
export const prob = (n, l, Z = 1) => { const f = Rnl(n, l, Z); return r => (r < 0 ? 0 : (r * f(r)) ** 2); };
export const En = (n, Z = 1) => -Z * Z / 2 / n / n, mean = (n, l, Z = 1) => (3 * n * n - l * (l + 1)) / 2 / Z;
/** 유효 퍼텐셜 (하트리) */
export const Ueff = (r, l, Z = 1) => -Z / r + l * (l + 1) / 2 / r / r;
/** 심프슨 적분 */
export const simp = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
/** 거리 R 안에서 발견될 확률 */
export const inside = (n, l, Z, R) => (R <= 0 ? 0 : Math.min(1, simp(prob(n, l, Z), 0, R, Math.max(400, 2 * Math.ceil(R * 20)))));
/** 가장 흔한 거리 */
export const peak = (n, l, Z = 1) => { const f = prob(n, l, Z), w = n * (n * 2 + 6) / Z, N = 8000; let m = 0, at = 0; for (let i = 1; i < N; i++) { const v = f(i * w / N); if (v > m) { m = v; at = i * w / N; } } return at; };

/** 핵 쪽에서 바깥으로 u = rR 을 그려 나가기. u'' = [l(l+1)/r² − 2Z/r − 2E] u. 돌려주는 값: 점들, 마디 수, 끝이 향하는 쪽 */
export function shoot(E, l, Z = 1, rmax = 40, N = 4000) {
  const h = rmax / N, k = r => l * (l + 1) / r / r - 2 * Z / r - 2 * E, u = new Float64Array(N + 1); u[0] = 0;
  const start = r => r ** (l + 1) * (1 - Z * r / (l + 1) + (2 * Z * Z / (l + 1) - 2 * E) * r * r / (4 * l + 6)); u[1] = start(h); u[2] = start(2 * h);
  const q = h * h / 12; for (let i = 2; i < N; i++) { u[i + 1] = (2 * u[i] * (1 + 5 * q * k(i * h)) - u[i - 1] * (1 - q * k((i - 1) * h))) / (1 - q * k((i + 1) * h)); if (Math.abs(u[i + 1]) > 1e200) { for (let j = 0; j <= i + 1; j++) u[j] *= 1e-100; } }
  let m = 0, nodes = 0; const turn = E < 0 ? Z / -E : rmax; for (let i = 1; i <= N; i++) { if (i * h <= turn * 1.15) m = Math.max(m, Math.abs(u[i])); if (i > 1 && u[i] * u[i - 1] < 0) nodes++; } m ||= 1; for (let i = 0; i <= N; i++) u[i] /= m; return { h, u, nodes, end: Math.sign(u[N]) };
}
/** 끝이 0 으로 가라앉는 에너지를 좁혀 가기. lo, hi 에서 끝의 방향이 달라야 합니다 */
export function settle(lo, hi, l, Z, rmax, times = 60) { const s = shoot(lo, l, Z, rmax).end, P = [[lo, hi]]; for (let i = 0; i < times; i++) { const m = (lo + hi) / 2; if (shoot(m, l, Z, rmax).end === s) lo = m; else hi = m; P.push([lo, hi]); } return { E: (lo + hi) / 2, path: P }; }

/* ── 빛 ── */
const memo = new Map();
/** ∫ R₁ r³ R₂ dr (보어 반지름, Z=1) */
export function dip(n1, l1, n2, l2) { const k = [n1, l1, n2, l2].join(); if (!memo.has(k)) { const a = radial(n1, l1), b = radial(n2, l2), w = Math.max(n1, n2) * (Math.max(n1, n2) * 2.6 + 12); memo.set(k, simp(r => a(r) * b(r) * r ** 3, 0, w, 12000)); } return memo.get(k); }
export const omega = (n1, n2, Z = 1) => Z * Z * RY * Math.abs(1 / n1 / n1 - 1 / n2 / n2) / HBAR;
/** 위 상태(n2,l2)가 아래 상태(n1,l1)로 1초에 떨어지는 횟수 */
export const rate = (n2, l2, n1, l1, Z = 1) => (Math.abs(l1 - l2) !== 1 || n2 <= n1 ? 0 : 4 * ALPHA / 3 / C0 / C0 * omega(n1, n2, Z) ** 3 * Math.max(l1, l2) / (2 * l2 + 1) * (dip(n1, l1, n2, l2) * A0M / Z) ** 2);
/** 머무는 시간(초). 갈 곳이 없으면 Infinity */
export const life = (n, l, Z = 1) => { let s = 0; for (let m = 1; m < n; m++) for (const k of [l - 1, l + 1]) if (k >= 0 && k < m) s += rate(n, l, m, k, Z); return s ? 1 / s : Infinity; };
export const eV = (a, b, Z = 1) => Z * Z * RY * Math.abs(1 / a / a - 1 / b / b);
/** 파장(nm). 핵도 함께 움직이는 것을 헤아린 값 */
export const lam = (a, b, Z = 1) => 1239.841984 / (eV(a, b, Z) * [0, 0.99945568, 0.99986293, 0.9999218][Z]);
/** 파장(nm) → [r,g,b] 0~1. 눈에 안 보이면 null */
export function color(w) { if (w < 380 || w > 750) return null; let r = 0, g = 0, b = 0; if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1; const k = w < 420 ? 0.35 + 0.65 * (w - 380) / 40 : w > 700 ? 0.35 + 0.65 * (750 - w) / 50 : 1; return [r, g, b].map(x => (x * k) ** 0.8); }
export const SERIES = { 1: '라이먼', 2: '발머', 3: '파셴', 4: '브래킷', 5: '푼트', 6: '험프리스' };
/** 방전관: 높은 상태마다 전자가 고르게 있다고 볼 때 선의 밝기. [{a, b, w, I}] */
export function lamp(Z = 1, top = 8) { const o = []; for (let b = 2; b <= top; b++) for (let a = 1; a < b; a++) { let I = 0; for (let l = 0; l < b; l++) for (const k of [l - 1, l + 1]) if (k >= 0 && k < a) I += (2 * l + 1) * rate(b, l, a, k, Z); o.push({ a, b, w: lam(a, b, Z), I: I * eV(a, b, Z) }); } return o; }

/* ── 두 상태 섞기 ── */
/** 구면 조화 함수에서 θ 에 달린 부분(모두 양의 부호로 잡음). 실제 값은 여기에 e^{imφ} 를 곱한 것 */
export function theta(l, m) { const Y = Ylm(l, m), a = Math.abs(m), k = m ? Math.SQRT1_2 : 1; return ct => Y(ct, m < 0 ? Math.PI / 2 / a : 0) * k; }
const am = new Map();
/** 방향의 적분: m 이 같으면 ⟨1|z/r|2⟩, 1 다르면 ⟨1|x/r|2⟩. 그 밖에는 0 */
export function ang(l1, m1, l2, m2) { if (Math.abs(l1 - l2) !== 1 || Math.abs(m1 - m2) > 1) return 0; const k = [l1, m1, l2, m2].join(); if (!am.has(k)) { const a = theta(l1, m1), b = theta(l2, m2); am.set(k, m1 === m2 ? 2 * Math.PI * simp(c => a(c) * b(c) * c, -1, 1, 1000) : Math.PI * simp(c => a(c) * b(c) * Math.sqrt(Math.max(0, 1 - c * c)), -1, 1, 1000)); } return am.get(k); }
const table = (f, a, b, n) => { const v = new Float64Array(n + 2), k = n / (b - a); for (let i = 0; i <= n + 1; i++) v[i] = f(a + i / k); return x => { const u = (x - a) * k; if (u >= n) return u > n + 0.5 ? 0 : v[n]; const i = u < 0 ? 0 : u | 0; return v[i] + (v[i + 1] - v[i]) * (u - i); }; };
/** 두 상태의 전자구름을 한쪽에서 비춘 그림. view 'side'(세로가 z) 또는 'top'(z 에서 내려다봄). 격자 N×N, 반폭 W.
 *  구름 = c₁² I1 + c₂² I2 + 2c₁c₂ (Xc cosφ + Xs sinφ),  φ = (E₂−E₁)t/ħ */
export function project(s1, s2, view, N, W, M = 56) {
  const far = W * 1.8, R1 = table(radial(s1[0], s1[1]), 0, far, 3000), R2 = table(radial(s2[0], s2[1]), 0, far, 3000), T1 = table(theta(s1[1], s1[2]), -1, 1, 800), T2 = table(theta(s2[1], s2[2]), -1, 1, 800), s = s2[2] - s1[2], I1 = new Float32Array(N * N), I2 = new Float32Array(N * N), Xc = new Float32Array(N * N), Xs = new Float32Array(N * N), D = W * 1.3, h = D / M;
  if (view === 'top') { const L = Math.ceil(N * 1.5), G = [0, 1, 2].map(() => new Float64Array(L + 2)), dr = W * 1.45 / L; for (let i = 0; i <= L + 1; i++) { const p = i * dr; for (let k = 0; k < M; k++) for (const z of [(k + 0.5) * h, -(k + 0.5) * h]) { const r = Math.hypot(p, z), a = R1(r) * T1(z / r), b = R2(r) * T2(z / r); G[0][i] += a * a * h; G[1][i] += b * b * h; G[2][i] += a * b * h; } } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 * W - W, y = W - (j + 0.5) / N * 2 * W, u = Math.hypot(x, y) / dr, q = u | 0, f = u - q, g = v => v[q] + (v[q + 1] - v[q]) * f, k = j * N + i, ph = Math.atan2(y, x), X = g(G[2]); I1[k] = g(G[0]); I2[k] = g(G[1]); Xc[k] = X * Math.cos(s * ph); Xs[k] = X * Math.sin(s * ph); } return { I1, I2, Xc, Xs, N, W }; }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 * W - W, z = W - (j + 0.5) / N * 2 * W, k = j * N + i; let p = 0, q = 0, X = 0; for (let m = 0; m < M; m++) { const y = (m + 0.5) * h, r = Math.sqrt(x * x + y * y + z * z), ct = z / r, a = R1(r) * T1(ct), b = R2(r) * T2(ct); p += a * a; q += b * b; X += a * b * (s ? Math.cos(s * Math.atan2(y, x)) : 1); } I1[k] = 2 * h * p; I2[k] = 2 * h * q; Xc[k] = 2 * h * X; }
  return { I1, I2, Xc, Xs, N, W };
}
/** 섞인 상태의 평균 위치 [가로, 세로(z)]. φ = ωt */
export function sway(s1, s2, mixv, phi) { const k = Math.sin(2 * mixv) * dip(s1[0], s1[1], s2[0], s2[1]), g = ang(s1[1], s1[2], s2[1], s2[2]); if (s1[2] === s2[2]) return [0, 0, k * g * Math.cos(phi)]; const s = s2[2] - s1[2]; return [k * g * Math.cos(phi), s * k * g * Math.sin(phi), 0]; }
