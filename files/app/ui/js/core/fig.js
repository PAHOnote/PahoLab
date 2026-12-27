// 문제 속 그림: SVG 문자열을 만듭니다. 색은 CSS 변수(currentColor)를 따라 밝은/어두운 화면과 인쇄에 모두 맞습니다.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f2 = x => (Math.round(x * 100) / 100).toString();
/** 라벨: 라틴 글자는 기울임, 한글·숫자는 바로 세움. _1 과 _{out} 은 아래첨자, ^2 ^+ ^{++} 는 위첨자 */
function label(s) {
  return esc(s).replace(/([A-Za-z]*Ω|[A-Za-z]+)|_(\w|\{[^}]*\})|\^(\w|[+*-]|\{[^}]*\})|([^A-Za-z_^Ω]+)/g, (m, a, sub, sup, r) => {
    if (a) return a === a.toUpperCase() && a.length === 1 && /[A-Z]/.test(a) ? `<tspan class="fr">${a}</tspan>` : /^(sin|cos|tan|log|NaOH|HCl|km|cm|mm|kg|mol|mL|nm|DNA|RNA|mRNA|N|J|W|V|m|s|g|Pa|ppm|CO|Hz|kJ|MW|eV|nF|pF|F|mF|mH|H|mA|A|mV|kV|mW|MHz|GHz|dB|LED|NMOS|PMOS|VDD|GND|CLK|MUX|EN|ROM|RAM|ALU|BL|WL|IC)$|Ω$/.test(a) ? `<tspan class="fr">${a}</tspan>` : `<tspan class="fi">${a}</tspan>`;
    if (sub) return `<tspan class="fs" dy="3">${sub.replace(/[{}]/g, '')}</tspan><tspan dy="-3">&#8203;</tspan>`;
    if (sup) return `<tspan class="fs" dy="-5">${sup.replace(/[{}]/g, '').replace(/-/g, '−')}</tspan><tspan dy="5">&#8203;</tspan>`;
    return r;
  });
}

export class Fig {
  constructor(w = 320, h = 220) { this.w = w; this.h = h; this.o = []; }
  add(s) { this.o.push(s); return this; }
  st(o = {}) { return `${o.dash ? ` stroke-dasharray="${o.dash === true ? '4 3' : o.dash}"` : ''} stroke="${o.color || 'currentColor'}" stroke-width="${o.sw || 1.3}" fill="${o.fill || 'none'}"${o.op ? ` opacity="${o.op}"` : ''}`; }
  line(x1, y1, x2, y2, o) { return this.add(`<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"${this.st(o)}/>`); }
  path(d, o) { return this.add(`<path d="${d}"${this.st(o)} stroke-linejoin="round" stroke-linecap="round"/>`); }
  poly(pts, o = {}) { return this.path(pts.map((p, i) => `${i ? 'L' : 'M'}${f2(p[0])} ${f2(p[1])}`).join('') + (o.close ? 'Z' : ''), o); }
  rect(x, y, w, h, o = {}) { return this.add(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"${o.r ? ` rx="${o.r}"` : ''}${this.st(o)}/>`); }
  circle(x, y, r, o) { return this.add(`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}"${this.st(o)}/>`); }
  ellipse(x, y, rx, ry, o) { return this.add(`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}"${this.st(o)}/>`); }
  dot(x, y, o = {}) { return this.add(`<circle cx="${f2(x)}" cy="${f2(y)}" r="${o.r || 3}" stroke="${o.color || 'currentColor'}" stroke-width="1.3" fill="${o.open ? 'var(--sheet,#fff)' : o.color || 'currentColor'}"/>`); }
  /** o: a(정렬) s(크기) b(굵게) rot i(모두 기울임: 단위와 이름이 같은 변수 s, m, g) */
  text(x, y, s, o = {}) { return this.add(`<text x="${f2(x)}" y="${f2(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 13}"${o.b ? ' font-weight="700"' : ''}${o.rot ? ` transform="rotate(${o.rot} ${f2(x)} ${f2(y)})"` : ''} class="ft">${o.i || o.up ? `<tspan class="${o.i ? 'fi' : 'fr'}">${esc(s)}</tspan>` : label(s)}</text>`); }
  arrow(x1, y1, x2, y2, o = {}) { const a = Math.atan2(y2 - y1, x2 - x1), k = o.head || 7; this.line(x1, y1, x2 - Math.cos(a) * k * 0.6, y2 - Math.sin(a) * k * 0.6, o); return this.add(`<path d="M${f2(x2)} ${f2(y2)}L${f2(x2 - k * Math.cos(a - 0.4))} ${f2(y2 - k * Math.sin(a - 0.4))}L${f2(x2 - k * Math.cos(a + 0.4))} ${f2(y2 - k * Math.sin(a + 0.4))}Z" fill="${o.color || 'currentColor'}"/>`); }
  arc(cx, cy, r, a0, a1, o) { const p = a => `${f2(cx + r * Math.cos(a))} ${f2(cy - r * Math.sin(a))}`; return this.path(`M${p(a0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 0 : 1} ${p(a1)}`, o); }
  svg() { return `<svg class="fig" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" role="img">${this.o.join('')}</svg>`; }
}

/** 좌표평면 그림 */
export class PlaneFig extends Fig {
  constructor({ w = 300, h = 220, x = [-1, 5], y = [-2, 4], axes = true, xl = 'x', yl = 'y', o = 'O', pad = 14 } = {}) {
    super(w, h); this.xr = x; this.yr = y; this.pad = pad;
    if (axes) {
      const X0 = this.X(Math.min(Math.max(0, x[0]), x[1])), Y0 = this.Y(Math.min(Math.max(0, y[0]), y[1])); this.X0 = X0; this.Y0 = Y0;
      this.arrow(pad - 8, Y0, w - pad + 8, Y0, { sw: 1 }); this.arrow(X0, h - pad + 8, X0, pad - 8, { sw: 1 });
      if (xl) this.text(w - pad + 4, Y0 + 14, xl); if (yl) this.text(X0 - 9, pad + 2, yl); if (o) this.text(X0 - 8, Y0 + 13, o);
    }
  }
  X(x) { return this.pad + (x - this.xr[0]) / (this.xr[1] - this.xr[0]) * (this.w - 2 * this.pad); }
  Y(y) { return this.h - this.pad - (y - this.yr[0]) / (this.yr[1] - this.yr[0]) * (this.h - 2 * this.pad); }
  fn(f, { from = this.xr[0], to = this.xr[1], n = 160, ...o } = {}) {
    let d = '', pen = false; const m = (this.yr[1] - this.yr[0]) * 0.04;
    for (let i = 0; i <= n; i++) { const x = from + (to - from) * i / n, y = f(x); if (!Number.isFinite(y) || y > this.yr[1] + m || y < this.yr[0] - m) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${f2(this.X(x))} ${f2(this.Y(y))}`; pen = true; }
    return this.path(d || 'M0 0', { sw: 1.6, ...o });
  }
  area(f, g, a, b, o = {}) { let d = ''; const n = 80; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += `${i ? 'L' : 'M'}${f2(this.X(x))} ${f2(this.Y(f(x)))}`; } for (let i = n; i >= 0; i--) { const x = a + (b - a) * i / n; d += `L${f2(this.X(x))} ${f2(this.Y(g(x)))}`; } this.o.unshift(`<path d="${d}Z" fill="currentColor" opacity="${o.op || 0.14}" stroke="none"/>`); return this; }
  seg(x1, y1, x2, y2, o) { return this.line(this.X(x1), this.Y(y1), this.X(x2), this.Y(y2), o); }
  pt(x, y, l, o = {}) { this.dot(this.X(x), this.Y(y), o); if (l) this.text(this.X(x) + (o.dx ?? 9), this.Y(y) + (o.dy ?? -7), l, o); return this; }
  lab(x, y, s, o = {}) { return this.text(this.X(x) + (o.dx || 0), this.Y(y) + (o.dy || 0), s, o); }
  tx(x, s, o = {}) { this.line(this.X(x), this.Y0 - 3, this.X(x), this.Y0 + 3, { sw: 1 }); return this.text(this.X(x) + (o.dx || 0), this.Y0 + (o.dy || 15), s ?? x, { s: 12, ...o }); }
  ty(y, s, o = {}) { this.line(this.X0 - 3, this.Y(y), this.X0 + 3, this.Y(y), { sw: 1 }); return this.text(this.X0 + (o.dx || -7), this.Y(y) + 4 + (o.dy || 0), s ?? y, { s: 12, a: 'end', ...o }); }
}

export const F = {
  new: (w, h) => new Fig(w, h),
  plane: o => new PlaneFig(o),
  /** 자료 표. rows[0] 은 머리글. 칸에는 $수식$ 을 쓸 수 있습니다 */
  table: (rows, o = {}) => `<table class="dt${o.cls ? ' ' + o.cls : ''}">${o.cap ? `<caption>${o.cap}</caption>` : ''}${rows.map((r, i) => `<tr>${r.map((c, j) => (i === 0 && o.head !== false) || (j === 0 && o.side) ? `<th>${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`,
  /** 테두리 상자(자료, 조건) */
  box: (html, title) => `<div class="qbox">${title ? `<div class="qbox-t">${title}</div>` : ''}${html}</div>`,
  row: (...a) => `<div class="figrow">${a.join('')}</div>`,
  /** 표준정규분포표 */
  ztable: (keys = ['0.5', '1.0', '1.5', '2.0', '2.5']) => { const Z = { '0.5': '0.1915', '1.0': '0.3413', '1.5': '0.4332', '2.0': '0.4772', '2.5': '0.4938', '3.0': '0.4987' }; return F.table([['$z$', '$\\mathrm{P}(0 \\le Z \\le z)$'], ...keys.map(k => [`$${k}$`, `$${Z[k]}$`])], { cls: 'zt' }); },
};
