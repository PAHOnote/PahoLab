// 무작위 시행을 나눠 맡는 작업자. 처음에는 조금씩, 나중에는 0.06초 분량씩 보고합니다.
import { EXPS, Rand } from './exps.js';
let cur = 0;
onmessage = async ({ data: m }) => {
  if (m.stop) { cur = -1; return; } cur = m.id; const X = EXPS[m.exp], r = new Rand(m.seed); let left = m.n, chunk = 1;
  while (left > 0 && cur === m.id) {
    const k = Math.min(left, chunk), h = new Float64Array(m.size), t = performance.now(); X.run(k, m.args, h, r); left -= k; const dt = performance.now() - t;
    chunk = dt < 6 ? chunk * 4 : Math.max(1, Math.round(chunk * 60 / dt)); postMessage({ id: m.id, n: k, h, end: left <= 0 }); await new Promise(f => setTimeout(f));
  }
};
