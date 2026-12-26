// SU(3)의 표현: 무게(2I₃, 3Y)와 겹친 수, 곱의 분해. 쿼크 u (1,1), d (-1,1), s (0,-2)
export const Q3 = { u: [1, 1], d: [-1, 1], s: [0, -2] };
export const dim = (p, q) => (p + 1) * (q + 1) * (p + q + 2) / 2;
/** 2차 카시미르 (쿼크 4/3, 글루온 3) */
export const cas = (p, q) => (p * p + q * q + p * q + 3 * p + 3 * q) / 3;
/** 표현 (p,q)의 무게 → 겹친 수. 겔판트-체틀린 무늬를 모두 셉니다 */
export function weights(p, q) { const M = new Map(); for (let a = q; a <= p + q; a++) for (let b = 0; b <= q; b++) for (let c = b; c <= a; c++) { const k = `${2 * c - a - b},${3 * (a + b) - 2 * (p + 2 * q)}`; M.set(k, (M.get(k) || 0) + 1); } return M; }
export const times = (A, B) => { const M = new Map(); for (const [x, m] of A) for (const [y, n] of B) { const [a, b] = x.split(',').map(Number), [c, d] = y.split(',').map(Number), k = `${a + c},${b + d}`; M.set(k, (M.get(k) || 0) + m * n); } return M; };
/** 무게 그림을 기약표현으로 쪼개기: 가장 위 줄(초전하 최대)의 오른쪽 끝부터 하나씩 떼어 냅니다. [[p,q], …] 큰 것부터 */
export function split(M0) { const M = new Map(M0), out = []; for (let g = 0; g < 400; g++) { let top = null; for (const [k, m] of M) { if (m <= 0) continue; const [i, y] = k.split(',').map(Number); if (!top || y > top[1] || (y === top[1] && i > top[0])) top = [i, y]; } if (!top) break; const p = top[0], q = (top[1] - p) / 2; if (p < 0 || q < 0 || !Number.isInteger(q)) throw new Error('쪼갤 수 없는 무게 그림'); out.push([p, q]); for (const [k, m] of weights(p, q)) M.set(k, M.get(k) - m); } return out.sort((a, b) => dim(...b) - dim(...a) || b[0] - a[0]); }
/** 표현의 이름: 3, 3̄, 6, 8, 10, 10̄, 27 … (4,0)은 (2,1)과 차원이 같아 15′ 으로 씁니다 */
export const name = (p, q) => (q > p ? `\\overline{\\mathbf{${dim(p, q)}}}` : `\\mathbf{${dim(p, q)}}`) + (p + q === 4 && !(p * q) ? "'" : '');
export const plain = (p, q) => dim(p, q) + (q > p ? '\u0304' : '') + (p + q === 4 && !(p * q) ? '′' : '');
/** 무게 그림: 가로 I₃, 세로 Y. 겹친 상태는 동그라미를 두르고 셋 이상이면 수를 적습니다. o: w h r(최대 크기 맞춤 칸) lab(이름표 Map 'i,y'→글, 앞에 ~ 를 붙이면 윗줄) axes */
export function wfig(F, W, o = {}) {
  const w = o.w || 230, h = o.h || 190, P = [...W].map(([k, m]) => { const [i, y] = k.split(',').map(Number); return [i / 2, y / 3, m, k]; }), mx = Math.max(1, ...P.map(p => Math.abs(p[0]))), my = Math.max(1, ...P.map(p => Math.abs(p[1]))), K = Math.min((w / 2 - 24) / (mx + 0.35), (h / 2 - 18) / ((my + 0.3) * 0.866)), X = x => w / 2 + x * K, Y = y => h / 2 - y * K * 0.866, f = F.new(w, h);
  if (o.axes !== false) f.arrow(10, Y(0), w - 8, Y(0), { sw: 0.8, op: 0.6, head: 6 }).arrow(X(0), h - 6, X(0), 8, { sw: 0.8, op: 0.6, head: 6 }).text(w - 12, Y(0) - 7, 'I_3', { s: 11.5 }).text(X(0) + 12, 15, 'Y', { s: 11.5 });
  for (const [x, y, m, k] of P) { f.dot(X(x), Y(y), { r: 3.4 }); if (m > 1) f.circle(X(x), Y(y), 7, { sw: 1.1 }); if (m > 2) f.circle(X(x), Y(y), 10.4, { sw: 1.1 }); const t = o.lab?.get(k); if (t) { const mid = Math.abs(x) < 1e-9 && o.axes !== false, tx = X(x) + (mid ? (m > 1 ? 10 : 7) : 0), ty = Y(y) - (m > 1 ? 11 : 9), a = t[0] === '~', lo = /^~[a-z]/.test(t), up = lo ? 9 : 11.5; f.text(tx, ty, a ? t.slice(1) : t, { s: 12.5, a: mid ? 'start' : 'middle' }); if (a) { const x0 = mid ? tx : tx - (lo ? 3 : 7.5); f.line(x0, ty - up, x0 + (lo ? 6 : 9), ty - up, { sw: 1 }); } } }
  return f.svg();
}
