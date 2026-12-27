// 인강과 공부 시간. 자료는 data/study.json, 계산은 calc.js, 붙여 넣은 글 읽기는 parse.js, 화면은 page.js
import * as C from './calc.js'; import page from './page.js';
export default async function (lab) {
  const st = { D: C.blank(), save }; let t = 0; if (globalThis.host) try { st.D = C.tidy(JSON.parse((await host.read('study.json')) || 'null')); } catch (e) { host.logError('study.json: ' + e.message); }
  async function save() { await host.write('study.json', JSON.stringify(st.D)); clearTimeout(t); t = setTimeout(() => lab.store.writeLog('exam').catch(() => {}), 1200); }
  const today = () => lab.store.day();
  lab.page({ id: 'study', name: '인강과 시간', space: 'exam', after: 'review', mount: (app, p) => page(lab, st, app, p) });
  // '오늘' 화면: 마지막으로 듣던 강좌의 다음 강의
  lab.today(app => { const { D } = st, a = C.sum(D.log.filter(x => x.d === today())), l = D.courses.filter(c => !c.hide && c.left.length).map(c => ({ c, p: C.course(D, c) })).filter(x => x.p.last).sort((x, y) => (x.p.last < y.p.last ? 1 : -1))[0]; return l ? { t: `${l.c.short} ${l.c.left[0].no}강`, d: `${l.c.left[0].t} (${l.c.x}배로 ${C.hm(C.real(l.c.left[0].m, l.c.x))})${a.r ? `. 오늘 ${C.hm(a.r)} 공부했어요` : ''}`, b: '기록', on: () => app.go('study') } : null; });
  // Claude 가 읽을 기록
  lab.logs(sp => { const { D } = st; if (sp !== 'exam' || !D.log.length && !D.courses.length) return null; const T = today(), w = C.weekStart(T), s = l => C.sum(l), a = s(D.log), L = ['## 인강과 공부 시간', `- 오늘 ${C.hm(s(D.log.filter(x => x.d === T)).r)}, 이번 주 ${C.hm(s(D.log.filter(x => x.d >= w)).r)}, 지금까지 ${C.hm(a.r)} (강의 ${a.n}강, 강의 길이 ${C.hm(a.m)}). 실제 시간은 배속으로 나눈 값입니다`]; for (const [k, g] of Object.entries(D.goal)) L.push(`- ${C.subjName(k)} 하루 목표 ${C.hm(g)}`);
    L.push('', '| 과목 | 강좌 | 남은 / 전체 | 남은 시간 | 남은 시간(1.5배) | 마지막으로 들은 날 | 다음 강의 |', '|---|---|---|---|---|---|---|'); for (const c of C.sorted(D.courses)) { const p = C.course(D, c); L.push(`| ${C.subjName(c.s)} | ${c.name} | ${p.left.length} / ${p.n}강 | ${C.hm(p.rest)} | ${C.hm(p.rest / 1.5)} | ${p.last || '-'} | ${p.next ? `${p.next.no}강 ${p.next.t}` : '-'} |`); }
    L.push('', '| 날짜 | 과목 | 내용 | 강의 길이 | 배속 | 실제 | 상태와 메모 |', '|---|---|---|---|---|---|---|'); for (const [d, l] of C.days(D).slice(0, 14)) for (const x of l) L.push(`| ${d} | ${C.subjName(x.s)} | ${x.kind === 'lec' ? `${D.courses.find(c => c.id === x.c)?.short || ''} ${x.no}강 ` : ''}${x.t} | ${x.m ? C.hm(x.m) : '-'} | ${x.x || '-'} | ${C.hm(x.r)} | ${x.st}${x.memo ? ': ' + x.memo : ''} |`); L.push('', '전체 기록은 `../study.json`에 있습니다.'); return L; });
  lab.take('study', async j => { const r = C.join(st.D, C.tidy(j)); await save(); return `강좌 ${r.courses}개, 들은 강의 ${r.log}개, 수강 예정 ${r.left}개를 가져왔어요`; });
}
