// 더 넓은 대학 수학: 문제는 단원별 파일에, 개념 노트는 notes.js 에 있습니다
import pde from './pde.js'; import chaos from './chaos.js'; import group from './group.js'; import notes from './notes.js';
export default function (lab) { pde(lab); chaos(lab); group(lab); notes(lab); }
