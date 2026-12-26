// 본보기 모듈. 이름이 _ 로 시작하는 폴더는 불러오지 않습니다. 새 기능을 만들 때 이 폴더를 복사해 이름을 바꾸세요.
export default function (lab) {
  const { gen, sim, page, num, F, s, kit } = lab, { h } = lab.ui || {};

  // 1) 문제 유형: 숫자를 바꿔 가며 끝없이 만들어집니다
  gen({
    id: 'ex.arith.sum', unit: 'al-seq', title: '등차수열의 합 (본보기)', levels: [1, 2], short: true,
    make(r, L) {
      const a = r.int(1, 9), d = r.nz(-3, 5), n = r.int(5, L === 1 ? 8 : 15), S = n * (2 * a + (n - 1) * d) / 2;
      if (S < 0 || S > 999) return null; // 조건에 안 맞으면 null → 숫자를 바꿔 다시 부릅니다
      return {
        stem: s`첫째항이 $${a}$이고 공차가 $${d}$인 등차수열의`, ask: s`첫째항부터 제$${n}$항까지의 합`, // ask 뒤에 '은?' 이나 '을 구하시오.' 가 저절로 붙습니다
        short: S, choices: num(r, S, [n * (a + (n - 1) * d), S + n * d, S - d, n * (2 * a + n * d) / 2]), // 흔한 실수로 나오는 값을 오답으로
        hints: [s`마지막 항은 $${a}+(${n}-1)\times(${d})$예요.`, '첫째항과 마지막 항의 평균에 항의 수를 곱하세요.'],
        solution: [s`제$${n}$항은 $${a + (n - 1) * d}$입니다.`, s`$\frac{${n}(${a}+${a + (n - 1) * d >= 0 ? a + (n - 1) * d : `(${a + (n - 1) * d})`})}{2}=${S}$입니다.`],
        check: () => { let t = 0, x = a; for (let i = 0; i < n; i++) { t += x; x += d; } return t === S; }, // 풀이와 다른 방법으로 검산
        sim: { id: 'seq', p: { type: 'arith', a, d } },
      };
    },
  });

  // 2) 시뮬레이터
  sim({
    id: 'ex-line', group: '본보기', title: '직선의 기울기', desc: '기울기와 절편을 바꿔 봐요.', units: ['c2-geo'],
    mount(c) {
      const M = c.slider('기울기 $m$', -5, 5, 0.1, c.p.m ?? 1, () => P.draw()), B = c.slider('$y$절편 $n$', -5, 5, 0.5, c.p.n ?? 0, () => P.draw()); const out = c.outs('값', [['x', '$x$절편']]);
      const P = c.plane({ x: [-6, 6], y: [-6, 6], equal: true, xl: 'x', yl: 'y', handles: () => [{ x: 0, y: B.v, col: 's2', set: (x, y) => { B.v = Math.max(-5, Math.min(5, Math.round(y * 2) / 2)); } }] }, p => { p.fn(x => M.v * x + B.v, { c: 's1' }); out.set({ x: M.v ? kit.fmt(-B.v / M.v) : '없음' }); });
      c.tasks([['기울기를 음수로 바꾸면 직선은 어느 쪽으로 기울까요?', '오른쪽으로 갈수록 내려가요.']]);
    },
  });

  // 3) 새 화면: 왼쪽 메뉴에 이름이 생깁니다
  page({ id: 'ex-page', name: '본보기 화면', mount: async app => { const saved = JSON.parse((await host.read('ex-page.json')) || '{"n":0}'); const b = h('button', { class: 'btn pri', onclick: async () => { saved.n++; b.textContent = `${saved.n}번 눌렀어요`; await host.write('ex-page.json', JSON.stringify(saved)); } }, `${saved.n}번 눌렀어요`); return { el: h('div', { class: 'page' }, h('header', h('h1', '본보기 화면')), b) }; } });
}
