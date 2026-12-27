// 전자기학: 전위와 경계 조건(pot.js), 맥스웰 방정식(max.js), 전자기파와 편광(wave.js), 퍼텐셜과 게이지(gauge.js), 개념 노트(notes.js)
import pot from './pot.js'; import max from './max.js'; import wave from './wave.js'; import gauge from './gauge.js'; import notes from './notes.js';
export default function (lab) { pot(lab); max(lab); wave(lab); gauge(lab); notes(lab); }
