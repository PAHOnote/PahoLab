// 대학 과목 시뮬레이터들이 함께 쓰는 그리기 도구
const hex = h => { h = h.trim().replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0); };
export const rgb = hex;
/** 두 색 섞기 (t=0 이면 a, 1 이면 b) */
export const mix = (a, b, t) => { const A = hex(a), B = hex(b), k = Math.max(0, Math.min(1, t)); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * k)).join(',')})`; };
/** 등고선: f 의 값이 level 인 선분들을 [x1,y1,x2,y2] 로 돌려줍니다. 값이 딱 level 인 점은 살짝 위로 보아 선이 끊기지 않게 합니다 */
export function contour(V, nx, ny, x0, y0, dx, dy, level) { const out = []; const at = (i, j) => { const v = V[j * nx + i] - level; return Math.abs(v) < 1e-12 ? 1e-12 : v; }; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if (!(Number.isFinite(a + b + c + d))) continue; const P = []; if (a * b < 0) P.push([x0 + (i + a / (a - b)) * dx, y0 + j * dy]); if (b * c < 0) P.push([x0 + (i + 1) * dx, y0 + (j + b / (b - c)) * dy]); if (c * d < 0) P.push([x0 + (i + d / (d - c)) * dx, y0 + (j + 1) * dy]); if (d * a < 0) P.push([x0 + i * dx, y0 + (j + a / (a - d)) * dy]); for (let k = 0; k + 1 < P.length; k += 2) out.push([...P[k], ...P[k + 1]]); } return out; }
export const grid = (f, nx, ny, x0, y0, dx, dy) => { const V = new Float64Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[j * nx + i] = f(x0 + i * dx, y0 + j * dy); return V; };
/** 보기 좋은 등고선 간격 */
export const levels = (lo, hi, n = 12) => { const r = (hi - lo) / n; if (!(r > 0)) return []; const p = 10 ** Math.floor(Math.log10(r)), m = r / p, st = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p, o = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) o.push(Math.abs(v) < st / 1e6 ? 0 : v); return o; };
/** 4차 룽게-쿠타 한 걸음 (배열 상태) */
export const step = (f, y, t, h) => { const n = y.length, a = f(t, y), u = new Array(n); for (let i = 0; i < n; i++) u[i] = y[i] + h / 2 * a[i]; const b = f(t + h / 2, u), v = new Array(n); for (let i = 0; i < n; i++) v[i] = y[i] + h / 2 * b[i]; const c = f(t + h / 2, v), w = new Array(n); for (let i = 0; i < n; i++) w[i] = y[i] + h * c[i]; const d = f(t + h, w), o = new Array(n); for (let i = 0; i < n; i++) o[i] = y[i] + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6; return o; };
