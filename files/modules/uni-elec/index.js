// 전기와 반도체: 문제는 묶음별 파일에, 개념 노트는 notes.js 에 있습니다
import circuit from './circuit.js'; import semi from './semi.js'; import analog from './analog.js'; import digital from './digital.js'; import chip from './chip.js'; import notes from './notes.js';
export default function (lab) { circuit(lab); semi(lab); analog(lab); digital(lab); chip(lab); notes(lab); }
