// 대학 물리 시뮬레이터. 계산은 phys.js, 화면은 first.js(던지기·충돌·열기관) mech.js(역학) wave.js(파동·열·전자기) modern.js(현대물리)
import first from './first.js'; import mech from './mech.js'; import wave from './wave.js'; import modern from './modern.js';
export default function (lab) { first(lab); mech(lab); wave(lab); modern(lab); }
