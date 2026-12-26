// 양자와 입자 시뮬레이터. 계산은 calc.js, 함께 쓰는 그리기 도구는 ui.js 에 있습니다
import quant from './quant.js'; import grp from './grp.js'; import feynui from './feynui.js'; import had from './had.js'; import acc from './acc.js'; import force from './force.js';
export default function (lab) { for (const f of [quant, grp, feynui, had, acc, force]) f(lab); }
