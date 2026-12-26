// 흥미 공부의 첫 화면. 배우는 순서(앞의 것만으로 다음이 읽히는 길)와 과목별 차례를 오갑니다. 순서 자료는 core/path.js 에 있습니다.
import { h, hm, seg, clear, toast } from '../app/dom.js'; import { squares } from '../app/widgets.js'; import { inSpace } from '../core/engine.js'; import { josa } from '../core/math.js'; import { pathOf, GOALS } from '../core/path.js';
import { S, mastery, due, weakTypes, byDay, day, stat, spent, learned, markRead, saveSettings } from '../app/store.js';
const unfold = new Set(); // 다 배워 접어 둔 마디 가운데 펼쳐 본 것

export default function (app, params = {}) {
  const { reg } = app.lab, set = S.settings.fun, read = S.settings.read; if (params.goal !== undefined) { set.goal = params.goal; set.view = 'path'; saveSettings(); }
  const today = byDay()[day()] || [], t = stat(today), body = h('div', { class: 'stack', style: { gap: '24px' } }), lead = h('p', { class: 'lead' }), open = id => app.go('unit', { id });
  const el = h('div', { class: 'page' }, h('header', { style: { alignItems: 'center' } }, h('h1', '과목과 노트'), lead, h('div', { class: 'right' }, seg([['path', '배우는 순서'], ['subject', '과목별']], set.view, v => { set.view = v; saveSettings(); draw(); }))), body);
  function draw() {
    const main = document.querySelector('main'), y = main?.contains(el) ? main.scrollTop : 0, path = set.view !== 'subject'; clear(body).append(...(path ? road() : subjects()), foot()); if (y) main.scrollTop = y;
    lead.textContent = today.length ? `오늘 ${t.n}문제를 풀어 ${t.c}개 맞았어요.` : path ? '앞에서 배운 것만으로 다음 단원이 읽히게 놓았어요. 위에서부터 차례로 따라오면 돼요.' : '궁금한 단원을 눌러 보세요. 노트를 읽고, 만져 보고, 문제로 확인해요.';
  }

  /* ───────── 이어서 하기 ───────── */
  function todo(now) {
    const out = [], last = reg.units.get(S.settings.lastUnit), n = due().length, sims = [...reg.sims.values()].filter(x => ['fun', 'both'].includes(x.space)), mine = now ? sims.filter(x => (x.funUnits || x.units || []).includes(now.id)) : [], got = inSpace('fun').flatMap(s => s.courses.flatMap(c => c.units)).filter(u => learned(u.id) && reg.byUnit(u.id).length).map(u => u.id);
    if (last && reg.notes.has(last.id) && !learned(last.id) && last.id !== now?.id) out.push([last.name, `${last.courseName}, 읽던 노트`, '이어서', () => open(last.id)]);
    if (n) out.push([`다시 풀 문제 ${n}개`, '전에 틀린 문제를 간격을 두고 다시 풀어요', '시작', () => app.go('review', { start: true })]);
    for (const w of weakTypes(2)) out.push([w.n, `${reg.units.get(w.u)?.name || ''}, 최근 ${w.tries}번 중 ${Math.round(w.rate * w.tries)}번 맞음`, '연습', () => app.go('practice', { start: { gens: [w.g], count: 5 } })]);
    if (got.length > 1) out.push(['배운 단원에서 섞어 풀기', `지금까지 배운 ${got.length}개 단원에서 골고루 뽑아요`, '시작', () => app.go('practice', { start: { units: got, spread: true, count: Math.max(set.count, 10), level: set.level, form: set.form } })]);
    const x = mine[0] || sims[Math.floor(Math.random() * sims.length)]; if (x) out.push([x.title, x.desc, '만져 보기', () => app.go('sims', { id: x.id })]);
    return h('section', { class: 'sheet', style: { borderColor: 'var(--rule)' } }, h('div', { style: { padding: '14px 18px 8px' } }, h('h2', '이어서 하기')), h('div', { class: 'todo' }, out.map(([a, b, c, f]) => h('button', { onclick: f }, h('b', a), h('span', b), h('em', c)))));
  }

  /* ───────── 배우는 순서 ───────── */
  function road() {
    const P = pathOf(reg, set.goal), N = P.list.length, known = new Set(P.list.filter(u => learned(u.id)).map(u => u.id)), now = P.list.find(u => !known.has(u.id)), goals = GOALS.map(g => [g.id, g.name]); if (!goals.some(([id]) => id === P.goal)) goals.push([P.goal, `${P.at.get(P.goal).name}까지`]);
    const cells = h('div', { class: 'cells', role: 'img', 'aria-label': `${N}개 단원 가운데 ${known.size}개를 배웠어요` }, P.roads.flatMap(r => r.steps).map(s => h('span', s.units.map(u => h('i', { class: known.has(u.id) ? 'on' : u === now ? 'at' : '', 'data-ink': u.s.ink, title: `${u.no}. ${u.name}` }))))), count = h('p', { class: 'small muted' }, `${N}개 단원 가운데 ${known.size}개를 배웠어요.`);
    const names = now?.need.map(n => P.at.get(n.id).name).join(', ');
    const card = now ? h('section', { class: 'sheet now', 'data-ink': now.s.ink }, h('div', { class: 'row small muted' }, h('span', `${now.step.no}. ${now.step.name}`), h('span', { class: 'right num' }, `${now.no} / ${N}`)), h('h2', now.name), h('p', now.line + '.', names ? h('span', { class: 'muted' }, ` 앞에서 배운 ${josa(names, '을')} 이어서 써요.`) : null), h('div', { class: 'row' }, h('button', { class: 'btn pri', onclick: () => open(now.id) }, '노트 읽기'), h('button', { class: 'btn sub', onclick: async () => { await markRead(now.id); toast(`‘${now.name}’ 단원을 배운 것으로 표시했어요.`); draw(); } }, '이미 알아요')), cells, count)
      : h('section', { class: 'sheet now', style: { borderColor: 'var(--rule)' } }, h('h2', '이 길을 모두 배웠어요'), h('p', '다른 목표를 골라 이어 가거나, 배운 단원에서 섞어 풀며 되새겨 보세요.'), cells, count);
    const row = u => { const on = known.has(u.id); return h('div', { class: 'pu' + (u === now ? ' at' : ''), 'data-ink': u.s.ink }, h('button', { class: 'bx num', 'aria-pressed': String(on), 'aria-label': `${u.name}, 배운 단원으로 표시`, title: read[u.id] ? `${+read[u.id].slice(5, 7)}월 ${+read[u.id].slice(8)}일에 배웠어요. 누르면 표시를 지워요.` : on ? '문제를 넉넉히 맞혀서 배운 단원으로 쳐요.' : '이미 아는 단원이면 눌러서 표시해요.', onclick: async () => { await markRead(u.id, !read[u.id]); draw(); } }, u.no), h('button', { class: 'go', title: `${u.s.name}, ${u.c.name}`, onclick: () => open(u.id) }, h('b', u.name), h('span', { class: 'ln' }, u.line), squares(mastery(u.id).lv))); };
    const step = s => { const all = s.units.every(u => known.has(u.id)), shut = all && !unfold.has(s.id), flip = h('button', { class: 'link small', onclick: () => { shut ? unfold.add(s.id) : unfold.delete(s.id); draw(); } }, shut ? '펼치기' : '접기'); return h('section', { class: 'st' }, h('div', { class: 'hd' }, h('h3', h('span', { class: 'num' }, s.no), h('span', s.name)), shut ? null : h('p', s.why), all && !shut ? h('p', flip) : null), shut ? h('div', { class: 'row small muted' }, h('span', `${s.units.length}개 단원을 모두 배웠어요.`), flip) : h('div', { class: 'us' }, s.units.map(row))); };
    const sheet = r => { const us = r.steps.flatMap(s => s.units); return h('section', { class: 'sheet road', 'data-ink': r.ink || null }, h('div', { class: 'band' }, h('b', r.name), h('span', { class: 'small muted' }, r.why), h('span', { class: 'small muted right num' }, `${us.filter(u => known.has(u.id)).length} / ${us.length}`)), r.steps.map(step)); };
    const trunk = P.roads.filter(r => !r.id), arms = P.roads.filter(r => r.id);
    return [h('div', { class: 'row' }, h('span', { style: { fontWeight: 500 } }, '어디까지 갈까요'), seg(goals, P.goal, v => { set.goal = v; saveSettings(); draw(); })), h('div', { class: 'home' }, card, todo(now)), ...trunk.map(sheet), ...(arms.length > 1 ? [h('div', { class: 'forks' }, h('p', '여기서 길이 갈라져요. 어느 쪽을 먼저 가도 돼요.')), h('div', { class: 'two arms' }, arms.map(sheet))] : arms.map(sheet))];
  }

  /* ───────── 과목별 ───────── */
  function subjects() {
    const subs = inSpace('fun'), has = u => reg.notes.has(u.id) || reg.byUnit(u.id).length, now = pathOf(reg).list.find(u => !learned(u.id));
    const row = u => { const m = mastery(u.id); return h('button', { class: 'u', title: m.n ? `최근 ${m.n}문제 정답률 ${Math.round(m.rate * 100)}%` : '아직 푼 문제가 없어요', onclick: () => open(u.id) }, h('span', u.name), h('span', { class: 'small muted' }, reg.notes.has(u.id) && read[u.id] ? '배웠어요' : ''), squares(m.lv)); };
    const crs = s => s.courses.map(c => { const us = c.units.filter(has); return us.length ? h('div', h('div', { class: 'crs' }, c.name), us.map(row)) : null; }), card = (s, wide) => h('section', { class: 'sheet index', 'data-ink': s.ink, style: wide ? { gridColumn: '1/-1' } : {} }, h('div', { class: 'band' }, h('b', s.name), h('span', { class: 'small muted' }, `노트 ${s.courses.flatMap(c => c.units).filter(u => reg.notes.has(u.id)).length}개, 문제 유형 ${s.courses.flatMap(c => c.units).reduce((a, u) => a + reg.byUnit(u.id).length, 0)}개`)), h('div', { class: wide ? 'cols2' : '' }, crs(s)), h('div', { style: { height: '8px' } }));
    return [h('div', { class: 'home' }, card(subs[0]), h('div', { class: 'stack', style: { gap: '22px' } }, todo(now), card(subs[1])), subs.slice(2).map(s => card(s, true)))];
  }
  function foot() { const wk = spent(7); return h('p', { class: 'small muted' }, `칠해진 칸이 많을수록 그 단원에 익숙한 거예요. 여기 기록은 수능 쪽 숙련도, 복습, 통계에 들어가지 않아요.${wk.fun + wk.exam >= 60 ? ` 최근 7일 동안 수능에 ${hm(wk.exam * 1000)}, 흥미 공부에 ${hm(wk.fun * 1000)}을 썼어요.` : ''}`); }
  draw(); return { el };
}
