// 통합사회1 문제 생성기. 자료를 읽는 보기의 참·거짓은 자료에서 계산하고, 개념을 묻는 보기는 성질표에서 고릅니다.
import tools from '../_soc/tools.js';
import view from './view.js';
import nature from './nature.js';
import culture from './culture.js';
import space from './space.js';
export default function (lab) { const K = tools(lab); view(lab, K); nature(lab, K); culture(lab, K); space(lab, K); }
