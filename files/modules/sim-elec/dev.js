// 반도체 소자의 물리 계산 (화면과 떼어 둠. tools/calc/elec.mjs 가 이론값과 비교합니다)
export const KB = 8.617333e-5, Q = 1.602177e-19, EPS0 = 8.8541878e-14; // eV/K, C, F/cm
export const MAT = { // Eg0, 온도 계수 2개, Nc·Nv(300 K), 비유전율, 이동도(전자, 양공)
  Si: { n: '실리콘', E: [1.17, 4.73e-4, 636], Nc: 2.86e19, Nv: 3.1e19, er: 11.7, mu: [1414, 470], dir: false }, Ge: { n: '저마늄', E: [0.7437, 4.774e-4, 235], Nc: 1.04e19, Nv: 6e18, er: 16, mu: [3900, 1900], dir: false }, GaAs: { n: '비소화 갈륨', E: [1.519, 5.405e-4, 204], Nc: 4.7e17, Nv: 7e18, er: 12.9, mu: [8500, 400], dir: true }, GaN: { n: '질화 갈륨', E: [3.51, 9.09e-4, 830], Nc: 2.3e18, Nv: 4.6e19, er: 8.9, mu: [1000, 30], dir: true },
};
export const Eg = (m, T) => { const [a, b, c] = MAT[m].E; return a - b * T * T / (T + c); }, Nc = (m, T) => MAT[m].Nc * (T / 300) ** 1.5, Nv = (m, T) => MAT[m].Nv * (T / 300) ** 1.5;
export const ni = (m, T) => Math.sqrt(Nc(m, T) * Nv(m, T)) * Math.exp(-Eg(m, T) / 2 / KB / T);
/** 페르미-디랙 적분(1/2차)의 근사. 농도가 낮으면 e^x */
export const F12 = x => { if (x < -8) return Math.exp(x); const v = x ** 4 + 50 + 33.6 * x * (1 - 0.68 * Math.exp(-0.17 * (x + 1) ** 2)); return 1 / (Math.exp(-x) + 0.75 * Math.sqrt(Math.PI) * v ** -0.375); };
/** 평형 상태: 원자가띠 위를 0 으로 한 페르미 준위와 농도. nd, na 는 cm⁻³ */
export function equilibrium(m, T, nd, na) { const kT = KB * T, g = Eg(m, T), nc = Nc(m, T), nv = Nv(m, T), Ed = g - 0.045, Ea = 0.045, n = E => nc * F12((E - g) / kT), p = E => nv * F12(-E / kT), dp = E => nd / (1 + 2 * Math.exp(Math.min(700, (E - Ed) / kT))), am = E => na / (1 + 4 * Math.exp(Math.min(700, (Ea - E) / kT))); let a = -0.6, b = g + 0.6; for (let i = 0; i < 90; i++) { const c = (a + b) / 2; p(c) + dp(c) - n(c) - am(c) > 0 ? (a = c) : (b = c); } const E = (a + b) / 2, N = ni(m, T); return { g, Ef: E, Ei: g / 2 + kT / 2 * Math.log(nv / nc), n: n(E), p: p(E), ni: N, nd: dp(E), na: am(E), kT, Ed, Ea }; }
export const fermi = (E, Ef, kT) => 1 / (1 + Math.exp(Math.min(700, Math.max(-700, (E - Ef) / kT))));
/** 실리콘의 이동도(도핑과 온도) */
export const mobility = (m, N, T, hole) => { if (m !== 'Si') return MAT[m].mu[+hole] * (T / 300) ** -1.5; const [lo, hi, Nr, a] = hole ? [44.9, 470.5, 2.23e17, 0.719] : [68.5, 1414, 9.2e16, 0.711]; return lo + (hi * (T / 300) ** (hole ? -2.2 : -2.42) - lo) / (1 + (N / Nr) ** a); };

/* ───── PN 접합 (공핍 근사) ───── */
export function pn({ m = 'Si', Na, Nd, V = 0, T = 300, tau = 1e-6, light = 0 }) {
  const Vt = KB * T, N = ni(m, T), eps = MAT[m].er * EPS0, Vbi = Vt * Math.log(Na * Nd / N / N), U = Math.max(1e-3, Vbi - V), W = Math.sqrt(2 * eps * U / Q * (1 / Na + 1 / Nd)), xp = W * Nd / (Na + Nd), xn = W * Na / (Na + Nd), Em = Q * Na * xp / eps, Dn = Vt * mobility(m, Na, T, false), Dp = Vt * mobility(m, Nd, T, true), Ln = Math.sqrt(Dn * tau), Lp = Math.sqrt(Dp * tau), J0 = Q * N * N * (Dn / Ln / Na + Dp / Lp / Nd), JL = 0.035 * light, J = v => J0 * (Math.exp(Math.min(200, v / Vt)) - 1) - JL;
  /** 위치 x(cm, 접합이 0, P쪽이 음)에서 전위(왼쪽 끝 0), 전기장(왼쪽 방향의 크기), 전하 밀도(C/cm³) */
  const phi = x => (x <= -xp ? 0 : x < 0 ? Q * Na / 2 / eps * (x + xp) ** 2 : x < xn ? U - Q * Nd / 2 / eps * (xn - x) ** 2 : U), E = x => (x <= -xp || x >= xn ? 0 : x < 0 ? Q * Na * (x + xp) / eps : Q * Nd * (xn - x) / eps), rho = x => (x <= -xp || x >= xn ? 0 : x < 0 ? -Q * Na : Q * Nd);
  return { Vt, ni: N, Vbi, U, W, xp, xn, Em, C: eps / W, J0, JL, J, phi, E, rho, Ln, Lp, Dn, Dp, np0: N * N / Na, pn0: N * N / Nd, eps };
}
/** 태양 전지: 개방 전압, 가장 큰 전력, 채움 인자 */
export const solar = d => { if (!d.JL) return null; const Voc = d.Vt * Math.log(d.JL / d.J0 + 1); let P = 0, Vm = 0; for (let i = 1; i < 2000; i++) { const v = Voc * i / 2000, p = -d.J(v) * v; if (p > P) { P = p; Vm = v; } } return { Voc, Jsc: d.JL, P, Vm, FF: P / Voc / d.JL }; };

/* ───── MOSFET: 문턱 아래까지 이어지는 매끈한 제곱 법칙 ───── */
const L1 = u => (u > 40 ? u : Math.log1p(Math.exp(u)));
export const mosId = ({ k, vt, n = 1.2, lam = 0.02, T = 300 }, vg, vd) => { const Vt = KB * T, a = 2 * n * Vt, F = u => L1(u / a) ** 2, s = 2 * n * n * k * Vt * Vt; return s * (F(vg - vt) - F(vg - vt - vd)) * (1 + lam * vd); };
/** 채널의 전위: 소스에서 x(0~1) 만큼 간 곳. ov 는 게이트 초과 전압 */
export const chanV = (ov, vd, x) => { const d = Math.min(vd, ov); return ov <= 0 ? 0 : ov - Math.sqrt(Math.max(0, ov * ov - x * (2 * ov * d - d * d))); };

/* ───── 증폭기 (바이어스와 부하선) ───── */
export function bjtBias({ V, R1, R2, RC, RE, beta }) { // kΩ, mA
  const Vt = V * R2 / (R1 + R2), Rt = R1 * R2 / (R1 + R2), f = I => { const b = 0.02585 * Math.log(Math.max(1e-12, I) / 1e-11), Ib = I / beta; return Vt - Ib * Rt - b - (I + Ib) * RE; }; let a = 1e-9, b = V / (RC + RE + 1e-9) * 4; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; f(c) > 0 ? (a = c) : (b = c); } let I = (a + b) / 2, sat = false; const mx = (V - 0.15) / (RC + RE * (1 + 1 / beta)); if (I > mx) { I = mx; sat = true; } return { I, Vce: V - I * RC - I * (1 + 1 / beta) * RE, Ve: I * (1 + 1 / beta) * RE, Vb: I * (1 + 1 / beta) * RE + 0.02585 * Math.log(Math.max(1e-12, I) / 1e-11), sat, gm: I / 25.85 };
}

/* ───── 필터와 임피던스: 복소수는 [실수, 허수] ───── */
const cx = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div: (a, b) => { const m = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }, add: (...z) => z.reduce((s, x) => [s[0] + x[0], s[1] + x[1]], [0, 0]) };
/** 필터의 전달 함수 H(f). R[Ω] C[F] L[H] */
export function H(kind, f, { R, C, L, A, gbw }) { const w = 2 * Math.PI * f, zc = [0, -1 / (w * C)], zl = [0, w * L]; if (kind === 'lp') return cx.div(zc, cx.add([R, 0], zc)); if (kind === 'hp') return cx.div([R, 0], cx.add([R, 0], zc)); if (kind === 'lp2') return cx.div(zc, cx.add([R, 0], zl, zc)); if (kind === 'hp2') return cx.div(zl, cx.add([R, 0], zl, zc)); if (kind === 'bp') return cx.div([R, 0], cx.add([R, 0], zl, zc)); if (kind === 'notch') return cx.div(cx.add(zl, zc), cx.add([R, 0], zl, zc)); return cx.div([A, 0], [1, f * A / gbw]); }
export const mag = z => Math.hypot(z[0], z[1]), arg = z => Math.atan2(z[1], z[0]);

/* ───── 웨이퍼 ───── */
/** 지름 d(mm), 칩 w×h(mm), 가장자리 여유 e(mm): 온전한 칩의 왼쪽 아래 자리들. 격자를 조금 옮겨 가며 가장 많이 들어가는 배치 */
export function dies(d, w, h, e = 3, sc = 0.1) { const R = d / 2 - e, W = w + sc, Hh = h + sc; let best = []; for (const [ox, oy] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]]) { const L = [], nx = Math.ceil(R / W) + 1, ny = Math.ceil(R / Hh) + 1; for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) { const x = (i + ox) * W - w / 2, y = (j + oy) * Hh - h / 2; if ([[x, y], [x + w, y], [x, y + h], [x + w, y + h]].every(([a, b]) => a * a + b * b <= R * R)) L.push([x, y]); } if (L.length > best.length) best = L; } return best; }

/* ───── 노광: 선과 틈이 되풀이되는 무늬의 상 (부분 결맞음) ───── */
/** pitch nm, 선의 비율 duty(막힌 부분), 밝기 분포를 돌려줍니다. ill: 'disk' | 'dipole', z: 초점이 어긋난 거리 nm */
export function aerial({ lam, na, pitch, duty = 0.5, sig = 0.5, ill = 'disk', z = 0, n = 240, imm = na > 1 ? 1.44 : 1 }) { const M = 12, c = Array.from({ length: 2 * M + 1 }, (_, i) => { const m = i - M; return m === 0 ? 1 - duty : -Math.sin(Math.PI * m * duty) / (Math.PI * m); }), S = []; if (ill === 'dipole') for (const s of [-sig, sig]) S.push([s, 1]); else for (let i = -10; i <= 10; i++) { const u = i / 10; S.push([u * sig, Math.sqrt(Math.max(0, 1 - u * u)) + 0.02]); } const I = new Float64Array(n); let w0 = 0, orders = 0; for (const [s, w] of S) { w0 += w; const use = []; for (let m = -M; m <= M; m++) { const f = m * lam / pitch + s * na; if (Math.abs(f) <= na + 1e-12) use.push([m, c[m + M], 2 * Math.PI / lam * z * (Math.sqrt(imm * imm - f * f) - imm)]); } orders += w * use.length; for (let k = 0; k < n; k++) { let re = 0, im = 0; const x = k / n; for (const [m, a, ph] of use) { const t = 2 * Math.PI * m * x + ph; re += a * Math.cos(t); im += a * Math.sin(t); } I[k] += w * (re * re + im * im); } } let mx = 0, mn = Infinity; for (let k = 0; k < n; k++) { I[k] /= w0; mx = Math.max(mx, I[k]); mn = Math.min(mn, I[k]); } return { I, max: mx, min: mn, contrast: (mx - mn) / (mx + mn || 1), orders: orders / w0 }; }
/** 밝기가 th 보다 낮아 감광액이 남는 선의 폭 (nm, 양의 감광액) */
export const lineWidth = (a, pitch, th) => { let c = 0; const n = a.I.length; for (let k = 0; k < n; k++) { const p = a.I[k], q = a.I[(k + 1) % n]; if (p < th && q < th) c += 1; else if ((p < th) !== (q < th)) c += p < th ? (th - p) / (q - p) : (th - q) / (p - q); } return c / n * pitch; };
