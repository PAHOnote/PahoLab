// 원자: 수소 원자와 오비탈(hyd.js), 전자 배치와 주기율표(elem.js), 개념 노트(notes.js). 원소 자료는 _uni/atoms.js
import hyd from './hyd.js'; import elem from './elem.js'; import notes from './notes.js';
export default function (lab) { hyd(lab); elem(lab); notes(lab); }
