// 리눅스 작업 공간에서 프로그램을 띄워 보는 도구 (Claude 용). 필요한 것은 CLAUDE.md 의 '시험하기'를 보세요.
//   import { start } from './run.mjs'; const { w, go, shot, close } = await start({ fresh: true });
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const OUT = process.env.PAHOLAB_SHOTS || '/tmp/paholab-shots';
const pw = () => { for (const p of [process.env.PLAYWRIGHT_DIR, '/opt/node22/lib/node_modules/playwright/', '/usr/lib/node_modules/playwright/', path.join(process.cwd(), 'node_modules/playwright/')].filter(Boolean)) if (fs.existsSync(p)) return createRequire(p.replace(/\/?$/, '/'))('playwright'); throw new Error('playwright 를 찾지 못했습니다. PLAYWRIGHT_DIR 에 위치를 적어 주세요.'); };
export async function start({ data = '/tmp/paholab-data', size = [1366, 768], fresh = false } = {}) {
  if (fresh) fs.rmSync(data, { recursive: true, force: true }); fs.mkdirSync(data, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  const app = await pw()._electron.launch({ executablePath: process.env.ELECTRON || '/tmp/electron-linux/electron', args: ['--no-sandbox', '--force-device-scale-factor=1', path.join(ROOT, 'app')], env: { ...process.env, PAHOLAB_DATA: data } });
  const w = await app.firstWindow(), logs = []; w.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); }); w.on('pageerror', e => logs.push('[pageerror] ' + e.stack));
  await app.evaluate(({ BrowserWindow }, s) => { const b = BrowserWindow.getAllWindows()[0]; b.unmaximize?.(); b.setContentSize(...s); }, size); await w.waitForSelector('nav button', { timeout: 20000 }); await w.waitForTimeout(400);
  return { app, w, logs, data, out: OUT, go: async (id, p) => { await w.evaluate(([i, q]) => window.__app.go(i, q || {}), [id, p]); await w.waitForTimeout(350); }, shot: n => w.screenshot({ path: path.join(OUT, n + '.png') }), close: () => app.close() };
}
