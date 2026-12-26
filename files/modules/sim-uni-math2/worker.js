// 만델브로·쥘리아 집합을 가로줄 묶음마다 나눠 계산합니다
import { escape } from './calc.js';
onmessage = e => { const { kind, id, w, h, y0, y1, cx, cy, k, max, jc } = e.data, D = new Float32Array((y1 - y0) * w); let i = 0; for (let j = y0; j < y1; j++) { const Y = cy - (j + 0.5 - h / 2) * k; for (let q = 0; q < w; q++) { const X = cx + (q + 0.5 - w / 2) * k; D[i++] = jc ? escape(jc[0], jc[1], X, Y, max) : escape(X, Y, 0, 0, max); } } postMessage({ kind, id, y0, y1, w, D }, [D.buffer]); };
