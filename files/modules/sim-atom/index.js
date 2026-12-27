// 원자 시뮬레이터. 계산은 calc.js, 원소 자료는 _uni/atoms.js, 그리기 도구는 sim-part/ui.js 에 있습니다
import radial from './radial.js'; import light from './light.js'; import ptable from './ptable.js';
export default function (lab) { for (const f of [radial, light, ptable]) f(lab); }
