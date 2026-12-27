// 붙여 넣은 강의 목록 읽기. 메가스터디와 대성마이맥의 '내 강의실' 화면을 복사한 글, 그리고 '1강 제목 45분'처럼 직접 쓴 글을 알아봅니다.
const min = t => { let m; if ((m = /(\d{1,3}):(\d{2}):(\d{2})/.exec(t))) return Math.round(+m[1] * 60 + +m[2] + m[3] / 60); if ((m = /(\d{1,3}):(\d{2})/.exec(t))) return Math.round(+m[1] + m[2] / 60); if ((m = /(?:(\d+)\s*시간)?\s*(\d+)\s*분/.exec(t))) return (+m[1] || 0) * 60 + +m[2]; if ((m = /(\d+)\s*시간/.exec(t))) return +m[1] * 60; return null; };
const date = t => { const m = /(20\d\d)[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})/.exec(t); return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : null; };
/** 본강의가 아닌 것 */
export const EXTRA = /^\s*(?:\[?\s*)?(OT|O\.T\.?|오리엔테이션|선배\s*추천|Road\s*Map|로드맵|맛보기|오프닝|개강\s*안내|교재\s*안내)(?![A-Za-z가-힣])/i;
const NOISE = /^(HD\s*일반|HD\s*고화질|일반|고화질|영상보기|강의보기|자료|교재|다운로드|\-|\*|·|\[?HD.*|북마크|질문하기|배속.*|수강평.*)$/i, STATE = /^(미수강|수강완료|수강중|학습완료|학습중|완강)$/;
const clean = t => t.replace(/!?\[([^\]]*)\]\((?:https?:)[^)]*\)/g, '$1').replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim();
/** '1회차(11/22) | 3교시(예시문항 5번(2)~7번)' → '1회차(11/22) 3교시 · 예시문항 5번(2)~7번' */
const mimac = t => { const m = /^(.*?)\s*\|\s*(\S+?교시)\s*\((.*)\)\s*$/.exec(t); return (m ? `${m[1]} ${m[2]} · ${m[3]}` : t.replace(/\s*\|\s*/g, ' · ')).trim(); };
export function parse(text) {
  const L = String(text || '').split(/\r?\n/).map(clean).filter(Boolean), out = []; let cur = null, name = '', kind = ''; const push = () => { if (cur?.t && cur.m != null) out.push(cur); cur = null; };
  for (let i = 0; i < L.length; i++) {
    const s = L[i]; let m;
    if (STATE.test(s)) { if (kind === 'mega' && cur) cur.st = s; else { push(); cur = { st: s }; kind ||= 'mimac'; } continue; }
    // 한 줄에 다 있는 글: '3강 제목 강의시간 48분 최근수강일 2026.12.03'
    if ((m = /^(?:[*•]\s*)?(\d{1,3})\s*강?\s*[.:]?\s+(.+?)\s*강의\s*시간\s*:?\s*([\d:]+\s*(?:시간)?(?:\s*\d+\s*분|분)?)(.*)$/.exec(s))) { const st = cur && !cur.t ? cur.st : ''; if (cur?.t) push(); cur = null; kind ||= 'mimac'; const d = date(m[4]); out.push({ no: +m[1], t: mimac(m[2]), m: min(/^[\d\s]+$/.test(m[3]) ? m[3] + '분' : m[3]), st: st || (STATE.exec((m[4].match(/(미수강|수강완료|수강중|학습완료|학습중|완강)/) || [''])[0]) || [''])[0], ...(d ? { on: d } : {}) }); continue; }
    // 마이맥에서 수강일만 다음 줄로 떨어진 글
    if (/^(?:최근\s*수강일|최종\s*학습일)/.test(s)) { const d = date(s), o = cur?.m != null ? cur : out.at(-1); if (d && o) o.on = d; continue; }
    // 마이맥: '3강 제목' 다음 줄이 '강의시간 48분최근수강일 2026.12.03'
    if ((m = /^(\d{1,3})\s*강\s*[.:]?\s+(.+)$/.exec(s)) && /강의\s*시간/.test(L[i + 1] || '') && !/강의\s*시간/.test(s)) { if (cur?.t) push(); cur = { st: '', ...cur, no: +m[1], t: mimac(m[2]) }; kind = 'mimac'; continue; }
    // 메가스터디: '* 3' 또는 '3' 다음 줄이 제목, 그다음이 '강의시간 44:45 최종 학습일 -'
    if (/^(?:[*•]\s*)?\d{1,3}$/.test(s) && L[i + 1] && /강의\s*시간/.test(L[i + 2] || '')) { push(); kind = 'mega'; cur = { no: +s.replace(/\D/g, ''), t: L[i + 1], st: '' }; i++; continue; }
    if (/강의\s*시간/.test(s) && cur?.t) { const tm = /강의\s*시간\s*:?\s*([\d:]+(?:\s*시간)?(?:\s*\d+\s*분)?(?:\s*분)?)/.exec(s); cur.m = min(tm ? tm[1] + (/^\d+$/.test(tm[1].trim()) ? '분' : '') : s); const d = date(s.replace(/강의\s*시간\s*:?\s*[\d:]+/, '')); if (d) cur.on = d; if (kind === 'mimac') { const st = cur.st; push(); void st; } continue; }
    if (cur && kind === 'mega' && /^\d{1,4}\s*p\s*~?/i.test(s)) { cur.p = s.replace(/\s+/g, ''); continue; }
    // 직접 쓴 줄: '1강 다항식의 연산 45분', '2. 나머지정리 1:12:30', '집합의 뜻 38분'
    if ((m = /^(?:(\d{1,3})\s*(?:강|[.)])\s*)?(.+?)[\s,|:\t·-]*((?:\d+\s*시간\s*)?\d+\s*분|\d+\s*시간|\d{1,3}:\d{2}(?::\d{2})?)\s*$/.exec(s)) && !/강의\s*시간|학습일|수강일/.test(s)) { push(); out.push({ no: +m[1] || null, t: m[2].trim(), m: min(m[3]), st: '' }); kind ||= 'plain'; continue; }
    if (NOISE.test(s)) continue; if (!out.length && !cur && !name && s.length > 3 && !/선생님$/.test(s) && !/^(예비|고\d|N수)/.test(s)) name = s.replace(/^\[([^\[\]]*)\]$/, '$1');
  }
  push(); const all = out.map((l, i) => ({ ...l, t: l.p ? `${l.t} · ${l.p}` : l.t, extra: EXTRA.test(l.t), i })); let no = 0; const list = all.filter(l => !l.extra).map(l => ({ no: ++no, t: l.t, m: l.m, on: /수강완료|학습완료|완강/.test(l.st) ? l.on || null : null, done: /수강완료|학습완료|완강/.test(l.st) }));
  // 번호: 마이맥은 'N강'이 적힌 그대로. 메가스터디는 OT 와 선배 추천까지 세므로 뺀 만큼 당기고, 중간부터 붙여 넣었으면 그 번호부터
  const body = all.filter(l => !l.extra), first = body[0]?.no, skipped = all.length - body.length; if (kind === 'mimac' && body.every(l => l.no)) list.forEach((l, i) => { l.no = body[i].no; }); else if (first > 1 + skipped) list.forEach((l, i) => { if (body[i].no) l.no = body[i].no - skipped; });
  return { name, list, skipped: all.filter(l => l.extra).map(l => l.t), kind, n: list.length, skip: skipped };
}
/** 강좌 이름으로 과목 짐작. 이름난 강좌와 강사 이름도 조금 알아 둡니다 */
const HINT = [['his', /한국사/], ['soc', /통합\s*사회|사회|윤성훈|임정환|이지영T|최적/], ['sci', /통합\s*과학|과학|정석준|배기범|강민웅|고석용|오지훈|한종철|물리|화학|생명|지구/], ['math', /수학|미적분|확률과 통계|기하|대수|도형|수열|함수|NOBAE|시발점|뉴런|개념원리|현우진|정승제|한석원|김기현|이미지|장영진/i], ['kor', /국어|독서|문학|화작|언매|KICE|김승리|강민철|유대종|김동욱|김상훈|전형태/i], ['eng', /영어|구문|독해|어법|grammar|reading|listening|이명학|조정식|김기철|션티|이영수/i]];
export const guess = t => HINT.find(([, r]) => r.test(t))?.[0] || 'etc';
