// 전자기 시뮬레이터. 계산은 calc.js, 그리기 도구는 sim-part/ui.js 에 있습니다
import stat from './static.js'; import wave from './wave.js'; import edge from './edge.js'; import radiate from './radiate.js'; import abohm from './abohm.js';
export default function (lab) { for (const f of [stat, wave, edge, radiate, abohm]) f(lab); }
