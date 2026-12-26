// 새 버전 소식: 켤 때 조용히 확인하고, 있으면 메뉴 아래에 알립니다. 바꾸는 것은 설정 화면에서 사용자가 누를 때만 합니다.
import { h, clear, toast, errText } from './dom.js'; import { S, saveSettings } from './store.js';
/** 마지막으로 확인한 결과. off 이면 업데이트를 받을 곳이 없는 프로그램이라 아무것도 보여 주지 않습니다 */
export const news = { off: !host.update, cur: '', next: null, err: '', at: null, busy: '' }; let draw = () => {};
const md = s => (/^\d{4}-(\d\d)-(\d\d)/.exec(s || '') ? `${+s.slice(5, 7)}월 ${+s.slice(8, 10)}일` : ''), hm = d => `${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

export async function look(app) {
  if (news.off || news.busy) return; news.busy = 'check'; news.err = ''; draw();
  try { const r = await host.update.check(); news.off = !!r.off; news.cur = r.cur; news.next = r.next || null; news.at = new Date(); } catch (e) { news.err = errText(e); } news.busy = ''; app.refreshNav(); draw();
}
async function apply(app) {
  if (news.busy) return; news.busy = 'apply'; news.err = ''; draw();
  try { const r = await host.update.apply(); S.settings.update.done = { v: r.version, mine: r.mine.length }; await saveSettings(); if (r.restart) { news.busy = 'restart'; draw(); } else location.reload(); } catch (e) { news.err = errText(e); news.busy = ''; draw(); }
}
/** 켤 때와 여섯 시간마다 확인. 방금 업데이트했으면 알려 주기 */
export function watchUpdates(app) {
  if (news.off) return; const d = S.settings.update.done; if (d) { delete S.settings.update.done; saveSettings(); toast(`PahoLab이 ${d.v} 버전으로 바뀌었어요.${d.mine ? ` 직접 고친 파일 ${d.mine}개는 ‘이전 버전’ 폴더에 남겨 뒀어요.` : ''}`, 7000); }
  const auto = () => S.settings.update.auto && look(app); setTimeout(auto, 2500); setInterval(auto, 6 * 3600e3);
}
/** 설정 화면의 업데이트 칸 */
export function updateBox(app) {
  const box = h('div', { class: 'stack', role: 'status' }); const p = (t, c = 'small muted') => h('p', { class: c }, t), log = n => n.log?.length ? n.log.flatMap(x => [n.log.length > 1 ? h('b', { class: 'small' }, x.version) : null, h('ul', { class: 'small', style: { margin: 0, paddingLeft: '18px' } }, x.notes.map(t => h('li', t)))]).filter(Boolean) : [];
  draw = () => {
    const n = news.next, busy = !!news.busy, again = h('button', { class: 'btn sm', disabled: busy, onclick: () => look(app) }, news.busy === 'check' ? '확인하고 있어요' : '새 버전 확인'); clear(box);
    if (n) box.append(h('p', h('b', `새 버전이 나왔어요. PahoLab ${n.version}`), md(n.date) ? h('span', { class: 'small muted' }, ` ${md(n.date)}`) : null), ...log(n), n.install ? h('div', { class: 'stack' }, p('이번에는 실행기까지 바뀌어서 새로 설치해야 해요. 받은 파일의 압축을 풀고 ‘설치하기’를 누르세요. 공부 기록은 그대로 남아요.'), h('button', { class: 'btn pri sm', style: { justifySelf: 'start' }, onclick: () => host.open(n.install) }, '설치 파일 받기')) : h('div', { class: 'stack' }, h('button', { class: 'btn pri', style: { justifySelf: 'start' }, disabled: busy, onclick: () => apply(app) }, news.busy === 'apply' ? '받아서 바꾸고 있어요' : news.busy === 'restart' ? '다시 켜고 있어요' : '지금 업데이트'), p('프로그램만 바뀌고 공부 기록은 그대로예요.')));
    else box.append(p(news.at ? `가장 새로운 버전이에요. ${hm(news.at)}에 확인했어요.` : news.err ? '' : '아직 확인하지 않았어요.'), h('div', { class: 'row' }, again)); if (news.err) box.append(h('p', { class: 'small x' }, news.err));
    box.append(h('label', { class: 'ck small' }, h('input', { type: 'checkbox', checked: S.settings.update.auto, onchange: e => { S.settings.update.auto = e.target.checked; saveSettings(); } }), h('span', '켤 때마다 새 버전이 있는지 확인하기')), p('확인할 때 깃허브에 접속해요. 공부 기록은 보내지 않아요.')); [...box.childNodes].forEach(x => x.nodeType === 1 && x.tagName === 'P' && !x.textContent && x.remove());
  }; draw(); return box;
}
