// PahoLab 본체: 창, 파일 저장, 모듈 목록, AI 통신, PDF 출력. 화면과 기능은 ui/ 와 ../modules/ 에 있습니다.
const { app, BrowserWindow, ipcMain, protocol, net, shell, safeStorage, dialog, Menu, clipboard, nativeTheme, session, screen } = require('electron');
const path = require('path'), fs = require('fs'), fsp = fs.promises;

const ROOT = path.resolve(__dirname, '..'), MODULES = path.join(ROOT, 'modules'); let DATA = process.env.PAHOLAB_DATA || path.join(ROOT, 'data'), dataNote = '';
app.setName('PahoLab'); app.commandLine.appendSwitch('lang', 'ko'); if (process.platform === 'win32') app.setAppUserModelId('kr.paho.lab');
if (!app.requestSingleInstanceLock()) app.quit();
// 기록 폴더에 쓸 수 없으면(윈도우 '제어된 폴더 액세스' 등) 사용자 폴더의 다른 곳에 저장하고 알려 줍니다
const prep = d => { for (const x of ['', 'claude', 'logs', 'exams']) fs.mkdirSync(path.join(d, x), { recursive: true }); const t = path.join(d, 'write-test.tmp'); fs.writeFileSync(t, '1'); fs.unlinkSync(t); };
try { prep(DATA); } catch (e) { const bad = DATA; DATA = path.join(app.getPath('userData'), 'data'); prep(DATA); dataNote = `기록을 원래 자리에 저장하지 못했어요.\n${bad}\n(${e.code || e.message})\n\n지금은 여기에 저장하고 있어요.\n${DATA}\n\n윈도우 보안의 '랜섬웨어 방지 > 제어된 폴더 액세스'가 켜져 있으면 PahoLab의 electron.exe를 허용한 뒤 다시 켜 주세요.`; }

/* ───────── lab:// 로 앱 폴더의 파일만 읽게 하기 ───────── */
protocol.registerSchemesAsPrivileged([{ scheme: 'lab', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.txt': 'text/plain', '.md': 'text/plain' };
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'";
const inside = (base, p) => { const r = path.relative(base, p); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); };
function serve(req) {
  const u = new URL(req.url); let p = decodeURIComponent(u.pathname).replace(/^\/+/, ''); if (p.startsWith('app/')) p = p.slice(4); /* 모듈에서 ../../app/ui/… 로 불러도 되게 */ const [base, rel] = p.startsWith('modules/') ? [MODULES, p.slice(8)] : [__dirname, p]; const file = path.resolve(base, rel || 'ui/index.html');
  if (u.host !== 'app' || !inside(base, file)) return new Response('금지된 경로', { status: 403 });
  return fsp.readFile(file).then(b => new Response(b, { headers: { 'content-type': `${MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store', 'content-security-policy': CSP } })).catch(() => new Response('없는 파일: ' + p, { status: 404 }));
}

/* ───────── 창 ───────── */
let win; const stateFile = path.join(DATA, 'window.json'); const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
function createWindow() {
  // 처음에는 화면에 꽉 차게, 다음부터는 마지막 크기로. 모니터가 바뀌어 창이 화면 밖이면 자리를 다시 잡습니다
  const st = readJson(stateFile, { width: 1320, height: 860, max: true }), wa = screen.getPrimaryDisplay().workArea; if (st.x !== undefined && !screen.getAllDisplays().some(({ workArea: d }) => st.x + 120 < d.x + d.width && st.x + (st.width || 0) - 120 > d.x && st.y >= d.y - 10 && st.y + 60 < d.y + d.height)) { delete st.x; delete st.y; } st.width = Math.min(st.width || 1320, wa.width); st.height = Math.min(st.height || 860, wa.height);
  win = new BrowserWindow({ width: Math.max(900, st.width || 1320), height: Math.max(620, st.height || 860), x: st.x, y: st.y, minWidth: 860, minHeight: 600, show: false, backgroundColor: nativeTheme.shouldUseDarkColors ? '#17151a' : '#efedf1', title: 'PahoLab', icon: path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png'), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false } });
  // 작업 표시줄에 고정했을 때도 PahoLab으로 다시 켜지도록 알려 둡니다
  if (process.platform === 'win32') try { win.setAppDetails({ appId: 'kr.paho.lab', appIconPath: path.join(__dirname, 'icon.ico'), appIconIndex: 0, relaunchCommand: `"${process.execPath}" "${__dirname}"`, relaunchDisplayName: 'PahoLab' }); } catch (e) { logError('작업 표시줄 정보: ' + e.message); }
  if (st.max) win.maximize(); win.once('ready-to-show', () => { win.show(); if (dataNote) dialog.showMessageBox(win, { type: 'warning', title: 'PahoLab', message: '기록을 저장하는 폴더가 바뀌었어요', detail: dataNote, buttons: ['확인'] }); }); win.loadURL('lab://app/ui/index.html');
  const save = () => { try { const b = win.getNormalBounds(); fs.writeFileSync(stateFile, JSON.stringify({ ...b, max: win.isMaximized() })); } catch {} }; win.on('close', save);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('lab://app/')) e.preventDefault(); });
  win.webContents.on('render-process-gone', (_, d) => logError('화면이 멈춤: ' + d.reason));
}
const zoom = d => { const w = BrowserWindow.getFocusedWindow() || win; w.webContents.setZoomLevel(d === 0 ? 0 : Math.max(-3, Math.min(4, w.webContents.getZoomLevel() + d))); };
Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: '보기', submenu: [{ label: '새로고침', accelerator: 'F5', click: () => win.webContents.reloadIgnoringCache() }, { label: '새로고침 ', accelerator: 'CmdOrCtrl+R', click: () => win.webContents.reloadIgnoringCache(), visible: false }, { label: '크게', accelerator: 'CmdOrCtrl+=', click: () => zoom(0.5) }, { label: '작게', accelerator: 'CmdOrCtrl+-', click: () => zoom(-0.5) }, { label: '원래 크기', accelerator: 'CmdOrCtrl+0', click: () => zoom(0) }, { label: '전체 화면', accelerator: 'F11', click: () => win.setFullScreen(!win.isFullScreen()) }, { label: '개발자 도구', accelerator: 'F12', click: () => win.webContents.toggleDevTools() }] }, { label: '편집', role: 'editMenu', visible: false }]));

/* ───────── 저장 (data 폴더 안에서만) ───────── */
const okName = n => { if (typeof n !== 'string' || !/^[\w가-힣][\w가-힣 .()\-/]*$/.test(n) || n.includes('..')) throw new Error('잘못된 파일 이름: ' + n); const p = path.join(DATA, n); if (!inside(DATA, p)) throw new Error('data 폴더 밖입니다'); if (/^(keys\.json|window\.json)$/i.test(path.basename(p))) throw new Error('이 파일은 직접 읽고 쓸 수 없습니다'); return p; };
let queue = Promise.resolve(); const locked = f => (queue = queue.then(f, f));
ipcMain.handle('data:read', async (_, n) => { try { return await fsp.readFile(okName(n), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } });
ipcMain.handle('data:write', (_, n, text) => locked(async () => { const p = okName(n); await fsp.mkdir(path.dirname(p), { recursive: true }); const tmp = p + '.tmp'; await fsp.writeFile(tmp, text, 'utf8'); try { await fsp.copyFile(p, p + '.bak'); } catch {} await fsp.rename(tmp, p); return true; }));
ipcMain.handle('data:append', (_, n, line) => locked(async () => { const p = okName(n); await fsp.mkdir(path.dirname(p), { recursive: true }); await fsp.appendFile(p, line, 'utf8'); return true; }));
ipcMain.handle('data:list', async (_, d) => { try { return (await fsp.readdir(okName(d || 'claude'), { withFileTypes: true })).filter(e => e.isFile()).map(e => e.name); } catch { return []; } });
const logError = m => { try { fs.appendFileSync(path.join(DATA, 'logs', 'errors.log'), `[${new Date().toISOString()}] ${String(m).slice(0, 4000)}\n`); } catch {} };
ipcMain.handle('log:error', (_, m) => logError(m)); process.on('uncaughtException', e => logError('본체 오류: ' + e.stack));

/* ───────── 모듈 ───────── */
ipcMain.handle('modules:list', async () => {
  const out = []; for (const e of await fsp.readdir(MODULES, { withFileTypes: true }).catch(() => [])) { if (!e.isDirectory() || e.name.startsWith('.') || e.name.startsWith('_')) continue; const dir = path.join(MODULES, e.name), meta = readJson(path.join(dir, 'module.json'), {}); if (!fs.existsSync(path.join(dir, 'index.js'))) continue; out.push({ id: e.name, name: meta.name || e.name, desc: meta.desc || '', version: meta.version || '', order: meta.order ?? 100, by: meta.by || '', added: meta.added || '' }); }
  return out.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
});
let wt, hush = 0; const changed = () => { if (Date.now() < hush) return; /* 업데이트가 바꾼 것은 알리지 않음 */ clearTimeout(wt); wt = setTimeout(() => win && !win.isDestroyed() && win.webContents.send('modules:changed'), 500); };
app.whenReady().then(() => { for (const d of [MODULES, path.join(__dirname, 'ui')]) try { fs.watch(d, { recursive: true }, changed); } catch (e) { logError('파일 감시 실패: ' + e.message); } });

/* ───────── AI: 키는 이 컴퓨터에 암호화해 저장하고, 화면 쪽에는 절대 돌려주지 않습니다 ───────── */
const PROVIDERS = {
  groq: { name: 'Groq', base: 'https://api.groq.com/openai/v1', kind: 'openai', model: 'openai/gpt-oss-120b', key: 'https://console.groq.com/keys' },
  gemini: { name: 'Google Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', kind: 'openai', model: '', key: 'https://aistudio.google.com/apikey' },
  openai: { name: 'OpenAI', base: 'https://api.openai.com/v1', kind: 'openai', model: '', key: 'https://platform.openai.com/api-keys' },
  anthropic: { name: 'Anthropic Claude', base: 'https://api.anthropic.com/v1', kind: 'anthropic', model: 'claude-sonnet-5-6', key: 'https://platform.claude.com/settings/keys' },
  custom: { name: '직접 입력 (OpenAI 호환)', base: '', kind: 'openai', model: '', key: '' },
};
const keyFile = path.join(DATA, 'keys.json'), keys = () => readJson(keyFile, {});
const enc = s => (safeStorage.isEncryptionAvailable() ? 'e:' + safeStorage.encryptString(s).toString('base64') : null), dec = s => (s && s.startsWith('e:') ? safeStorage.decryptString(Buffer.from(s.slice(2), 'base64')) : '');
ipcMain.handle('ai:providers', () => Object.entries(PROVIDERS).map(([id, p]) => ({ id, name: p.name, model: p.model, keyUrl: p.key, hasKey: !!keys()[id], base: p.base })));
ipcMain.handle('ai:setKey', (_, id, key) => { if (!PROVIDERS[id]) throw new Error('모르는 서비스'); const k = keys(); if (!key) delete k[id]; else { const v = enc(String(key).trim()); if (!v) throw new Error('이 컴퓨터에서 암호화 저장을 쓸 수 없어 키를 저장하지 않았습니다.'); k[id] = v; } fs.writeFileSync(keyFile, JSON.stringify(k)); return true; });
const baseOf = (id, custom) => { const b = id === 'custom' ? String(custom || '').replace(/\/+$/, '') : PROVIDERS[id].base; const u = new URL(b); if (u.protocol !== 'https:' && !['127.0.0.1', 'localhost'].includes(u.hostname)) throw new Error('https 주소만 쓸 수 있습니다'); return b; };
const friendly = (st, t) => ({ 401: '키가 올바르지 않습니다. 설정에서 키를 다시 확인하세요.', 403: '이 키로는 쓸 수 없는 모델이거나 지역입니다.', 404: '모델을 찾을 수 없습니다. 설정에서 모델 목록을 새로 불러와 고르세요.', 413: '보낸 내용이 너무 깁니다.', 429: '사용 한도에 걸렸습니다. 잠시 뒤 다시 시도하세요.' }[st] || `AI 서버가 ${st} 오류를 보냈습니다.`) + (t ? `\n(${t.slice(0, 300)})` : '');
async function call(id, url, init) { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 120000); try { const r = await net.fetch(url, { ...init, signal: ctl.signal }); const t = await r.text(); if (!r.ok) { let m = t; try { m = JSON.parse(t).error?.message || t; } catch {} throw new Error(friendly(r.status, m)); } return JSON.parse(t); } catch (e) { if (e.name === 'AbortError') throw new Error('2분 안에 답이 오지 않아 멈췄습니다.'); if (/ERR_|fetch failed|net::/.test(e.message)) throw new Error('인터넷에 연결할 수 없습니다. 연결을 확인하세요.'); throw e; } finally { clearTimeout(to); } }
ipcMain.handle('ai:models', async (_, id, custom) => { const p = PROVIDERS[id], k = dec(keys()[id]); if (!k && id !== 'custom') throw new Error('먼저 키를 저장하세요.'); const h = p.kind === 'anthropic' ? { 'x-api-key': k, 'anthropic-version': '2023-06-01' } : { authorization: 'Bearer ' + k }; const j = await call(id, baseOf(id, custom) + '/models', { headers: h }); return (j.data || []).map(m => String(m.id).replace(/^models\//, '')).filter(x => !/whisper|tts|embed|guard|image|audio|moderation|dall|orpheus|veo|imagen/i.test(x)).sort(); });
ipcMain.handle('ai:chat', async (_, { provider, model, base, system, messages, maxTokens = 4000, temperature = 0.4, json = false }) => {
  const p = PROVIDERS[provider]; if (!p) throw new Error('모르는 서비스'); const k = dec(keys()[provider]); if (!k && provider !== 'custom') throw new Error('먼저 설정에서 키를 저장하세요.'); if (!model) throw new Error('설정에서 모델을 고르세요.'); const B = baseOf(provider, base);
  if (p.kind === 'anthropic') { const j = await call(provider, B + '/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': k, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }) }); return { text: (j.content || []).filter(c => c.type === 'text').map(c => c.text).join(''), cut: j.stop_reason === 'max_tokens' }; }
  const body = { model, messages: [...(system ? [{ role: 'system', content: system }] : []), ...messages], max_completion_tokens: maxTokens, temperature }; if (json) body.response_format = { type: 'json_object' }; const post = b => call(provider, B + '/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', ...(k ? { authorization: 'Bearer ' + k } : {}) }, body: JSON.stringify(b) });
  let j; try { j = await post(body); } catch (e) { if (!/max_completion_tokens|temperature|response_format/.test(e.message)) throw e; const b2 = { model, messages: body.messages }; if (/max_completion_tokens/.test(e.message)) b2.max_tokens = maxTokens; j = await post(b2); }
  const c = j.choices?.[0]; return { text: c?.message?.content || '', cut: c?.finish_reason === 'length' };
});

/* ───────── PDF ───────── */
const fresh = p => { if (!fs.existsSync(p)) return p; const { dir, name, ext } = path.parse(p); let i = 2; while (fs.existsSync(path.join(dir, `${name} (${i})${ext}`))) i++; return path.join(dir, `${name} (${i})${ext}`); };
ipcMain.handle('pdf:save', async (_, { html, name, ask = true }) => {
  const safe = String(name || '문서').replace(/[\\/:*?"<>|#&]/g, ' ').trim().slice(0, 80); let file = fresh(path.join(DATA, 'exams', safe + '.pdf'));
  if (ask) { const r = await dialog.showSaveDialog(win, { title: 'PDF로 저장', defaultPath: file, filters: [{ name: 'PDF', extensions: ['pdf'] }] }); if (r.canceled) return null; file = r.filePath; }
  const w = new BrowserWindow({ show: false, width: 900, height: 1200, webPreferences: { sandbox: true, contextIsolation: true, javascript: true } });
  try { await w.loadURL('lab://app/ui/print.html'); await w.webContents.executeJavaScript(`document.body.innerHTML=${JSON.stringify(html)};document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))`); const pdf = await w.webContents.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;font-size:8px;text-align:center;color:#777"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' }); 
    try { await fsp.writeFile(file, pdf); } catch (e) { // 윈도우가 문서·사진 폴더를 보호하고 있으면 기록 폴더에 저장하고 알려 줍니다
      if (!ask) throw e; const alt = fresh(path.join(DATA, 'exams', safe + '.pdf')); await fsp.writeFile(alt, pdf); file = alt; dialog.showMessageBox(win, { type: 'info', title: 'PahoLab', message: '고른 폴더에는 저장할 수 없어서 PahoLab 기록 폴더에 저장했어요', detail: `${alt}\n\n윈도우가 문서나 사진 같은 폴더를 보호하고 있어서 그래요. 필요하면 이 파일을 복사해서 옮기세요.`, buttons: ['확인'] });
    }
  } finally { w.destroy(); }
  return file;
});
ipcMain.handle('shell:open', async (_, what) => { if (what === 'root') return shell.openPath(ROOT); if (what === 'data') return shell.openPath(DATA); if (what === 'modules') return shell.openPath(MODULES); if (what === 'backup') { fs.mkdirSync(BKDIR, { recursive: true }); return shell.openPath(BKDIR); } if (what === 'log') return shell.openPath(path.join(DATA, 'logs', 'errors.log')); if (typeof what === 'string' && what.toLowerCase().endsWith('.pdf') && fs.existsSync(what)) return shell.openPath(what); if (/^https:\/\/[\w.-]+\//.test(what)) return shell.openExternal(what); });
ipcMain.handle('clip:write', (_, t) => clipboard.writeText(String(t))); ipcMain.handle('app:info', () => ({ version: up.version(), electron: process.versions.electron, root: ROOT, data: DATA, cpus: require('os').cpus().length, mem: Math.round(require('os').totalmem() / 2 ** 30), platform: process.platform, enc: safeStorage.isEncryptionAvailable() })); ipcMain.handle('theme:set', (_, t) => { nativeTheme.themeSource = ['light', 'dark'].includes(t) ? t : 'system'; });

/* ───────── 백업 (backup.js) ───────── */
const HOME = process.env.PAHOLAB_DATA ? DATA : path.dirname(DATA), BKDIR = path.join(HOME, '백업'), bk = require('./backup.js')({ data: DATA, dir: BKDIR, version: () => up.version() }), more = d => (typeof d === 'string' && path.isAbsolute(d) && !inside(DATA, d) ? d : ''); let picked = null;
const cannot = e => (/^(EPERM|EACCES|EROFS|ENOENT)$/.test(e.code || '') ? new Error('이 폴더에는 저장할 수 없어요. 윈도우가 문서나 사진 같은 폴더를 보호하고 있으면 그래요. 다운로드, OneDrive, USB 가운데서 골라 주세요.') : e);
ipcMain.handle('backup:status', (_, d) => ({ list: bk.status(more(d)), count: bk.count() })); ipcMain.handle('backup:auto', (_, d, force) => locked(async () => bk.auto(more(d), !!force)));
ipcMain.handle('backup:dir', async () => { const r = await dialog.showOpenDialog(win, { title: '백업을 함께 저장할 폴더 고르기', buttonLabel: '이 폴더에 저장', properties: ['openDirectory', 'createDirectory'] }); if (r.canceled || !r.filePaths[0]) return null; const d = r.filePaths[0]; if (inside(DATA, d)) throw new Error('기록이 있는 폴더 안에는 백업할 수 없어요. 다른 폴더를 골라 주세요.'); const t = path.join(d, 'PahoLab 확인.tmp'); try { await fsp.writeFile(t, '1'); await fsp.unlink(t); } catch (e) { throw cannot(e); } return d; });
ipcMain.handle('backup:file', async () => { const r = await dialog.showSaveDialog(win, { title: '백업 파일 저장', defaultPath: path.join(app.getPath('downloads'), bk.nameFor(new Date())), filters: [{ name: 'PahoLab 백업', extensions: ['zip'] }] }); if (r.canceled || !r.filePath) return null; try { await locked(() => fsp.writeFile(r.filePath, bk.make().buf)); } catch (e) { throw cannot(e); } return r.filePath; });
ipcMain.handle('backup:pick', async () => { const r = await dialog.showOpenDialog(win, { title: '되돌릴 백업 고르기', defaultPath: fs.existsSync(BKDIR) ? BKDIR : app.getPath('downloads'), buttonLabel: '고르기', properties: ['openFile'], filters: [{ name: 'PahoLab 백업', extensions: ['zip'] }] }); if (r.canceled || !r.filePaths[0]) return null; const f = r.filePaths[0]; if ((await fsp.stat(f)).size > 3e8) throw new Error('파일이 너무 커요. PahoLab 백업 파일이 맞는지 확인해 주세요.'); const b = await fsp.readFile(f), o = bk.open(b); picked = b; return { info: o.info, file: path.basename(f), now: bk.count() }; });
ipcMain.handle('backup:restore', () => locked(async () => { if (!picked) throw new Error('먼저 백업 파일을 고르세요.'); const r = bk.restore(picked); picked = null; return r; }));

/* ───────── 가져오기: Claude 가 정리해 '가져오기' 폴더에 넣어 둔 기록(JSON) ───────── */
const INBOX = path.join(HOME, '가져오기'), inName = n => { if (typeof n !== 'string' || path.basename(n) !== n || !/^[^\\/:*?"<>|]+\.json$/i.test(n)) throw new Error('잘못된 파일 이름'); return path.join(INBOX, n); };
ipcMain.handle('inbox:list', async () => { const out = []; for (const e of await fsp.readdir(INBOX, { withFileTypes: true }).catch(() => [])) if (e.isFile() && /\.json$/i.test(e.name)) try { const f = inName(e.name); if ((await fsp.stat(f)).size > 8e6) continue; const j = JSON.parse(await fsp.readFile(f, 'utf8')); if (typeof j.paholab === 'string') out.push({ file: e.name, kind: j.paholab, title: String(j.title || e.name).slice(0, 80), say: String(j.say || '').slice(0, 160) }); } catch (x) { logError(`가져오기 ${e.name}: ${x.message}`); } return out; });
ipcMain.handle('inbox:read', (_, n) => fsp.readFile(inName(n), 'utf8')); ipcMain.handle('inbox:done', async (_, n) => { const f = inName(n), d = path.join(INBOX, '끝난 것'); await fsp.mkdir(d, { recursive: true }); await fsp.rename(f, fresh(path.join(d, n))); return true; });

/* ───────── 업데이트 (공개 저장소에서. 서명이 맞을 때만) ───────── */
const testing = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.PAHOLAB_TEST_UPDATE || '') ? process.env.PAHOLAB_TEST_UPDATE : ''; // 시험할 때 이 컴퓨터 안의 가짜 저장소만 허용
const up = require('./update.js')({ root: ROOT, fetch: (u, o) => net.fetch(u, o), source: readJson(path.join(__dirname, 'source.json'), {}), electron: process.versions.electron, base: testing });
ipcMain.handle('update:check', () => up.check()); ipcMain.handle('update:apply', async () => { hush = Infinity; let r; try { r = await up.apply(); } finally { hush = Date.now() + 3000; } try { fs.appendFileSync(path.join(DATA, 'logs', 'setup.log'), `[${new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 19)}] 업데이트 ${r.version}: 파일 ${r.changed}개를 바꿈\n`); } catch {} if (r.restart) setTimeout(() => { app.relaunch(); app.quit(); }, 1200); return r; });

app.whenReady().then(() => { session.defaultSession.setSpellCheckerEnabled(false); protocol.handle('lab', serve); createWindow(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); }); });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
