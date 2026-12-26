// 화면 만들기 도구
import katex from '../../../lib/katex/katex.mjs';
import { renderRich, renderUntrusted } from '../core/text.js';

/** h('div', {class:'a', onclick:f}, 자식…) */
export function h(tag, props, ...kids) {
  const el = document.createElement(tag); if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v); else if (k === 'value') el.value = v; else if (k === 'checked') el.checked = !!v; else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : String(c)); return el;
}
/** 수식이 든 글 (모듈이 만든 글) */
export const rich = s => renderRich(s, katex);
/** 밖에서 온 글 (AI 답변 등): 태그를 막고 수식과 간단한 마크다운만 */
export function md(s) {
  const out = []; let list = null; const flush = () => { if (list) { out.push(`<${list.t}>${list.i.map(x => `<li>${x}</li>`).join('')}</${list.t}>`); list = null; } }; const T = x => renderUntrusted(x, katex).replace(/`([^`]+)`/g, '<code>$1</code>');
  const src = String(s || '').replace(/\\\[([\s\S]*?)\\\]/g, (_, x) => `$$${x.trim().replace(/\n/g, ' ')}$$`).replace(/\\\(([\s\S]*?)\\\)/g, (_, x) => `$${x}$`).replace(/\$\$\s*\n([\s\S]*?)\n\s*\$\$/g, (_, x) => `$$${x.replace(/\n/g, ' ')}$$`);
  for (const l of src.split('\n')) { let m; if ((m = l.match(/^\s*#{1,4}\s+(.*)/))) { flush(); out.push(`<h3>${T(m[1])}</h3>`); } else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list?.t !== 'ul') flush(); list ||= { t: 'ul', i: [] }; list.i.push(T(m[1])); } else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list?.t !== 'ol') flush(); list ||= { t: 'ol', i: [] }; list.i.push(T(m[1])); } else { flush(); if (l.trim()) out.push(`<p>${T(l)}</p>`); } } flush(); return out.join('');
}
/** 오류를 사람이 읽을 글로 */
export const errText = e => String(e?.message || e).replace(/^Error invoking remote method '[^']+': (?:\w*Error: )?/, '');
export const clear = el => { while (el.firstChild) el.firstChild.remove(); return el; };
let tt; export function toast(msg, ms = 2600) { document.querySelector('.toast')?.remove(); const t = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(t); clearTimeout(tt); tt = setTimeout(() => t.remove(), ms); }
export function modal(title, body, acts = []) { return new Promise(res => { const close = v => { m.remove(); removeEventListener('keydown', k, true); res(v); }; const k = e => { if (e.key === 'Escape') { e.stopPropagation(); close(null); } }; const m = h('div', { class: 'modal', onclick: e => e.target === m && close(null) }, h('div', { role: 'dialog', 'aria-label': title }, h('h2', title), body, h('div', { class: 'row' }, acts.map(a => h('button', { class: 'btn ' + (a.cls || ''), onclick: () => close(a.v) }, a.t)), h('button', { class: 'btn sub', onclick: () => close(null) }, acts.length ? '취소' : '닫기')))); document.body.append(m); addEventListener('keydown', k, true); m.querySelector('button,input,textarea')?.focus(); }); }
export const seg = (items, val, on) => { const el = h('div', { class: 'seg', role: 'group' }, items.map(([v, t]) => h('button', { 'aria-pressed': String(v === val), onclick: () => { val = v; [...el.children].forEach((b, i) => b.setAttribute('aria-pressed', items[i][0] === v)); on(v); } }, t))); return el; };
export const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const hm = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`; };
/** 막대·점에 마우스를 올리면 값을 보여 주는 말풍선 */
export function tip(el, text) { let t; const mv = e => { t ||= document.body.appendChild(h('div', { class: 'tip' })); t.textContent = typeof text === 'function' ? text() : text; const w = t.offsetWidth; t.style.left = Math.min(innerWidth - w - 8, e.clientX + 12) + 'px'; t.style.top = Math.max(6, e.clientY - 34) + 'px'; }; el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', () => { t?.remove(); t = null; }); return el; }
export const svg = (tag, a = {}, ...k) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [n, v] of Object.entries(a)) if (v != null) e.setAttribute(n, v); for (const c of k.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
