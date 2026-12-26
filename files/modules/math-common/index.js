// 공통수학1·2 문제 생성기 (수능 간접 출제 범위)
export default function (lab) {
  const { gen, q, Q, P, T, F, num, s, px, range, sum, nCr, nPr, fact, near, perms, combos, tuples, zeros, gcd, surd } = lab;

  /* ═════ 공통수학1 · 다항식 ═════ */
  gen({
    id: 'c1.poly.symm', unit: 'c1-poly', title: '곱셈 공식의 변형', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.nz(-5, 6), b = r.nz(-6, 6), D = a * a - 4 * b; if (D < 0) return null; const x = (a + Math.sqrt(D)) / 2, y = (a - Math.sqrt(D)) / 2;
      const k = L === 1 ? r.pick(['sq', 'diff']) : r.pick(['cu', 'four']);
      const S = { sq: ['x^2+y^2', a * a - 2 * b, s`$x^2+y^2=(x+y)^2-2xy$`, x * x + y * y, s`$(${a})^2-2\times${T.par(b)}$`], diff: ['(x-y)^2', D, s`$(x-y)^2=(x+y)^2-4xy$`, (x - y) ** 2, s`$(${a})^2-4\times${T.par(b)}$`], cu: ['x^3+y^3', a ** 3 - 3 * a * b, s`$x^3+y^3=(x+y)^3-3xy(x+y)$`, x ** 3 + y ** 3, s`$(${a})^3-3\times${T.par(b)}\times${T.par(a)}$`], four: ['x^4+y^4', (a * a - 2 * b) ** 2 - 2 * b * b, s`$x^4+y^4=(x^2+y^2)^2-2(xy)^2$이고 $x^2+y^2=(x+y)^2-2xy=${a * a - 2 * b}$`, x ** 4 + y ** 4, s`$${T.par(a * a - 2 * b)}^2-2\times${T.par(b)}^2$`] }[k];
      return {
        stem: s`두 실수 $x$, $y$에 대하여 $x+y=${a}$, $xy=${b}$일 때,`, ask: s`$${S[0]}$의 값`, short: S[1],
        choices: num(r, S[1], [S[1] + 2 * b, S[1] - 2 * b, S[1] + b, -S[1], a * a, S[1] + 4 * b], { step: 2 }),
        hints: ['$x$, $y$를 각각 구하지 말고, 합과 곱만으로 나타낼 수 있는지 보세요.', S[2]], solution: [S[2] + '입니다.', s`값을 넣으면 ${S[4]} $=${S[1]}$입니다.`], check: () => near(S[3], S[1]),
      };
    },
  });
  gen({
    id: 'c1.poly.identity', unit: 'c1-poly', title: '항등식과 미정계수', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.nz(1, 4), b = r.nz(-6, 6), c = r.nz(-7, 7), h = r.nz(-3, 3); const left = new P([1]).mul(P.of(1, -h)).mul(P.of(1, -h)).scale(a).add(P.of(1, -h).scale(b)).add(c);
      const v = L === 1 ? a + b + c : a * b * c, nm = L === 1 ? 'a+b+c' : 'abc';
      return {
        stem: s`모든 실수 $x$에 대하여 등식 $$${left.tex()}=a${T.xm(h)}^2+b${T.xm(h)}+c$$가 성립할 때,`, ask: s`상수 $a$, $b$, $c$에 대하여 $${nm}$의 값`, short: v, choices: num(r, v, [a - b + c, a + b - c, v + 2 * h, v - h, left.at(1).n]),
        hints: [s`$x=${h}$을 넣으면 $c$가 바로 나와요.`, '최고차항의 계수를 비교하면 $a$가 나오고, 남은 $b$는 계산하기 쉬운 $x$를 하나 더 넣으면 돼요.'],
        solution: [s`$x=${h}$을 대입하면 $c=${left.at(h).t}$입니다.`, s`$x^2$의 계수를 비교하면 $a=${a}$입니다.`, s`$x=${h + 1}$을 대입하면 $${left.at(h + 1).t}=a+b+c$이므로 $b=${b}$입니다.`, s`따라서 $${nm}=${v}$입니다.`],
        check: () => range(-4, 4).every(x => left.f(x) === a * (x - h) ** 2 + b * (x - h) + c),
      };
    },
  });
  gen({
    id: 'c1.poly.remainder', unit: 'c1-poly', title: '나머지정리', levels: [2], short: true,
    make(r) {
      const a = r.int(-3, 2), b = r.int(a + 1, 4), m = r.nz(-4, 5), n = r.int(-6, 7), k = r.not(-3, 6, a, b), R = P.of(m, n), v = R.at(k).n; const Qx = P.of(r.nz(-2, 2), r.int(-3, 3), 1), f = Qx.mul(P.roots(1, a, b)).add(R);
      return {
        stem: s`다항식 $f(x)$를 $x${T.sg(-a)}$${a ? '로' : '로'} 나눈 나머지는 $${R.at(a).t}$이고, $x${T.sg(-b)}$로 나눈 나머지는 $${R.at(b).t}$이다. $f(x)$를 $${T.xm(a)}${T.xm(b)}$로 나눈 나머지를 $R(x)$라 할 때,`, ask: s`$R(${k})$의 값`, short: v, choices: num(r, v, [v + m, v - m, R.at(-k).n, v + n]),
        hints: ['이차식으로 나눈 나머지는 일차 이하예요. $R(x)=mx+n$으로 두세요.', s`$f(${a})=R(${a})$, $f(${b})=R(${b})$로 식 두 개를 세우세요.`],
        solution: [s`$R(x)=mx+n$이라 하면 나머지정리에 의해 $R(${a})=${R.at(a).t}$, $R(${b})=${R.at(b).t}$입니다.`, s`두 식을 빼면 $${b - a === 1 ? '' : b - a}m=${R.at(b).sub(R.at(a)).t}$이므로 $m=${m}$, $n=${n}$입니다.`, s`$R(x)=${R.tex()}$이므로 $R(${k})=${v}$입니다.`],
        check: () => f.at(a).eq(R.at(a)) && f.at(b).eq(R.at(b)) && f.sub(Qx.mul(P.roots(1, a, b))).at(k).eq(v),
      };
    },
  });
  gen({
    id: 'c1.poly.factor', unit: 'c1-poly', title: '인수정리', levels: [1, 2], short: true,
    make(r, L) {
      const p = r.nz(-3, 3), t = r.not(-4, 4, p, 0), u = r.not(-5, 5, p, t, 0), f = P.roots(1, p, t, u), [c, b, a] = f.c.map(x => x.n);
      if (L === 1) { const g = f; const v = a; return { stem: s`다항식 $x^3+ax^2${T.sgt(b, 'x')}${T.sg(c)}$가 $x${T.sg(-p)}$로 나누어떨어질 때,`, ask: '상수 $a$의 값', short: v, choices: num(r, v, [-v, v + p, v - p, v + 1]), hints: [s`$x${T.sg(-p)}$로 나누어떨어지면 $x=${p}$을 넣었을 때 0이에요.`, s`$${p ** 3}+${p * p === 1 ? '' : p * p}a+(\cdots)=0$ 꼴의 일차방정식이 돼요.`], solution: [s`$f(x)=x^3+ax^2${T.sgt(b, 'x')}${T.sg(c)}$라 하면 $f(${p})=0$입니다.`, s`$${p ** 3}+${p * p === 1 ? '' : p * p}a${T.sg(b * p + c)}=0$에서 $a=${v}$입니다.`], check: () => g.at(p).eq(0) && -(p ** 3 + b * p + c) / (p * p) === v }; }
      const v = a + b; return {
        stem: s`다항식 $f(x)=x^3+ax^2+bx${T.sg(c)}$가 $${T.xm(p)}${T.xm(t)}$를 인수로 가질 때,`, ask: '두 상수 $a$, $b$에 대하여 $a+b$의 값', short: v, choices: num(r, v, [a - b, -v, v + p, v - t]),
        hints: [s`$f(${p})=0$, $f(${t})=0$이에요.`, s`상수항으로 나머지 한 근을 먼저 구하는 방법도 있어요: 세 근의 곱은 $${-c}$예요.`],
        solution: [s`$f(x)=${T.xm(p)}${T.xm(t)}(x-k)$로 놓으면 상수항은 $${p * t === 1 ? '-' : p * t === -1 ? '' : -p * t}k=${c}$이므로 $k=${u}$입니다.`, s`전개하면 $f(x)=${f.tex()}$이므로 $a=${a}$, $b=${b}$이고 $a+b=${v}$입니다.`],
        check: () => [p, t].every(x => x ** 3 + a * x * x + b * x + c === 0),
      };
    },
  });

  /* ═════ 공통수학1 · 방정식과 부등식 ═════ */
  gen({
    id: 'c1.eq.complex', unit: 'c1-eq', title: '복소수의 계산', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.nz(-4, 5), b = r.nz(-4, 4), c = r.nz(-3, 4), d = r.nz(-3, 3); const ci = (x, y) => new P([x]).n ?? `${x === 0 ? '' : x}${y === 0 ? (x === 0 ? '0' : '') : (y > 0 && x !== 0 ? '+' : y < 0 ? '-' : '') + (Math.abs(y) === 1 ? '' : Math.abs(y)) + 'i'}`;
      if (L === 1) { const x = a * c - b * d, y = a * d + b * c; if (y === 0) return null; const v = x + y; return { stem: s`$(${ci(a, b)})(${ci(c, d)})=x+yi$일 때,`, ask: s`두 실수 $x$, $y$에 대하여 $x+y$의 값 (단, $i=\sqrt{-1}$)`.replace('의 값 (단, $i=\\sqrt{-1}$)', '의 값'), tail: s`(단, $i=\sqrt{-1}$)`, short: v, choices: num(r, v, [a * c + b * d + y, x - y, a * c + a * d + b * c, -v]), hints: ['분배법칙으로 전개하고 $i^2=-1$로 바꾸세요.', '실수부분끼리, 허수부분끼리 모으세요.'], solution: [s`전개하면 $${a * c}${T.sgt(b * d, 'i^2')}${T.sgt(y, 'i')}=${ci(x, y)}$입니다.`, s`$x=${x}$, $y=${y}$이므로 $x+y=${v}$입니다.`], check: () => { const re = a * c - b * d, im = a * d + b * c; return re + im === v; } }; }
      const n = c * c + d * d, X = a * c - b * d, Y = a * d + b * c; if (Y === 0 || X === 0) return null; const v = a + b;
      return { stem: s`$\dfrac{${ci(X, Y)}}{${ci(c, d)}}=x+yi$일 때,`, ask: '두 실수 $x$, $y$에 대하여 $x+y$의 값', tail: s`(단, $i=\sqrt{-1}$)`, short: v, choices: num(r, v, [a - b, -v, X + Y, v + 2]), hints: [s`분모의 켤레복소수 $${ci(c, -d)}$를 분자와 분모에 곱하세요.`, s`분모는 $${T.par(c)}^2+${T.par(d)}^2=${n}$이 돼요.`], solution: [s`분자와 분모에 $${ci(c, -d)}$를 곱하면 분모는 $${n}$, 분자는 $${ci(X * c + Y * d, Y * c - X * d)}$입니다.`, s`따라서 $${ci(a, b)}$이고, $x+y=${v}$입니다.`], check: () => near((X * c + Y * d) / n, a) && near((Y * c - X * d) / n, b) };
    },
  });
  gen({
    id: 'c1.eq.vieta', unit: 'c1-eq', title: '이차방정식의 근과 계수의 관계', levels: [1, 2], short: true,
    make(r, L) {
      const S = r.nz(-6, 7), p = r.nz(-6, 7), D = S * S - 4 * p; if (D === 0) return null; const eq = P.of(1, -S, p).tex();
      const list = L === 1 ? [['\\alpha^2+\\beta^2', q(S * S - 2 * p), s`$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta$`], ['(\\alpha-1)(\\beta-1)', q(p - S + 1), s`$(\alpha-1)(\beta-1)=\alpha\beta-(\alpha+\beta)+1$`], ['(\\alpha+2)(\\beta+2)', q(p + 2 * S + 4), s`$(\alpha+2)(\beta+2)=\alpha\beta+2(\alpha+\beta)+4$`]]
        : [['\\frac{1}{\\alpha}+\\frac{1}{\\beta}', q(S, p), s`$\frac{1}{\alpha}+\frac{1}{\beta}=\frac{\alpha+\beta}{\alpha\beta}$`], ['\\alpha^3+\\beta^3', q(S ** 3 - 3 * p * S), s`$\alpha^3+\beta^3=(\alpha+\beta)^3-3\alpha\beta(\alpha+\beta)$`], ['\\frac{\\beta}{\\alpha}+\\frac{\\alpha}{\\beta}', q(S * S - 2 * p, p), s`$\frac{\beta}{\alpha}+\frac{\alpha}{\beta}=\frac{(\alpha+\beta)^2-2\alpha\beta}{\alpha\beta}$`]];
      const [e, v, how] = r.pick(list);
      const cx = () => { const re = S / 2, im = Math.sqrt(Math.abs(D)) / 2; const A = D >= 0 ? [re + im, 0] : [re, im], B = D >= 0 ? [re - im, 0] : [re, -im]; const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], inv = a => { const n = a[0] ** 2 + a[1] ** 2; return [a[0] / n, -a[1] / n]; }; const c = x => [x, 0]; return { '\\alpha^2+\\beta^2': () => add(mul(A, A), mul(B, B)), '(\\alpha-1)(\\beta-1)': () => mul(add(A, c(-1)), add(B, c(-1))), '(\\alpha+2)(\\beta+2)': () => mul(add(A, c(2)), add(B, c(2))), '\\frac{1}{\\alpha}+\\frac{1}{\\beta}': () => add(inv(A), inv(B)), '\\alpha^3+\\beta^3': () => add(mul(A, mul(A, A)), mul(B, mul(B, B))), '\\frac{\\beta}{\\alpha}+\\frac{\\alpha}{\\beta}': () => add(mul(B, inv(A)), mul(A, inv(B))) }[e]()[0]; };
      return {
        stem: s`이차방정식 $${eq}=0$의 두 근을 $\alpha$, $\beta$라 할 때,`, ask: s`$${e}$의 값`, short: v.isInt ? v.n : null, choices: num(r, v, [v.neg(), v.add(2 * p), v.sub(2), v.add(S)]),
        hints: [s`근을 직접 구하지 마세요. $\alpha+\beta=${S}$, $\alpha\beta=${p}$예요.`, how], solution: [s`근과 계수의 관계에서 $\alpha+\beta=${S}$, $\alpha\beta=${p}$입니다.`, how + s`이므로 값은 $${v.t}$입니다.`], check: () => near(cx(), v.v), sim: { id: 'fn', p: { f: [px(P.of(1, -S, p))] } },
      };
    },
  });
  gen({
    id: 'c1.eq.tangentline', unit: 'c1-eq', title: '이차함수의 그래프와 직선의 위치 관계', levels: [2], short: true,
    make(r) {
      const a = r.int(-4, 4), b = r.int(-5, 6), m = r.nz(-4, 5); if ((a - m) % 2) return null; const h = (m - a) / 2, k = h * h + a * h + b - m * h; const f = P.of(1, a, b), way = r.bool();
      if (way) return { stem: s`이차함수 $y=${f.tex()}$의 그래프와 직선 $y=${T.co(m)}x+k$가 한 점에서 만날 때,`, ask: '상수 $k$의 값', short: k, choices: num(r, k, [-k, b, k + h, k - h * h]), hints: ['두 식을 연립해 $x$에 대한 이차방정식을 만드세요.', '한 점에서 만나면 판별식이 0이에요.'], solution: [s`$${f.tex()}=${T.co(m)}x+k$에서 $${P.of(1, a - m, b).tex()}-k=0$입니다.`, s`판별식 $D=${T.par(a - m)}^2-4(${b}-k)=0$이므로 $k=${k}$입니다.`], check: () => { const dd = (a - m) ** 2 - 4 * (b - k); return dd === 0 && near(f.f(h), m * h + k); }, sim: { id: 'fn', p: { f: [px(f), px(P.of(m, k))] } } };
      const lim = r.int(k + 3, k + 14); const v = lim - k; return { stem: s`이차함수 $y=${f.tex()}$의 그래프와 직선 $y=${T.co(m)}x+k$가 서로 다른 두 점에서 만나도록 하는 $${lim}$ 이하의 정수`, ask: '$k$의 개수', short: v, choices: num(r, v, [v + 1, v - 1, v + 2]), hints: ['연립한 이차방정식의 판별식 부호를 보세요.', s`$D>0$을 풀면 $k>\cdots$ 꼴이 나와요.`], solution: [s`$${P.of(1, a - m, b).tex()}-k=0$의 판별식이 양수여야 합니다.`, s`$${T.par(a - m)}^2-4(${b}-k)>0$에서 $k>${k}$입니다.`, s`$${k}<k\le ${lim}$인 정수는 $${v}$개입니다.`], check: () => range(k - 30, lim).filter(z => zeros(x => f.f(x) - m * x - z, -60, 60, 5000).length === 2 || (a - m) ** 2 - 4 * (b - z) > 0).length === v };
    },
  });
  gen({
    id: 'c1.eq.minmax', unit: 'c1-eq', title: '제한된 범위에서 이차함수의 최대·최소', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.pick([1, 1, 2, -1, -2]), h = r.int(-2, 4), k = r.int(-6, 9), f = P.of(1, -h).mul(P.of(1, -h)).scale(a).add(k); const lo = h - r.int(L === 1 ? 1 : 0, 3), hi = h + r.int(1, 4); if (hi - lo < 2 || (h - lo) === (hi - h)) return null;
      const vals = [f.at(lo).n, f.at(hi).n, k], mx = Math.max(...vals), mn = Math.min(...vals), v = mx + mn;
      return {
        stem: s`$${lo}\le x\le ${hi}$에서 이차함수 $f(x)=${f.tex()}$의 최댓값을 $M$, 최솟값을 $m$이라 할 때,`, ask: '$M+m$의 값', short: v, choices: num(r, v, [vals[0] + vals[1], mx - mn, k + Math.min(vals[0], vals[1]), v + a]),
        hints: ['완전제곱식으로 바꿔 꼭짓점의 $x$좌표가 범위 안에 있는지 보세요.', '꼭짓점과 양 끝에서의 함숫값만 비교하면 돼요.'],
        solution: [s`$f(x)=${T.co(a)}${T.xm(h)}^2${T.sg(k)}$이고 꼭짓점 $x=${h}$은 범위 안에 있습니다.`, s`$f(${lo})=${vals[0]}$, $f(${h})=${k}$, $f(${hi})=${vals[1]}$입니다.`, s`$M=${mx}$, $m=${mn}$이므로 $M+m=${v}$입니다.`],
        check: () => { let A = -1e9, B = 1e9; for (let i = 0; i <= 4000; i++) { const y = f.f(lo + (hi - lo) * i / 4000); A = Math.max(A, y); B = Math.min(B, y); } return near(A + B, v, 1e-4); }, sim: { id: 'fn', p: { f: [px(f)] } },
      };
    },
  });
  gen({
    id: 'c1.eq.cubic', unit: 'c1-eq', title: '삼차방정식의 근', levels: [2], short: true,
    make(r) {
      const w = r.bool(), m = r.nz(-3, 3), n = w ? r.pick([2, 3, 5]) : r.int(1, 3), u = r.nz(-4, 4); const quad = P.of(1, -2 * m, w ? m * m - n : m * m + n * n), f = quad.mul(P.of(1, -u)), [c, b, a] = f.c.map(x => x.n); if (a === 0 || b === 0) return null; const v = a + b;
      const root = w ? `${m}+\\sqrt{${n}}` : `${m}+${n === 1 ? '' : n}i`, conj = w ? `${m}-\\sqrt{${n}}` : `${m}-${n === 1 ? '' : n}i`;
      return {
        stem: s`삼차방정식 $x^3+ax^2+bx${T.sg(c)}=0$의 한 근이 $${root}$일 때,`, ask: s`두 ${w ? '유리수' : '실수'} $a$, $b$에 대하여 $a+b$의 값`, tail: w ? '' : s`(단, $i=\sqrt{-1}$)`, short: v, choices: num(r, v, [a - b, -v, v + u, v - 2]),
        hints: [s`계수가 ${w ? '유리수' : '실수'}이므로 $${conj}$도 근이에요.`, s`두 근의 합은 $${2 * m}$, 곱은 $${quad.c[0].t}$이므로 $${quad.tex()}$를 인수로 가져요.`],
        solution: [s`계수가 ${w ? '유리수' : '실수'}이므로 $${conj}$도 근이고, 두 근을 갖는 이차식은 $${quad.tex()}$입니다.`, s`나머지 한 근을 $k$라 하면 상수항에서 $-(${quad.c[0].t})k=${c}$, $k=${u}$입니다.`, s`$(${quad.tex()})${T.xm(u)}=${f.tex()}$이므로 $a+b=${v}$입니다.`],
        check: () => { const x = w ? [m + Math.sqrt(n), 0] : [m, n]; const mul = (p, t) => [p[0] * t[0] - p[1] * t[1], p[0] * t[1] + p[1] * t[0]]; const x2 = mul(x, x), x3 = mul(x2, x); return near(x3[0] + a * x2[0] + b * x[0] + c, 0, 1e-9) && Math.abs(x3[1] + a * x2[1] + b * x[1]) < 1e-9; },
      };
    },
  });
  gen({
    id: 'c1.eq.system', unit: 'c1-eq', title: '연립이차방정식', levels: [2], short: true,
    make(r) {
      const x = r.int(-3, 6), d = r.nz(-4, 4), y = x - d; if (x + y === 0) return null; const x2 = -y, y2 = -x; // x-y=d, x²+y²=k 의 두 해: (x,y), (-y,-x)
      const k = x * x + y * y, v = x * y; return {
        stem: s`연립방정식 $\begin{cases}x-y=${d}\\ x^2+y^2=${k}\end{cases}$의 해를 $x=\alpha$, $y=\beta$라 할 때,`, ask: s`$\alpha\beta$의 값`, short: v, choices: num(r, v, [-v, 2 * v, v + d, k - d]),
        hints: [s`$\alpha$, $\beta$를 따로 구하지 않아도 돼요. $(x-y)^2$을 전개해 보세요.`, s`$(x-y)^2=x^2+y^2-2xy$`], solution: [s`$(x-y)^2=x^2+y^2-2xy$에 대입하면 $${d * d}=${k}-2xy$입니다.`, s`따라서 $xy=${v}$이고, 두 쌍의 해 모두 $\alpha\beta=${v}$입니다.`],
        check: () => [[x, y], [x2, y2]].every(([a, b]) => a - b === d && a * a + b * b === k && a * b === v),
      };
    },
  });
  gen({
    id: 'c1.eq.ineq', unit: 'c1-eq', title: '이차부등식', levels: [1, 2], short: true,
    make(r, L) {
      if (L === 1) { const a = r.int(-6, 2), b = r.int(a + 2, a + 9), f = P.roots(1, a, b), le = r.bool(), v = b - a + (le ? 1 : -1); return { stem: s`이차부등식 $${f.tex()}${le ? '\\le ' : '<'}0$을 만족시키는 정수`, ask: '$x$의 개수', short: v, choices: num(r, v, [v + 1, v - 1, v + 2]), hints: ['왼쪽을 인수분해하세요.', le ? '등호가 있으니 양 끝도 포함돼요.' : '등호가 없으니 양 끝은 빠져요.'], solution: [s`$${T.xm(a)}${T.xm(b)}${le ? '\\le ' : '<'}0$에서 $${a}${le ? '\\le ' : '<'}x${le ? '\\le ' : '<'}${b}$입니다.`, s`정수는 $${v}$개입니다.`], check: () => range(-40, 40).filter(x => (le ? f.f(x) <= 0 : f.f(x) < 0)).length === v, sim: { id: 'fn', p: { f: [px(f)] } } }; }
      const a = r.int(-5, 3), b = r.int(a + 1, 7), k = r.pick([1, 2, -1, -2]); if (a * b === 0) return null; const f = P.roots(k, a, b), A = f.c[1], B = f.c[0], v = A.n + B.n; return {
        stem: s`이차부등식 $${T.co(k)}x^2+ax+b${k > 0 ? '<' : '>'}0$의 해가 $${a}<x<${b}$일 때,`, ask: '두 상수 $a$, $b$에 대하여 $a+b$의 값', short: v, choices: num(r, v, [A.n - B.n, -v, v + k, (a + b) + a * b]), hints: [s`해가 $${a}<x<${b}$이고 $x^2$의 계수가 $${k}$인 이차부등식을 거꾸로 만들어 보세요.`, s`$${T.co(k)}${T.xm(a)}${T.xm(b)}${k > 0 ? '<' : '>'}0$`], solution: [s`해가 $${a}<x<${b}$이므로 $${T.co(k)}${T.xm(a)}${T.xm(b)}${k > 0 ? '<' : '>'}0$입니다.`, s`전개하면 $${f.tex()}$이므로 $a=${A.t}$, $b=${B.t}$이고 $a+b=${v}$입니다.`],
        check: () => range(-200, 200).every(i => { const x = i / 10 + 0.013, y = k * x * x + A.n * x + B.n; return (k > 0 ? y < 0 : y > 0) === (x > a && x < b); }),
      };
    },
  });
  gen({
    id: 'c1.eq.absineq', unit: 'c1-eq', title: '절댓값을 포함한 부등식', levels: [1, 2], short: true,
    make(r, L) {
      if (L === 1) { const a = r.int(1, 3), b = r.nz(-7, 9), c = r.int(3, 11), v = range(-60, 60).filter(x => Math.abs(a * x - b) < c).length; const lo = q(b - c, a), hi = q(b + c, a); return { stem: s`부등식 $|${T.co(a)}x${T.sg(-b)}|<${c}$를 만족시키는 정수`, ask: '$x$의 개수', short: v, choices: num(r, v, [v + 1, v - 1, v + 2, 2 * c]), hints: [s`$|A|<c$는 $-c<A<c$예요.`, '양 끝이 정수라면 포함되지 않아요.'], solution: [s`$-${c}<${T.co(a)}x${T.sg(-b)}<${c}$에서 $${lo.t}<x<${hi.t}$입니다.`, s`정수는 $${v}$개입니다.`], check: () => { let n = 0; for (let x = Math.floor(lo.v); x <= Math.ceil(hi.v); x++) if (x > lo.v + 1e-9 && x < hi.v - 1e-9) n++; return n === v; } }; }
      const a = r.int(-4, 1), b = r.int(a + 1, 6), c = b - a + r.int(1, 7), v = range(-60, 60).filter(x => Math.abs(x - a) + Math.abs(x - b) <= c).length; const lo = q(a + b - c, 2), hi = q(a + b + c, 2); return {
        stem: s`부등식 $|x${T.sg(-a)}|+|x${T.sg(-b)}|\le ${c}$를 만족시키는 정수`, ask: '$x$의 개수', short: v, choices: num(r, v, [v + 1, v - 1, v - 2, c]), hints: [s`$x=${a}$과 $x=${b}$를 기준으로 세 구간으로 나누세요.`, '수직선에서 두 점까지 거리의 합으로 생각하면 더 빨라요.'],
        solution: [s`수직선에서 $${a}$, $${b}$까지의 거리의 합이 $${c}$ 이하인 $x$를 찾습니다. 두 점 사이 거리는 $${b - a}$이므로 양쪽으로 $\frac{${c}-${b - a}}{2}=${q(c - b + a, 2).t}$만큼 더 갈 수 있습니다.`, s`$${lo.t}\le x\le ${hi.t}$이고 정수는 $${v}$개입니다.`], check: () => { let n = 0; for (let x = Math.ceil(lo.v - 1e-9); x <= hi.v + 1e-9; x++) n++; return n === v; },
      };
    },
  });
  gen({
    id: 'c1.eq.sysineq', unit: 'c1-eq', title: '연립이차부등식', levels: [2, 3], short: true,
    make(r, L) {
      const a = r.int(-5, 0), b = r.int(a + 5, a + 10), c = r.int(a + 1, b - 3), d = r.int(c + 1, b - 1); const f = P.roots(1, a, b), g = P.roots(1, c, d); const sol = range(-60, 60).filter(x => f.f(x) <= 0 && g.f(x) > 0);
      if (L === 2) { const v = r.bool() ? sol.length : sum(sol), nm = v === sol.length ? '개수' : '합'; return { stem: s`연립부등식 $\begin{cases}${f.tex()}\le 0\\ ${g.tex()}>0\end{cases}$을 만족시키는 모든 정수 $x$의`, ask: nm, short: v, choices: num(r, v, [v + 1, v - 1, v + c, v + d]), hints: ['두 부등식을 각각 풀어 수직선에 함께 나타내세요.', s`첫째는 $${a}\le x\le ${b}$, 둘째는 $x<${c}$ 또는 $x>${d}$예요.`], solution: [s`$${a}\le x\le ${b}$이고 ($x<${c}$ 또는 $x>${d}$)입니다.`, s`정수 $x$는 $${sol.join(',\\ ')}$입니다.`, s`따라서 ${lab.josa(nm, '은')} $${v}$입니다.`], check: () => { const z = []; for (let x = a; x <= b; x++) if (x < c || x > d) z.push(x); return (nm === '합' ? sum(z) : z.length) === v; } }; }
      // k 값에 따라 정수해 개수가 정해진 경우
      const p = r.int(1, 4), n = r.int(2, 4); const cnt = k => range(-60, 60).filter(x => x > p && (x - 1) * (x - k) < 0).length; const ks = range(p + 1, 40).filter(k => cnt(k) === n); if (ks.length !== 1) return null; const v = ks[0];
      return {
        stem: s`연립부등식 $\begin{cases}x>${p}\\ x^2-(k+1)x+k<0\end{cases}$을 만족시키는 정수 $x$의 개수가 $${n}$이 되도록 하는 자연수 $k$의 값`.replace(' $k$의 값', ''), ask: '$k$의 값', short: v, choices: num(r, v, [v + 1, v - 1, p + n]),
        hints: [s`$x^2-(k+1)x+k=(x-1)(x-k)$로 인수분해돼요.`, s`$k>1$이면 해는 $1<x<k$예요. $x>${p}$와 겹치는 정수를 세세요.`], solution: [s`$(x-1)(x-k)<0$에서 $1<x<k$입니다. ($k\le1$이면 $x>${p}$와 공통부분이 없습니다.)`, s`$x>${p}$와의 공통부분은 $${p}<x<k$이고 정수는 $${p + 1},\ \cdots,\ k-1$입니다.`, s`개수가 $k-1-${p}=${n}$이므로 $k=${v}$입니다.`], check: () => v - 1 - p === n,
      };
    },
  });

  /* ═════ 공통수학1 · 경우의 수 ═════ */
  gen({
    id: 'c1.cnt.line', unit: 'c1-cnt', title: '순열: 이웃하거나 이웃하지 않게', levels: [1, 2], short: true,
    make(r, L) {
      const n = r.int(4, 7), who = r.pick([['A, B를 포함한 $N$명의 학생', '세울', '세우는', '한 줄로'], ['A, B를 포함한 서로 다른 $N$권의 책', '꽂을', '꽂는', '책꽂이에 한 줄로'], ['A, B를 포함한 서로 다른 $N$개의 화분', '놓을', '놓는', '한 줄로'], ['A, B를 포함한 $N$명의 선수', '세울', '세우는', '입장 순서대로 한 줄로']]), kinds = L === 1 ? ['adj', 'ends', 'first'] : ['nadj', 'between', 'oneend'], k = r.pick(kinds); const A = 0, B = 1; let cnt = 0;
      for (const p of perms(range(0, n - 1))) { const i = p.indexOf(A), j = p.indexOf(B); if ({ adj: Math.abs(i - j) === 1, ends: (i === 0 && j === n - 1) || (j === 0 && i === n - 1), first: i === 0, nadj: Math.abs(i - j) > 1, between: Math.abs(i - j) === 2, oneend: i === 0 || i === n - 1 || j === 0 || j === n - 1 }[k]) cnt++; }
      const S = { adj: ['A와 B가 이웃하도록', 2 * fact(n - 1), 'A와 B를 한 묶음으로 보세요. 묶음 안에서 자리를 바꾸는 경우도 있어요.', s`묶음 포함 $${n - 1}$명을 세우는 $${n - 1}!$에 묶음 안의 $2!$을 곱하면`], ends: ['A와 B가 양 끝에 서도록', 2 * fact(n - 2), '양 끝을 먼저 정하고 나머지를 세우세요.', s`양 끝에 A, B를 세우는 $2!$에 나머지 $${n - 2}!$을 곱하면`], first: ['A가 맨 앞에 서도록', fact(n - 1), 'A의 자리는 이미 정해졌어요.', s`A를 맨 앞에 세우고 나머지 $${n - 1}$명을 세우면 $${n - 1}!$이므로`], nadj: ['A와 B가 이웃하지 않도록', fact(n) - 2 * fact(n - 1), '전체에서 이웃하는 경우를 빼세요.', s`전체 $${n}!$에서 이웃하는 경우 $2\times${n - 1}!$을 빼면`], between: ['A와 B 사이에 한 명만 서도록', (n - 2) * 2 * fact(n - 2), 'A○B를 한 묶음으로 보세요. 가운데 설 사람도 골라야 해요.', s`가운데 한 명을 고르는 $${n - 2}$, A와 B의 자리 $2!$, 묶음과 나머지를 세우는 $${n - 2}!$을 곱하면`], oneend: ['A, B 중 적어도 한 명이 끝에 서도록', fact(n) - nPr(n - 2, 2) * fact(n - 2), '여사건: 양 끝에 모두 A, B가 아닌 사람이 서는 경우를 빼세요.', s`전체 $${n}!$에서 양 끝이 모두 다른 사람인 경우 $_{${n - 2}}\mathrm{P}_2\times${n - 2}!$을 빼면`] }[k];
      return { stem: lab.josa(who[0].replace('$N$', `$${n}$`), '을') + ` ${who[3]} ${who[1]} 때, ${S[0].replace('서도록', who[1] === '세울' ? '서도록' : '오도록')} ${who[2]}`, ask: '경우의 수', short: S[1], choices: num(r, S[1], [S[1] / 2, S[1] * 2, fact(n), fact(n - 1), S[1] + fact(n - 2)].filter(Number.isInteger), { min: 1, step: Math.max(2, fact(n - 2)) }), hints: [S[2], '조건이 있는 사람부터 자리를 정하고, 남은 사람을 세우세요.'], solution: [S[3] + s` $${S[1]}$입니다.`], check: () => cnt === S[1], sim: { id: 'count', p: { mode: 'perm', n } } };
    },
  });
  gen({
    id: 'c1.cnt.comb', unit: 'c1-cnt', title: '조합: 조건에 맞게 뽑기', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.int(3, 6), b = r.int(3, 6), k = r.int(3, 4), k1 = r.int(1, k - 1); const all = [...range(1, a), ...range(101, 100 + b)]; const it = [...combos(all, k)];
      if (L === 1) { const v = nCr(a, k1) * nCr(b, k - k1); return { stem: s`남학생 $${a}$명과 여학생 $${b}$명 중에서 남학생 $${k1}$명, 여학생 $${k - k1}$명을 뽑는`, ask: '경우의 수', short: v, choices: num(r, v, [nCr(a, k1) + nCr(b, k - k1), nPr(a, k1) * nPr(b, k - k1), nCr(a + b, k)], { min: 1, step: 5 }), hints: ['남학생을 뽑는 일과 여학생을 뽑는 일은 동시에 일어나요.', '각각의 조합의 수를 곱하세요.'], solution: [s`$_{${a}}\mathrm{C}_{${k1}}\times{}_{${b}}\mathrm{C}_{${k - k1}}=${nCr(a, k1)}\times${nCr(b, k - k1)}=${v}$입니다.`], check: () => it.filter(c => c.filter(x => x < 100).length === k1).length === v }; }
      const m = r.pick(['least', 'both', 'exact']); const v = { least: nCr(a + b, k) - nCr(b, k) - 0, both: nCr(a + b, k) - nCr(a, k) - nCr(b, k), exact: nCr(a + b - 2, k - 1) * 2 }[m]; const txt = { least: '남학생이 적어도 1명 포함되도록', both: '남학생과 여학생이 각각 적어도 1명씩 포함되도록', exact: '특정한 두 학생 A, B 중 한 명만 포함되도록' }[m];
      return {
        stem: s`남학생 $${a}$명과 여학생 $${b}$명 중에서 $${k}$명을 뽑을 때, ${txt} 뽑는`, ask: '경우의 수', short: v, choices: num(r, v, [nCr(a + b, k), nCr(a, 1) * nCr(a + b - 1, k - 1), v + nCr(a, k), v - nCr(a, k)], { min: 1, step: 4 }), hints: [m === 'exact' ? 'A와 B 중 누구를 뽑을지 먼저 정하세요.' : '‘적어도’가 보이면 여사건을 떠올리세요.', m === 'exact' ? s`나머지 $${k - 1}$명은 A, B를 뺀 $${a + b - 2}$명에서 골라요.` : '전체에서 조건에 어긋나는 경우를 빼세요.'],
        solution: [{ least: s`전체 $_{${a + b}}\mathrm{C}_{${k}}=${nCr(a + b, k)}$에서 여학생만 뽑는 $_{${b}}\mathrm{C}_{${k}}=${nCr(b, k)}$을 빼면 $${v}$입니다.`, both: s`전체 $${nCr(a + b, k)}$에서 남학생만 뽑는 $${nCr(a, k)}$와 여학생만 뽑는 $${nCr(b, k)}$을 빼면 $${v}$입니다.`, exact: s`A, B 중 한 명을 고르는 $2$에 나머지를 고르는 $_{${a + b - 2}}\mathrm{C}_{${k - 1}}=${nCr(a + b - 2, k - 1)}$을 곱하면 $${v}$입니다.` }[m]],
        check: () => it.filter(c => { const men = c.filter(x => x < 100).length; return m === 'least' ? men >= 1 : m === 'both' ? men >= 1 && men < k : c.includes(1) !== c.includes(101); }).length === v,
      };
    },
  });
  gen({
    id: 'c1.cnt.digits', unit: 'c1-cnt', title: '서로 다른 숫자로 자연수 만들기', levels: [1, 2], short: true,
    make(r, L) {
      const k = r.int(3, 4), zero = L === 2, D = zero ? [0, ...r.sample(range(1, 9), r.int(4, 5))].sort((x, y) => x - y) : r.sample(range(1, 9), r.int(4, 6)).sort((x, y) => x - y), m = D.length; const cond = r.pick(L === 1 ? ['even', 'odd'] : ['even', 'odd', 'five', 'three']); const nz = D.filter(x => x);
      const nums = []; for (const c of combos(D, k)) for (const p of perms(c)) if (p[0] !== 0) nums.push(+p.join('')); const test = { even: x => x % 2 === 0, odd: x => x % 2 === 1, five: x => x % 5 === 0, three: x => x % 3 === 0 }[cond], v = nums.filter(test).length; if (!v || v > 999 || v === nums.length) return null;
      const nm = { even: '짝수', odd: '홀수', five: '5의 배수', three: '3의 배수' }[cond], E = nz.filter(x => (cond === 'odd' ? x % 2 : cond === 'five' ? x === 5 : x % 2 === 0)).length, last = nPr(m - 1, k - 1), mid = (m - 2) * nPr(m - 2, k - 2); if (cond === 'five' && !E) return null; const KN = { 3: '세', 4: '네' }[k];
      const zs = [...combos(D, k)].filter(c => sum(c) % 3 === 0), z0 = zs.filter(c => c.includes(0)).length, z1 = zs.length - z0, w0 = fact(k) - fact(k - 1);
      const calc = cond === 'three' ? z0 * w0 + z1 * fact(k) : !zero ? E * last : (cond === 'odd' ? 0 : last) + E * mid;
      const sol = cond === 'three' ? [s`각 자리 숫자의 합이 3의 배수인 묶음을 찾으면 $0$이 든 것은 $${z0}$개, 들지 않은 것은 $${z1}$개입니다.`, s`$0$이 든 묶음은 $${k}!-${k - 1}!=${w0}$가지, 들지 않은 묶음은 $${k}!=${fact(k)}$가지의 수를 만듭니다.`] : !zero ? [s`일의 자리에 올 수 있는 숫자는 $${E}$가지, 나머지 자리는 $_{${m - 1}}\mathrm{P}_{${k - 1}}=${last}$가지입니다.`] : [...(cond === 'odd' ? [] : [s`일의 자리가 $0$이면 나머지 자리는 $_{${m - 1}}\mathrm{P}_{${k - 1}}=${last}$가지입니다.`]), s`일의 자리가 $0$이 아닌 ${nm === '5의 배수' ? '5' : nm}($${E}$가지)이면 맨 앞자리는 $0$과 그 수를 뺀 $${m - 2}$가지, 나머지는 $_{${m - 2}}\mathrm{P}_{${k - 2}}=${nPr(m - 2, k - 2)}$가지입니다.`];
      return { stem: s`$${D.join(',\\ ')}$의 숫자 $${m}$개 중에서 서로 다른 $${k}$개를 택하여 만들 수 있는 ${KN} 자리 자연수 중 ${nm}의`, ask: '개수', short: v, choices: num(r, v, [v + m, v - m, nums.length, E * last + last].filter(x => x !== v), { min: 1, step: 2 }), hints: [zero ? '맨 앞자리에는 0이 올 수 없어요.' : '조건은 일의 자리에 걸려 있어요. 그 자리부터 정하세요.', cond === 'three' ? '3의 배수는 각 자리 숫자의 합이 3의 배수예요.' : zero ? '일의 자리가 0인 경우와 아닌 경우를 나누세요.' : '남은 자리는 순열이에요.'], solution: [...sol, s`따라서 모두 $${v}$개입니다.`], check: () => v === calc };
    },
  });

  /* ═════ 공통수학1 · 행렬 ═════ */
  const mm = (A, B) => A.map(row => B[0].map((_, j) => sum(row, (x, k) => x * B[k][j])));
  gen({
    id: 'c1.mat.mul', unit: 'c1-mat', title: '행렬의 곱셈', levels: [1, 2], short: true,
    make(r, L) {
      const M = () => [[r.int(-3, 4), r.int(-3, 4)], [r.int(-3, 4), r.int(-3, 4)]], A = M(), B = M();
      if (L === 1) { const C = mm(A, B), v = sum(C.flat()), D = mm(B, A); return { stem: s`두 행렬 $A=${T.mat(A)}$, $B=${T.mat(B)}$에 대하여 행렬 $AB$의`, ask: '모든 성분의 합', short: v, choices: num(r, v, [sum(D.flat()), sum(A.flat()) * sum(B.flat()), sum(A.flat().map((x, i) => x * B.flat()[i])), v + 2]), hints: ['$AB$의 $(i,j)$ 성분은 $A$의 $i$행과 $B$의 $j$열을 곱해 더한 값이에요.', '$AB$와 $BA$는 보통 달라요. 순서를 지키세요.'], solution: [s`$AB=${T.mat(C)}$입니다.`, s`모든 성분의 합은 $${v}$입니다.`], check: () => { const c = A.flat(), d = B.flat(); return (c[0] + c[2]) * (d[0] + d[1]) + (c[1] + c[3]) * (d[2] + d[3]) === v; }, sim: { id: 'matrix', p: { m: A } } }; }
      const X = M(), k = r.int(2, 3), C = X.map((row, i) => row.map((x, j) => k * x - A[i][j])), v = sum(X.flat()); if (v === 0) return null; return { stem: s`두 행렬 $A=${T.mat(A)}$, $B=${T.mat(C)}$에 대하여 $${k}X-A=B$를 만족시키는 행렬 $X$의`, ask: '모든 성분의 합', short: v, choices: num(r, v, [sum(C.flat()) + sum(A.flat()), sum(C.flat()) - sum(A.flat()), v + k, -v]), hints: [s`$${k}X=A+B$로 정리하세요.`, s`성분끼리 더한 뒤 $\frac{1}{${k}}$배 하세요.`], solution: [s`$${k}X=A+B=${T.mat(A.map((row, i) => row.map((x, j) => x + C[i][j])))}$입니다.`, s`$X=${T.mat(X)}$이고 모든 성분의 합은 $${v}$입니다.`], check: () => (sum(A.flat()) + sum(C.flat())) / k === v };
    },
  });
  gen({
    id: 'c1.mat.pow', unit: 'c1-mat', title: '행렬의 거듭제곱', levels: [2, 3], short: true,
    make(r, L) {
      const k = r.nz(-3, 4), kind = L === 2 ? 'shear' : r.pick(['rot', 'diag', 'neg']); let A, n, how, sol;
      if (kind === 'shear') { A = r.bool() ? [[1, k], [0, 1]] : [[1, 0], [k, 1]]; n = r.int(5, 30); how = s`$A^2$, $A^3$을 직접 구해 보면 한 성분만 $${k}$씩 커져요.`; sol = s`$A^n=${A[0][1] ? s`\begin{pmatrix}1 & ${T.co(k)}n\\0 & 1\end{pmatrix}` : s`\begin{pmatrix}1 & 0\\${T.co(k)}n & 1\end{pmatrix}`}$`; }
      else if (kind === 'rot') { A = r.pick([[[0, -1], [1, 0]], [[0, 1], [-1, 0]], [[1, -1], [1, 0]], [[-1, -1], [1, 0]], [[1, -3], [1, -2]], [[2, -5], [1, -2]]]); n = r.int(20, 120); let B = A, c = 1; while (!(B[0][0] === 1 && B[1][1] === 1 && B[0][1] === 0 && B[1][0] === 0)) { B = mm(B, A); c++; if (c > 20) return null; } how = s`$A^2$, $A^3$을 차례로 구하면 언젠가 $E$ 또는 $-E$가 나와요.`; sol = s`$A^{${c}}=E$이고 $${n}=${c}\times${Math.floor(n / c)}${n % c ? '+' + (n % c) : ''}$이므로 $A^{${n}}=${n % c ? (n % c === 1 ? 'A' : `A^{${n % c}}`) : 'E'}$`; }
      else if (kind === 'diag') { const a = r.pick([2, 3, -1]), b = r.pick([1, -1, 2]); A = [[a, 0], [0, b]]; n = r.int(4, 7); how = '대각선 성분만 있으면 각각 거듭제곱하면 돼요.'; sol = s`$A^{${n}}=\begin{pmatrix}${T.par(a)}^{${n}} & 0\\0 & ${T.par(b)}^{${n}}\end{pmatrix}$`; if (a === b) return null; }
      else { A = [[1, k], [0, -1]]; n = r.int(11, 60); how = s`$A^2$을 구해 보세요.`; sol = s`$A^2=E$이므로 $A^{${n}}=${n % 2 ? 'A' : 'E'}$`; }
      let R = [[1, 0], [0, 1]]; for (let i = 0; i < n; i++) R = mm(R, A); const v = sum(R.flat()); return { stem: s`행렬 $A=${T.mat(A)}$에 대하여 행렬 $A^{${n}}$의`, ask: '모든 성분의 합', short: v, choices: num(r, v, [-v, v + 2, v - 2, sum(A.flat()) * n, v + k]), hints: [how, '규칙을 찾은 뒤 지수를 넣으세요.'], solution: [sol + '입니다.', s`$A^{${n}}=${T.mat(R)}$이므로 합은 $${v}$입니다.`], check: () => { const pw = (X, e) => (e === 0 ? [[1, 0], [0, 1]] : e % 2 ? mm(X, pw(X, e - 1)) : (h => mm(h, h))(pw(X, e / 2))); return sum(pw(A, n).flat()) === v; }, sim: { id: 'matrix', p: { m: A } } };
    },
  });
  gen({
    id: 'c1.mat.ch', unit: 'c1-mat', title: '행렬의 등식', levels: [2], short: true,
    make(r) {
      const A = [[r.int(-3, 4), r.nz(-3, 3)], [r.nz(-3, 3), r.int(-3, 4)]], t = A[0][0] + A[1][1], d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; if (t === 0 || d === 0) return null; const v = t - d; const A2 = mm(A, A);
      return { stem: s`행렬 $A=${T.mat(A)}$가 $A^2=pA+qE$를 만족시킬 때,`, ask: '두 실수 $p$, $q$에 대하여 $p+q$의 값', tail: '(단, $E$는 단위행렬이다.)', short: v, choices: num(r, v, [t + d, -v, d, v + 2]), hints: ['$A^2$을 직접 구해 성분을 비교하세요.', '대각선이 아닌 성분을 비교하면 $p$가 바로 나와요. $qE$는 그 자리가 0이니까요.'], solution: [s`$A^2=${T.mat(A2)}$입니다.`, s`$(1,2)$ 성분에서 $${A2[0][1]}=${T.co(A[0][1])}p$이므로 $p=${t}$입니다.`, s`$(1,1)$ 성분에서 $${A2[0][0]}=${T.co(A[0][0]) || ''}${A[0][0] === 0 ? '' : 'p'}+q$이므로 $q=${-d}$이고, $p+q=${v}$입니다.`.replace('=0+q', '=q').replace('=+q', '=q')], check: () => A2.every((row, i) => row.every((x, j) => x === t * A[i][j] - (i === j ? d : 0))), sim: { id: 'matrix', p: { m: A } } };
    },
  });

  /* ═════ 공통수학2 · 도형의 방정식 ═════ */
  const PY = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [1, 0, 1], [0, 1, 1]];
  const lineT = (a, b, c) => { let o = a ? `${T.co(a)}x` : ''; if (b) o += a ? T.sgt(b, 'y') : `${T.co(b)}y`; return `${o}${T.sg(c)}=0`; };
  gen({
    id: 'c2.geo.divide', unit: 'c2-geo', title: '선분의 내분점', levels: [1], short: true,
    make(r) {
      const m = r.int(1, 3), n = r.not(1, 4, m), k = m + n; const ax = r.int(-5, 4), ay = r.int(-5, 5), px_ = ax + m * r.nz(-2, 2), py = ay + m * r.nz(-2, 2), bx = ax + (px_ - ax) / m * k, by = ay + (py - ay) / m * k; if (gcd(m, n) > 1) return null; const v = px_ + py;
      return { stem: s`좌표평면 위의 두 점 $\mathrm{A}(${ax},\ ${ay})$, $\mathrm{B}(${bx},\ ${by})$에 대하여 선분 $\mathrm{AB}$를 $${m}:${n}$으로 내분하는 점의 좌표를 $(a,\ b)$라 할 때,`, ask: '$a+b$의 값', short: v, choices: num(r, v, [q(n * bx + m * ax + n * by + m * ay, k), ax + bx + ay + by, v + 1, -v].filter(x => typeof x === 'number' || x.isInt)), hints: [s`A에서 B 쪽으로 전체의 $\frac{${m}}{${k}}$만큼 간 점이에요.`, s`$\left(\frac{${m}x_B+${n}x_A}{${k}},\ \frac{${m}y_B+${n}y_A}{${k}}\right)$`.replace(/1x/g, 'x').replace(/1y/g, 'y')], solution: [s`$a=\frac{${m}\times${T.par(bx)}+${n}\times${T.par(ax)}}{${k}}=${px_}$, $b=\frac{${m}\times${T.par(by)}+${n}\times${T.par(ay)}}{${k}}=${py}$입니다.`, s`$a+b=${v}$입니다.`], check: () => near(Math.hypot(px_ - ax, py - ay) * n, Math.hypot(px_ - bx, py - by) * m) && near((px_ - ax) * (by - ay), (py - ay) * (bx - ax)) };
    },
  });
  gen({
    id: 'c2.geo.line', unit: 'c2-geo', title: '직선의 위치 관계와 거리', levels: [1, 2], short: true,
    make(r, L) {
      if (L === 1) { const m = r.nz(-3, 3), perp = r.bool(), x0 = r.nz(-3, 3), y0 = r.int(-4, 5); const slope = perp ? q(-1, m) : q(m), b = q(y0).sub(slope.mul(x0)); if (!b.isInt) return null; const v = b.n, l = P.of(m, r.nz(-5, 5)); return { stem: s`점 $(${x0},\ ${y0})$을 지나고 직선 $y=${l.tex()}$에 ${perp ? '수직' : '평행'}인 직선의`, ask: '$y$절편', short: v, choices: num(r, v, [y0 + m * x0, y0 - x0, -v, v + 2]), hints: [perp ? '수직인 두 직선의 기울기의 곱은 $-1$이에요.' : '평행한 두 직선은 기울기가 같아요.', s`기울기는 $${slope.t}$이에요.`], solution: [s`기울기가 $${slope.t}$이고 점 $(${x0},\ ${y0})$을 지나므로 $y${T.sg(-y0)}=${T.co(slope)}(x${T.sg(-x0)})$입니다.`, s`$x=0$을 넣으면 $y$절편은 $${v}$입니다.`], check: () => near(slope.v * x0 + v, y0) && (perp ? near(slope.v * m, -1) : slope.eq(m)) }; }
      const [a, b0, h] = r.pick(PY.slice(0, 6)), b = b0 * r.sign(), x0 = r.int(-4, 5), y0 = r.int(-4, 5), d = r.int(1, 4), c = d * h - a * x0 - b * y0; if (c === 0) return null; const other = -d * h - a * x0 - b * y0; if (c <= 0 || other > 0) return null;
      return { stem: s`점 $(${x0},\ ${y0})$과 직선 $${T.co(a)}x${T.sgt(b, 'y')}+k=0$ 사이의 거리가 $${d}$일 때,`, ask: '양수 $k$의 값', short: c, choices: num(r, c, [d * h, c + h, c - h, c + 2 * h], { step: 2, min: 1 }), hints: [s`점과 직선 사이의 거리 공식: $\frac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}$`, s`분모는 $\sqrt{${a * a}+${b * b}}=${h}$이에요.`], solution: [s`$\frac{|${a * x0 + b * y0}+k|}{${h}}=${d}$이므로 $|k${T.sg(a * x0 + b * y0)}|=${d * h}$입니다.`, s`$k>0$이므로 $k=${c}$입니다.`], check: () => { let best = 1e9; for (let i = -4000; i <= 4000; i++) { const t = i / 200, X = -b * t - a * c / (h * h), Y = a * t - b * c / (h * h); best = Math.min(best, Math.hypot(X - x0, Y - y0)); } return Math.abs(best - d) < 0.01; }, sim: { id: 'circle', p: { cx: x0, cy: y0, r: d, line: [a, b, c] } } };
    },
  });
  gen({
    id: 'c2.geo.circle', unit: 'c2-geo', title: '원과 직선: 현의 길이, 접선의 길이', levels: [2, 3], short: true,
    make(r, L) {
      const cx = r.int(-3, 4), cy = r.int(-3, 4); const eq = R2 => `${cx ? `(x${T.sg(-cx)})^2` : 'x^2'}+${cy ? `(y${T.sg(-cy)})^2` : 'y^2'}=${R2}`;
      if (L === 2) { const [a, b0, h] = r.pick(PY.slice(0, 6)), b = b0 * r.sign(), d = r.int(1, 4), hc = r.int(1, 5), R2 = d * d + hc * hc, c = r.sign() * d * h - a * cx - b * cy, v = 2 * hc; return { stem: s`직선 $${lineT(a, b, c)}$이 원 $${eq(R2)}$와 만나는 두 점을 A, B라 할 때,`, ask: s`선분 $\mathrm{AB}$의 길이`, short: v, choices: num(r, v, [hc, 2 * d, v + 1, v + 2, v - 2], { min: 1 }), hints: ['원의 중심과 직선 사이의 거리를 구하세요.', '중심에서 현에 내린 수선은 현을 이등분해요. 직각삼각형을 그리세요.'], solution: [s`중심 $(${cx},\ ${cy})$와 직선 사이의 거리는 $\frac{|${a * cx + b * cy + c}|}{${h}}=${d}$입니다.`, s`$\overline{\mathrm{AB}}=2\sqrt{${R2}-${d * d}}=${v}$입니다.`], check: () => { const f = t => { const X = cx + Math.sqrt(R2) * Math.cos(t), Y = cy + Math.sqrt(R2) * Math.sin(t); return a * X + b * Y + c; }; const z = zeros(f, 0.0001, 2 * Math.PI + 0.0001, 4000); if (z.length !== 2) return false; const pt = z.map(t => [Math.sqrt(R2) * Math.cos(t), Math.sqrt(R2) * Math.sin(t)]); return near(Math.hypot(pt[0][0] - pt[1][0], pt[0][1] - pt[1][1]), v, 1e-5); }, sim: { id: 'circle', p: { cx, cy, r: Math.sqrt(R2), line: [a, b, c] } } }; }
      const R = r.int(2, 6), t = r.int(2, 9), D2 = R * R + t * t; const pts = []; for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) if (i * i + j * j === D2) pts.push([i, j]); if (!pts.length) return null; const [i, j] = r.pick(pts), X = cx + i, Y = cy + j, area = R * t;
      return { stem: s`점 $\mathrm{P}(${X},\ ${Y})$에서 원 $${eq(R * R)}$에 그은 두 접선의 접점을 A, B라 하고, 원의 중심을 C라 할 때, 사각형 $\mathrm{PACB}$의`, ask: '넓이', short: area, choices: num(r, area, [2 * area, area / 2, t * t, area + R, area - R].filter(Number.isInteger), { min: 1 }), hints: ['접선과 반지름은 접점에서 수직이에요.', s`$\overline{\mathrm{PC}}$를 구하면 피타고라스 정리로 접선의 길이가 나와요.`], solution: [s`$\overline{\mathrm{PC}}=\sqrt{${i * i}+${j * j}}=\sqrt{${D2}}$이고 반지름은 $${R}$이므로 접선의 길이는 $\sqrt{${D2}-${R * R}}=${t}$입니다.`, s`합동인 두 직각삼각형의 넓이의 합이므로 $2\times\frac12\times${R}\times${t}=${area}$입니다.`], check: () => { const th = Math.acos(R / Math.sqrt(D2)), ph = Math.atan2(j, i); const A = [R * Math.cos(ph + th), R * Math.sin(ph + th)], B = [R * Math.cos(ph - th), R * Math.sin(ph - th)]; const poly = [[i, j], A, [0, 0], B]; let S = 0; poly.forEach((p, k) => { const w = poly[(k + 1) % 4]; S += p[0] * w[1] - p[1] * w[0]; }); return near(Math.abs(S) / 2, area, 1e-6); } };
    },
  });
  gen({
    id: 'c2.geo.tangent', unit: 'c2-geo', title: '원의 접선의 방정식', levels: [2], short: true,
    make(r) {
      const [a, b] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3], [1, 4], [2, 2]]), x = a * r.sign(), y = b * r.sign(), R2 = a * a + b * b, k = r.nz(-3, 3) * b; const v = q(R2 - x * (x + k * 0 + b * r.nz(-2, 2)), y); const X = r.nz(-6, 6), Y = q(R2 - x * X, y); if (!Y.isInt) return null;
      return { stem: s`원 $x^2+y^2=${R2}$ 위의 점 $(${x},\ ${y})$에서의 접선이 점 $(${X},\ a)$를 지날 때,`, ask: '$a$의 값', short: Y.n, choices: num(r, Y.n, [-Y.n, Y.n + x, Y.n - y, Y.n + 2]), hints: [s`원 위의 점 $(x_1,\ y_1)$에서의 접선은 $x_1x+y_1y=r^2$이에요.`, s`$${T.co(x)}x${T.sgt(y, 'y')}=${R2}$에 $x=${X}$를 넣으세요.`], solution: [s`접선의 방정식은 $${T.co(x)}x${T.sgt(y, 'y')}=${R2}$입니다.`, s`$(${X},\ a)$를 넣으면 $${x * X}${T.sgt(y, 'a')}=${R2}$이므로 $a=${Y.t}$입니다.`], check: () => near((X - x) * x + (Y.v - y) * y, 0), sim: { id: 'circle', p: { cx: 0, cy: 0, r: Math.sqrt(R2), line: [x, y, -R2] } } };
    },
  });
  gen({
    id: 'c2.geo.move', unit: 'c2-geo', title: '평행이동과 대칭이동', levels: [1, 2], short: true,
    make(r, L) {
      if (L === 1) { const a = r.nz(-4, 4), b = r.nz(-5, 5), l = P.of(r.nz(-3, 3), r.int(-4, 4)), w = l.shift(-a).add(b), v = w.c[0].n; return { stem: s`직선 $y=${l.tex()}$을 $x$축의 방향으로 $${a}$만큼, $y$축의 방향으로 $${b}$만큼 평행이동한 직선의`, ask: '$y$절편', short: v, choices: num(r, v, [l.shift(a).add(b).c[0].n, l.shift(-a).add(-b).c[0].n, l.c[0].n + b, v + 1]), hints: [s`$x$ 대신 $x${T.sg(-a)}$, $y$ 대신 $y${T.sg(-b)}$를 넣으세요.`, '부호가 반대로 들어가는 이유: 옮긴 뒤의 점을 원래 자리로 되돌려 넣는 거예요.'], solution: [s`$y${T.sg(-b)}=${T.co(l.c[1])}(x${T.sg(-a)})${T.sg(l.c[0])}$이므로 $y=${w.tex()}$입니다.`, s`$y$절편은 $${v}$입니다.`], check: () => range(-3, 3).every(x => near(l.f(x) + b, w.f(x + a))) }; }
      const p0 = r.nz(-4, 4), q0 = r.nz(-4, 4), R = r.int(1, 5), kind = r.pick(['x축', 'y축', '원점', '직선 $y=x$']), a = r.nz(-4, 4), b = r.nz(-4, 4); let c = { x축: [p0, -q0], y축: [-p0, q0], 원점: [-p0, -q0], '직선 $y=x$': [q0, p0] }[kind]; c = [c[0] + a, c[1] + b]; const v = c[0] * 1 + c[1] + R * R; const base = P.of(1, 0); const gen2 = `x^2+y^2${T.sgt(-2 * p0, 'x')}${T.sgt(-2 * q0, 'y')}${T.sg(p0 * p0 + q0 * q0 - R * R)}=0`; const kn = kind.endsWith('축') ? `$${kind[0]}$축` : kind;
      return { stem: s`원 $${gen2}$을 ${kn}에 대하여 대칭이동한 후, $x$축의 방향으로 $${a}$만큼, $y$축의 방향으로 $${b}$만큼 평행이동한 원의 중심의 좌표가 $(m,\ n)$, 반지름의 길이가 $r$일 때,`, ask: '$m+n+r^2$의 값', short: v, choices: num(r, v, [p0 + q0 + a + b + R * R, c[0] + c[1] + R, v - 2 * b, v + 2]), hints: ['원의 이동은 중심만 따라가면 돼요. 반지름은 변하지 않아요.', '일반형을 표준형으로 바꿔 중심부터 찾으세요.'], solution: [s`표준형은 $(x${T.sg(-p0)})^2+(y${T.sg(-q0)})^2=${R * R}$이므로 중심은 $(${p0},\ ${q0})$입니다.`, s`대칭이동하면 $(${c[0] - a},\ ${c[1] - b})$, 평행이동하면 $(${c[0]},\ ${c[1]})$입니다.`, s`$m+n+r^2=${c[0]}${T.sg(c[1])}+${R * R}=${v}$입니다.`], check: () => { const f = t => [p0 + R * Math.cos(t), q0 + R * Math.sin(t)]; const mv = ([x, y]) => { const z = { x축: [x, -y], y축: [-x, y], 원점: [-x, -y] }[kind] || [y, x]; return [z[0] + a, z[1] + b]; }; const ps = [0, 1, 2, 3, 4, 5].map(i => mv(f(i))); return ps.every(([x, y]) => near((x - c[0]) ** 2 + (y - c[1]) ** 2, R * R)); } };
    },
  });

  /* ═════ 공통수학2 · 집합과 명제 ═════ */
  gen({
    id: 'c2.set.subset', unit: 'c2-set', title: '조건을 만족시키는 부분집합의 개수', levels: [1, 2], short: true,
    make(r, L) {
      const n = r.int(6, 8), U = range(1, n), a = r.int(1, 2), A = r.sample(U, a).sort((x, y) => x - y), rest = U.filter(x => !A.includes(x)), B = r.sample(rest, 2).sort((x, y) => x - y); const subs = range(0, 2 ** n - 1).map(m => U.filter((_, i) => m >> i & 1)); const st = x => `\\{${x.join(',\\ ')}\\}`;
      if (L === 1) { const v = 2 ** (n - a); return { stem: s`전체집합 $U=${st(U)}$의 부분집합 $X$ 중에서 $${st(A)}\subset X$를 만족시키는`, ask: '집합 $X$의 개수', short: v, choices: num(r, v, [v / 2, v * 2, 2 ** n - 2 ** a, v - 1], { min: 1, step: 4 }), hints: ['반드시 들어가는 원소는 이미 정해졌어요.', '남은 원소마다 넣거나 빼는 두 가지씩이에요.'], solution: [s`$${st(A)}$의 원소는 반드시 포함되고 나머지 $${n - a}$개는 자유입니다.`, s`$2^{${n - a}}=${v}$입니다.`], check: () => subs.filter(X => A.every(x => X.includes(x))).length === v }; }
      const v = 2 ** (n - a) - 2 ** (n - a - 2); return { stem: s`전체집합 $U=${st(U)}$의 두 부분집합 $A=${st(A)}$, $B=${st(B)}$에 대하여 $A\cup X=X$, $B\cap X\ne\varnothing$을 만족시키는 $U$의 부분집합`, ask: '$X$의 개수', short: v, choices: num(r, v, [2 ** (n - a), 2 ** (n - a - 1), 2 ** (n - a - 2), v + 4, v - 4], { min: 1, step: 4 }), hints: [s`$A\cup X=X$는 $A\subset X$라는 뜻이에요.`, s`$B\cap X\ne\varnothing$은 여사건 $B\cap X=\varnothing$을 빼는 게 편해요.`], solution: [s`$A\subset X$인 집합은 $2^{${n - a}}=${2 ** (n - a)}$개입니다.`, s`그중 $B$의 원소를 하나도 갖지 않는 것은 $2^{${n - a - 2}}=${2 ** (n - a - 2)}$개입니다.`, s`$${2 ** (n - a)}-${2 ** (n - a - 2)}=${v}$입니다.`], check: () => subs.filter(X => A.every(x => X.includes(x)) && B.some(x => X.includes(x))).length === v };
    },
  });
  gen({
    id: 'c2.set.count', unit: 'c2-set', title: '유한집합의 원소의 개수', levels: [1], short: true,
    make(r) {
      const ab = r.int(3, 12), a = r.int(4, 15), b = r.int(4, 15), o = r.int(3, 10), n = ab + a + b + o; return { stem: s`어느 학급 학생 $${n}$명을 조사하였더니 물리 영상을 본 학생이 $${a + ab}$명, 화학 영상을 본 학생이 $${b + ab}$명, 두 영상을 모두 보지 않은 학생이 $${o}$명이었다. 두 영상을 모두 본`, ask: '학생의 수', short: ab, choices: num(r, ab, [n - o - a - ab, ab + o, a, ab + 2, ab - 2], { min: 0 }), hints: ['적어도 하나를 본 학생 수를 먼저 구하세요.', s`$n(A\cup B)=n(A)+n(B)-n(A\cap B)$`], solution: [s`적어도 하나를 본 학생은 $${n}-${o}=${n - o}$명입니다.`, s`$${n - o}=${a + ab}+${b + ab}-n(A\cap B)$이므로 $n(A\cap B)=${ab}$입니다.`], check: () => { let c = 0; for (let i = 0; i < n; i++) { const inA = i < a + ab, inB = i >= a && i < a + ab + b; if (inA && inB) c++; } return c === ab; } };
    },
  });
  gen({
    id: 'c2.set.cond', unit: 'c2-set', title: '충분조건과 필요조건', levels: [2, 3], short: true,
    make(r, L) {
      const lo = r.int(-6, 0), hi = lo + r.int(8, 15), w = r.int(1, 3); if (L === 2) { const ok = range(-60, 60).filter(a => a - w >= lo && a + w <= hi), v = ok.length; return { stem: s`실수 $x$에 대한 두 조건 $$p:\ |x-a|\le ${w},\qquad q:\ ${lo}\le x\le ${hi}$$에 대하여 $p$가 $q$이기 위한 충분조건이 되도록 하는 정수`, ask: '$a$의 개수', short: v, choices: num(r, v, [v + 1, v - 1, v + 2 * w, hi - lo + 1]), hints: [s`충분조건은 $P\subset Q$라는 뜻이에요.`, s`$P$는 $a-${w}\le x\le a+${w}$예요. 이 구간이 통째로 $Q$ 안에 들어가야 해요.`], solution: [s`$P=\{x\mid a-${w}\le x\le a+${w}\}$가 $Q$에 포함되어야 합니다.`, s`$a-${w}\ge ${lo}$, $a+${w}\le ${hi}$에서 $${lo + w}\le a\le ${hi - w}$입니다.`, s`정수 $a$는 $${v}$개입니다.`], check: () => hi - w - (lo + w) + 1 === v }; }
      const k = r.int(2, 6), a0 = r.int(3, 9), inP = (x, a) => (x - a) * (x + k) <= 0, inQ = x => x < a0; const v0 = range(-k + 1, a0 - 1); const ok = range(1, 80).filter(a => range(-600, 600).every(i => { const x = i / 10; return !inP(x, a) || inQ(x); })), v = ok.length; if (!v) return null;
      return { stem: s`실수 $x$에 대한 두 조건 $$p:\ x^2-(a-${k})x-${k}a\le 0,\qquad q:\ x<${a0}$$에 대하여 $q$가 $p$이기 위한 필요조건이 되도록 하는 자연수`, ask: '$a$의 개수', short: v, choices: num(r, v, [v + 1, v - 1, a0 + k, a0 + k - 1]), hints: ['$q$가 $p$이기 위한 필요조건이면 $p\\Rightarrow q$예요.', s`$x^2-(a-${k})x-${k}a=(x-a)(x+${k})$`], solution: [s`$(x-a)(x+${k})\le0$이고 $a>0$이므로 $P=\{x\mid -${k}\le x\le a\}$입니다.`, s`$P\subset Q$이려면 $a<${a0}$이어야 합니다. ($a=${a0}$이면 $x=${a0}$이 $Q$에 들지 않습니다.)`, s`자연수 $a$는 $${v}$개입니다.`], check: () => v === a0 - 1 };
    },
  });
  gen({
    id: 'c2.set.amgm', unit: 'c2-set', title: '산술평균과 기하평균의 관계', levels: [2], short: true,
    make(r) {
      const m = r.int(1, 5), a = r.int(1, 4), h = r.int(0, 4), b = a * m * m, c = r.int(0, 5), v = 2 * a * m + a * h + c; // a(x+h) + b/(x+h) 꼴: x>-h 에서 최소 2am, ax = a(x+h)-ah
      const lin = `${T.co(a)}x`, den = h ? `x+${h}` : 'x'; const min = h ? 2 * a * m - a * h + c : 2 * a * m + c; if (min <= 0) return null;
      return { stem: s`$x>${h ? -h : 0}$일 때, $${lin}+\dfrac{${b}}{${den}}${T.sg(c)}$의`, ask: '최솟값', short: min, choices: num(r, min, [min + a * h, 2 * b + c, min + 2, a * b + c, min - 1], { min: 0 }), hints: ['두 양수의 곱이 일정하면 합의 최솟값을 구할 수 있어요.', h ? s`$${lin}=${T.co(a)}(x+${h})-${a * h}$로 바꿔 분모와 같은 모양을 만드세요.` : s`$${lin}\times\frac{${b}}{x}=${a * b}$로 일정해요.`], solution: [h ? s`$${lin}+\frac{${b}}{${den}}${T.sg(c)}=${T.co(a)}(x+${h})+\frac{${b}}{x+${h}}${T.sg(c - a * h)}$입니다.` : s`$${lin}>0$, $\frac{${b}}{x}>0$입니다.`, s`산술평균과 기하평균의 관계에서 앞의 두 항의 합은 $2\sqrt{${a * b}}=${2 * a * m}$ 이상입니다.`, s`등호는 $x=${m - h}$일 때 성립하고 최솟값은 $${min}$입니다.`], check: () => { let best = 1e9; for (let i = 1; i <= 40000; i++) { const x = -h + i / 1000; best = Math.min(best, a * x + b / (x + h) + c); } return near(best, min, 1e-4); }, sim: { id: 'fn', p: { f: [`${a}*x+${b}/(x+${h})+${c}`], x: [-h - 1, m + 6], y: [-2, min * 2 + 4] } } };
    },
  });

  /* ═════ 공통수학2 · 함수와 그래프 ═════ */
  gen({
    id: 'c2.fn.comp', unit: 'c2-fn', title: '합성함수와 역함수', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.nz(-3, 4), b = r.int(-6, 7), f = P.of(a, b), g = P.of(1, r.int(-3, 3), r.int(-4, 4)), k = r.int(-3, 4);
      if (L === 1) { const v = f.at(g.at(k)).n; return { stem: s`두 함수 $f(x)=${f.tex()}$, $g(x)=${g.tex()}$에 대하여`, ask: s`$(f\circ g)(${k})$의 값`, short: v, choices: num(r, v, [g.at(f.at(k)).n, f.at(k).n * g.at(k).n, v + a, v - a]), hints: [s`$(f\circ g)(${k})=f(g(${k}))$, 안쪽부터예요.`, s`$g(${k})=${g.at(k).t}$`], solution: [s`$g(${k})=${g.at(k).t}$이므로 $f(${g.at(k).t})=${v}$입니다.`], check: () => near(a * g.f(k) + b, v) }; }
      const y = f.at(k).n, m = r.int(-2, 3), gy = g.at(m); const target = gy; const inv = q(target).sub(b).div(a); if (!inv.isInt || Math.abs(a) === 1 && r.bool()) return null; const v = inv.n; return { stem: s`두 함수 $f(x)=${f.tex()}$, $g(x)=${g.tex()}$에 대하여`, ask: s`$(f^{-1}\circ g)(${m})$의 값`, short: v, choices: num(r, v, [f.at(target).n, -v, v + a, v + 1]), hints: [s`$g(${m})$을 먼저 구하세요.`, s`$f^{-1}(${gy.t})=t$이면 $f(t)=${gy.t}$예요. 역함수의 식을 구하지 않아도 돼요.`], solution: [s`$g(${m})=${gy.t}$입니다.`, s`$f^{-1}(${gy.t})=t$라 하면 $${f.tex('t')}=${gy.t}$이므로 $t=${v}$입니다.`], check: () => near(f.f(v), g.f(m)) };
    },
  });
  gen({
    id: 'c2.fn.rational', unit: 'c2-fn', title: '유리함수의 그래프', levels: [1, 2], short: true,
    make(r, L) {
      const p = r.nz(-4, 5), k = r.nz(-6, 7), c = r.nz(-5, 5), b = k - p * c, y0 = p; // y = k/(x-c)+p = (px + k - pc)/(x-c)
      if (b === 0) return null; const top = P.of(p, b).tex(), bot = P.of(1, -c).tex();
      if (L === 1) { const v = c + p; return { stem: s`함수 $y=\dfrac{${top}}{${bot}}$의 그래프의 점근선의 방정식이 $x=a$, $y=b$일 때,`, ask: '$a+b$의 값', short: v, choices: num(r, v, [-c + p, c + k, c - p, v + 1]), hints: ['분모가 0이 되는 $x$가 세로 점근선이에요.', '가로 점근선은 $x$의 계수의 비예요.'], solution: [s`$\frac{${top}}{${bot}}=\frac{${k}}{${bot}}${T.sg(p)}$입니다.`, s`점근선은 $x=${c}$, $y=${p}$이므로 $a+b=${v}$입니다.`], check: () => near((p * 1e7 + b) / (1e7 - c), p, 1e-4) && c - c === 0, sim: { id: 'fn', p: { f: [`(${p}*x+${b})/(x-${c})`.replace('--', '+')] } } }; }
      const lo = c + r.int(1, 2), hi = lo + r.int(1, 5), f = x => q(k, x - c).add(p), A = f(lo), B = f(hi); if (!A.isInt || !B.isInt) return null; const v = A.n + B.n; return { stem: s`$${lo}\le x\le ${hi}$에서 함수 $y=\dfrac{${top}}{${bot}}$의 최댓값과 최솟값의`, ask: '합', short: v, choices: num(r, v, [Math.abs(A.n - B.n), v + p, v - p, v + 1]), hints: [s`$y=\frac{${k}}{${bot}}${T.sg(p)}$ 꼴로 바꾸세요.`, '이 구간은 세로 점근선의 한쪽에만 있으니 계속 증가하거나 계속 감소해요.'], solution: [s`$y=\frac{${k}}{${bot}}${T.sg(p)}$는 $x>${c}$에서 ${k > 0 ? '감소' : '증가'}합니다.`, s`$x=${lo}$일 때 $${A.t}$, $x=${hi}$일 때 $${B.t}$이므로 합은 $${v}$입니다.`], check: () => { let M = -1e9, m = 1e9; for (let i = 0; i <= 2000; i++) { const x = lo + (hi - lo) * i / 2000, y = (p * x + b) / (x - c); M = Math.max(M, y); m = Math.min(m, y); } return near(M + m, v, 1e-6); } };
    },
  });
  gen({
    id: 'c2.fn.irrational', unit: 'c2-fn', title: '무리함수의 그래프', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.pick([1, 2, 3, -1, -2, -3]), u = r.int(0, 3), w = r.int(u + 1, 5), c = r.int(-4, 5), sg = L === 1 ? 1 : r.sign(); const lo0 = r.int(-4, 3); // a x + b 가 lo에서 u², hi에서 w² (a>0)
      const diff = (w * w - u * u); if (diff % Math.abs(a)) return null; const len = diff / Math.abs(a), lo = lo0, hi = lo + len, b = a > 0 ? u * u - a * lo : w * w - a * lo; const ya = Math.sqrt(a * lo + b), yb = Math.sqrt(a * hi + b), v = sg * (ya + yb) + 2 * c; const inside = P.of(a, b).tex();
      return { stem: s`$${lo}\le x\le ${hi}$에서 함수 $y=${sg < 0 ? '-' : ''}\sqrt{${inside}}${T.sg(c)}$의 최댓값과 최솟값의`, ask: '합', short: v, choices: num(r, v, [v - c, Math.abs(yb - ya), v + 1, v - 2 * c]), hints: ['무리함수는 정의역에서 계속 증가하거나 계속 감소해요.', '양 끝의 함숫값만 구하면 돼요.'], solution: [s`$x=${lo}$일 때 $y=${sg * ya + c}$, $x=${hi}$일 때 $y=${sg * yb + c}$입니다.`, s`한쪽 방향으로만 변하므로 이 두 값이 최댓값과 최솟값이고, 합은 $${v}$입니다.`], check: () => { let M = -1e9, m = 1e9; for (let i = 0; i <= 3000; i++) { const x = lo + (hi - lo) * i / 3000, y = sg * Math.sqrt(Math.max(0, a * x + b)) + c; M = Math.max(M, y); m = Math.min(m, y); } return near(M + m, v, 1e-6); }, sim: { id: 'fn', p: { f: [`${sg < 0 ? '-' : ''}sqrt(${a}*x+${b})+${c}`] } } };
    },
  });
  gen({
    id: 'c2.fn.inverse', unit: 'c2-fn', title: '역함수의 성질', levels: [2], short: true,
    make(r) {
      const a = r.nz(-4, 5), b = r.nz(-7, 8), x1 = r.int(-3, 4), x2 = r.not(-3, 5, x1), f = P.of(a, b), y1 = f.at(x1).n, y2 = f.at(x2).n, k = r.not(-3, 5, x1, x2), v = f.at(k).n; if (Math.abs(a) === 1) return null;
      return { stem: s`일차함수 $f(x)=ax+b$에 대하여 $f(${x1})=${y1}$, $f^{-1}(${y2})=${x2}$일 때,`, ask: s`$f(${k})$의 값`, tail: '(단, $a$, $b$는 상수이다.)', short: v, choices: num(r, v, [v + a, v - a, -v, a + b]), hints: [s`$f^{-1}(${y2})=${x2}$는 $f(${x2})=${y2}$와 같은 말이에요.`, '두 점을 지나는 일차함수를 구하세요.'], solution: [s`$f(${x1})=${y1}$, $f(${x2})=${y2}$입니다.`, s`기울기는 $a=\frac{${y2}-${T.par(y1)}}{${x2}-${T.par(x1)}}=${a}$, $b=${b}$입니다.`, s`$f(${k})=${v}$입니다.`], check: () => near(y1 + (y2 - y1) / (x2 - x1) * (k - x1), v) };
    },
  });
}
