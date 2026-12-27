// 인강과 공부 시간: 배속 계산, 진도, 강의 목록 읽기, 가져오기
import * as C from '../../modules/study/calc.js'; import { parse, guess } from '../../modules/study/parse.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗', m); } };
ok(C.hm(59) === '59분' && C.hm(60) === '1시간 0분' && C.hm(845) === '14시간 5분', '시간 글'); ok(C.real(63, 2) === 32 && C.real(63, 1.5) === 42 && C.real(76, 1.5) === 51 && C.real(48, 1.5) === 32, '실제 시간 반올림');
// 들었다고 적기 → 되돌리기 → 처음과 같음
const D = C.blank(), c = { id: 'a', s: 'math', name: '가', short: '가', hue: 'blue', x: 1.5, left: [1, 2, 3].map(no => ({ no, t: '강의 ' + no, m: 30 * no })) }; D.courses.push(c); const y = C.hear(D, c, c.left[1], { d: '2026-12-27', x: 2 });
ok(c.left.map(l => l.no).join() === '1,3' && y.r === 30 && c.x === 2 && y.st === '수강완료', '들은 강의 옮기기'); const p = C.course(D, c); ok(p.n === 3 && p.total === 180 && p.heard === 60 && p.rest === 120 && p.spent === 30 && p.next.no === 1 && p.last === '2026-12-27', '진도'); C.unhear(D, y); ok(c.left.map(l => l.no).join() === '1,2,3' && !D.log.length, '되돌리면 제자리');
ok(C.merge(D, c, [{ no: 1, t: '강의 1', m: 30 }, { no: 2, t: '새 강의', m: 44 }]) === 1 && c.left.at(-1).no === 4 && c.left.length === 4, '새 강의만 붙이기');
ok(C.endBy(9093, 180, '2026-12-27') === C.plus('2026-12-27', 50), '끝나는 날'); ok(C.endBy(180, 180, '2026-12-27') === '2026-12-27' && C.endBy(0, 60, '2026-12-27') === null, '끝나는 날 끝값'); ok(C.weekStart('2026-12-27') === '2026-12-21' && C.weekStart('2026-12-21') === '2026-12-21', '한 주는 월요일부터');
ok(C.tidy({ courses: [{ name: '나', left: [{ t: '하나', m: 'x' }] }, null, {}], log: [{ d: '어제' }, { d: '2026-12-01', kind: 'self', t: '문제집', r: 40 }], goal: { math: 60, zz: 3 } }).log.length === 1 && C.tidy(null).courses.length === 0, '이상한 자료도 견딤');
// 두 번 가져와도 늘지 않음
const X = C.tidy({ courses: [{ id: 'q', s: 'math', name: '다', left: [{ no: 2, t: '둘', m: 20 }] }], log: [{ d: '2026-12-01', kind: 'lec', c: 'q', s: 'math', no: 1, t: '하나', m: 30, x: 1.5, r: 20 }] }); const E = C.blank(), a1 = C.join(E, X), a2 = C.join(E, X); ok(a1.courses === 1 && a1.left === 1 && a1.log === 1 && a2.courses + a2.left + a2.log === 0 && E.log.length === 1 && E.courses[0].left.length === 1, '두 번 가져오기 ' + JSON.stringify([a1, a2]));
// 붙여 넣기: 두 사이트의 글과 직접 쓴 글
const m1 = parse('[수학 아무개 선생님](https://www.megastudy.net/x)\n개념 강좌 - 공통수학2\n예비고3\n\n* 1\n선배 추천\n강의시간 02:17 최종 학습일  -\n미수강\n영상보기\n-\n* 2\nOT\n강의시간 09:39 최종 학습일  -\n미수강\n영상보기\n-\n* 3\nTheme 1. 평면좌표 ①\n강의시간 44:45 최종 학습일  -\n미수강\n영상보기\n6p~\n* 4\nTheme 1. 평면좌표 ②\n강의시간 1:26:05 최종 학습일  2026.12.05\n학습완료\n영상보기\n11p~');
ok(m1.name === '개념 강좌 - 공통수학2' && m1.list.length === 2 && m1.list[0].no === 1 && m1.list[0].m === 45 && m1.list[0].t === 'Theme 1. 평면좌표 ① · 6p~' && m1.list[1].m === 86 && m1.list[1].done && m1.list[1].on === '2026-12-05' && m1.skipped.length === 2, '메가스터디 글');
const m2 = parse('수강완료\n3강 1회차(11/22) | 3교시(예시문항 5번(2)~7번)\n강의시간 48분최근수강일 2026.12.03\n[HD 일반HD 고화질](https://www.mimacstudy.com/x#)\n미수강\n7강 3회차(11/28) | 1교시(예시문항 16번)\n강의시간 95분최근수강일\nHD 일반HD 고화질'); ok(m2.list.map(l => l.no).join() === '3,7' && m2.list[0].t === '1회차(11/22) 3교시 · 예시문항 5번(2)~7번' && m2.list[0].on === '2026-12-03' && !m2.list[1].done && m2.list[1].m === 95, '마이맥 글');
const m3 = parse('통합사회 개념\n1강 통합적 관점 45분\n2강 행복의 의미 1시간 12분\n38:20 아님\n3강 자연환경 38:20'); ok(m3.list.map(l => l.m).join() === '45,72,38' && guess(m3.name) === 'soc', '직접 쓴 글 ' + JSON.stringify(m3.list)); ok(!parse('아무 글\n날씨가 좋다').list.length, '강의가 없는 글');
console.log(bad ? `실패 ${bad}` : '인강 계산 확인: 모두 맞음'); process.exit(bad ? 1 : 0);
