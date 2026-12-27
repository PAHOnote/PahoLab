// 모듈에게 건네는 lab 객체의 '계산' 부분. 화면 부분(lab.ui, lab.kit)은 app/main.js 에서 덧붙입니다.
import * as M from './math.js';
import { F, Fig, PlaneFig } from './fig.js';
import { Registry, numChoices, textChoices, bogi, makeProblem, SUBJECTS, sig } from './engine.js';

/** 다항식 → 시뮬레이터 수식 문자열 */
export const px = (p, x = 'x') => p.c.map((k, i) => [k, i]).filter(([k]) => k.n !== 0).reverse().map(([k, i], j) => {
  const a = k.abs(), body = (a.d === 1 ? `${a.n}` : `(${a.n}/${a.d})`) + (i === 0 ? '' : i === 1 ? `*${x}` : `*${x}^${i}`);
  return (k.n < 0 ? '-' : j ? '+' : '') + body;
}).join('') || '0';

export function createLab(reg = new Registry()) {
  return {
    api: 2, reg, M, SUBJECTS, sig, ...M, F, Fig, PlaneFig, px, num: numChoices, txt: textChoices, bogi, makeProblem, s: String.raw,
    gen: g => reg.gen(g), sim: x => reg.sim(x), page: x => reg.page(x), unit: u => reg.unit(u), note: n => reg.note(n), subject: s => reg.subject(s),
    /** 수능 '오늘' 화면의 할 일: f(app) → { t: 제목, d: 설명, b: 단추, on: 할 일, first?: 맨 위로 } 또는 null */
    today: f => reg.today.push(f),
    /** 기록 파일(학습기록.md)에 덧붙일 줄: f(공간) → ['## 제목', …] 또는 null */
    logs: f => reg.logs.push(f),
    /** '가져오기' 폴더의 기록 받기: take('종류', async (자료, app) => '알림 글') */
    take: (kind, f) => reg.takes.set(kind, f),
    /** 표현식 표시용: 소수점 확률 → $0.1587$ */
    prob: x => ({ v: x, t: x.toFixed(4) }),
  };
}
