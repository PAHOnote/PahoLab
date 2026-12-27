// 시작점: 모듈을 불러오고, 왼쪽 메뉴와 화면을 연결합니다.
import { createLab } from './core/lab.js';
import { h, clear, toast, rich } from './app/dom.js';
import * as store from './app/store.js';
import * as widgets from './app/widgets.js';
import * as kit from './sim/kit.js';
import * as dom from './app/dom.js';
import { SPACES } from './core/engine.js'; import { news, watchUpdates } from './app/update.js'; import { look, inboxBar } from './app/inbox.js'; import { restoredNote, backupLate } from './app/backup.js';

const { S } = store; export const lab = createLab(); lab.ui = { ...dom, ...widgets, inboxBar }; lab.kit = kit; lab.store = store;
export const app = { lab, modules: [], errors: [], go, page: null, refreshNav, setSpace };
const CORE = { home: './pages/home.js', fun: './pages/fun.js', unit: './pages/unit.js', practice: './pages/practice.js', exam: './pages/exam.js', review: './pages/review.js', sims: './pages/sims.js', stats: './pages/stats.js', ai: './pages/ai.js', modules: './pages/modules.js', settings: './pages/settings.js' };
const NAV = { exam: [['home', '오늘'], ['practice', '문제 풀기'], ['exam', '모의고사'], ['review', '오답 복습'], ['sims', '시뮬레이터'], ['stats', '기록과 통계'], ['ai', 'AI 튜터']], fun: [['home', '과목과 노트'], ['practice', '문제 풀기'], ['review', '다시 풀기'], ['sims', '시뮬레이터'], ['stats', '기록과 통계'], ['ai', 'AI 튜터']] }, TAIL = [['modules', '기능 추가'], ['settings', '설정']];
const root = document.getElementById('app'), nav = h('nav', { 'aria-label': '메뉴' }), main = h('main', { tabindex: '-1' }); let cur = null, curId = 'home', loaded = {};

/** 메뉴 차례: 모듈이 만든 화면은 after 로 적은 항목 바로 아래에, 안 적었으면 맨 뒤에 */
function menu(sp) { const l = [...NAV[sp]]; for (const p of lab.reg.pages.values()) if ((p.space || 'both') === 'both' || p.space === sp) { let i = p.after ? l.findIndex(x => x[0] === p.after) : -1; if (i < 0) i = l.length - 1; else while (l[i + 1]?.[3] === p.after) i++; l.splice(i + 1, 0, [p.id, p.name, p.count, p.after]); } return l; }
function refreshNav() {
  const sp = store.space(), here = curId === 'unit' ? 'home' : curId, n = store.due().length, d = store.daysTo(S.settings.examDate), item = ([id, t, cnt]) => { let k = id === 'review' ? n : 0; if (cnt) try { k = cnt(); } catch {} return h('button', { 'aria-current': here === id ? 'page' : null, onclick: () => go(id) }, h('span', t), k ? h('span', { class: 'cnt num' }, k) : null); };
  clear(nav).append(h('div', { class: 'brand' }, 'PahoLab'), h('div', { class: 'space', role: 'group', 'aria-label': '공간' }, Object.entries(SPACES).map(([k, t]) => h('button', { 'aria-pressed': String(k === sp), onclick: () => setSpace(k) }, t))), ...menu(sp).map(item), h('div', { class: 'sp' }), ...(news.next ? [h('button', { class: 'upd', onclick: () => go('settings') }, h('span', `새 버전 ${news.next.version}`))] : []), ...TAIL.map(item), ...(sp === 'exam' ? [h('div', { class: 'dday' }, S.settings.examName, h('b', { class: 'num' }, d > 0 ? `D-${d}` : d === 0 ? 'D-day' : `D+${-d}`))] : [h('div', { style: { height: '14px' } })]));
}
/** 공간 바꾸기: 수능 ↔ 흥미 공부. 보던 화면이 떠나기를 막으면(시험 중) 바꾸지 않습니다 */
export async function setSpace(sp) { if (sp === store.space()) return; if (cur?.leave && (await cur.leave('home')) === false) return; cur = null; store.saveTime(); S.settings.space = sp; document.documentElement.dataset.space = sp; await store.saveSettings(); await go('home'); }
const file = id => (id === 'home' && store.space() === 'fun' ? 'fun' : id);
/** 화면 이동. 각 화면은 (app, params) → {el, key?, leave?} 를 돌려줍니다 */
export async function go(id, params = {}) {
  if (cur?.leave && (await cur.leave(id)) === false) return; const ext = lab.reg.pages.get(id); curId = id; let page;
  try { page = ext ? await ext.mount(app, params) : await (loaded[file(id)] ||= (await import(CORE[file(id)])).default)(app, params); }
  catch (e) { host.logError(`화면 ${id}: ${e.stack}`); page = { el: h('div', { class: 'page' }, h('header', h('h1', '이 화면을 열지 못했어요')), h('p', '기록은 그대로 있어요. F5를 눌러 다시 열어 보고, 계속되면 아래 내용을 Claude에게 보여 주세요.'), h('pre', e.stack)) }; }
  cur = page; clear(main).append(page.el); main.scrollTop = 0; refreshNav(); page.ready?.();
}
addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('.modal')) return; const t = e.target; if (t.matches?.('input:not([type=checkbox]):not([type=range]),textarea,select') && e.key !== 'Enter') return; if (t.matches?.('textarea')) return; if (cur?.key?.(e) === true) e.preventDefault(); });
addEventListener('error', e => host.logError('화면 오류: ' + (e.error?.stack || e.message))); addEventListener('unhandledrejection', e => host.logError('처리되지 않은 오류: ' + (e.reason?.stack || e.reason)));

async function loadModules() {
  app.modules = await host.modules();
  for (const m of app.modules) { if (S.settings.off.includes(m.id)) { m.off = true; continue; } lab.reg.current = m.id; try { const x = await import(`/modules/${m.id}/index.js`); if (typeof x.default !== 'function') throw new Error('export default function(lab) {…} 이 없습니다'); await x.default(lab); } catch (e) { m.error = e.stack || e.message; app.errors.push(m); host.logError(`모듈 ${m.id}: ${m.error}`); } }
  lab.reg.current = null; for (const m of app.modules) { m.gens = [...lab.reg.gens.values()].filter(g => g.module === m.id).length; m.sims = [...lab.reg.sims.values()].filter(g => g.module === m.id).length; m.pages = [...lab.reg.pages.values()].filter(g => g.module === m.id).length; m.notes = [...lab.reg.notes.values()].filter(g => g.module === m.id).length; }
}
export function theme(t) { const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; host.theme(t); dispatchEvent(new Event('themechange')); } app.theme = theme;
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => S.settings.theme === 'system' && theme('system'));

try {
  await store.load(); document.documentElement.dataset.space = store.space(); theme(S.settings.theme); S.units = lab.reg.units; S.logs = lab.reg.logs; await loadModules(); await look(); app.bkLate = await backupLate(); clear(root).append(nav, main); await go('home'); if (app.errors.length) toast(`불러오지 못한 기능이 ${app.errors.length}개 있어요. ‘기능 추가’에서 확인하세요.`, 5000);
  restoredNote(); watchUpdates(app); let told = false; host.onModulesChanged(() => { if (!told && news.busy !== 'apply') { told = true; toast('프로그램 파일이 바뀌었어요. F5를 누르면 새 기능이 적용돼요.', 8000); setTimeout(() => { told = false; }, 8000); } });
} catch (e) { host.logError('시작 실패: ' + e.stack); root.innerHTML = ''; root.append(h('div', { class: 'page' }, h('h1', '프로그램을 시작하지 못했어요'), h('p', '아래 내용을 복사해 Claude에게 보여 주면 고칠 수 있어요. 공부 기록은 data 폴더에 그대로 있어요.'), h('pre', e.stack))); }
// 자동 백업: 켜고 조금 뒤에 한 번, 그 뒤로는 한 시간마다 (바뀐 것이 있을 때만 새로 씀)
const backup = () => host.backup?.auto(S.settings.backup.dir).catch(e => host.logError('자동 백업: ' + e.message)); setTimeout(backup, 5000); setInterval(backup, 36e5);
// 공부 시간: 창을 보고 있고 최근 8분 안에 움직임이 있을 때만
let moved = Date.now(); for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { moved = Date.now(); }, { passive: true }); setInterval(() => { if (document.hasFocus() && Date.now() - moved < 8 * 60000) store.tick(10); }, 10000);
window.__app = app;
