// 일반물리학: 문제는 주제별 파일에, 개념 노트는 notes.js 에 있습니다
import mech from './mech.js'; import wave from './wave.js'; import em from './em.js'; import notes from './notes.js';
export default function (lab) { mech(lab); wave(lab); em(lab); notes(lab); }
