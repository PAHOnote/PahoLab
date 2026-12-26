import { josa } from './math.js';
// 글 속 수식 나누기: $…$ 줄 안 수식, $$…$$ 따로 놓는 수식
export function splitTex(s) {
  const out = []; let i = 0; s = String(s ?? '');
  while (i < s.length) {
    const j = s.indexOf('$', i); if (j < 0) { out.push({ k: 'text', v: s.slice(i) }); break; } if (j > i) out.push({ k: 'text', v: s.slice(i, j) });
    const d = s[j + 1] === '$' ? 2 : 1, e = s.indexOf(d === 2 ? '$$' : '$', j + d); if (e < 0) { out.push({ k: 'bad', v: s.slice(j) }); break; }
    out.push({ k: d === 2 ? 'display' : 'tex', v: s.slice(j + d, e) }); i = e + d;
  }
  return out;
}
const esc = t => t.replace(/&(?![a-z]+;|#)/g, '&amp;').replace(/(\S) : (?=\S)/g, '$1\u00a0:\u00a0'); // 1 : 2 같은 비는 줄이 나뉘지 않게
/** 문제 글 → HTML. 글에는 <b>, 표, SVG 같은 태그를 그대로 쓸 수 있습니다(모듈이 만든 글만 들어옵니다). **굵게** 안에 수식이 있어도 됩니다 */
export function renderRich(s, katex) {
  // 그림·표·상자 바로 뒤의 줄바꿈은 빈 줄을 만들므로 지웁니다
  const parts = splitTex(String(s ?? '').replace(/(<\/(?:svg|div|table)>)\s*\n/g, '$1')), stars = parts.reduce((n, p) => n + (p.k === 'text' ? p.v.split('**').length - 1 : 0), 0); let left = stars - stars % 2, on = false;
  return glue(parts.map(p => {
    if (p.k === 'text') return esc(p.v).replace(/\*\*/g, m => (left-- > 0 ? ((on = !on) ? '<b>' : '</b>') : m)).replace(/\n/g, '<br>');
    if (p.k === 'bad') return esc(p.v);
    const tex = p.v.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\\frac/g, p.k === 'tex' ? '\\dfrac' : '\\frac').replace(/\^\{([^{}]*)\\dfrac/g, '^{$1\\frac').replace(/_\{([^{}]*)\\dfrac/g, '_{$1\\frac');
    try { return katex.renderToString(p.k === 'tex' ? '\\displaystyle ' + tex : tex, { displayMode: p.k === 'display', throwOnError: true, strict: 'ignore' }); } catch { return `<code class="texerr">${p.v}</code>`; }
  }), parts);
}
/** 짧은 수식은 중간에서 줄이 바뀌지 않게 하고, 바로 붙은 괄호·쉼표·조사·단위와 떨어지지 않게 묶습니다. 긴 수식은 중간에서 나뉘어도 되지만 바로 뒤의 '입니다' 같은 말은 붙들어 둡니다(U+2060) */
const AFTER = /^(?: [A-Za-z°℃%][A-Za-z/²³·]{0,5}(?![A-Za-z]))?(?:(?:[)\],.’”?!%]+|[은는이가을를과와의로인에])+|[가-힣])?/;
function glue(html, parts) {
  const h = html.slice(), pre = {}, post = {};
  parts.forEach((p, i) => { if (p.k !== 'tex') return; if (p.v.length > 34) { if (parts[i + 1]?.k === 'text' && /^[가-힣)\],.’”?!%]/.test(h[i + 1])) h[i + 1] = '\u2060' + h[i + 1]; return; } pre[i] = post[i] = ''; if (parts[i - 1]?.k === 'text') { const m = h[i - 1].match(/[(\[‘“]$/); if (m) { pre[i] = m[0]; h[i - 1] = h[i - 1].slice(0, -1); } } if (parts[i + 1]?.k === 'text') { const m = h[i + 1].match(AFTER)[0]; post[i] = m; h[i + 1] = h[i + 1].slice(m.length); } });
  return h.map((x, i) => (i in pre ? `<span class="nb">${pre[i]}${x}${post[i]}</span>` : x)).join('');
}
/** 외부(AI)에서 온 글은 태그를 모두 무력화한 뒤 수식만 살립니다 */
export const renderUntrusted = (s, katex) => renderRich(String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), katex);

/* ───────── 수식 뒤 조사 바로잡기: 수식을 소리 내어 읽었을 때의 받침을 따릅니다 ───────── */
const groupStart = s => { if (!s.endsWith('}') || s.endsWith('\\}')) return -1; let d = 0; for (let i = s.length - 1; i >= 0; i--) { if (s[i] === '}' && s[i - 1] !== '\\') d++; else if (s[i] === '{' && s[i - 1] !== '\\') { d--; if (!d) return i; } } return -1; };
/** 단위를 읽었을 때의 끝소리: 3 m 는 '미터', 3 kg 은 '킬로그램' */
const UNIT = { m: '터', km: '터', cm: '터', mm: '터', nm: '터', L: '터', mL: '터', s: '초', ms: '초', g: '램', kg: '램', mg: '램', N: '턴', kN: '턴', J: '줄', kJ: '줄', MJ: '줄', W: '트', kW: '트', MW: '트', V: '트', kV: '트', eV: '트', keV: '트', MeV: '트', GeV: '트', TeV: '트', fm: '터', ns: '초', ps: '초', fs: '초', b: '반', mb: '반', nb: '반', pb: '반', fb: '반', A: '어', mA: '어', K: '빈', Pa: '칼', kPa: '칼', atm: '압', Hz: '츠', kHz: '츠', C: '롱', F: '럿', nF: '럿', pF: '럿', fF: '럿', T: '라', mT: '라', H: '리', mH: '리', mol: '몰', min: '분', h: '간', rad: '안', dB: '벨', year: '년' };
const unitEnd = x => { const m = x.match(/\\,\s*\\mathrm\{((?:[^{}]|\{[^{}]*\})*)\}$/) || x.match(/^\\mathrm\{((?:\\mu )?[A-Za-z]{2,3}|\\mu [A-Za-z]|(?:\\mu )?[A-Za-z]{2}\^(?:\d|\{-?\d\}))\}$/); if (!m) return null; const t = m[1].split(/\/|\\cdot/).pop().trim(); return /\^\{?-?\d/.test(t) ? '곱' : UNIT[t.replace(/^\\mu\s*/, '')] || (/\\Omega$/.test(t) ? '옴' : null); };
export function texEnd(x) {
  x = x.replace(/(\\[,;!: ]|\s)+$/g, ''); if (!x) return null; const un = unitEnd(x); if (un) return un; if (/\\end\{\w+\}$/.test(x)) return null; if (/\^\{?\\circ\}?$/.test(x)) return '도'; if (/%$/.test(x)) return '트'; if (/\\varnothing$/.test(x)) return '합'; if (/(?:^|[^a-zA-Z\\])(?:K|D|B|Z|W|\\(?:pi|Sigma|Xi|Delta|rho|Lambda|Omega|eta|bar\s*(?:K|D|B|\\?[A-Za-z]+|\{[^{}]*\})))\s*\^(?:0|\{[*+\-0]+\})$/.test(x)) return '아'; if (/\\bar\s*(?:\\[a-zA-Z]+|[a-zA-Z]|\{[^{}]*\})$|\\overline\{\\mathbf\s*(?:\w|\{\w+\})\}$/.test(x)) return '아'; if (/\\cdots$|\\dots$/.test(x)) return null;
  if (/\\rangle$/.test(x)) return texEnd(x.slice(0, -7)); if (/\\(pi|alpha|beta|theta|gamma|sigma|omega|psi|phi|varphi|chi|xi|eta|zeta|tau|mu|nu|rho|delta|lambda|kappa|Psi|Phi|Delta|Lambda|Sigma|Omega|Xi|Gamma|Theta|Pi|hbar|dagger|infty)$/.test(x)) return '아'; if (/\\(epsilon|varepsilon|Upsilon|upsilon)$/.test(x)) return '론'; if (/\\[a-zA-Z]+$/.test(x)) return null; if (/\^\w$/.test(x)) return '곱'; const t = x.match(/_(\w)$/); if (t) return t[1];
  const g = groupStart(x); if (g >= 0) { const inner = x.slice(g + 1, -1), before = x.slice(0, g); if (before.endsWith('^')) return '곱'; if (before.endsWith('}')) { const g2 = groupStart(before); if (g2 >= 0 && /\\d?frac$/.test(before.slice(0, g2))) return texEnd(before.slice(g2 + 1, -1)); } return texEnd(inner); }
  if (/\\\}$/.test(x)) return texEnd(x.slice(0, -2)); if (/[)\]|]$/.test(x)) return texEnd(x.replace(/(\\right)?[)\]|]$/, '')); return x[x.length - 1];
}
export function fixJosa(s) {
  if (typeof s !== 'string' || !s.includes('$')) return s;
  return s.replace(/\$([^$]+)\$(은|는|이|가|을|를|과|와|으로|로)(?![가-힣])/g, (m, x, j) => { const e = texEnd(x); return e && /[가-힣0-9a-zA-Z]/.test(e) ? `$${x}$` + josa(e, j).slice(e.length) : m; })
    .replace(/\$([^$]+)\$(이라|라)(?= 하| 할|고 )/g, (m, x) => { const e = texEnd(x); return e && /[가-힣0-9a-zA-Z]/.test(e) ? `$${x}$` + (josa(e, '이').endsWith('이') ? '이라' : '라') : m; })
    .replace(/\$([^$]+)\$(예요|이에요)/g, (m, x) => { const e = texEnd(x); return e && /[가-힣0-9a-zA-Z]/.test(e) ? `$${x}$` + (josa(e, '이').endsWith('이') ? '이에요' : '예요') : m; });
}
