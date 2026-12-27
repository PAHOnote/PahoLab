// 단어장 자료를 읽어 [{ w, lv, m, ex, ko }] 로. 파일을 더 넣으면 여기에 한 줄 더합니다.
import b0 from './b0.js'; import b1 from './b1.js'; import b2 from './b2.js'; import b3 from './b3.js'; import b4 from './b4.js'; import b5 from './b5.js'; import b6 from './b6.js'; import b7 from './b7.js'; import b8 from './b8.js';
export function read(text) { let lv = 1; const out = []; for (const l of text.split('\n')) { const s = l.trim(); if (!s) continue; if (/^#[123]$/.test(s)) { lv = +s[1]; continue; } const [w, m, ex, ko] = s.split('|'); out.push({ w, lv, m, ex, ko }); } return out; }
// 가나다순으로 나오면 비슷하게 생긴 단어(adapt, adopt)가 붙어 나와 헷갈리므로, 늘 같은 순서로 섞습니다
const mix = w => { let n = 2166136261; for (const c of w) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n ^= n >>> 13; n = Math.imul(n, 0x5bd1e995); return (n ^ (n >>> 15)) >>> 0; };
export const files = [b0, b1, b2, b3, b4, b5, b6, b7, b8]; const seen = new Set(); export const bank = files.flatMap(read).filter(x => !seen.has(x.w) && seen.add(x.w)).sort((a, b) => a.lv - b.lv || mix(a.w) - mix(b.w));
