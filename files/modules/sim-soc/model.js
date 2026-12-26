// 통합사회 시뮬레이터의 계산. 화면과 떼어 두어 tools/calc/soc.mjs 가 따로 시험합니다.
/* ───── 인구: 다섯 살씩 21묶음(0~4 … 100세 이상), 남녀 ───── */
export const NG = 21;
/** 나이별 사망 위험(1년). M 은 노년 사망이 몰리는 나이, inf 는 영아 사망률 */
const haz = (x, M, inf) => (x < 1 ? inf : x < 5 ? inf * 0.06 : 0) + 0.00025 + 0.1 * Math.exp(0.1 * (x - M));
/** 생존 곡선 l(x), 0~120세를 0.5년 간격으로 */
const lx = (M, inf) => { const l = [1]; for (let i = 0; i < 240; i++) l.push(l[i] * Math.exp(-0.5 * haz(i / 2 + 0.25, M, inf))); return l; };
const e0 = l => l.reduce((a, v, i) => a + (i && i < l.length - 1 ? v : v / 2), 0) * 0.5;
/** 기대 수명이 e 가 되는 생존 곡선 */
export function survival(e) { const inf = Math.max(0.002, 0.16 - 0.002 * (e - 45) * 2.05 + Math.max(0, e - 78) * 0.0021); let lo = 20, hi = 130; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; e0(lx(m, inf)) < e ? (lo = m) : (hi = m); } return lx((lo + hi) / 2, inf); }
export const lifeExp = l => e0(l);
/** 다섯 살 묶음의 생존 인년 L 과 다음 묶음으로 넘어가는 비율 */
export function ratios(l) { const L = []; for (let g = 0; g < NG; g++) { let s = 0; const a = g * 10, b = g === NG - 1 ? 240 : a + 10; for (let i = a; i < b; i++) s += (l[i] + l[i + 1]) / 2 * 0.5; L.push(s); } const S = L.slice(0, NG - 1).map((v, g) => (g === NG - 2 ? L[g + 1] / (L[g] + L[g + 1]) : L[g + 1] / L[g])); return { L, S }; }
/** 아이를 낳는 나이의 분포 (15~19 … 45~49), 합이 1 */
const FW = [0.04, 0.17, 0.29, 0.28, 0.16, 0.05, 0.01];
export const SRB = 1.05; // 남아 ÷ 여아
/** 다섯 해 뒤의 인구. P: {m: 21칸, f: 21칸}(천 명), o: {tfr, life, mig(1년에 1000명당 순이동)} */
export function step(P, o) {
  const lf = survival(o.life + 2.5), lm = survival(o.life - 2.5), F = ratios(lf), M = ratios(lm), f = Array(NG).fill(0), m = Array(NG).fill(0); for (let g = 0; g < NG - 1; g++) { f[g + 1] += P.f[g] * F.S[g]; m[g + 1] += P.m[g] * M.S[g]; } f[NG - 1] = (P.f[NG - 1] + P.f[NG - 2]) * F.S[NG - 2]; m[NG - 1] = (P.m[NG - 1] + P.m[NG - 2]) * M.S[NG - 2];
  let B = 0; FW.forEach((w, i) => { const g = i + 3; B += o.tfr * w * (P.f[g] + f[g]) / 2; }); f[0] = B / (1 + SRB) * F.L[0] / 5; m[0] = B * SRB / (1 + SRB) * M.L[0] / 5; // 다섯 해 동안 태어난 아이
  if (o.mig) { const T = sum(P.f) + sum(P.m), n = T * o.mig / 1000 * 5, W = [0.05, 0.05, 0.06, 0.12, 0.22, 0.2, 0.13, 0.08, 0.05, 0.03, 0.01]; W.forEach((w, g) => { f[g] = Math.max(0, f[g] + n * w * 0.5); m[g] = Math.max(0, m[g] + n * w * 0.5); }); } return { f, m, births: B };
}
export const sum = a => a.reduce((x, y) => x + y, 0);
/** 처음 인구 구조. 모두 5,000만 명으로 맞춥니다 */
export function start(kind) { const S = { young: g => Math.exp(-g * 0.16) * (g > 15 ? 0.6 : 1), bell: g => (g < 8 ? 1 - g * 0.012 : Math.exp(-(g - 8) * 0.2) * 0.9), old: g => (g < 5 ? 0.43 + g * 0.075 : g < 13 ? 0.8 + 0.28 * Math.exp(-(((g - 10.2) / 2.6) ** 2)) : 0.88 * Math.exp(-(g - 12.6) * 0.36)) }[kind], f = [], m = []; for (let g = 0; g < NG; g++) { const v = S(g); f.push(v * (g < 9 ? 0.98 : 0.98 + (g - 8) * 0.03)); m.push(v * Math.max(0.2, g < 9 ? 1.02 : 1.02 - (g - 8) * 0.045)); } const k = 50000 / (sum(f) + sum(m)); return { f: f.map(v => v * k), m: m.map(v => v * k) }; }
export function stats(P) { const a = P.f.map((v, i) => v + P.m[i]), T = sum(a), y = sum(a.slice(0, 3)), o = sum(a.slice(13)), w = T - y - o; let c = 0, md = 0; for (let g = 0; g < NG; g++) { if (c + a[g] >= T / 2) { md = g * 5 + (T / 2 - c) / a[g] * 5; break; } c += a[g]; } return { T, y: y / T * 100, w: w / T * 100, o: o / T * 100, dep: (y + o) / w * 100, ydep: y / w * 100, odep: o / w * 100, age: o / y * 100, med: md }; }

/* ───── 소득 분배 ───── */
export const cum = s => s.reduce((a, v) => [...a, a[a.length - 1] + v], [0]);
/** 계층별 소득 비율(합 100)의 지니 계수: 로렌츠 곡선과 대각선 사이의 넓이 ÷ 0.5 */
export function gini(s) { const c = cum(s), n = s.length; let A = 0; for (let i = 1; i <= n; i++) A += (c[i] + c[i - 1]) / 2 / 100 / n; return 1 - 2 * A; }
/** 세율 t 로 걷어 b 만큼(걷은 돈 가운데)을 모두에게 똑같이 나눈 뒤의 비율 */
export const tax = (s, t) => s.map(v => v * (1 - t) + 100 * t / s.length);

/* ───── 비교 우위 ───── */
/** 두 나라, 두 상품. L: 노동 시간, [a,b] 갑국의 X, Y 한 단위에 드는 시간, [c,d] 을국 */
export function trade({ a, b, c, d, L = 120 }) { const ox = [a / b, c / d], xi = ox[0] === ox[1] ? -1 : ox[0] < ox[1] ? 0 : 1; return { ox, xi, max: [[L / a, L / b], [L / c, L / d]], lo: Math.min(...ox), hi: Math.max(...ox) }; }
/** 나라 i 가 노동의 s 만큼을 X 에 쓸 때의 생산 */
export const make = (T, i, s) => [T.max[i][0] * s, T.max[i][1] * (1 - s)];

/* ───── 기후 구분 (고등학교 지리의 쾨펜 구분) ───── */
export function climate({ t, p, lat, alt = 0 }) {
  const S = a => a.reduce((x, y) => x + y, 0), mx = Math.max(...t), mn = Math.min(...t), T = S(t) / 12, P = S(p), sum6 = lat >= 0 ? [3, 4, 5, 6, 7, 8] : [9, 10, 11, 0, 1, 2], ps = sum6.map(i => p[i]), pw = [...Array(12).keys()].filter(i => !sum6.includes(i)).map(i => p[i]), sh = S(ps) / P, lim = 20 * T + (sh >= 0.7 ? 280 : sh >= 0.3 ? 140 : 0), w = [];
  if (alt >= 1500 && Math.abs(lat) < 25 && mx - mn < 8 && mn < 18) return { k: 'h', n: '열대 고산 기후', w: ['적도와 가깝지만 해발 고도가 높아 일 년 내내 서늘합니다.'] };
  if (mx < 10) { w.push(`가장 따뜻한 달도 ${mx.toFixed(1)}℃로 10℃를 넘지 못합니다.`); return mx > 0 ? { k: 'et', n: '툰드라 기후', w } : { k: 'ef', n: '빙설 기후', w }; }
  if (P < lim) { w.push(`연 강수량이 약 ${Math.round(P)}mm로 증발량보다 적습니다.`); return P < lim / 2 ? { k: 'bw', n: '사막 기후', w } : { k: 'bs', n: '스텝 기후', w }; }
  const dry = Math.min(...p); if (mn >= 18) { w.push(`가장 추운 달도 ${mn.toFixed(1)}℃로 18℃를 넘습니다.`); if (dry >= 60) return { k: 'af', n: '열대 우림 기후', w: [...w, `가장 건조한 달에도 ${dry}mm가 내립니다.`] }; if (dry >= 100 - P / 25) return { k: 'am', n: '열대 계절풍 기후', w: [...w, '짧은 건기가 있지만 비가 매우 많이 내립니다.'] }; return { k: 'aw', n: '사바나 기후', w: [...w, `건기와 우기가 뚜렷합니다. 가장 건조한 달의 강수량은 ${dry}mm입니다.`] }; }
  const sd = Math.min(...ps), wd = Math.min(...pw), sw = Math.max(...ps), ww = Math.max(...pw), wdry = wd * 10 < sw, sdry = sd < 40 && sd * 3 < ww; if (mn > -3) { w.push(`가장 추운 달이 ${mn.toFixed(1)}℃로 -3℃와 18℃ 사이입니다.`); if (sdry && !wdry) return { k: 'cs', n: '지중해성 기후', w: [...w, `여름이 건조합니다. 여름의 가장 건조한 달은 ${sd}mm입니다.`] }; if (wdry) return { k: 'cw', n: '온대 겨울 건조 기후', w: [...w, '겨울이 건조하고 여름에 비가 집중됩니다.'] }; return mx >= 22 ? { k: 'cfa', n: '온난 습윤 기후', w: [...w, `건기가 없고 여름이 ${mx.toFixed(1)}℃까지 올라 덥습니다.`] } : { k: 'cfb', n: '서안 해양성 기후', w: [...w, `건기가 없고 여름이 ${mx.toFixed(1)}℃로 서늘합니다.`] }; }
  w.push(`가장 추운 달이 ${mn.toFixed(1)}℃로 -3℃보다 낮고, 가장 따뜻한 달은 10℃를 넘습니다.`); return wdry ? { k: 'dw', n: '냉대 겨울 건조 기후', w: [...w, '겨울이 건조하고 여름에 비가 집중됩니다.'] } : { k: 'df', n: '냉대 습윤 기후', w: [...w, '일 년 내내 비나 눈이 고르게 내립니다.'] };
}
