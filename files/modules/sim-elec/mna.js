// 회로 계산: 수정 마디 해석. 직류 동작점, 시간에 따른 변화(사다리꼴 공식), 주파수 응답
// 부품: {k, n:[마디…], …}. 마디 0 이 접지. 전류는 n[0] 에서 n[1] 로 흐르는 쪽이 +
//  R{v} C{v,v0} L{v,i0} V{v,w,f,off,ph} I{v} D{} Z{vz} LED{vf} SW{on} NPN{bf} PNP{bf} NMOS{kp,vt} PMOS{kp,vt} OP{vs} (n: −,+,출력) BJT 의 n: B,C,E  MOS 의 n: G,D,S
export const VT = 0.02585;
const GMIN = 1e-12, exp = x => (x > 80 ? Math.exp(80) * (1 + x - 80) : Math.exp(x)), dexp = x => (x > 80 ? Math.exp(80) : Math.exp(x));
/** 전원의 파형 */
export function wave(p, t) {
  const A = p.v, w = p.w || 'dc'; if (w === 'dc') return A; const f = p.f || 1, u = t * f + (p.ph || 0) / 360, x = u - Math.floor(u), o = p.off || 0; if (w === 'sin') return o + A * Math.sin(2 * Math.PI * u);
  if (w === 'sq') { const r = 0.002, y = x < r ? x / r * 2 - 1 : x < 0.5 ? 1 : x < 0.5 + r ? 1 - (x - 0.5) / r * 2 : -1; return o + A * y; } if (w === 'pulse') { const r = 0.002; return o + A * (x < r ? x / r : x < 0.5 ? 1 : x < 0.5 + r ? 1 - (x - 0.5) / r : 0); } if (w === 'tri') return o + A * (x < 0.25 ? 4 * x : x < 0.75 ? 2 - 4 * x : 4 * x - 4); return o + A * (2 * x - 1);
}
const junction = p => (p.k === 'LED' ? { n: 2, is: 0.01 / Math.exp((p.vf ?? 2) / (2 * VT)) } : { n: 1, is: p.is ?? 1e-14 });
/** 접합 전압이 한 번에 너무 크게 바뀌지 않게 막기 */
const lim = (v, o, vt, is) => { const c = vt * Math.log(vt / (Math.SQRT2 * is)); if (v > c && Math.abs(v - o) > 2 * vt) { if (o > 0) { const a = 1 + (v - o) / vt; return a > 0 ? o + vt * Math.log(a) : c; } return vt * Math.log(Math.max(v / vt, 1e-9)); } return v; };
/** 다이오드의 전류와 기울기 */
export function diode(p, v) { const { n, is } = junction(p), a = n * VT; let i = is * (exp(v / a) - 1) + GMIN * v, g = is / a * dexp(v / a) + GMIN; if (p.k === 'Z') { const e = -(v + p.vz) / VT; i -= 5e-3 * exp(e); g += 5e-3 / VT * dexp(e); } return [i, g]; }
/** MOSFET (제곱 법칙). NMOS 기준 [전류, gm, gds] */
export function mos(kp, vt, lam, vgs, vds) { if (vds < 0) { const [i, gm, gd] = mos(kp, vt, lam, vgs - vds, -vds); return [-i, -gm, gm + gd]; } const ov = vgs - vt; if (ov <= 0) return [0, 0, 0]; const m = 1 + lam * vds; return vds < ov ? [kp * (ov * vds - vds * vds / 2) * m, kp * vds * m, kp * (ov - vds) * m + kp * (ov * vds - vds * vds / 2) * lam] : [kp / 2 * ov * ov * m, kp * ov * m, kp / 2 * ov * ov * lam]; }

export class Circuit {
  constructor(parts) {
    this.P = parts; this.N = Math.max(0, ...parts.flatMap(p => p.n)); let m = this.N; for (const p of parts) if ('VL'.includes(p.k) || p.k === 'OP') p.j = m++; this.M = m; this.A = new Float64Array(m * m); this.b = new Float64Array(m); this.x = new Float64Array(m); this.t = 0; this.kick = 2; this.bad = 0; for (const p of parts) this.init(p);
  }
  init(p) { if (p.k === 'C') { p.sv = p.v0 || 0; p.si = 0; } if (p.k === 'L') { p.si = p.i0 || 0; p.sv = 0; } if (p.k === 'OP') p.st = 0; if ('DZ'.includes(p.k) || p.k === 'LED') p.sv = 0; if (/^(NPN|PNP)$/.test(p.k)) p.s2 = [0, 0]; }
  V(n) { return n ? this.x[n - 1] : 0; }
  add(i, j, g) { if (i && j) this.A[(i - 1) * this.M + j - 1] += g; }
  g(a, b, g) { this.add(a, a, g); this.add(b, b, g); this.add(a, b, -g); this.add(b, a, -g); }
  cur(a, b, i) { if (a) this.b[a - 1] -= i; if (b) this.b[b - 1] += i; }
  /** a→b 로 흐르는 전류가 (c,d) 사이 전압에 비례 */
  gmS(a, b, c, d, g) { this.add(a, c, g); this.add(a, d, -g); this.add(b, c, -g); this.add(b, d, g); }
  /** 한 번 풀기. h: 시간 간격(없으면 직류) */
  stamp(h, th, gmin) {
    const { A, b, M, N } = this; A.fill(0); b.fill(0); for (let i = 0; i < N; i++) A[i * M + i] += gmin; const br = (p, a, c) => { const j = p.j; if (a) { A[(a - 1) * M + j] += 1; A[j * M + a - 1] += 1; } if (c) { A[(c - 1) * M + j] -= 1; A[j * M + c - 1] -= 1; } return j; };
    for (const p of this.P) {
      const [a, c, d] = p.n; switch (p.k) {
        case 'R': this.g(a, c, 1 / Math.max(1e-6, p.v)); break;
        case 'SW': this.g(a, c, p.on ? 1e3 : 1e-10); break;
        case 'C': if (h) { const G = p.v / (th * h), I = -G * p.sv - (1 - th) / th * p.si; this.g(a, c, G); this.cur(a, c, I); } else if (this.uic) { this.g(a, c, 1e3); this.cur(a, c, -1e3 * p.sv); } break;
        case 'L': { const j = br(p, a, c); if (h) { const Z = p.v / (th * h); A[j * M + j] -= Z; b[j] = -Z * p.si - (1 - th) / th * p.sv; } else if (this.uic) { for (let k = 0; k < M; k++) A[j * M + k] = 0; A[j * M + j] = 1; b[j] = p.si; } else A[j * M + j] -= 1e-6; break; }
        case 'V': { const j = br(p, a, c); A[j * M + j] -= 1e-3; b[j] = wave(p, this.t) * (this.src ?? 1); break; }
        case 'I': this.cur(a, c, p.v * (this.src ?? 1)); break;
        case 'D': case 'Z': case 'LED': { const [i, G] = diode(p, p.sv); this.g(a, c, G); this.cur(a, c, i - G * p.sv); break; }
        case 'NPN': case 'PNP': { const s = p.k === 'NPN' ? 1 : -1, is = 1e-14, bf = p.bf || 100, [be, bc] = p.s2, iF = is * (exp(be / VT) - 1) + GMIN * be, gF = is / VT * dexp(be / VT) + GMIN, iR = is * (exp(bc / VT) - 1) + GMIN * bc, gR = is / VT * dexp(bc / VT) + GMIN, B = a, C = c, E = d;
          // ic = iF − 2 iR, ib = iF/bf + iR
          this.gmS(C, E, B, E, gF); this.gmS(C, E, B, C, -2 * gR); this.gmS(B, E, B, E, gF / bf); this.gmS(B, E, B, C, gR); const ic0 = iF - 2 * iR - gF * be + 2 * gR * bc, ib0 = iF / bf + iR - gF / bf * be - gR * bc; this.cur(C, E, s * ic0); this.cur(B, E, s * ib0); break; }
        case 'NMOS': case 'PMOS': { const s = p.k === 'NMOS' ? 1 : -1, G = a, D = c, S = d, vgs = s * (this.V(G) - this.V(S)), vds = s * (this.V(D) - this.V(S)), [i, gm, gd] = mos(p.kp || 0.02, p.vt ?? 1.5, p.lam ?? 0.01, vgs, vds); this.gmS(D, S, G, S, gm); this.g(D, S, gd + 1e-10); this.cur(D, S, s * (i - gm * vgs - gd * vds)); break; }
        case 'OP': { const j = p.j, o = d; if (o) A[(o - 1) * M + j] += 1; if (p.probe !== undefined) { if (o) A[j * M + o - 1] = 1; b[j] = p.probe; } else if (p.st) { if (o) A[j * M + o - 1] = 1; b[j] = p.st * (p.vs || 12); } else { if (c) A[j * M + c - 1] += 1; if (a) A[j * M + a - 1] -= 1; if (o) A[j * M + o - 1] -= 1e-6; } break; }
      }
    }
  }
  lu() { // 부분 피벗 소거
    const { A, b, M } = this; for (let c = 0; c < M; c++) { let q = c, m = Math.abs(A[c * M + c]); for (let r = c + 1; r < M; r++) { const v = Math.abs(A[r * M + c]); if (v > m) { m = v; q = r; } } if (m < 1e-18) return false; if (q !== c) { for (let k = c; k < M; k++) { const t = A[c * M + k]; A[c * M + k] = A[q * M + k]; A[q * M + k] = t; } const t = b[c]; b[c] = b[q]; b[q] = t; } const d = 1 / A[c * M + c]; for (let r = c + 1; r < M; r++) { const f = A[r * M + c] * d; if (f === 0) continue; for (let k = c + 1; k < M; k++) A[r * M + k] -= f * A[c * M + k]; b[r] -= f * b[c]; } } for (let r = M - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < M; k++) s -= A[r * M + k] * b[k]; b[r] = s / A[r * M + r]; } return true;
  }
  /** 되먹임의 부호: 출력을 조금 올리면 (비반전 − 반전)이 올라가는가 */
  loopSign(p, h, th, gmin) { const f = v => { p.probe = v; this.stamp(h, th, gmin); this.lu(); const g = n => (n ? this.b[n - 1] : 0); return g(p.n[1]) - g(p.n[0]); }, d = f(1) - f(0); delete p.probe; return d; }
  newton(h, th, gmin = GMIN) {
    const ops = this.P.filter(p => p.k === 'OP'), nl = this.P.some(p => /^(D|Z|LED|NPN|PNP|NMOS|PMOS)$/.test(p.k)), seen = new Map(); for (let round = 0; round < 24; round++) {
      let ok = false; for (let it = 0; it < 90; it++) { this.stamp(h, th, gmin); if (!this.lu()) return false; let e = 0; for (let i = 0; i < this.N; i++) { let v = this.b[i]; if (nl && it > 25) v = this.x[i] + (v - this.x[i]) * 0.5; e = Math.max(e, Math.abs(v - this.x[i]) / (1e-6 + 1e-6 * Math.abs(v) + 1e-6)); this.x[i] = v; } for (let i = this.N; i < this.M; i++) this.x[i] = this.b[i];
        for (const p of this.P) { if ('DZ'.includes(p.k) || p.k === 'LED') { const v0 = this.V(p.n[0]) - this.V(p.n[1]), { n, is } = junction(p); let v = lim(v0, p.sv, n * VT, is); if (p.k === 'Z' && v < 0) { const w = lim(-(v + p.vz), -(p.sv + p.vz), VT, 5e-3 * 1e-9); v = -w - p.vz; } if (Math.abs(v - v0) > 1e-7 || Math.abs(v - p.sv) > 1e-7) e = Math.max(e, 2); p.sv = v; } else if (p.s2) { const s = p.k === 'NPN' ? 1 : -1, [B, C, E] = p.n, be = s * (this.V(B) - this.V(E)), bc = s * (this.V(B) - this.V(C)), a = lim(be, p.s2[0], VT, 1e-14), c = lim(bc, p.s2[1], VT, 1e-14); if (Math.abs(a - be) > 1e-7 || Math.abs(c - bc) > 1e-7 || Math.abs(a - p.s2[0]) > 1e-7 || Math.abs(c - p.s2[1]) > 1e-7) e = Math.max(e, 2); p.s2 = [a, c]; } } if (e < 1 || !nl) { ok = true; if (!nl || it) break; } } if (!ok) this.bad++;
      // 연산 증폭기가 선형 구간인지 한계에 닿았는지
      let ch = false; for (const p of ops) { const vs = p.vs || 12, vo = this.V(p.n[2]), dv = this.V(p.n[1]) - this.V(p.n[0]); if (p.st === 0) { const k = this.loopSign(p, h, th, gmin); if (k > 1e-9) { const s = p.last || (dv >= 0 ? 1 : -1); p.st = seen.get(p) ? -s : s; ch = true; } else if (vo > vs * (1 + 1e-9)) { p.st = p.from === 1 && seen.get(p) > 2 ? -1 : 1; ch = true; } else if (vo < -vs * (1 + 1e-9)) { p.st = p.from === -1 && seen.get(p) > 2 ? 1 : -1; ch = true; } } else if (p.st * dv < -1e-9) { p.from = p.st; const k = this.loopSign(p, h, th, gmin); p.st = k > 1e-9 ? -p.st : 0; ch = true; } if (ch) { seen.set(p, (seen.get(p) || 0) + 1); break; } } if (!ch) { for (const p of ops) p.last = p.st || p.last; return ok; }
    } this.bad++; return false;
  }
  /** 직류 동작점. uic: 축전기 전압과 코일 전류의 처음 값을 그대로 지키면서 시작 */
  op(uic = false) {
    this.uic = uic; for (const p of this.P) { if ('DZ'.includes(p.k) || p.k === 'LED') p.sv = 0; if (p.s2) p.s2 = [0, 0]; } this.x.fill(0); let ok = this.newton(0, 1); if (!ok || this.bad) { this.bad = 0; this.x.fill(0); for (const p of this.P) { if ('DZ'.includes(p.k) || p.k === 'LED') p.sv = 0; if (p.s2) p.s2 = [0, 0]; } for (const g of [1e-2, 1e-3, 1e-4, 1e-6, 1e-8, 1e-10, GMIN]) { this.bad = 0; ok = this.newton(0, 1, g); } } this.uic = false; for (const p of this.P) { if (p.k === 'C') { p.sv = this.V(p.n[0]) - this.V(p.n[1]); p.si = uic ? -1e3 * (p.sv - (p.v0 || 0)) * -1 : 0; if (uic) { p.sv = p.v0 || 0; } } if (p.k === 'L') { p.si = this.x[p.j]; p.sv = this.V(p.n[0]) - this.V(p.n[1]); } } this.kick = 2; return ok;
  }
  /** 시간을 h 만큼 */
  step(h) { const th = this.kick > 0 ? 1 : 0.5; if (this.kick > 0) this.kick--; const t0 = this.t; this.t = t0 + h; const ok = this.newton(h, th); for (const p of this.P) { if (p.k === 'C') { const v = this.V(p.n[0]) - this.V(p.n[1]), i = p.v / (th * h) * (v - p.sv) - (1 - th) / th * p.si; p.sv = v; p.si = i; } else if (p.k === 'L') { p.sv = this.V(p.n[0]) - this.V(p.n[1]); p.si = this.x[p.j]; } } return ok; }
  /** 시간을 h 만큼. 급하게 바뀌어 풀리지 않으면 잘게 나누고, 그래도 안 되면 축전기·코일의 상태만 지킨 채 처음부터 다시 찾습니다(순간적인 뒤집힘) */
  go(h, d = 0) {
    const cap = () => ({ x: this.x.slice(), t: this.t, p: this.P.map(p => [p.sv, p.si, p.st, p.last, p.s2 && [...p.s2]]) }), put = k => { this.x.set(k.x); this.t = k.t; this.P.forEach((p, i) => { [p.sv, p.si, p.st, p.last] = k.p[i]; if (k.p[i][4]) p.s2 = [...k.p[i][4]]; }); }, keep = cap(); this.bad = 0; if (this.step(h) && !this.bad) return true; put(keep);
    if (d < 2) { let ok = true; for (let i = 0; i < 4; i++) { this.kick = 1; ok = this.go(h / 4, d + 1) && ok; } this.kick = 1; return ok; }
    for (const p of this.P) { if ('DZ'.includes(p.k) || p.k === 'LED') p.sv = 0; if (p.s2) p.s2 = [0, 0]; } this.x.fill(0); const t0 = this.t; this.t = t0 + h; let ok = false; for (const g of [1e-3, 1e-5, 1e-7, 1e-9, GMIN]) { this.bad = 0; ok = this.newton(h, 1, g) && !this.bad; } for (const p of this.P) { if (p.k === 'C') { const v = this.V(p.n[0]) - this.V(p.n[1]); p.si = p.v / h * (v - p.sv); p.sv = v; } else if (p.k === 'L') { p.sv = this.V(p.n[0]) - this.V(p.n[1]); p.si = this.x[p.j]; } } this.kick = 1; this.bad = 0; return ok;
  }
  /** 부품에 흐르는 전류. 단자가 셋이면 단자마다 부품으로 들어가는 전류 */
  I(p) { const [a, c, d] = p.n, v = this.V(a) - this.V(c); switch (p.k) { case 'R': return v / Math.max(1e-6, p.v); case 'SW': return v * (p.on ? 1e3 : 1e-10); case 'C': return p.si; case 'L': case 'V': return this.x[p.j]; case 'I': return p.v; case 'D': case 'Z': case 'LED': return diode(p, v)[0]; case 'NPN': case 'PNP': { const s = p.k === 'NPN' ? 1 : -1, be = s * (this.V(a) - this.V(d)), bc = s * (this.V(a) - this.V(c)), iF = 1e-14 * (exp(be / VT) - 1), iR = 1e-14 * (exp(bc / VT) - 1), ic = s * (iF - 2 * iR), ib = s * (iF / (p.bf || 100) + iR); return [ib, ic, -ib - ic]; } case 'NMOS': case 'PMOS': { const s = p.k === 'NMOS' ? 1 : -1, i = s * mos(p.kp || 0.02, p.vt ?? 1.5, p.lam ?? 0.01, s * (this.V(a) - this.V(d)), s * (this.V(c) - this.V(d)))[0]; return [0, i, -i]; } case 'OP': return [0, 0, this.x[p.j]]; } return 0; }
  /** 주파수 응답: 동작점에서 작은 신호로 어림. src 전원의 크기를 1 로 놓았을 때 각 마디의 [실수, 허수] */
  ac(f, src) {
    const { M, N } = this, w = 2 * Math.PI * f, Ar = Array.from({ length: M }, () => new Float64Array(M + 1)), Ai = Array.from({ length: M }, () => new Float64Array(M + 1)), add = (i, j, r, m = 0) => { if (i && j) { Ar[i - 1][j - 1] += r; Ai[i - 1][j - 1] += m; } }, G = (a, b, r, m) => { add(a, a, r, m); add(b, b, r, m); add(a, b, -r, -(m || 0)); add(b, a, -r, -(m || 0)); }, gS = (a, b, c, d, g) => { add(a, c, g); add(a, d, -g); add(b, c, -g); add(b, d, g); }; for (let i = 1; i <= N; i++) add(i, i, GMIN);
    for (const p of this.P) { const [a, c, d] = p.n, j = p.j, br = () => { if (a) { Ar[a - 1][j] += 1; Ar[j][a - 1] += 1; } if (c) { Ar[c - 1][j] -= 1; Ar[j][c - 1] -= 1; } }; if (p.k === 'R') G(a, c, 1 / Math.max(1e-6, p.v)); else if (p.k === 'SW') G(a, c, p.on ? 1e3 : 1e-10); else if (p.k === 'C') G(a, c, 0, w * p.v); else if (p.k === 'L') { br(); Ai[j][j] -= w * p.v; Ar[j][j] -= 1e-9; } else if (p.k === 'V') { br(); Ar[j][j] -= 1e-3; Ar[j][M] = p === src ? 1 : 0; } else if ('DZ'.includes(p.k) || p.k === 'LED') G(a, c, diode(p, this.V(a) - this.V(c))[1]); else if (p.s2) { const [be, bc] = p.s2, gF = 1e-14 / VT * dexp(be / VT), gR = 1e-14 / VT * dexp(bc / VT), bf = p.bf || 100; gS(c, d, a, d, gF); gS(c, d, a, c, -2 * gR); gS(a, d, a, d, gF / bf); gS(a, d, a, c, gR); } else if (/MOS/.test(p.k)) { const s = p.k === 'NMOS' ? 1 : -1, [, gm, gd] = mos(p.kp || 0.02, p.vt ?? 1.5, p.lam ?? 0.01, s * (this.V(a) - this.V(d)), s * (this.V(c) - this.V(d))); gS(c, d, a, d, gm); G(c, d, gd + 1e-10); } else if (p.k === 'OP') { if (d) Ar[d - 1][j] += 1; if (p.st) { if (d) Ar[j][d - 1] = 1; } else { if (c) Ar[j][c - 1] += 1; if (a) Ar[j][a - 1] -= 1; if (d) Ar[j][d - 1] -= 1e-6; } } }
    for (let c = 0; c < M; c++) { let q = c, m = 0; for (let r = c; r < M; r++) { const v = Ar[r][c] ** 2 + Ai[r][c] ** 2; if (v > m) { m = v; q = r; } } if (m < 1e-36) return null; [Ar[c], Ar[q]] = [Ar[q], Ar[c]]; [Ai[c], Ai[q]] = [Ai[q], Ai[c]]; for (let r = 0; r < M; r++) { if (r === c) continue; const x = Ar[r][c], y = Ai[r][c]; if (!x && !y) continue; const fr = (x * Ar[c][c] + y * Ai[c][c]) / m, fi = (y * Ar[c][c] - x * Ai[c][c]) / m; for (let k = c; k <= M; k++) { Ar[r][k] -= fr * Ar[c][k] - fi * Ai[c][k]; Ai[r][k] -= fr * Ai[c][k] + fi * Ar[c][k]; } } } const out = [[0, 0]]; for (let i = 0; i < N; i++) { const m = Ar[i][i] ** 2 + Ai[i][i] ** 2; out.push([(Ar[i][M] * Ar[i][i] + Ai[i][M] * Ai[i][i]) / m, (Ai[i][M] * Ar[i][i] - Ar[i][M] * Ai[i][i]) / m]); } return out;
  }
}
