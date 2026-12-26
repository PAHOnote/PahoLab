// 양자와 입자 시뮬레이터의 계산. 화면과 떼어 두어 tools/calc/part.mjs 가 이론값과 비교합니다
import { SX, SY, SZ, mv, mm, vdot, norm2, abs2, expm, mscale, madd, id, sc, cis } from '../_uni/cx.js'; import { P, QK, HBAR, pstar, judge } from '../_uni/parts.js'; import { DIA } from '../_uni/feyn.js';
const PI = Math.PI;

/* ───────── 두 상태 ───────── */
/** 방향 (θ, φ) 를 향한 스핀 상태 */
export const spinor = (th, ph = 0) => [[Math.cos(th / 2), 0], [Math.sin(th / 2) * Math.cos(ph), Math.sin(th / 2) * Math.sin(ph)]];
export const unit2 = v => { const n = Math.sqrt(norm2(v)); return v.map(z => sc(1 / n, z)); };
/** 블로흐 벡터 ⟨σ⟩ */
export const bvec = v => [SX, SY, SZ].map(S => vdot(v, mv(S, v))[0] / norm2(v));
/** n 축(단위벡터) 둘레로 a 만큼 돌리기 */
export const turn = (v, n, a) => mv(expm(mscale([0, -a / 2], madd(madd(mscale(n[0], SX), mscale(n[1], SY)), mscale(n[2], SZ)))), v);
/** n 방향으로 재서 + 가 나올 확률과, 재고 난 뒤의 상태 */
export function measure(v, n) { const b = bvec(v), p = (1 + b[0] * n[0] + b[1] * n[1] + b[2] * n[2]) / 2, th = Math.acos(Math.max(-1, Math.min(1, n[2]))), ph = Math.atan2(n[1], n[0]), up = spinor(th, ph), dn = spinor(PI - th, ph + PI); return { p, up, dn }; }
/** 슈테른-게를라흐 장치 잇기: 각(도)과 부호 목록 → 단계마다 통과할 확률 */
export const chain = (a, s) => a.map((x, i) => { if (!i) return 1; const d = (x + (s[i] < 0 ? 180 : 0) - a[i - 1] - (s[i - 1] < 0 ? 180 : 0)) * PI / 180; return Math.cos(d / 2) ** 2; });

/* ───────── 화살표 더하기 ───────── */
/** 거울: 높이 h 의 광원 (-D,h) 과 검출기 (D,h). x 위의 점을 지나는 길의 길이 */
export const mirrorLen = (x, D, h) => Math.hypot(x + D, h) + Math.hypot(D - x, h);
/** 조각마다의 화살표 [각, 길이] 와 차례로 이은 점들 */
export function addArrows(phases, amp = 1) { let x = 0, y = 0; const P = [[0, 0]]; phases.forEach((q, i) => { const a = Array.isArray(amp) ? amp[i] : amp; x += a * Math.cos(q); y += a * Math.sin(q); P.push([x, y]); }); return { P, re: x, im: y, I: x * x + y * y }; }
/** 얇은 유리판의 반사 확률: 앞면은 뒤집히고 뒷면은 그대로 (여러 번 튕기는 것까지 모두 더한 정확한 값과, 두 화살표만 더한 값) */
export function film(n, d, lam) { const r = (n - 1) / (n + 1), ph = 4 * PI * n * d / lam, R0 = 2 * r * r * (1 - Math.cos(ph)), F = 4 * r * r / (1 - r * r) ** 2, s = Math.sin(ph / 2) ** 2; return { r, ph, two: R0, all: F * s / (1 + F * s) }; }
/** 틈 N 개(간격 d, 폭 a)의 진폭: 각 θ */
export const slits = (N, d, a, lam, th) => { const b = PI * a * Math.sin(th) / lam, g = PI * d * Math.sin(th) / lam, e = Math.abs(b) < 1e-9 ? 1 : Math.sin(b) / b, m = Math.abs(Math.sin(g)) < 1e-9 ? N : Math.sin(N * g) / Math.sin(g); return (e * m) ** 2; };

/* ───────── 길과 작용 (m = 1) ───────── */
export const POT = { f: () => 0, g: x => x, h: x => x * x * 2, w: x => 6 * (x * x - 1) ** 2 };
const dPOT = { f: () => 0, g: () => 1, h: x => 4 * x, w: x => 24 * x * (x * x - 1) };
/** 시간이 고르게 나뉜 길 X[0..n] 의 작용: Σ (½v² - V)Δt (V 는 가운데 점에서) */
export function action(X, T, pot = 'f') { const n = X.length - 1, h = T / n; let S = 0; for (let i = 0; i < n; i++) { const v = (X[i + 1] - X[i]) / h; S += (v * v / 2 - POT[pot]((X[i] + X[i + 1]) / 2)) * h; } return S; }
/** 고전 역학의 길: 처음 속도를 바꿔 가며 끝을 맞춥니다 (쏘아 맞히기) */
export function classical(x0, x1, T, pot = 'f', n = 60) { const f = x => -dPOT[pot](x), go = v0 => { const X = [x0], h = T / n, m = 20; let x = x0, v = v0; for (let i = 0; i < n; i++) { for (let k = 0; k < m; k++) { const dt = h / m, a1 = f(x), xm = x + v * dt / 2, vm = v + a1 * dt / 2, a2 = f(xm), x2 = x + vm * dt / 2, v2 = v + a2 * dt / 2, a3 = f(x2), x3 = x + v2 * dt, v3 = v + a3 * dt, a4 = f(x3); x += dt * (v + 2 * vm + 2 * v2 + v3) / 6; v += dt * (a1 + 2 * a2 + 2 * a3 + a4) / 6; } X.push(x); if (Math.abs(x) > 1e4) return null; } return X; }; let a = (x1 - x0) / T, fa = (go(a)?.[n] ?? 1e4) - x1, b = a + 0.1; for (let k = 0; k < 60; k++) { const Y = go(b); if (!Y) { b = (a + b) / 2; continue; } const fb = Y[n] - x1; if (Math.abs(fb) < 1e-10) return Y; const d = fb - fa; if (Math.abs(d) < 1e-14) break; const c = b - fb * (b - a) / d; a = b; fa = fb; b = c; } return go(b) || Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * i / n); }
/** 작용을 줄이는 쪽으로 한 걸음: 가운데 점들만 움직임 */
export function relax(X, T, pot, k = 0.25) { const n = X.length - 1, h = T / n, Y = X.slice(); for (let i = 1; i < n; i++) { const g = (2 * X[i] - X[i - 1] - X[i + 1]) / h - h * (dPOT[pot]((X[i - 1] + X[i]) / 2) + dPOT[pot]((X[i] + X[i + 1]) / 2)) / 2; Y[i] = X[i] - k * h * g; } return Y; }

/* ───────── 조화 진동자와 상태 채우기 ───────── */
/** 조화 진동자의 파동함수 ψ_n(x) (ħ=m=ω=1) */
export function ho(n, x) { let a = PI ** -0.25 * Math.exp(-x * x / 2), b = Math.SQRT2 * x * a; if (!n) return a; for (let k = 2; k <= n; k++) { const c = Math.sqrt(2 / k) * x * b - Math.sqrt((k - 1) / k) * a; a = b; b = c; } return b; }
export const pois = (m, k) => { let p = Math.exp(-m); for (let i = 1; i <= k; i++) p *= m / i; return p; };
/** 상태에 연산자를 작용: st {c: 계수, n: [개수…]} , up: 만들기, i: 상태 번호, fermi */
export function ladder(st, up, i, fermi) { if (!st) return null; const n = st.n.slice(); if (fermi) { const sg = n.slice(0, i).reduce((a, b) => a + b, 0) % 2 ? -1 : 1; if (up ? n[i] : !n[i]) return null; n[i] = up ? 1 : 0; return { s: st.s * sg, k: st.k, n }; } if (up) { n[i]++; return { s: st.s, k: st.k * n[i], n }; } if (!n[i]) return null; const k = st.k * n[i]; n[i]--; return { s: st.s, k, n }; }
/** √k 를 a√b 꼴로 */
export const root = k => { let a = 1, b = k; for (let i = 2; i * i <= b; i++) while (b % (i * i) === 0) { a *= i; b /= i * i; } return [a, b]; };

/* ───────── 파인먼 도형 검사 (양자전기역학) ───────── */
/** pts [{x, y, ext: 'L'|'R'|null}], lines [{a, b, k: 'e'|'m'|'g'}] (페르미온은 a→b 화살표).
 *  { bad: [글], V, I, L(고리), ini, fin, order } */
export function check(pts, lines) {
  const bad = [], deg = pts.map(() => []); lines.forEach((l, i) => { deg[l.a].push([i, 'out']); deg[l.b].push([i, 'in']); }); let V = 0, I = 0; const io = { L: [], R: [] }, nm = { e: '전자', m: '뮤온' };
  pts.forEach((p, i) => { const d = deg[i]; if (p.ext) { if (d.length === 1) { const l = lines[d[0][0]], out = d[0][1] === 'out'; if (l.k === 'g') io[p.ext].push('ga'); else { const part = (p.ext === 'L') === out; io[p.ext].push((l.k === 'e' ? 'e' : 'mu') + (part ? '-' : '+')); } } else if (d.length > 1) bad.push('바깥 끝에는 선이 하나만 닿아야 해요.'); return; } if (!d.length) return; V++; const f = d.filter(([j]) => lines[j].k !== 'g'), g = d.length - f.length; if (d.length !== 3) { bad.push(`꼭짓점 ${V}번에 선이 ${d.length}개예요. 꼭 3개여야 해요.`); return; } if (g !== 1) { bad.push(g === 3 ? `꼭짓점 ${V}번에서 광자끼리 바로 만났어요. 광자는 전하가 없어서 그럴 수 없어요.` : g === 0 ? `꼭짓점 ${V}번에 광자가 없어요.` : `꼭짓점 ${V}번에 광자가 ${g}개예요. 하나여야 해요.`); return; } const [p1, p2] = f, k1 = lines[p1[0]].k, k2 = lines[p2[0]].k; if (k1 !== k2) bad.push(`꼭짓점 ${V}번에서 ${nm[k1]}가 ${nm[k2]}로 바뀌었어요. 전자기 상호작용은 종류를 바꾸지 못해요.`.replace('뮤온가', '뮤온이').replace('뮤온로', '뮤온으로')); else if (p1[1] === p2[1]) bad.push(`꼭짓점 ${V}번에서 화살표가 ${p1[1] === 'in' ? '둘 다 들어와요' : '둘 다 나가요'}. 전하가 보존되지 않아요.`); });
  for (const l of lines) if (!pts[l.a].ext && !pts[l.b].ext) I++; const par = pts.map((_, i) => i), f = x => (par[x] === x ? x : (par[x] = f(par[x]))); for (const l of lines) par[f(l.a)] = f(l.b); const used = pts.map((_, i) => i).filter(i => deg[i].length), comp = new Set(used.map(f)).size; if (comp > 1) bad.push('도형이 둘 넘게 떨어져 있어요. 하나로 이어 주세요.'); const L = V ? I - V + comp : 0; if (!V && lines.length) bad.push('꼭짓점이 하나도 없어요. 아무 일도 일어나지 않은 그림이에요.'); if (V && !bad.length && (!io.L.length || !io.R.length)) bad.push('왼쪽과 오른쪽 끝에 선이 하나씩은 닿아야 해요.');
  return { bad, V, I, L, ini: io.L.sort(), fin: io.R.sort(), order: V, comp };
}
/** 이름난 도형(QED)을 그리기 판의 자료로 */
export function fromDIA(k) { const d = DIA[k], deg = d.V.map(() => 0); d.E.forEach(e => { deg[e[0]]++; deg[e[1]]++; }); return { pts: d.V.map(([x, y], i) => ({ x, y, ext: deg[i] === 1 ? (x < 0.5 ? 'L' : 'R') : null })), lines: d.E.map(([a, b, t, nm, o]) => ({ a, b, k: t === 'ph' ? 'g' : /μ/.test(nm) ? 'm' : 'e', bend: o?.bend || 0 })) }; }
/** 두 반응의 진폭이 다른 도형으로 겹치는지: 자주 나오는 반응의 가장 간단한 도형 수 */
export const TREE = { 'e- e-|e- e-': 2, 'e- mu-|e- mu-': 1, 'e+ e-|mu+ mu-': 1, 'e+ e-|e+ e-': 2, 'e- ga|e- ga': 2, 'e+ e-|ga ga': 2, 'ga ga|e+ e-': 2, 'e- mu+|e- mu+': 1, 'e+ e+|e+ e+': 2, 'e+ ga|e+ ga': 2, 'mu+ mu-|e+ e-': 1, 'ga ga|mu+ mu-': 2, 'mu+ mu-|ga ga': 2, 'mu- mu-|mu- mu-': 2, 'ga mu-|ga mu-': 2 };

/* ───────── 작은 변환 쌓기 ───────── */
export const GENS = { rot: [[0, -1], [1, 0]], hyp: [[0, 1], [1, 0]], nil: [[0, 1], [0, 0]], sc: [[1, 0], [0, -1]], spi: [[0.25, -1], [1, 0.25]] };
export const steps = (X, th, N, v = [1, 0]) => { const P = [v.slice()]; let [x, y] = v; const k = th / N; for (let i = 0; i < N; i++) { const a = x + k * (X[0][0] * x + X[0][1] * y), b = y + k * (X[1][0] * x + X[1][1] * y); x = a; y = b; P.push([x, y]); } return P; };
export const flow = (X, th, v = [1, 0]) => { const M = expm(X.map(r => r.map(z => [z * th, 0]))); return [M[0][0][0] * v[0] + M[0][1][0] * v[1], M[1][0][0] * v[0] + M[1][1][0] * v[1]]; };
export const rotM = (ax, a) => { const c = Math.cos(a), s = Math.sin(a); return ax === 'x' ? [[1, 0, 0], [0, c, -s], [0, s, c]] : ax === 'y' ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
export const mm3 = (A, B) => A.map(r => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export function axisOf(R) { const t = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), th = Math.acos(t); let v = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]; const n = Math.hypot(...v); return { th, v: n < 1e-12 ? [0, 0, 1] : v.map(x => x / n) }; }
/** x, y 를 차례로 돌렸다가 되돌린 뒤 남는 회전 */
export const loopRot = e => axisOf([rotM('x', e), rotM('y', e), rotM('x', -e), rotM('y', -e)].reduce((A, B) => mm3(B, A), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]));

/* ───────── 쿼크 묶기 ───────── */
/** 쿼크 목록 ['u','d','s~',…] → 성질 */
export function mix3(list) { const o = { q: 0, B: 0, S: 0, C: 0, b: 0, n: 0, a: 0 }; for (const x of list) { const g = x[1] ? -1 : 1, z = QK[x[0]]; o.q += g * z.q; o.B += g; o.S += g * (z.S || 0); o.C += g * (z.C || 0); o.b += g * (z.b || 0); g > 0 ? o.n++ : o.a++; } o.q /= 3; o.B /= 3; o.ok = (o.n - o.a) % 3 === 0 && list.length > 0; return o; }
const norm = t => t.match(/[udscb]~?/g).sort().join(''); /** 이 쿼크로 된 알려진 입자들 (가벼운 것부터) */
export const known = list => { const k = norm(list.join('')); return Object.values(P).filter(p => p.qk && p.qk.split('|').some(t => norm(t) === k)).sort((a, b) => a.m - b.m); };

/* ───────── 이름난 반응 ───────── */
/** [처음, 나중, 판정(by 또는 false), 글] */
export const REACT = [
  [['pim', 'p'], ['K0', 'L'], 'strong', '기묘한 입자가 언제나 둘씩 생긴다는 것을 알려 준 반응이에요.'], [['Km', 'p'], ['O-', 'K+', 'K0'], 'strong', '1964년에 오메가 입자를 찾아낸 반응이에요.'], [['p', 'p'], ['p', 'p', 'p', 'ap'], 'strong', '1955년에 반양성자를 만들어 낸 반응이에요.'], [['pim', 'p'], ['pi0', 'n'], 'strong', '파이온이 전하를 건네는 반응이에요.'],
  [['e+', 'e-'], ['mu+', 'mu-'], 'em', '양자전기역학으로 가장 깔끔하게 셈할 수 있는 반응이에요.'], [['ga', 'p'], ['pi0', 'p'], 'em', '빛으로 파이온을 만들어요.'], [['ane', 'p'], ['e+', 'n'], 'weak', '1956년에 중성미자를 처음으로 잡아낸 반응이에요.'], [['nmu', 'n'], ['mu-', 'p'], 'weak', '뮤온 중성미자는 뮤온만 만든다는 것을 알려 준 반응이에요.'],
  [['p'], ['e+', 'pi0'], false, '아무리 기다려도 보이지 않은 양성자의 붕괴예요.'], [['mu-'], ['e-', 'ga'], false, '뮤온 수가 전자 수로 바뀌어야 해서 일어나지 않아요.'], [['n'], ['p', 'e-'], false, '중성미자 없이는 스핀과 전자 수가 맞지 않아요.'], [['ane', 'n'], ['e-', 'p'], false, '중성미자와 반중성미자가 다르다는 것을 보여 줘요.'], [['p'], ['n', 'e+', 'ne'], false, '홀로 있는 양성자는 더 무거운 중성자로 갈 수 없어요. 원자핵 속에서는 일어나요.'], [['pim', 'p'], ['pi0', 'L'], 'weak', '기묘도가 바뀌어서 강한 상호작용으로는 못 일어나요. 너무 드물어 보기 어려워요.'],
].map(r => [...r.slice(0, 2).map(L => L.map(k => ({ pim: 'pi-', Km: 'K-' }[k] || k))), r[2], r[3]]);

/* ───────── 가속기 ───────── */
export const C0 = 299792458;
/** 사이클로트론: 질량 M(MeV), 전하 q, 자기장 B(T), 반지름 R(m), 틈 전압 V(kV), 교류 진동수 f(MHz). 틈을 지날 때마다 [t(μs), K(MeV), 위상, 반지름] */
export function cyclotron({ M = 938.272, q = 1, B = 1.5, R = 0.5, V = 50, f, K0 = 0.02, max = 4000 }) { const f0 = q * B * 89.8755178737 / M / (2 * PI) * 1e3; /* qB/(2πm) : MHz */ f = f ?? f0; let K = K0, t = 0, ph = 0; const L = [], w = 2 * PI * f; for (let i = 0; i < max; i++) { const g = 1 + K / M, p = Math.sqrt(K * K + 2 * K * M), r = p / (299.792458 * q * B); L.push({ t, K, ph, r }); if (r >= R) return { L, out: true, f0 }; t += g / f0 / 2; ph = w * t - PI * (i + 1); K += q * V / 1e3 * Math.cos(ph); if (K < K0 / 4) return { L, out: false, lost: true, f0 }; } return { L, out: false, f0 }; }
/** 선형가속기: 원통 길이 목록(m) 과 진동수(MHz)로 이온을 보냅니다. 틈마다 [t, K, 위상] */
export function linac({ M = 938.272, q = 1, V = 200, f = 50, len, K0 = 0.2 }) { let K = K0, t = 0; const L = [], T = 1 / f; for (let i = 0; i <= len.length; i++) { const ph = 2 * PI * t / T - PI * i; K = Math.max(1e-4, K + q * V / 1e3 * Math.cos(ph)); L.push({ t, K, ph }); if (i < len.length) { const g = 1 + K / M, v = C0 * Math.sqrt(1 - 1 / g / g); t += len[i] / v * 1e6; } } return L; }
export const idealLen = (n, { M = 938.272, q = 1, V = 200, f = 50, K0 = 0.2 }) => Array.from({ length: n }, (_, i) => { const K = K0 + (i + 1) * q * V / 1e3, g = 1 + K / M; return C0 * Math.sqrt(1 - 1 / g / g) / (2 * f * 1e6); });
/** 원을 도는 전하가 한 바퀴에 잃는 에너지 (GeV): E(GeV), 질량(MeV), 반지름(m) */
export const radLoss = (E, M, R) => 4 * PI / 3 * 1.43996e-18 / R * (E * 1e3 / M) ** 4 * (1 - (M / 1e3 / E) ** 2) ** 1.5;

/** 싱크로트론: 휘는 반지름 R(m), 자기장 B(T), 질량 M(MeV) → 운동량·에너지(GeV), 도는 진동수(kHz, 둘레 2πR), 한 바퀴의 손실(GeV) */
export const synch = (R, B, M, q = 1) => { const p = 0.299792458 * q * B * R, m = M / 1e3, E = Math.hypot(p, m); return { p, E, K: E - m, f: C0 * p / E / (2 * PI * R) / 1e3, loss: radLoss(E, M, R) * q * q, g: E / m }; };

/* ───────── 거품 상자의 자국 ───────── */
/** 자기장 B(T, 화면에서 나오는 쪽이 +) 속 자국. 운동량 p(MeV/c), 방향 a(라디안), 전하 q, 질량 M(MeV), dE: 1 cm 마다 잃는 에너지(MeV, 최소 전리). 점 목록(cm) */
export function track({ x = 0, y = 0, p, a, q, M, B, dE = 0.27, len = 1e3, ds = 0.1, box = null }) { const L = [[x, y, p]]; let E = Math.hypot(p, M), s = 0; while (s < len) { const k = q * 299.792458 * B / 100 / p; a -= k * ds; x += Math.cos(a) * ds; y += Math.sin(a) * ds; s += ds; const b = p / E; E -= dE * ds / Math.max(b * b, 1e-3) ** 0.83; if (E <= M + 0.02) break; p = Math.sqrt(E * E - M * M); L.push([x, y, p]); if (box && (Math.abs(x) > box[0] || Math.abs(y) > box[1])) break; } return { L, a, p, stop: E <= M + 0.02 }; }
/** 두 조각 붕괴를 움직이는 계에서: 어미의 운동량(px,py), 질량 M, 조각 질량 a, b, 정지계의 각 c → 두 조각의 운동량 */
export function decay2(px, py, M, a, b, c) { const p = pstar(M, a, b), E = Math.hypot(px, py, M), P0 = Math.hypot(px, py) || 1e-9, g = E / M, bg = P0 / M, ux = px / P0, uy = py / P0, f = (m, s) => { const e = Math.hypot(p, m), l = s * p * Math.cos(c), t = s * p * Math.sin(c), L = g * l + bg * e; return [L * ux - t * uy, L * uy + t * ux]; }; return [f(a, 1), f(b, -1)]; }

/** 셋으로 갈라지기: 뒤의 둘을 한 덩어리로 보고 차례로 나눕니다. rnd: 0~1 난수 */
export function decayN(px, py, M, ms, rnd) { if (ms.length === 1) return [[px, py]]; if (ms.length === 2) return decay2(px, py, M, ms[0], ms[1], 2 * PI * rnd()); const s = ms.slice(1).reduce((a, b) => a + b, 0), mx = s + (M - ms[0] - s) * (0.15 + 0.7 * rnd()), [a, b] = decay2(px, py, M, ms[0], mx, 2 * PI * rnd()); return [a, ...decayN(b[0], b[1], mx, ms.slice(1), rnd)]; }
/** 정지한 표적에 부딪힐 때의 질량중심 에너지 (MeV) */
export const rootS = (p, m, M) => Math.sqrt(m * m + M * M + 2 * M * Math.hypot(p, m));
/** 세 점을 지나는 원 */
export function circle3([x1, y1], [x2, y2], [x3, y3]) { const d = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)); if (Math.abs(d) < 1e-9) return null; const a = x1 * x1 + y1 * y1, b = x2 * x2 + y2 * y2, c = x3 * x3 + y3 * y3, x = (a * (y2 - y3) + b * (y3 - y1) + c * (y1 - y2)) / d, y = (a * (x3 - x2) + b * (x1 - x3) + c * (x2 - x1)) / d; return { x, y, r: Math.hypot(x1 - x, y1 - y) }; }

/* ───────── 질량 봉우리 ───────── */
export const bw = (x, M, G) => G / 2 / PI / ((x - M) ** 2 + G * G / 4);
/** 로런츠 봉우리(너비 G)와 검출기의 흐릿함(s)을 함께 흉내 낸 무작위 값 */
export const draw1 = (M, G, s, rnd) => { const u = rnd(), g = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * PI * rnd()); return M + (G ? G / 2 * Math.tan(PI * (u - 0.5)) : 0) + s * g(); };

/** 너비 G 인 로런츠 모양을 흐릿함 s 로 번지게 한 봉우리의 반높이 너비 (어림식) 와 그 거꾸로 */
export const voigtW = (G, s) => { const f = 2.35482 * s; return 0.5346 * G + Math.sqrt(0.2166 * G * G + f * f); };
export const unvoigt = (W, s) => { if (W <= 2.35482 * s * 1.0001) return 0; let a = 0, b = W; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; voigtW(m, s) < W ? (a = m) : (b = m); } return (a + b) / 2; };
/** 도수분포표에서 봉우리 찾기: 양 끝의 배경을 지수로 이어 뺀 다음, 꼭대기와 반높이 너비 */
export function peakFit(H, lo, hi) { const n = H.length, w = (hi - lo) / n, e = Math.max(3, Math.round(n * 0.12)), av = (i, j) => H.slice(i, j).reduce((a, b) => a + b, 0) / (j - i), a = Math.max(0.1, av(0, e)), b = Math.max(0.1, av(n - e, n)), bg = i => a * (b / a) ** ((i - e / 2 + 0.5) / (n - e)), D = H.map((h, i) => h - bg(i)), S = D.map((_, i) => { let s = 0, k = 0; for (let j = -1; j <= 1; j++) if (D[i + j] !== undefined) { const q = j ? 1 : 2; s += q * D[i + j]; k += q; } return s / k; }); let m = e; for (let i = e; i < n - e; i++) if (S[i] > S[m]) m = i; const h = S[m] / 2, cross = d => { let i = m; while (i + d >= 0 && i + d < n && S[i + d] > h) i += d; const j = i + d; if (j < 0 || j >= n) return i; return i + d * (S[i] - h) / Math.max(1e-9, S[i] - S[j]); }, l = cross(-1), r = cross(1); let s0 = 0, b0 = 0; const W = (r - l) * w, c = lo + (l + r + 1) / 2 * w; for (let i = Math.max(0, Math.round(l - (r - l) * 0.35)); i <= Math.min(n - 1, Math.round(r + (r - l) * 0.35)); i++) { s0 += D[i]; b0 += bg(i); } return { c, W, S: s0, B: b0, sig: s0 / Math.sqrt(Math.max(1, b0)), bg }; }

/* ───────── 힘의 세기 ───────── */
/** 코넬 퍼텐셜(GeV): r(fm), 강한 상호작용의 세기 a, 끈 k(GeV/fm) */
export const cornell = (r, a = 0.3, k = 0.9) => -4 / 3 * a * 0.1973 / r + k * r;
const MQ = [1.27, 4.18, 172.6], b0 = nf => (33 - 2 * nf) / 12 / PI;
/** α_s(Q): Z 의 질량에서 0.118. 쿼크의 문턱에서 종류의 수를 바꿔 이어 붙입니다 (한 고리) */
export function alphaS(Q) { let L = Math.log(91.19 ** 2), a = 1 / 0.118, nf = 5, l = Math.log(Q * Q); const go = to => { a += b0(nf) * (to - L); L = to; }; if (Q > 91.19) { if (Q > MQ[2]) { go(Math.log(MQ[2] ** 2)); nf = 6; } go(l); } else { if (Q < MQ[1]) { go(Math.log(MQ[1] ** 2)); nf = 4; } if (Q < MQ[0]) { go(Math.log(MQ[0] ** 2)); nf = 3; } go(l); } return a > 0 ? 1 / a : Infinity; }
/** α(Q): 전하를 띤 입자의 고리를 문턱마다 더합니다. 가벼운 쿼크의 유효 질량은 Z 에서 1/128.95 가 되도록 맞췄습니다 */
const LOOP = [[0.000511, 1], [0.10566, 1], [1.777, 1], [0.066, 4 / 3], [0.066, 1 / 3], [0.22, 1 / 3], [1.5, 4 / 3], [4.6, 1 / 3], [172.6, 4 / 3]];
/** 고리 하나의 몫 (멀리서는 0, 가까이에서는 ln(Q²/m²) − 5/3) */
export const loopF = z => { if (z > 400) return 1 / (5 * z); const b = Math.sqrt(1 + 4 * z); return -5 / 3 + 4 * z + (1 - 2 * z) * b * Math.log((b + 1) / (b - 1)); };
export const alphaEM = Q => { let a = 137.036; for (const [m, c] of LOOP) a -= c / 3 / PI * loopF((m / Q) ** 2); return 1 / a; };
/** 표준모형의 세 힘 1/α_i 가 에너지에 따라 (한 고리) */
export const three = x => { const l = (x - Math.log10(91.19)) * Math.LN10; return [59.0 - 4.1 / 2 / PI * l, 29.6 + 19 / 6 / 2 / PI * l, 8.47 + 7 / 2 / PI * l]; };

/** 1/α_i 에 초대칭 입자를 MS(GeV)부터 더하면 (한 고리, b = 33/5, 1, −3) */
export const three2 = (x, MS = 2000) => { const s = Math.log10(MS); if (x <= s) return three(x); const l = (x - s) * Math.LN10; return three(s).map((a, i) => a - [6.6, 1, -3][i] / 2 / PI * l); };

/* ───────── 중성미자 ───────── */
export const NU = { th12: 0.583, th23: 0.84, th13: 0.149, d21: 7.5e-5, d31: 2.51e-3 };
/** 섞임 행렬 (위상 δ=0): 줄은 e μ τ, 칸은 1 2 3 */
export const pmns = ({ th12, th23, th13 }) => { const [c1, s1, c2, s2, c3, s3] = [Math.cos(th12), Math.sin(th12), Math.cos(th23), Math.sin(th23), Math.cos(th13), Math.sin(th13)]; return [[c1 * c3, s1 * c3, s3], [-s1 * c2 - c1 * s2 * s3, c1 * c2 - s1 * s2 * s3, s2 * c3], [s1 * s2 - c1 * c2 * s3, -c1 * s2 - s1 * c2 * s3, c2 * c3]]; };
/** a 로 떠나 L(km) 뒤 e, μ, τ 로 잡힐 확률. E(GeV). 퍼짐 w(비율)가 있으면 평균 */
export function osc(a, L, E, o = NU, w = 0) { const U = pmns(o), m = [0, o.d21, o.d31], one = e => [0, 1, 2].map(b => { let re = 0, im = 0; for (let i = 0; i < 3; i++) { const ph = -2 * 1.266932 * m[i] * L / e, k = U[a][i] * U[b][i]; re += k * Math.cos(ph); im += k * Math.sin(ph); } return re * re + im * im; }); if (!w) return one(E); const S = [0, 0, 0]; let N = 0; for (let i = -12; i <= 12; i++) { const z = i / 5, g = Math.exp(-z * z / 2), e = E * (1 + w * z); if (e <= 0) continue; one(e).forEach((v, k) => { S[k] += v * g; }); N += g; } return S.map(v => v / N); }
export const osc2 = (L, E, dm, s2) => s2 * Math.sin(1.266932 * dm * L / E) ** 2;
export { P, QK, HBAR, judge, id, mm, cis, abs2 };
