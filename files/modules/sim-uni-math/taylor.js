// 테일러 다항식이 곡선을 따라잡는 모습
import { series, radius } from '../_uni/series.js';
export default function ({ sim, kit }) {
  const { fmt, compile } = kit, sg = v => (v < 0 ? '-' : '+');
  /** 계수 → TeX. 아주 작거나 큰 수는 10의 거듭제곱으로 */
  const num = a => (a !== 0 && (a < 1e-3 || a >= 1e5) ? a.toExponential(1).replace(/e([+-]\d+)/, (_, e) => `\\times10^{${+e}}`) : fmt(a, 4));
  const small = x => (Number.isFinite(x) ? (x !== 0 && Math.abs(x) < 1e-3 ? `$${sg(x) === '-' ? '-' : ''}${num(Math.abs(x))}$` : fmt(x, 4)) : '없음');

  sim({
    id: 'taylor', space: 'fun', group: '대학 수학', title: '테일러 다항식이 곡선을 따라잡는 모습', desc: '차수를 하나씩 올리면 다항식이 가까운 곳부터 곡선에 달라붙어요.', funUnits: ['uc-ser'],
    mount(c) {
      let k, T = null, R = null; const f = x => { const y = +k.f({ x }); return Number.isFinite(y) ? y : NaN; };
      const calc = () => { T = series(k.f, A.v, 20); R = T && radius(k.f, A.v); P?.draw(); };
      const read = v => { const g = compile(v), bad = [...g.vars].find(u => u !== 'x'); if (bad) throw new Error(`글자는 x만 쓸 수 있어요 (‘${bad}’)`); k = g; calc(); };
      let P = null; const F = c.text('$f(x)$', c.p.f || 'sin(x)', read);
      c.select('예시', [['', '고르기'], ['sin(x)', 'sin x'], ['cos(x)', 'cos x'], ['e^x', 'e^x'], ['ln(1+x)', 'ln(1+x)'], ['1/(1-x)', '1/(1−x)'], ['1/(1+x^2)', '1/(1+x²)'], ['e^(-x^2)', 'e^(−x²)'], ['sqrt(1+x)', '√(1+x)'], ['atan(x)', 'arctan x']], '', v => { if (v) { F.v = v; F.err(''); read(v); } });
      const A = c.slider('중심 $a$', -3, 3, 0.1, c.p.a || 0, calc), N = c.slider('차수 $n$', 0, 20, 1, c.p.n ?? 3, () => P.draw()), All = c.toggle('낮은 차수도 흐리게 함께 보기', true, () => P.draw());
      let x0 = (c.p.a || 0) + 1.5; const out = c.outs('비교', [['p', '다항식'], ['R', '달라붙는 범위'], ['x', '$x$'], ['f', '$f(x)$'], ['t', '다항식의 값'], ['e', '오차']]), o = c.over();
      const ev = (x, n) => { let y = 0; for (let i = n; i >= 0; i--) y = y * (x - A.v) + T[i]; return y; };
      const tex = n => { const z = A.v ? `(x${sg(-A.v)}${fmt(Math.abs(A.v), 1)})` : 'x'; let t = '', m = 0; for (let i = 0; i <= n; i++) { const v = T[i], a = Math.abs(v); if (a < 1e-12) continue; if (m === 5) { t += sg(v) + '\\cdots'; break; } t += (v < 0 ? '-' : t ? '+' : '') + (i && Math.abs(a - 1) < 1e-9 ? '' : num(a)) + (i ? z + (i > 1 ? `^{${i}}` : '') : ''); m++; } return `$${t || '0'}$`; };
      P = c.plane({ x: [-6, 6], y: [-3.6, 3.6], xl: 'x', yl: 'y', handles: () => (Number.isFinite(f(x0)) ? [{ x: x0, y: 0, col: 'ink', set: x => { x0 = x; } }] : []) }, p => {
        p.fn(f, { c: 's1', w: 3.4, a: 0.55 }); if (!T) { o.set(['', '이 점에서는 전개할 수 없어요. 중심을 옮겨 보세요.']); out.set({ p: '없음', R: '없음', x: '', f: '', t: '', e: '' }); return; }
        if (Number.isFinite(R) && R) for (const x of [A.v - R, A.v + R]) p.line(x, p.y[0], x, p.y[1], { c: 's4', w: 1.6, dash: true });
        if (All.v) for (let i = 1; i < N.v; i++) p.fn(x => ev(x, i), { c: 's2', w: 1.1, a: 0.12 + 0.3 * i / N.v }); p.fn(x => ev(x, N.v), { c: 's2', w: 2.4 }); p.pt(A.v, f(A.v), { c: 's2' });
        const y = f(x0), t = ev(x0, N.v); if (Number.isFinite(y)) { p.line(x0, 0, x0, y, { c: 'ink3', w: 1, dash: true }); if (Math.abs(t) < 50) p.line(x0, y, x0, t, { c: 'red', w: 3 }); }
        out.set({ p: tex(N.v), R: R === Infinity ? '모든 실수' : R ? `$|x${A.v ? `${sg(-A.v)}${fmt(Math.abs(A.v), 1)}` : ''}|<${fmt(R, 2)}$쯤` : '여기서는 알 수 없어요', x: fmt(x0), f: fmt(y, 5), t: small(t), e: small(y - t) }); o.set(['s1', 'f(x)'], ['s2', `${N.v}차 다항식`], ['red', '오차'], Number.isFinite(R) && R && ['s4', '달라붙는 범위의 끝']);
      }); read(F.v);
      c.tasks([['$\\sin x$에서 차수를 1, 3, 5로 올려 보세요. 2나 4로 올리면 왜 그대로일까요?', '홀함수라서 짝수 차수의 계수가 모두 0이에요. 매클로린 급수에 $x,\\ x^3,\\ x^5$만 있어요.'], ['$\\frac{1}{1+x^2}$에서 차수를 끝까지 올려 보세요. 어디까지 달라붙나요?', '$-1<x<1$에서만 달라붙고, 밖에서는 차수를 올릴수록 더 크게 벗어나요. 복소수 $\\pm i$에서 분모가 0이 되는 것이 실수의 세계에 벽을 만들어요.'], ['같은 함수에서 중심 $a$를 2로 옮기면 달라붙는 범위는 어떻게 될까요?', '중심에서 $\\pm i$까지의 거리인 $\\sqrt5\\approx2.24$만큼으로 넓어져요.'], ['$e^{x}$에서 $x$가 음수로 클 때 낮은 차수의 다항식이 크게 빗나가는 까닭은 무엇일까요?', '큰 수들이 번갈아 더해지고 빼져야 0에 가까운 값이 되기 때문이에요. 항을 충분히 많이 더해야 겨우 상쇄돼요.']]);
    },
  });
}
