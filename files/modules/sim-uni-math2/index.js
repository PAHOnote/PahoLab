// 편미분방정식, 카오스와 프랙탈, 군론 시뮬레이터. 계산은 calc.js 에, 화면은 나머지 파일에 있습니다
import pde from './pde.js'; import chaos from './chaos.js'; import group from './group.js';
export default function (lab) { pde(lab); chaos(lab); group(lab); }
