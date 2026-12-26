// 문제지, OMR 마킹, 빨간 펜 채점
import { h, rich, svg } from './dom.js';
import { CIRC } from '../core/engine.js'; import { compile } from '../sim/expr.js';
/** 선택지 하나의 대략적인 너비(글자 크기의 배수) */
const wd = s => { const t = String(s).replace(/<[^>]+>/g, '').replace(/\\(?:d?frac)\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b)).replace(/\\sqrt/g, '√').replace(/\\(?:mathrm|text|left|right|displaystyle|,|;|quad)/g, '').replace(/\\(?:times|le|ge|ne|pm|div|cdot)/g, '+').replace(/\\[a-zA-Z]+/g, 'm').replace(/[${}\\^_]/g, ''); let w = 0; for (const c of t) w += /[가-힣ㄱ-ㅎㅏ-ㅣ①-⑮㉠-㉯Ⅰ-Ⅹ℃%]/.test(c) ? 1 : c === ' ' ? 0.3 : /[+=<>→√-]/.test(c) ? 0.9 : /[mMWN]/.test(c) ? 0.85 : 0.55; return w; };
export const optClass = p => { const w = p.choices.map(wd), m = Math.max(...w); return p.bogi ? 'c3' : w.reduce((a, b) => a + b, 0) + 5 * 1.9 + 4 <= 26 ? 'c5' : m <= 6.4 ? 'c3' : 'c1'; };
export const pointText = p => (p.points ? `[${p.points}점]` : '');
/** 문제 한 개. api: el, pick(i), reveal(), pen(ok) */
export function problemView(p, { no = '', onPick, points = true } = {}) {
  const noEl = h('div', { class: 'no' }, no ? `${no}.` : ''), opts = p.kind === 'choice' ? h('div', { class: 'opts ' + optClass(p) }, p.choices.map((c, i) => h('button', { onclick: () => onPick?.(i), html: `<span>${CIRC[i]}</span><span>${rich(c)}</span>` }))) : null;
  const bg = p.bogi ? h('div', { class: 'bogi' }, p.bogi.map(b => h('div', h('span', b.j + '.'), h('span', { html: rich(b.t) })))) : null, stem = h('div', { class: 'stem', html: rich(p.stem) + (points && p.points ? ` <span class="pt">${pointText(p)}</span>` : '') });
  const el = h('div', { class: 'prob' }, noEl, h('div', stem, bg, opts));
  return {
    el, pick(i) { if (opts) [...opts.children].forEach((b, k) => b.classList.toggle('on', k === i)); },
    reveal(mine) { if (opts) [...opts.children].forEach((b, k) => { b.disabled = true; b.classList.toggle('ans', k === p.answer); b.classList.toggle('miss', k === mine && k !== p.answer); }); if (bg) p.bogi.forEach((b, i) => bg.children[i].append(h('small', { class: b.v ? 't' : 'f', html: rich(b.why || '') }))); },
    lock(b) { if (opts) [...opts.children].forEach(x => { x.disabled = b; }); }, pen(ok) { pen(noEl, ok); }, unpen() { noEl.querySelector('.pen')?.remove(); },
  };
}
/** 빨간 펜: 맞으면 동그라미, 틀리면 빗금 */
export function pen(host, ok) { host.querySelector('.pen')?.remove(); host.style.position = 'relative'; const s = svg('svg', { class: 'pen', viewBox: '0 0 80 80', width: 74, height: 74, 'aria-hidden': 'true' }); s.style.left = '-24px'; s.style.top = '-20px'; s.append(svg('path', { pathLength: 1, d: ok ? 'M44 8C22 4 8 20 9 41C10 62 27 74 45 71C64 68 74 52 71 34C68 17 54 6 38 9' : 'M66 8C52 28 34 50 12 73' })); host.append(s); }
export function omrMark(on) { const el = h('div', { class: 'mark', role: 'radiogroup', 'aria-label': '답 마킹' }, [1, 2, 3, 4, 5].map((n, i) => h('button', { role: 'radio', 'aria-checked': 'false', 'aria-label': n + '번', onclick: () => on(i) }, n))); return { el, set(i) { [...el.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-checked', k === i); }); }, lock(v) { [...el.children].forEach(b => { b.disabled = v; }); } }; }
/** 단답형: 실제 답안지처럼 백·십·일 자리를 마킹 */
export function digitPad(on) {
  let v = [null, null, null], locked = false; const heads = [], cols = ['백', '십', '일'].map((t, c) => { const hd = h('span', ''); heads.push(hd); return h('div', { class: 'col' }, h('b', t), hd, ...Array.from({ length: 10 }, (_, d) => h('button', { 'aria-label': `${t}의 자리 ${d}`, style: c === 0 && d === 0 ? { visibility: 'hidden' } : {}, onclick: () => !locked && put(c, d) }, d))); }); const el = h('div', { class: 'digits' }, cols);
  const show = () => { cols.forEach((c, i) => { heads[i].textContent = v[i] ?? ''; [...c.querySelectorAll('button')].forEach((b, d) => b.classList.toggle('on', v[i] === d)); }); on(value()); }; const put = (c, d) => { v[c] = v[c] === d ? null : d; show(); }; const value = () => (v.every(x => x === null) || v[2] === null ? null : +v.map(x => x ?? 0).join(''));
  return { el, key(k) { if (locked) return; if (/^\d$/.test(k)) { const s = (v.filter(x => x !== null).join('') + k).replace(/^0+(?=\d)/, '').slice(-3); set(+s); } else if (k === 'Backspace') { const s = v.filter(x => x !== null).join('').slice(0, -1); set(s ? +s : null); } }, set, lock(b) { locked = b; } };
  function set(n) { v = n === null || n === undefined ? [null, null, null] : String(n).padStart(3, ' ').split('').map(x => (x === ' ' ? null : +x)); show(); }
}
/** 사람이 쓴 숫자 읽기: 3.13, -2, 3/4, sqrt(2), 2pi, 1.5e3, 1.5×10^3 */
export function parseNum(t) { t = String(t ?? '').trim().replace(/,/g, '').replace(/−/g, '-'); if (!t) return null; const n = Number(t); if (Number.isFinite(n)) return n; try { const c = compile(t.replace(/(\d(?:\.\d*)?|\.\d+)\s*[eE]\s*([+-]?\d+)/g, '($1*10^($2))')); if (c.vars.size) return null; const v = +c.f({}); return Number.isFinite(v) ? v : null; } catch { return null; } }
/** 숫자를 직접 쓰는 칸 */
export function numBox(unit, on) {
  const see = h('div', { class: 'small muted num', style: { minHeight: '20px' } }), inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': '답', placeholder: '답', oninput: () => { const v = parseNum(inp.value); inp.classList.toggle('bad', !!inp.value.trim() && v === null); see.textContent = !inp.value.trim() ? '' : v === null ? '숫자로 읽을 수 없어요' : /^\s*-?[\d.]+\s*[eE]\s*-?\d+\s*$/.test(inp.value) ? `= ${+v.toPrecision(6)} (10의 거듭제곱으로 읽었어요. 자연상수라면 2*e처럼 써 주세요)` : /[^\d.\-\s]/.test(inp.value) ? `= ${+v.toPrecision(6)}` : ''; on(v, inp.value); } });
  return { el: h('div', { class: 'numbox' }, h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, inp, unit ? h('span', { html: rich(`$\\mathrm{${unit}}$`) }) : null), see), inp, set(v) { inp.value = v ?? ''; see.textContent = ''; on(v ?? null, inp.value); }, lock(b) { inp.disabled = b; }, key() {}, focus() { inp.focus({ preventScroll: true }); } };
}
/** 정답 표기 */
export const ansText = p => (p.kind === 'choice' ? CIRC[p.answer] : p.kind === 'num' ? rich(`$${p.ansTex}$`) : String(p.answer));
/** 흥미 공부의 숙련도: 모눈 다섯 칸 */
export const squares = lv => h('span', { class: 'sq', 'aria-label': `숙련도 5단계 중 ${lv}` }, [1, 2, 3, 4, 5].map(n => h('i', { class: n <= lv ? 'on' : '' })));
export const bubbles = lv => h('span', { class: 'bb', 'aria-label': `숙련도 5단계 중 ${lv}` }, [1, 2, 3, 4, 5].map(n => h('i', { class: n <= lv ? 'on' : '' }, n)));
/** 풀이 */
export function solutionView(p) { return h('div', { class: 'sol' }, p.solution?.length ? h('ol', { class: 'steps' }, p.solution.map(s => h('li', { html: rich(s) }))) : p.bogi ? h('p', { class: 'muted' }, '각 보기 아래에 설명이 있어요.') : null); }
