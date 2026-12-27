// 가져오기: Claude 가 대화에서 정리해 PahoLab 폴더의 '가져오기'에 넣어 둔 기록을 받습니다. 받은 파일은 '끝난 것'으로 옮깁니다.
import { h, toast, errText } from './dom.js';
export const box = { list: [] };
export const look = async () => { try { box.list = (await host.inbox?.list()) || []; } catch { box.list = []; } return box.list; };
export async function take(app, x) {
  const f = app.lab.reg.takes.get(x.kind); if (!f) return toast('이 기록을 받을 기능이 아직 없어요. 프로그램을 최신으로 바꾼 뒤 다시 해 보세요.', 5000);
  try { const say = await f(JSON.parse(await host.inbox.read(x.file)), app); await host.inbox.done(x.file); await look(); app.refreshNav(); toast(say || '가져왔어요', 5000); return true; } catch (e) { host.logError(`가져오기 ${x.file}: ${e.stack}`); toast('가져오지 못했어요. ' + errText(e), 6000); }
}
/** '오늘' 화면에 넣을 할 일 */
export const inboxTodo = app => box.list.filter(x => app.lab.reg.takes.has(x.kind)).map(x => [x.title, x.say || 'Claude가 정리해 둔 기록이에요', '가져오기', async () => { if (await take(app, x)) app.go('home'); }]);
/** 그 기능 화면의 맨 위에 붙일 안내 */
export function inboxBar(app, kind, again) { const l = box.list.filter(x => x.kind === kind); return l.length ? h('div', { class: 'sheet inbox' }, l.map(x => h('div', { class: 'row' }, h('div', h('b', x.title), h('p', { class: 'small muted' }, x.say || 'Claude가 정리해 둔 기록이에요')), h('button', { class: 'btn pri sm right', onclick: async () => { if (await take(app, x)) again(); } }, '가져오기')))) : null; }
