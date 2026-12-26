// 통합사회2 문제 생성기. 계산하는 문제는 조건에서 답을 구하고 다른 방법으로 다시 확인합니다.
import tools from '../_soc/tools.js';
import right from './right.js';
import justice from './justice.js';
import market from './market.js';
import peace from './peace.js';
import future from './future.js';
export default function (lab) { const K = tools(lab); right(lab, K); justice(lab, K); market(lab, K); peace(lab, K); future(lab, K); }
