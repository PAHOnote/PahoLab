// 전기와 반도체 시뮬레이터. 계산은 mna.js(회로) dev.js(소자·웨이퍼·노광) logic-lib.js(논리) 에, 화면은 나머지 파일에 있습니다
import circuit from './circuit.js'; import analog from './analog.js'; import semi from './semi.js'; import digital from './digital.js'; import chip from './chip.js';
export default function (lab) { circuit(lab); analog(lab); semi(lab); digital(lab); chip(lab); }
