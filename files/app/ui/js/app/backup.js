// 설정의 '기록 백업' 칸. 파일을 만들고 되돌리는 일은 app/backup.js(본체)가 합니다.
import { h, clear, toast, modal, errText } from './dom.js'; import { S, saveSettings, day } from './store.js';
const when = ms => { const d = new Date(ms), t = d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }); return day(d) === day() ? `오늘 ${t}` : `${d.getMonth() + 1}월 ${d.getDate()}일 ${t}`; };
export function backupBox(app) {
  const st = S.settings, box = h('div', { class: 'stack' }), msg = h('p', { class: 'small muted', role: 'status' }); const run = f => async () => { msg.textContent = ''; try { await f(); } catch (e) { msg.textContent = errText(e); } };
  async function draw() {
    let s = null; try { s = await host.backup.status(st.backup.dir); } catch {} if (!s) { clear(box).append(h('p', { class: 'muted' }, '프로그램을 껐다 켜면 쓸 수 있어요.')); return; } const [a, b] = s.list, dir = st.backup.dir;
    const line = (t, d, say, ...k) => h('div', { class: 'bkline' }, h('div', h('b', t), d ? h('p', { class: 'small', style: { overflowWrap: 'anywhere' } }, d) : null, h('p', { class: 'small muted' }, say)), h('div', { class: 'row' }, k));
    clear(box).append(h('p', { class: 'small muted' }, '푼 문제, 복습, 단어, 인강 기록과 설정을 파일 하나로 저장해요. AI 키와 저장한 PDF는 들어가지 않아요.'),
      line('PahoLab 폴더 안', '', a.at ? `켤 때마다 저절로 저장해요. 마지막은 ${when(a.at)}, 날짜별로 ${a.n}개 있어요.` : '켜고 조금 지나면 저절로 저장해요.', h('button', { class: 'btn sub sm', onclick: () => host.open('backup') }, '폴더 열기')),
      line('다른 곳에도', dir, !dir ? '노트북이 고장 나도 남기려면 OneDrive나 USB 폴더를 하나 골라 두세요. 그 뒤로는 그곳에도 함께 저장해요.' : !b?.there ? '지금은 이 폴더가 보이지 않아요. USB라면 꽂은 뒤 지금 저장을 누르세요.' : b.at ? `마지막 저장은 ${when(b.at)}이에요.` : '아직 저장하지 않았어요. 지금 저장을 누르세요.',
        h('button', { class: 'btn sm', onclick: run(async () => { const d = await host.backup.dir(); if (!d) return; st.backup.dir = d; await saveSettings(); await host.backup.auto(d, true); await draw(); toast('이제 이 폴더에도 저장해요'); }) }, dir ? '바꾸기' : '폴더 고르기'), dir ? h('button', { class: 'btn sub sm', onclick: run(async () => { st.backup.dir = ''; await saveSettings(); await draw(); toast('다른 곳에는 이제 저장하지 않아요. 이미 저장한 파일은 남아 있어요.'); }) }, '그만두기') : null),
      h('div', { class: 'row' }, h('button', { class: 'btn pri sm', onclick: run(async () => { const r = await host.backup.auto(dir, true), bad = r.filter(x => !x.ok); await draw(); if (bad.length) msg.textContent = '고른 폴더에는 저장하지 못했어요. PahoLab 폴더 안에는 저장했어요.'; else toast(r.length ? '저장했어요' : '아직 저장할 기록이 없어요'); }) }, '지금 저장'), h('button', { class: 'btn sm', onclick: run(async () => { const f = await host.backup.file(); if (f) toast('저장했어요\n' + f, 5000); }) }, '파일로 내보내기'), h('button', { class: 'btn sub sm', onclick: run(back) }, '백업으로 되돌리기')), msg);
  }
  async function back() {
    const p = await host.backup.pick(); if (!p) return; const c = p.info.count, n = p.now, d = new Date(p.info.at), row = (t, a, b) => h('tr', h('td', t), h('td', { class: 'n' }, a), h('td', { class: 'n' }, b));
    const ok = await modal('이 백업으로 되돌릴까요?', h('div', { class: 'stack' }, h('p', `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}에 저장한 기록이에요. 지금 기록은 이 백업의 내용으로 바뀌어요.`), h('table', { class: 'list' }, h('tr', h('th', ''), h('th', { class: 'n' }, '지금'), h('th', { class: 'n' }, '백업')), row('푼 문제', n.attempts, c.attempts), row('외우는 단어', n.words, c.words), row('들은 강의', n.lectures, c.lectures), row('배운 단원', n.notes, c.notes)), h('p', { class: 'small muted' }, '되돌리기 전에 지금 기록도 ‘백업’ 폴더에 따로 저장해 둬요. 마음이 바뀌면 그 파일로 다시 되돌릴 수 있어요.')), [{ t: '되돌리기', v: 1, cls: 'pri' }]);
    if (!ok) return; await host.backup.restore(); try { sessionStorage.setItem('restored', '1'); } catch {} location.reload();
  }
  draw(); return box;
}
/** 되돌리고 새로 연 뒤 한 번 알림 */
export function restoredNote() { try { if (sessionStorage.getItem('restored')) { sessionStorage.removeItem('restored'); toast('백업한 기록으로 되돌렸어요', 5000); } } catch {} }
/** 다른 곳에 저장하기로 했는데 일주일 넘게 못 했으면 '오늘' 화면에 알림 */
export async function backupLate() { const dir = S.settings.backup.dir; if (!dir) return false; try { const b = (await host.backup.status(dir)).list[1]; return !b?.at || Date.now() - b.at > 7 * 864e5; } catch { return false; } }
