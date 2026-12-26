// 통합사회 시뮬레이터의 계산 확인: 기후 구분, 생명표와 인구, 지니 계수, 무역
import C from '../../modules/sim-soc/cities.js'; import * as M from '../../modules/sim-soc/model.js';
let n = 0, bad = 0; const ok = (t, v) => { n++; if (!v) { bad++; console.log('✗', t); } }, near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
// 널리 알려진 쾨펜 기후 구분과 비교
const K = { 서울: 'cw', 도쿄: 'cfa', 베이징: 'dw', 싱가포르: 'af', 방콕: 'aw', 콜카타: 'aw', 홍콩: 'cw', 울란바토르: 'bs', 이르쿠츠크: 'dw', 모스크바: 'df', 리야드: 'bw', 카이로: 'bw', 나이로비: 'h', 키상가니: 'af', 케이프타운: 'cs', 로마: 'cs', 런던: 'cfb', 레이캬비크: 'cfb', 뉴욕: 'cfa', 샌프란시스코: 'cs', 위니펙: 'df', 우트키아비크: 'et', 키토: 'h', 마나우스: 'af', 부에노스아이레스: 'cfa', 시드니: 'cfa', 앨리스스프링스: 'bw', 다윈: 'aw', 오클랜드: 'cfb' };
for (const c of C) { ok(`${c.n} 기후 ${M.climate(c).k}`, M.climate(c).k === K[c.n]); ok(`${c.n} 자료 12달`, c.t.length === 12 && c.p.length === 12 && c.life && Math.abs(c.lat) < 90); ok(`${c.n} 여름`, Math.abs(c.lat) < 14 || (c.t[6] > c.t[0]) === c.lat > 0); } ok('도시 수', C.length === Object.keys(K).length);
// 생명표
for (const e of [45, 55, 65, 75, 85, 92]) { const l = M.survival(e); ok(`기대 수명 ${e}`, near(M.lifeExp(l), e, 1e-4)); ok('생존 곡선 감소', l.every((v, i) => !i || v <= l[i - 1])); const { L, S } = M.ratios(l); ok('생존 인년의 합 = 기대 수명', near(L.reduce((a, b) => a + b), M.lifeExp(l), 1e-9)); ok('이행 비율', S.every(x => x > 0 && x <= 1)); }
// 인구: 대체 출산율에서 오래 두면 거의 일정, 출산율 0 이면 줄기만 함, 이동이 없고 수명이 같을 때 묶음이 한 칸씩 이동
const long = (tfr, life, k = 'bell') => { let P = M.start(k), q; for (let i = 0; i < 120; i++) { q = M.stats(P).T; P = M.step(P, { tfr, life, mig: 0 }); } return M.stats(P).T / q; };
const F80 = M.ratios(M.survival(82.5)), W = [0.04, 0.17, 0.29, 0.28, 0.16, 0.05, 0.01], repl = (1 + M.SRB) / W.reduce((a, w, i) => a + w * F80.L[i + 3] / 5, 0); ok(`대체 출산율 ${repl.toFixed(3)}`, repl > 2.05 && repl < 2.15); ok('대체 출산율이면 인구 일정', near(long(repl, 80), 1, 2e-3)); ok('그보다 높으면 증가', long(2.6, 80) > 1.02); ok('낮으면 감소', long(1.2, 80) < 0.93);
for (const k of ['young', 'bell', 'old']) { const P = M.start(k), s = M.stats(P); ok('5,000만 명', near(s.T, 50000)); ok('비율의 합', near(s.y + s.w + s.o, 100)); ok('총부양비 = 유소년 + 노년', near(s.dep, s.ydep + s.odep)); const Q = M.step(P, { tfr: 0.0001, life: 80, mig: 0 }), r = M.ratios(M.survival(82.5)).S; ok('여자 묶음 이동', near(Q.f[5], P.f[4] * r[4])); ok('아이를 낳지 않으면 줄어듦', M.stats(Q).T < s.T); const R = M.step(P, { tfr: 2, life: 80, mig: 10 }), R0 = M.step(P, { tfr: 2, life: 80, mig: 0 }); ok('순이동', near(M.stats(R).T - M.stats(R0).T, 50000 * 0.05, 1e-3)); }
ok('처음 모습의 순서', M.stats(M.start('young')).med < M.stats(M.start('bell')).med && M.stats(M.start('bell')).med < M.stats(M.start('old')).med);
// 지니 계수: 두 사람 사이 차이의 평균으로 다시 계산
const G2 = s => { let d = 0; for (const a of s) for (const b of s) d += Math.abs(a - b); return d / (2 * s.length ** 2 * (100 / s.length)); };
for (const s of [[20, 20, 20, 20, 20], [5, 10, 15, 23, 47], [2, 5, 9, 18, 66], [0, 0, 0, 0, 100]]) { ok('지니 ' + s, near(M.gini(s), G2(s), 1e-9)); for (const t of [0.1, 0.37]) { const z = M.tax(s, t); ok('세금 뒤 합 100', near(M.sum(z), 100)); ok('지니는 (1 - 세율)배', near(M.gini(z), (1 - t) * M.gini(s), 1e-9)); } }
// 비교 우위: 특화한 세계의 생산이 반반일 때보다 많을 수 있는지 직접 찾기
for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) for (const [c, d] of [[3, 5], [10, 5], [2, 2], [7, 12]]) { const T = M.trade({ a, b, c, d }), base = [0, 1].map(k => M.make(T, 0, 0.5)[k] + M.make(T, 1, 0.5)[k]); let better = false; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const p = M.make(T, 0, i / 40), q = M.make(T, 1, j / 40); if (p[0] + q[0] >= base[0] - 1e-9 && p[1] + q[1] > base[1] + 1e-6) better = true; } ok(`무역의 이익 ${[a, b, c, d]}`, better === (T.xi >= 0)); if (T.xi >= 0) ok('비교 우위', T.xi === (a * d < b * c ? 0 : 1)); }
console.log(`통합사회 계산 ${n}개 확인, 오류 ${bad}`); process.exit(bad ? 1 : 0);
