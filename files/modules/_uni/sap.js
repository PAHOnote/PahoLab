// 8비트 컴퓨터(SAP-1 꼴): 메모리 16바이트, A·B 레지스터, 더하고 빼는 연산기, 자리올림·영 플래그. 문제와 시뮬레이터가 함께 씁니다
export const OPS = { NOP: 0, LDA: 1, ADD: 2, SUB: 3, STA: 4, LDI: 5, JMP: 6, JC: 7, JZ: 8, OUT: 14, HLT: 15 };
export const NAME = Object.fromEntries(Object.entries(OPS).map(([k, v]) => [v, k]));
export const HASARG = new Set(['LDA', 'ADD', 'SUB', 'STA', 'LDI', 'JMP', 'JC', 'JZ']);
export const MEAN = { NOP: () => '아무것도 하지 않는다', LDA: n => `${n}번지의 값을 A에 넣는다`, ADD: n => `A에 ${n}번지의 값을 더한다`, SUB: n => `A에서 ${n}번지의 값을 뺀다`, STA: n => `A의 값을 ${n}번지에 저장한다`, LDI: n => `A에 ${n}${[2, 4, 5, 9, 12, 14, 15].includes(n) ? '를' : '을'} 넣는다`, JMP: n => `${n}번지로 간다`, JC: n => `자리올림이 있었으면 ${n}번지로 간다`, JZ: n => `결과가 0이었으면 ${n}번지로 간다`, OUT: () => 'A의 값을 표시한다', HLT: () => '멈춘다' };
/** 신호: 이름 → 뜻 */
export const SIG = { HLT: '클록을 멈춘다', MI: '번지 레지스터가 버스의 값을 받는다', RI: '메모리가 버스의 값을 받는다', RO: '메모리의 값을 버스에 내보낸다', IO: '명령 레지스터의 아래 4비트를 버스에 내보낸다', II: '명령 레지스터가 버스의 값을 받는다', AI: 'A 레지스터가 버스의 값을 받는다', AO: 'A 레지스터의 값을 버스에 내보낸다', EO: '연산기의 결과를 버스에 내보낸다', SU: '연산기가 뺄셈을 한다', BI: 'B 레지스터가 버스의 값을 받는다', OI: '출력 레지스터가 버스의 값을 받는다', CE: '프로그램 카운터가 1 늘어난다', CO: '프로그램 카운터의 값을 버스에 내보낸다', J: '프로그램 카운터가 버스의 값을 받는다', FI: '플래그 레지스터가 연산 결과를 기억한다' };
const F2 = [['CO', 'MI'], ['RO', 'II', 'CE']];
const X = { NOP: [], LDA: [['IO', 'MI'], ['RO', 'AI']], ADD: [['IO', 'MI'], ['RO', 'BI'], ['EO', 'AI', 'FI']], SUB: [['IO', 'MI'], ['RO', 'BI'], ['EO', 'AI', 'SU', 'FI']], STA: [['IO', 'MI'], ['AO', 'RI']], LDI: [['IO', 'AI']], JMP: [['IO', 'J']], JC: [['IO', 'J']], JZ: [['IO', 'J']], OUT: [['AO', 'OI']], HLT: [['HLT']] };
/** 명령 하나의 t 번째 단계에서 켜지는 신호 */
export const micro = (op, t, f = {}) => { if (t < 2) return F2[t]; const n = NAME[op] ?? 'NOP', s = X[n][t - 2] || []; return (n === 'JC' && !f.c) || (n === 'JZ' && !f.z) ? [] : s; };
/** 어셈블리 글 → 메모리 16칸. 한 줄에 명령 하나, '13: 7' 은 13번지에 7을 넣습니다 */
export function assemble(src) {
  const mem = Array(16).fill(0), used = Array(16).fill(false), err = []; let at = 0; String(src).split('\n').forEach((raw, i) => { const l = raw.replace(/[;#].*$/, '').trim().toUpperCase(); if (!l) return; let m = /^(\d+)\s*[:：]\s*(.*)$/.exec(l), body = l; if (m) { at = +m[1]; body = m[2].trim(); } if (at > 15) { err.push(`${i + 1}째 줄: 메모리는 0번지부터 15번지까지예요.`); return; } if (!body) return; let b; if ((m = /^(0X[0-9A-F]+|0B[01]+|\d+)$/.exec(body))) { b = Number(body); if (b > 255) { err.push(`${i + 1}째 줄: 한 칸에는 0부터 255까지만 들어가요.`); return; } } else { m = /^([A-Z]+)(?:\s+(\d+))?$/.exec(body); if (!m || !(m[1] in OPS)) { err.push(`${i + 1}째 줄: '${body}'는 없는 명령이에요.`); return; } if (HASARG.has(m[1]) && m[2] == null) { err.push(`${i + 1}째 줄: ${m[1]} 뒤에 숫자가 필요해요.`); return; } if (+m[2] > 15) { err.push(`${i + 1}째 줄: 명령 뒤의 숫자는 15까지예요.`); return; } b = (OPS[m[1]] << 4) | (+m[2] || 0); } mem[at] = b; used[at] = true; at++; });
  return { mem, used, err };
}
export const reset = mem => ({ mem: mem.slice(), pc: 0, t: 0, mar: 0, ir: 0, a: 0, b: 0, out: null, c: 0, z: 0, halt: false, bus: 0, on: [], outs: [], n: 0, ins: 0 });
export const alu = (s, su) => { const y = su ? 255 - s.b + 1 : s.b, r = s.a + y; return { v: r & 255, c: +(r > 255), z: +((r & 255) === 0) }; };
/** 클록 한 번 */
export function tick(s) {
  if (s.halt) return s; const op = s.ir >> 4, on = micro(s.t < 2 ? 0 : op, s.t, s), has = x => on.includes(x), r = alu(s, has('SU')), o = { ...s, mem: s.mem, on, n: s.n + 1 }; let bus = 0; if (has('CO')) bus = s.pc; if (has('RO')) bus = s.mem[s.mar]; if (has('IO')) bus = s.ir & 15; if (has('AO')) bus = s.a; if (has('EO')) bus = r.v; o.bus = bus;
  if (has('HLT')) o.halt = true; if (has('MI')) o.mar = bus & 15; if (has('RI')) { o.mem = s.mem.slice(); o.mem[s.mar] = bus; } if (has('II')) o.ir = bus; if (has('AI')) o.a = bus; if (has('BI')) o.b = bus; if (has('OI')) { o.out = bus; o.outs = [...s.outs, bus]; } if (has('CE')) o.pc = (s.pc + 1) & 15; if (has('J')) o.pc = bus & 15; if (has('FI')) { o.c = r.c; o.z = r.z; } o.t = s.t === 4 ? 0 : s.t + 1; if (s.t === 4 || o.halt) o.ins = s.ins + 1; return o;
}
/** 멈출 때까지 돌리기 */
export function run(mem, max = 200000) { let s = reset(mem); while (!s.halt && s.n < max) s = tick(s); return s; }
